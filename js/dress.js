// All artwork is inline so the fabric and accessories can share one colour.
const dressNames = {
  '#eee3cd': ['Kem champagne', 'Champagne'],
  '#b7bda6': ['Xanh xô thơm', 'Sage'],
  '#8e997d': ['Xanh ô liu', 'Olive'],
  '#927664': ['Nâu hạt dẻ', 'Chestnut'],
  '#513e39': ['Nâu espresso', 'Espresso']
};

function wardrobeArt() {
  return `<svg viewBox="0 0 500 384" class="attire-art" aria-hidden="true" fill="none"
      stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient id="dc-silk" x2="100%" y2="7%">
        <stop stop-color="#241b17" stop-opacity=".32"/>
        <stop offset=".1" stop-color="white" stop-opacity=".32"/>
        <stop offset=".24" stop-color="#201408" stop-opacity=".15"/>
        <stop offset=".32" stop-color="white" stop-opacity=".46"/>
        <stop offset=".47" stop-color="#130d00" stop-opacity=".24"/>
        <stop offset=".69" stop-color="white" stop-opacity=".34"/>
        <stop offset=".87" stop-color="#160e00" stop-opacity=".23"/>
        <stop offset="1" stop-color="white" stop-opacity=".22"/>
      </linearGradient>
      <linearGradient id="dc-coat">
        <stop stop-color="#14221f"/><stop offset=".22" stop-color="#394641"/>
        <stop offset=".46" stop-color="#263430"/><stop offset=".8" stop-color="#172320"/>
        <stop offset="1" stop-color="#334039"/>
      </linearGradient>
      <linearGradient id="dc-metal" x2="90%" y2="40%">
        <stop stop-color="#956936"/><stop offset=".42" stop-color="#ffe29a"/>
        <stop offset=".7" stop-color="#9c6b2f"/><stop offset="1" stop-color="#efc977"/>
      </linearGradient>
      <radialGradient id="dc-shadow">
        <stop stop-color="#49341e" stop-opacity=".26"/><stop offset="1" stop-color="#49341e" stop-opacity="0"/>
      </radialGradient>
      <path id="dc-skirt" d="M-25 103Q-45 122-48 164C-54 224-79 288-110 343Q-96 352-79 348Q-60 357-36 353Q-15 359 14 353Q38 359 59 350Q89 352 104 343C66 283 52 218 47 165Q44 124 25 103Z"/>
      <g id="dc-hook" stroke="#997440" stroke-width="1.7">
        <path d="M-8 15A8 8 0 1 1 5 21Q0 24 0 32L-62 58Q-67 62-59 62H59Q67 62 62 58L0 32"/>
        <path d="M-4 33H4M-2 29H2" stroke-width="3"/>
      </g>
      <g id="dc-gown" stroke="#493621" stroke-opacity=".59">
        <ellipse cy="352" rx="125" ry="10" fill="url(#dc-shadow)" stroke="none"/>
        <use href="#dc-hook"/>
        <path d="M-34 73L-34 47M34 47V73" stroke="currentColor" stroke-width="4"/>
        <path d="M-36 71V47M36 47V71" stroke-width=".9"/>
        <use href="#dc-skirt" fill="currentColor"/>
        <use href="#dc-skirt" fill="url(#dc-silk)"/>
        <g fill="#fff" fill-opacity=".24" stroke="none">
          <path d="M-16 116Q-46 167-79 348L-61 348Q-53 248-16 116"/>
          <path d="M7 116Q-12 207-11 353L12 352Q-4 198 7 116"/>
          <path d="M26 123Q38 194 63 324Q41 200 26 123"/>
        </g>
        <g stroke-opacity=".26" stroke-width="1" fill="#2c1609" fill-opacity=".1">
          <path d="M-23 119Q-45 224-84 345Q-52 228-23 119M-10 120Q-35 240-35 352Q-8 172-10 120"/>
          <path d="M15 129Q41 257 57 350Q23 248 15 129M22 119Q50 266 90 344Q56 255 22 119"/>
          <path d="M4 124Q-3 240 10 345" fill="none"/>
        </g>
        <path d="M-39 60Q-1 83 39 60Q44 73 35 85L25 110Q0 116-25 110L-35 85Q-44 73-39 60" fill="currentColor"/>
        <path d="M-39 60Q0 83 39 60Q45 76 33 87L25 110Q-21 103-39 60" fill="url(#dc-silk)"/>
        <path d="M-35 65Q-6 96 37 67Q-5 106-35 65M-35 84Q-7 103 32 83Q6 108-35 84" fill="white" fill-opacity=".25" stroke-opacity=".23"/>
        <path d="M-33 84Q-10 106 26 105M-25 109Q0 114 25 109" stroke-opacity=".45"/>
        <path d="M-25 108Q0 114 25 108" stroke="url(#dc-metal)" stroke-width="3"/>
        <path d="M-21 108Q-35 92-42 106Q-42 115-21 108Q-6 102-8 114Q-16 116-21 108L-40 153L-33 147Z" fill="currentColor"/>
        <circle cx="-21" cy="108" r="3.4" fill="url(#dc-metal)"/>
      </g>
      <g id="dc-bow" stroke="#393128" stroke-opacity=".55">
        <path d="M0 0Q-14-9-22-9Q-25 0-22 10Q-10 7 0 1Q16 9 22 9Q25 0 22-9Q13-8 0 0Z" fill="currentColor"/>
        <path d="M-18-3L-4 1L-15 4M17-3L3 1L15 3" stroke-width=".65"/>
        <rect x="-4" y="-5" width="8" height="11" rx="2" fill="currentColor"/>
      </g>
      <g id="dc-suit" stroke="#101d18" stroke-width="1.1">
        <ellipse cy="352" rx="91" ry="8" fill="url(#dc-shadow)" stroke="none"/>
        <use href="#dc-hook"/>
        <path d="M-43 155L-39 346H-6L0 209L7 346H41L44 155Z" fill="url(#dc-coat)"/>
        <path d="M-22 212L-25 342M23 212L26 342" stroke="#b9bda8" stroke-opacity=".3"/>
        <path d="M-65 60L-78 194L-53 197L-37 96L-45 204Q-15 211 0 187Q16 211 46 204L38 96L54 197L79 194L66 60L23 42H-23Z" fill="url(#dc-coat)"/>
        <path d="M-20 40H20L30 58L0 151L-29 58Z" fill="#fcf9ef"/>
        <path d="M-20 40L0 55L-17 69L-26 46ZM20 40L0 55L17 69L26 46Z" fill="#f5f0e6" stroke="#aa9e88"/>
        <path d="M0 58V143" stroke="#aaa18e" stroke-width=".7"/>
        <path d="M-22 40L-45 73L-30 73L-40 79L3 160ZM22 40L45 73L30 73L40 79L0 149Z" fill="#101e1c" stroke="#59625a"/>
        <path d="M-22 43L1 154L23 44" stroke="#faf2d2" stroke-opacity=".32"/>
        <use href="#dc-bow" y="56" transform="scale(.84 1)"/>
        <path d="M23 105L33 94L35 99L41 95L41 102" fill="currentColor"/>
        <path d="M21 106L43 102M-39 160L-17 162M18 162L40 160M-66 69L-72 183M66 69L72 183" stroke="#c5c1aa" stroke-width="1.3" stroke-opacity=".48"/>
        <path d="M-74 195L-55 197L-56 201L-74 199ZM74 195L55 197L56 201L74 199Z" fill="ivory"/>
        <circle cy="153" r="2.8" fill="url(#dc-metal)"/>
        <circle cy="78" r="1.3"/><circle cy="91" r="1.3"/><circle cy="104" r="1.3"/>
      </g>
      <g id="dc-details">
        <ellipse cx="253" cy="306" rx="185" ry="15" fill="url(#dc-shadow)"/>
        <g transform="translate(221 199) rotate(-9)" stroke="#80663c" stroke-width="2">
          <path d="M-66 5C-85-152 85-152 66 5" stroke-dasharray="1 3" stroke-width="4"/>
          <rect x="-108" width="216" height="106" rx="13" fill="currentColor"/>
          <rect x="-108" width="216" height="106" rx="13" fill="url(#dc-silk)"/>
          <path d="M-106 8L0 64L106 8" stroke="url(#dc-metal)" stroke-width="5"/>
          <rect x="-11" y="55" width="22" height="14" rx="3" fill="url(#dc-metal)"/>
        </g>
        <use href="#dc-bow" transform="translate(338 149) rotate(12) scale(3.25)"/>
      </g>
    </defs>
    <g stroke="#a58248" stroke-width=".95">
      <path d="M69 331V191a181 181 0 0 1 362 0v140" opacity=".56"/>
      <path d="M75 323V191a175 175 0 0 1 350 0v132" opacity=".37"/>
      <path d="M250 2l3 8-3 9-3-9Z" fill="#a58248"/>
      <path d="M45 186v22m-7-11h14m403 55v22m-7-11h14"/>
    </g>
    <g data-look="0" style="--distance:0"><use href="#dc-suit" x="333" y="16"/><use href="#dc-gown" x="161" y="16"/></g>
    <g data-look="1" style="--distance:1"><use href="#dc-gown" x="250" y="16"/></g>
    <g data-look="2" style="--distance:2"><use href="#dc-suit" x="250" y="16"/></g>
    <g data-look="3" style="--distance:3"><use href="#dc-details"/></g>
  </svg>`;
}

function dressButterfly() {
  return `<svg class="attire-moth" viewBox="0 0 100 90" aria-hidden="true" fill="#27342a" stroke="#3d3826" stroke-width="1.3">
    ${['','translate(100 0) scale(-1 1)'].map(transform=>`<g transform="${transform}">
      <g class="attire-wing">
        <path d="M50 51C45 25 2-9 3 13Q7 43 27 51C8 66 33 95 47 65Z"/>
        <path d="M47 49Q35 23 11 14Q14 42 47 49M46 52Q16 48 30 69Q40 77 46 52" fill="#dfac5c"/>
        <path d="M15 20L47 49L19 37M31 68L44 53L28 60M42 46L31 26" fill="none" stroke-width="1"/>
        <g fill="#fff5c9" stroke="none"><circle cx="8" cy="10" r="2"/><circle cx="17" cy="11" r="1.5"/><circle cx="14" cy="36" r="2"/><circle cx="33" cy="76" r="2"/></g>
      </g></g>`).join('')}
    <path d="M50 40Q49 30 42 25M50 40Q51 30 58 25" fill="none"/>
    <ellipse cx="50" cy="53" rx="2.5" ry="16"/>
  </svg>`;
}

export function dressGuide({c,t,h,reduced}) {
  if (!c.sections.dress) return {html:'',wire(){}};
  const shades = (c.palette || []).flatMap((color,i) => {
    if (typeof color !== 'string' || !/^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(color)) return [];
    const key = color.toLowerCase();
    const label = c.paletteNames?.[i] || dressNames[key] || color;
    return [{color:key, name:t(label)}];
  });
  const looks = [
    [t('Trang phục','Dress code'), t(c.dress)],
    [t('Dành cho nàng','For her'), t('Váy lụa mềm hoặc áo dài với gam màu bạn yêu thích.', 'A silk dress or an áo dài in your favourite shade.')],
    [t('Dành cho chàng','For him'), t('Suit tối màu, sơ mi sáng và một chiếc nơ cùng tông.', 'Pair a dark suit and a light shirt with a bow tie in your chosen shade.')],
    [t('Điểm nhấn','Finishing touches'), t('Chỉ một chiếc ví cầm tay hay nơ cổ cùng tông cũng đủ rồi.', 'A clutch or bow tie is all you need for a touch of colour.')]
  ];
  const first = Math.max(0,shades.findIndex(s=>s.color==='#8e997d'));
  const active = shades[first];
  const html = `<section id="dress" aria-label="${h(looks[0][0])}" style="--fabric:${active?.color || '#8e997d'}">
    <div class="attire-pin">
      <div class="attire-stage">
        <div class="attire-veil" aria-hidden="true"><span>${h(looks[0][0])}</span></div>
        <div class="attire-index" role="group" aria-label="${t('Chọn kiểu trang phục','Choose an outfit')}">
          ${looks.map(([title],i)=>`<button type="button" aria-label="${h(title)}" aria-pressed="${i===0}" data-page="${i}"></button>`).join('')}
        </div>
        <div class="attire-copy" aria-live="polite" aria-atomic="true">
          <h2>${h(looks[0][0])}</h2><p>${h(looks[0][1])}</p>
        </div>
        <div class="attire-plate">
          <button type="button" data-shift="-1" aria-label="${t('Mẫu trước','Previous look')}">←</button>
          <div class="attire-figure">${wardrobeArt()}${dressButterfly()}</div>
          <button type="button" data-shift="1" aria-label="${t('Mẫu sau','Next look')}">→</button>
        </div>
        ${active?`<div class="attire-picker">
          <p class="kicker">${t('Chạm để đổi màu','Tap to try a colour')}</p>
          <div class="attire-swatches" role="group" aria-label="${t('Bảng màu','Colour palette')}">
            ${shades.map(({color,name},i)=>`<button type="button" data-shade="${i}" aria-label="${h(name)}" aria-pressed="${i===first}" style="--sample:${color}"></button>`).join('')}
          </div>
          <output>${h(active.name)}</output>
        </div>`:''}
      </div>
    </div>
  </section>`;
  function wire() {
    const root = document.querySelector('#dress');
    const pin = root.querySelector('.attire-pin');
    const stage = root.querySelector('.attire-stage');
    const swatches = [...root.querySelectorAll('[data-shade]')];
    const pages = [...root.querySelectorAll('[data-page]')];
    const images = [...root.querySelectorAll('[data-look]')];
    let index = 0;
    function select(i) {
      root.style.setProperty('--fabric',shades[i].color);
      root.querySelector('output').textContent = shades[i].name;
      swatches.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    }
    swatches.forEach((b,i)=>{
      b.onclick=()=>select(i);
      b.onkeydown=e=>{
        if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        const next=(i+(e.key==='ArrowRight'?1:-1)+swatches.length)%swatches.length;
        swatches[next].focus({preventScroll:true});
        select(next);
      };
    });
    function show(i) {
      if (index === i) return;
      index=i;
      root.querySelector('h2').textContent=looks[i][0];
      root.querySelector('.attire-copy p').textContent=looks[i][1];
      images.forEach((g,j)=>g.style.setProperty('--distance',j-i));
      pages.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
      if (!reduced) root.querySelector('.attire-copy').animate(
        [{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:420});
    }
    // Keep ordinary page scrolling. No wheel or touch scrolling is intercepted.
    const travel=()=>root.offsetHeight-pin.offsetHeight;
    function go(i) {
      i=(i+looks.length)%looks.length;
      show(i);
      if (travel()>0) window.scrollTo({top:scrollY+root.getBoundingClientRect().top+
        travel()*i/(looks.length-1),behavior:'instant'});
    }
    pages.forEach((b,i)=>b.onclick=()=>go(i));
    root.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>go(index+Number(b.dataset.shift)));
    const plate = root.querySelector('.attire-plate');
    let start;
    plate.addEventListener('touchstart',e=>{
      start=e.touches.length===1 && !e.target.closest('button') ? e.touches[0] : null;
    },{passive:true});
    plate.addEventListener('touchend',e=>{
      if (!start) return;
      const end=e.changedTouches[0], dx=end.clientX-start.clientX;
      if (Math.abs(dx)>45 && Math.abs(dx)>1.5*Math.abs(end.clientY-start.clientY)) go(index+(dx<0?1:-1));
      start=null;
    },{passive:true});
    if (reduced || !window.IntersectionObserver || !window.ResizeObserver) {
      stage.classList.add('attire-open');
      return;
    }
    const sync=()=>{
      const length=travel();
      if (!length) return;
      const y=-root.getBoundingClientRect().top;
      if (y < -innerHeight || y>root.offsetHeight) return;
      show(Math.round(Math.min(1,Math.max(0,y/length))*(looks.length-1)));
    };
    let frame;
    function update() {
      if (!frame) frame=requestAnimationFrame(()=>{frame=null;sync()});
    }
    function size() {
      root.classList.toggle('attire-scroll',stage.offsetHeight<=innerHeight && innerHeight>=610);
      update();
    }
    new ResizeObserver(size).observe(stage);
    window.addEventListener('resize',size);
    window.addEventListener('scroll',update,{passive:true});
    size();
    const observer = new IntersectionObserver(entries=>{
      const visible=entries.some(e=>e.isIntersecting);
      stage.classList.toggle('attire-visible',visible);
      if (visible) stage.classList.add('attire-open');
    },{threshold:0.25});
    observer.observe(stage);
    stage.addEventListener('focusin',()=>stage.classList.add('attire-open'));
  }
  return {html,wire};
}
