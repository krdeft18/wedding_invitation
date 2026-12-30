"""Exercise the Pages artifact under a project URL, never the working tree."""
import json
import os
import re
from urllib.parse import parse_qs, urljoin, urlsplit
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copytree
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright

DIST = Path(__file__).resolve().parents[1] / "dist"
MENU = json.loads((DIST / "wedding.json").read_text(encoding="utf-8"))
PREFIX = "/wedding_invitation/"


def click_centered(locator):
    locator.evaluate("el => el.scrollIntoView({block: 'center', behavior: 'instant'})")
    locator.click()


def check(browser, origin, width, lang, event, friends=False):
    slug = event["id"] + ("_friends" if friends else "")
    config = json.loads((DIST / slug / "wedding.json").read_text(encoding="utf-8"))
    assert len(config["events"]) == 1
    selected = config["events"][0]
    assert selected["id"] == event["id"]
    page = browser.new_page(
        viewport={"width": width, "height": 820},
        has_touch=width < 500,
        device_scale_factor=3 if width == 390 else 1,
        reduced_motion="no-preference" if width == 390 else "reduce",
    )
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    def verify_response(response):
        if response.url.startswith(origin) and response.status >= 400:
            errors.append(f"{response.status} {response.url}")

    page.on("response", verify_response)
    # The build must work even if remote fonts are unavailable.
    page.route(re.compile(r"^https://fonts[.]"), lambda route: route.abort())
    page.goto(f"{origin}{PREFIX}?lang={lang}", wait_until="domcontentloaded")
    expect(page.locator(".directory nav a")).to_have_count(len(MENU["events"]))
    expect(page.locator('.directory nav a[href*="_friends"]')).to_have_count(0)
    if friends:
        page.goto(f"{origin}{PREFIX}{slug}/?lang={lang}")
    else:
        page.locator(f'.directory nav a[href^="{slug}/"]').click()
    assert urlsplit(page.url).path == PREFIX + slug + "/"
    expect(page.locator("#events")).to_be_attached()
    expect(page.locator("html")).to_have_attribute("lang", lang)
    expect(page.locator("#language")).to_have_attribute("href", "?lang=" + ("en" if lang == "vi" else "vi"))
    if friends:
        expect(page.locator("#hero")).to_have_count(0)
        expect(page.locator("#dock a[href='#countdown']")).to_have_count(1)
        expect(page.locator("#intro .seal, #intro .gate__flap, #intro-stage")).to_have_count(0)
        expect(page.locator("#intro .coverNames span")).to_have_text(config["couple"])
        expect(page.locator("#intro .gate__eyebrow")).to_have_text(selected["title"][lang == "en"])
        photo = page.locator("#intro img")
        photo.evaluate("img => img.decode()")
        assert photo.evaluate("img => img.currentSrc") == urljoin(page.url, config["intro"]["photo"])
        if width < 500:
            page.touchscreen.tap(width // 2, 300)
        else:
            page.locator(".intro-next").press("Enter")
            expect(page.locator("#seal")).to_be_focused()
        expect(page.locator("#intro")).to_have_count(0, timeout=500)
        expect(page.locator("#gate:not([inert]):not(.is-opening) #seal")).to_be_visible()
        if lang == "vi":
            message = "Trân trọng kính mời quý khách đến dự " + selected["title"][0].lower() + " cùng gia đình chúng tôi"
        else:
            message = "Please join us for our " + selected["title"][1] + " as we celebrate with our families"
        expect(page.locator("#gate .friend-message")).to_have_text(message)
        assert page.locator(".friend-subject").evaluate("el => el.scrollWidth <= el.clientWidth + 1")
    else:
        expect(page.locator("#intro, .friend-message")).to_have_count(0)
        expect(page.locator(".gate__eyebrow")).to_have_text(selected["title"][lang == "en"])
    page.locator(".portrait").evaluate("img => img.decode()")
    media = config["media"]
    actual = page.locator(".portrait").evaluate("img => img.currentSrc")
    variants = media.get("coverVariants", {})
    if media.get("cover") in variants.values():
        assert any(actual == urljoin(page.url, src) for src in variants.values()), actual
    else:
        assert actual == urljoin(page.url, media.get("cover") or media["hero"]), actual
    assert page.locator(".portrait").evaluate("el => getComputedStyle(el).transform") == "none"
    page.add_style_tag(content="#seal { animation: none !important }")
    page.locator("#seal" if width == 390 or friends else "#skip").click()
    page.wait_for_selector("body.is-open")
    expect(page.locator(".event")).to_have_count(1)
    expect(page.locator(".event h3")).to_have_text(selected["title"][lang == "en"])
    expect(page.locator("address")).to_have_text(selected["address"])
    expect(page.locator(".moment")).to_have_attribute("datetime", selected["start"])
    expect(page.locator(".families h3 + .family-location")).to_have_text(
        ["Tân Hưng - TP Hải Phòng", "Phúc Thọ - TP Hà Nội"]
    )
    expect(page.locator(".families p:not(.family-location)").first).to_be_visible()
    assert page.locator(".families p:not(.family-location)").first.evaluate(
        "el => el.offsetHeight <= parseFloat(getComputedStyle(el).lineHeight)+1"
    )
    expect(page.locator("#schedule, a[href='#schedule'], [download]")).to_have_count(0)
    expect(page.locator("#rsvpForm")).to_have_count(0)
    expect(page.locator("#book, .storybook, .movie, video")).to_have_count(0)
    if not friends:
        if slug in ("bride_party", "wedding_reception"):
            title = selected["title"][lang == "en"]
            lead = "Trân trọng kính mời quý khách đến dự" if lang == "vi" else "You are cordially invited to our"
            expect(page.locator(".greeting__lead")).to_have_text(lead)
            subject = page.locator(".greeting__event")
            expect(subject).to_have_text(title.lower() if lang == "vi" else title)
            expect(page.locator("#hero .hero__name, #hero .hero__eyebrow")).to_have_count(0)
            assert subject.evaluate("el => el.scrollWidth <= el.parentElement.clientWidth")
        else:
            expect(page.locator(".hero__name")).to_have_text(config["couple"])
            expect(page.locator(".greeting__lead")).to_have_count(0)
        page.locator(".hero__img").evaluate("img => img.decode()")
        scene = media.get("heroMobile") if width <= 700 else media["hero"]
        assert page.locator(".hero__img").evaluate("img => img.currentSrc") == urljoin(page.url, scene or media["hero"])
        if width == 390 and config["motion"]["enabled"]:
            assert page.locator(".hero__art").evaluate(
                "el => el.getAnimations().some(a => a.animationName === 'kenBurns' && a.playState === 'running')"
            )
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    # Finish decorative transitions before jumping to off-screen controls.
    page.add_style_tag(content="* { animation: none !important; transition:none !important }")
    page.locator("#dock a[href='#events']").click()
    actions = page.locator(".event-tools > *")
    expect(actions).to_have_count(3)
    if selected.get("googleMaps"):
        expect(actions.first).to_have_attribute("href", selected["googleMaps"])
    calendar = urlsplit(actions.last.get_attribute("href"))
    assert calendar.hostname == "calendar.google.com"
    assert selected["address"] in parse_qs(calendar.query)["location"][0]
    assert actions.evaluate_all("els => new Set(els.map(e=>e.offsetTop)).size === 1")
    page.evaluate("""Object.defineProperty(navigator,'clipboard',{value:{
        writeText:async text=>{window.copied=text}
    }})""")
    click_centered(page.locator("[data-copy]"))
    assert page.evaluate("window.copied") == selected["address"]
    if config["sections"].get("dress"):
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
        click_centered(page.locator('#album [data-step="1"]'))
        expect(page.locator('[data-photo="1"]')).to_have_attribute("data-depth", "0")
        click_centered(page.locator('[data-slide="0"]'))
        expect(page.locator('[data-photo="0"]')).to_have_attribute("data-depth", "0")
        click_centered(page.locator('[data-photo="0"]'))
        expect(page.locator("#viewer")).to_be_visible()
        page.keyboard.press("ArrowRight")
        expect(page.locator("#viewer p")).to_contain_text("2 / ")
        page.keyboard.press("Escape")
        expect(page.locator("#viewer")).not_to_be_visible()
        expect(page.locator('[data-slide="1"]')).to_have_attribute("aria-current", "true")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    print("Passed", slug, width, lang, flush=True)
    page.close()


with TemporaryDirectory() as temp:
    copytree(DIST, Path(temp) / PREFIX.strip("/"))
    handler = partial(SimpleHTTPRequestHandler, directory=temp)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
                for i, event in enumerate(MENU["events"]):
                    for width, lang in [(320 if i == 0 else 390, "vi"), (1366, "en")]:
                        origin = f"http://127.0.0.1:{server.server_port}"
                        check(browser, origin, width, lang, event)
                        if event["id"] in ("bride_party", "wedding_reception"):
                            check(browser, origin, width, lang, event, friends=True)
                browser.close()
        finally:
            server.shutdown()
