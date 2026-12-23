export function opening({c,h,t,featured,portrait}){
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
  $('.gate__eyebrow').textContent=t('Thiệp mời lễ cưới','A wedding invitation');
  $('.coverNames').innerHTML=c.couple.map(n=>'<span>'+h(n)+'</span>').join('<em>&amp;</em>');
  $('.gate__sub').textContent=date.replaceAll('/','   ·   ');
  $('.vow').textContent=t(c.dedication||'');
  $('#cue').textContent=t('Mở thiệp','Open invitation');
  $('#seal').setAttribute('aria-label',$('#cue').textContent);
  // Keep the same type size on both lines, even before the web fonts arrive.
  function fit(){
    for (const group of [$('.coverNames'),$('.hero__names')]) {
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
  fit();
  document.fonts.ready.then(fit);
  document.fonts.addEventListener('loadingdone',fit);
  window.addEventListener('resize',fit);
}
