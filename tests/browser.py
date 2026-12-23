"""Exercise the Pages artifact under a project URL, never the working tree."""
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copytree
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright

DIST = Path(__file__).resolve().parents[1] / "dist"
CONFIG = json.loads((DIST / "wedding.json").read_text(encoding="utf-8"))
PREFIX = "/wedding_invitation/"


def click_centered(locator):
    locator.evaluate("el => el.scrollIntoView({block: 'center', behavior: 'instant'})")
    locator.click()


def check(browser, origin, width, lang):
    page = browser.new_page(
        viewport={"width": width, "height": 820},
        reduced_motion="no-preference" if width == 390 else "reduce",
    )
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    def verify_response(response):
        if response.url.startswith(origin) and response.status >= 400:
            errors.append(f"{response.status} {response.url}")

    page.on("response", verify_response)
    # The build must work even if remote fonts are unavailable.
    page.route("https://fonts.**", lambda route: route.abort())
    page.goto(f"{origin}{PREFIX}?lang={lang}", wait_until="domcontentloaded")
    expect(page.locator("#events")).to_be_attached()
    expect(page.locator("html")).to_have_attribute("lang", lang)
    page.locator(".portrait").evaluate("img => img.decode()")
    page.add_style_tag(content="#seal { animation: none !important }")
    page.locator("#seal" if width == 390 else "#skip").click()
    page.wait_for_selector("body.is-open")
    expect(page.locator(".event")).to_have_count(len(CONFIG["events"]))
    expect(page.locator("#rsvpForm")).to_have_count(0)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    # Finish decorative transitions before jumping to off-screen controls.
    page.add_style_tag(content="* { animation: none !important; transition:none !important }")
    page.locator("#dock a[href='#events']").click()
    click_centered(page.locator("summary").first)
    with page.expect_download() as result:
        click_centered(page.locator("[download]").first)
    assert b"BEGIN:VEVENT" in result.value.path().read_bytes()
    if CONFIG["sections"].get("dress"):
        guide = page.locator("#dress")
        guide.evaluate("el => el.scrollIntoView({block: 'start', behavior: 'instant'})")
        swatches = guide.locator("[data-shade]")
        if swatches.count():
            swatches.first.click()
            expect(swatches.first).to_have_attribute("aria-pressed", "true")
            expect(guide.locator("output")).to_have_text(swatches.first.get_attribute("aria-label"))
        for index in [1, 2, 3, 0]:
            guide.locator('[data-shift="1"]').click()
            expect(guide.locator(f'[data-page="{index}"]')).to_have_attribute("aria-pressed", "true")
            expect(guide.locator(".attire-art")).to_be_in_viewport()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    else:
        expect(page.locator("#dress")).to_have_count(0)
    if page.locator("[data-photo]").count() > 1:
        page.locator("#dock a[href='#album']").click()
        click_centered(page.locator("[data-photo]").first)
        expect(page.locator("#viewer")).to_be_visible()
        page.keyboard.press("ArrowRight")
        expect(page.locator("#viewer p")).to_contain_text("2 / ")
        page.keyboard.press("Escape")
    assert not errors, errors
    print("Passed", width, lang)
    page.close()


with TemporaryDirectory() as temp:
    copytree(DIST, Path(temp) / PREFIX.strip("/"))
    handler = partial(SimpleHTTPRequestHandler, directory=temp)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch()
                for width, lang in [(390, "vi"), (1366, "en"), (320, "vi")]:
                    check(browser, f"http://127.0.0.1:{server.server_port}", width, lang)
                browser.close()
        finally:
            server.shutdown()
