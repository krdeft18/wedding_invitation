const utc = d => new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');

export function directory({c,t,h,names,time,format}){
  const date=format({day:'2-digit',month:'2-digit',year:'numeric'});
  const lang=new URLSearchParams(location.search).get('lang');
  const links=c.events.map(e=>{
    const params=new URLSearchParams();
    if(!c.directory) params.set('event',e.id);
    if(lang) params.set('lang',lang);
    const href=(c.directory?e.id+'/':'')+(params.size?'?'+params:'');
    return `<a href="${h(href)}">
      <span>${h(t(e.title))}</span>
      <time datetime="${h(e.start)}">${date.format(new Date(e.start)).replace(/\D+/g,' / ')} · ${time(e.start)}</time>
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none"><path d="M2 12h19m-7-7 7 7-7 7"/></svg>
    </a>`;
  }).join('');
  const page=document.createElement('main');
  page.className='directory';
  page.innerHTML=`<img aria-hidden="true" class="portrait" alt="" src="${h(c.media.cover)}">
    <div class="frame"></div>
    <div class="menu-paper">
      ${document.querySelector('.emblem').outerHTML}
      <p class="kicker">${t('Thiệp mời','Wedding invitation')}</p>
      <h1>${h(names)}</h1>
      <nav aria-label="${t('Chọn buổi lễ','Choose your invitation')}">${links}</nav>
    </div>`;
  page.style.setProperty('--portrait',c.media.coverFocus||'center');
  page.style.setProperty('--mobile-portrait',c.media.coverMobileFocus||'center');
  document.body.className='choosing';
  document.body.replaceChildren(document.querySelector('#language'),page);
}

export function eventUI({c,t,h,date,time,format,names,notify,featured:e}){
  const maps=e.googleMaps||'https://www.google.com/maps/search/?api=1&query='+e.lat+','+e.lng;
  const location=e.venue+', '+e.address;
  const note=e.notes?t(e.notes):'';
  const google='https://calendar.google.com/calendar/render?'+new URLSearchParams({
    action:'TEMPLATE',dates:utc(e.start)+'/'+utc(e.end),text:names+' · '+t(e.title),
    location,details:[note,maps].filter(Boolean).join('\n'),ctz:c.timezone
  });
  const stamp=new Date(e.start);
  const weekday=format({weekday:'long'}).format(stamp);
  const numeric=format({day:'2-digit',month:'2-digit',year:'numeric'}).format(stamp).replace(/\D+/g,'.');
  const icon=path=>`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55" aria-hidden="true">${path}</svg>`;
  const pin=icon('<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>');
  const copy=icon('<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2"/>');
  const calendar=icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-9 3v5m-2.5-2.5h5"/>');
  const {phone,zalo,name}=c.contact;
  const contacts=(phone||zalo)?`<div class="actions">${h(name)} ${phone?'<a href="tel:'+h(phone)+'">'+t('Gọi','Call')+' '+h(phone)+'</a>':''} ${zalo?'<a href="https://zalo.me/'+encodeURIComponent(zalo)+'" target="_blank" rel="noopener">Zalo</a>':''}</div>`:'';
  const html=`<section class="band" id="events" aria-labelledby="when">
    <h2 class="heading heading--script" id="when">${t('Thời gian &amp; Địa điểm','When &amp; where')}</h2>
    <article id="event-${e.id}" class="event" data-reveal>
      <div class="plate" data-reveal="wipe"><img loading="lazy" data-parallax="0.04" src="${h(e.image)}" alt=""></div>
      <div class="invitation">
        <span class="print-names">${h(names)}</span>
        <h3>${h(t(e.title))}</h3>
        <time class="moment" datetime="${h(e.start)}" aria-label="${h(date(e.start))} · ${time(e.start)}">
          <span><small>${weekday}</small><b>${numeric}</b></span>
          <span><small>${t('Bắt đầu','Starts at')}</small><b>${time(e.start)}</b></span>
        </time>
        <p class="lunar">${h(t(e.lunar))}</p>
        <div class="flourish" aria-hidden="true">✦</div>
        <h4>${h(e.venue)}</h4>
        <address>${h(e.address)}</address>
        ${note?'<p class="landmark">'+h(note)+'</p>':''}
        <div class="event-tools">
          <a href="${h(maps)}" target="_blank" rel="noopener">${pin}Google Maps</a>
          <button type="button" data-copy>${copy}${t('Sao chép địa chỉ','Copy address')}</button>
          <a href="${h(google)}" target="_blank" rel="noopener">${calendar}${t('Thêm vào lịch','Add to calendar')}</a>
        </div>
      </div>
    </article>
    ${contacts}
    <button id="print">${t('In thiệp / Lưu PDF','Print invitation / Save PDF')}</button>
  </section>`;
  function wire(){
    document.querySelector('#print').onclick=()=>window.print();
    document.querySelector('[data-copy]').onclick=async()=>{
      try{await navigator.clipboard.writeText(e.address);notify(t('Đã sao chép địa chỉ','Address copied'))}
      catch{prompt(t('Sao chép địa chỉ','Copy address'),e.address)}
    };
  }
  return {html,wire};
}

export function countdown({t,date,time,reduced,featured}){
  const nodes=document.querySelectorAll('[data-unit]');
  const title=document.querySelector('.countdown h2'),label=document.querySelector('.countdown .kicker');
  let previous;
  function tick(){
    const now=Date.now();
    const e=Date.parse(featured.end)>now ? featured : null;
    const active=e&&Date.parse(e.start)<=now;
    const status=e?e.id+active:'done';
    if(previous!==status){
      previous=status;
      label.textContent=e?t(e.title):t('Trọn đời','Always');
      title.textContent=e?(active?t('Đang diễn ra','Happening now'):date(e.start)+' · '+time(e.start)):t('Cảm ơn bạn đã chung vui','Thank you for celebrating with us');
      document.querySelector('#clock').hidden=!e||active;
    }
    if(!e||active)return;
    const s=Math.ceil((Date.parse(e.start)-now)/1000);
    const values=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
    nodes.forEach((n,i)=>{
      const v=String(values[i]).padStart(2,'0');
      if(n.textContent===v)return;
      n.textContent=v;
      if(!reduced){n.classList.remove('tick');void n.offsetWidth;n.classList.add('tick')}
    });
  }
  tick();setInterval(tick,1000);
}
