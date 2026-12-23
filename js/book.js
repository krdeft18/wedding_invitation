export function opening({c,h,t,featured}){
  const $=s=>document.querySelector(s);
  const date=new Intl.DateTimeFormat('en-GB',{timeZone:c.timezone,day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(featured.start));
  const root=document.documentElement;
  const m=c.media;
  $('.portrait').src=m.cover||m.hero;
  root.style.setProperty('--portrait',m.coverFocus||'50% 50%');
  root.style.setProperty('--mobile-portrait',m.coverMobileFocus||m.coverFocus||'50% 50%');
  $('.gate__eyebrow').textContent=t('Thiệp mời lễ cưới','A wedding invitation');
  $('.coverNames').innerHTML=c.couple.map(n=>'<span>'+h(n)+'</span>').join('<em>&amp;</em>');
  $('.gate__sub').textContent=date.replaceAll('/','   ·   ');
  $('.vow').textContent=t(c.dedication||'');
  $('#cue').textContent=t('Mở thiệp','Open invitation');
  $('#seal').setAttribute('aria-label',$('#cue').textContent);
  function fit(){
    const box=$('.coverNames');
    if(!box.clientWidth)return;
    box.style.fontSize='';
    const required=box.scrollWidth;
    if(required>box.clientWidth)box.style.fontSize=(parseFloat(getComputedStyle(box).fontSize)*box.clientWidth/required*.96)+'px';
  }
  fit();document.fonts.ready.then(fit);window.addEventListener('resize',fit);
}

export function story({c,t,h}){
  const pages=c.memories;
  if(!pages?.length)return `<section class="band storybook"><img src="${h(c.media.portrait)}" alt=""><div><p class="kicker">${t('Chuyện chúng mình','Our story')}</p>${c.story.map(x=>'<p>'+h(t(x))+'</p>').join('')}</div></section>`;
  return `<section class="band storybook" id="book" data-reveal>
    <div class="print"><img class="memory" loading="lazy" alt=""><span></span></div>
    <div class="proseBook"><p class="kicker">${t('Chuyện chúng mình','Our story')}</p>
    <div class="passage" aria-live="polite"><h2 class="heading"></h2><p></p></div>
    <div class="chapters">${pages.map((p,i)=>`<button data-turn="${i}" aria-pressed="false" aria-label="${h(p.year)} · ${h(t(p.title))}">${h(p.year)}</button>`).join('')}</div>
    </div></section>`;
}

export function bindBook({c,t,reduced}){
  const book=document.querySelector('#book');
  if(!book)return;
  const img=book.querySelector('img'),buttons=book.querySelectorAll('button');
  function turn(index){
    const p=c.memories[index];
    img.src=p.image;img.style.objectPosition=p.focus||'center';img.alt=t(p.title);
    book.querySelector('.print span').textContent=p.year;
    book.querySelector('h2').textContent=t(p.title);
    book.querySelector('.passage p').textContent=t(p.text);
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    if(!reduced){
      img.animate([{opacity:.4,transform:'scale(1.025)'},{opacity:1,transform:'none'}],{duration:750});
      book.querySelector('.passage').animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:500});
    }
  }
  buttons.forEach((button,i)=>button.onclick=()=>turn(i));turn(0);
}
