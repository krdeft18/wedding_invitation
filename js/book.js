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
    for (const group of [$('.coverNames'),$('.hero__names')]) {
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
    // Reuse the actual envelope artwork, including its flap, seal and shimmer.
    const intro=gate.cloneNode(true);
    intro.id='intro';
    for(const element of intro.querySelectorAll('[id]')) element.id='intro-'+element.id;
    for(const element of intro.querySelectorAll('[fill^="url(#"],[filter^="url(#"]')){
      for(const attr of ['fill','filter']){
        const value=element.getAttribute(attr);
        if(value) element.setAttribute(attr,value.replace('url(#','url(#intro-'));
      }
    }
    const picture=intro.querySelector('img');
    picture.removeAttribute('srcset');
    picture.removeAttribute('sizes');
    picture.src=c.intro.photo;
    intro.querySelector('.gate__sub').remove();
    intro.querySelector('.gate__eyebrow').remove();
    const message=document.createElement('h1');
    message.className='invitation-message';
    message.setAttribute('data-gate-item','');
    const subject=t(featured.title).toLocaleLowerCase(document.documentElement.lang);
    message.innerHTML='<span>'+h(t(c.intro.lead))+'</span> <em>'+h(subject)+'</em>';
    intro.querySelector('.coverNames').replaceWith(message);
    const cue=t('Xem thiệp','View invitation');
    intro.querySelector('#intro-cue').textContent=cue;
    intro.querySelector('.seal').setAttribute('aria-label',cue);
    const curtains=$('#stage').cloneNode(true);
    curtains.id='intro-stage';
    gate.inert=true;
    gate.before(intro,curtains);
  }
  fit();
  document.fonts.ready.then(fit);
  document.fonts.addEventListener('loadingdone',fit);
  window.addEventListener('resize',fit);
}
