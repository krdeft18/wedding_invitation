export function opening({c,h,t,featured,portrait,time}){
  const $=s=>document.querySelector(s);
  const date=new Intl.DateTimeFormat('en-GB',{timeZone:c.timezone,day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(featured.start));
  const root=document.documentElement;
  const m=c.media;
  const photo=$('.portrait');
  // The full-bleed 3:2 portrait is sized by height on phones. The browser
  // multiplies this width by devicePixelRatio when choosing a JPEG.
  if(portrait.srcset){
    photo.sizes=portrait.sizes;
    photo.srcset=portrait.srcset;
  }
  photo.src=m.cover||m.hero;
  root.style.setProperty('--portrait',m.coverFocus||'50% 50%');
  root.style.setProperty('--mobile-portrait',m.coverMobileFocus||m.coverFocus||'50% 50%');
  $('.gate__eyebrow').textContent=t(featured.title);
  $('.coverNames').innerHTML=c.couple.map(n=>'<span>'+h(n)+'</span>').join('<em>&amp;</em>');
  $('.gate__sub').textContent=date.replaceAll('/',' · ')+'   —   '+time(featured.start);
  $('#cue').textContent=t('Mở thiệp','Open invitation');
  $('#seal').setAttribute('aria-label',$('#cue').textContent);
  // Keep the same type size on both lines, even before the web fonts arrive.
  function fit(){
    for (const group of [$('.coverNames'),$('.hero__names'),$('.friend-subject')]) {
      if (!group) continue;
      const lines = [...group.querySelectorAll('span:not(.hero__amp)')];
      lines.forEach(line=>line.style.removeProperty('font-size'));
      const width = Math.max(...lines.map(line=>line.scrollWidth));
      const limit = group.clientWidth * .96;
      if (width > limit && limit) {
        const size = parseFloat(getComputedStyle(lines[0]).fontSize)*limit/width;
        lines.forEach(line=>line.style.fontSize=size+'px');
      }
    }
  }
  if(c.intro){
    const gate=$('#gate');
    // Place the names on the tap-through portrait. Only the dated card has a seal.
    const intro=document.createElement('div');
    intro.id='intro';
    intro.className='gate';
    intro.innerHTML=`
      <img class="portrait" alt="" fetchpriority="high">
      <div class="veil"></div><div class="frame"></div>
      <div class="gate__paper">
        <button type="button" class="intro-next">${t('Chạm để xem thiệp','Tap to view invitation')}
          <svg aria-hidden="true" viewBox="0 0 40 12" fill="none" stroke="currentColor">
            <path d="M0 6h38m-7-5 7 5-7 5"/>
          </svg>
        </button>
      </div>`;
    intro.querySelector('img').src=c.intro.photo;
    const message=document.createElement('h1');
    message.className='friend-message';
    message.setAttribute('data-gate-item','');
    const subject=root.lang==='vi'?t(featured.title).toLocaleLowerCase('vi'):t(featured.title);
    message.innerHTML=`
      <span class="friend-lead">${h(t(c.intro.lead))}</span>
      <span class="friend-join">${t('đến dự','for our')}</span>
      <span class="friend-subject"><span>${h(subject)}</span></span>
      <span class="friend-family">${t('cùng gia đình chúng tôi','as we celebrate with our families')}</span>`;
    const names=$('.coverNames');
    names.replaceWith(message);
    intro.querySelector('.intro-next').before($('.emblem').cloneNode(true),$('.gate__eyebrow'),names);
    gate.inert=true;
    gate.before(intro);
  }
  fit();
  document.fonts.ready.then(fit);
  document.fonts.addEventListener('loadingdone',fit);
  window.addEventListener('resize',fit);
}
