const utc = d => new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
const escapeICS = value => value.replace(/[\\,;]/g,'\\$&').replace(/\r?\n/g,'\\n');
function fold(line) {
  let bytes=0, output='';
  for(const c of line){
    const n=new TextEncoder().encode(c).length;
    if(bytes+n>75){output+='\r\n ';bytes=1}
    output+=c;bytes+=n;
  }
  return output;
}

export function eventUI({c,t,h,date,time,names,notify}) {
  const maps = e => 'https://www.google.com/maps/dir/?api=1&destination='+e.lat+','+e.lng;
  const location = e => e.venue+', '+e.address;
  const link = (href,label) => '<a target="_blank" rel="noopener" href="'+h(href)+'">'+label+'</a>';
  function calendar(e){
    const title=names+' · '+t(e.title);
    const dates=utc(e.start)+'/'+utc(e.end);
    const details=t(e.notes)+'\n'+maps(e);
    const google='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',dates,text:title,location:location(e),details,ctz:c.timezone});
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Cinema Wedding//EN','BEGIN:VEVENT',
      'UID:'+encodeURIComponent(names)+'-'+e.id+'@'+window.location.hostname,
      'DTSTAMP:'+utc(Date.now()),'DTSTART:'+utc(e.start),'DTEND:'+utc(e.end),
      'SUMMARY:'+escapeICS(title),'LOCATION:'+escapeICS(location(e)),'DESCRIPTION:'+escapeICS(details),
      'BEGIN:VALARM','TRIGGER:-PT1H','ACTION:DISPLAY','DESCRIPTION:Wedding','END:VALARM','END:VEVENT','END:VCALENDAR'];
    const url=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
    return `<details><summary>${t('Thêm vào lịch','Add to calendar')}</summary><div class="actions">${link(google,'Google Calendar')}<a href="${url}" download="${e.id}.ics">Apple / Outlook (.ics)</a></div></details>`;
  }
  function card(e,i){
    return `<article id="event-${e.id}" class="event" data-reveal>
    <div class="plate" data-reveal="wipe"><img loading="lazy" data-parallax="0.09" src="${h(e.image)}" alt="${h(e.venue)}"></div>
    <div><p class="kicker">0${i+1} / ${h(t(e.title))}</p>
    <h3 class="heading">${date(e.start)}</h3>
    <p>${time(e.start)} – ${time(e.end)} · ${c.timezone==='Asia/Ho_Chi_Minh'?'GMT+7':h(c.timezone)}</p>
    <i>${h(t(e.lunar))}</i>
    <h4>${h(e.venue)}</h4>${h(e.address)}<p>${h(t(e.notes))}</p>
    <div class="actions">
    ${link(maps(e),t('Chỉ đường','Directions'))}
    ${link(e.googleMaps||'https://www.google.com/maps/search/?api=1&query='+e.lat+','+e.lng,'Google Maps')}
    ${link('https://maps.apple.com/place?coordinate='+e.lat+','+e.lng,'Apple Maps')}
    <button data-copy="${i}">${t('Sao chép địa chỉ','Copy address')}</button></div>
    ${calendar(e)}
    </div></article>`;
  }
  const {phone,zalo,name}=c.contact;
  const contacts=(phone||zalo)?`<div class="actions">${h(name)} ${phone?'<a href="tel:'+h(phone)+'">'+t('Gọi','Call')+' '+h(phone)+'</a>':''} ${zalo?link('https://zalo.me/'+encodeURIComponent(zalo),'Zalo'):''}</div>`:'';
  const html=`<section class="band" id="events"><p class="kicker">${t('Ngày chung đôi','Join us')}</p><h2 class="heading heading--script">${t('Thời gian & địa điểm','When & where')}</h2>
    ${c.events.map(card).join('')}${contacts}
    <button class="btn" id="print">${t('In / Lưu lịch trình PDF','Print / Save PDF')}</button></section>
    <section class="band" id="schedule"><h2 class="heading">${t('Lịch trình','Order of events')}</h2>
    <ol id="timeline" class="timeline"><li aria-hidden="true" class="timeline__track"><span id="timelineFill" class="timeline__fill"></span></li>
    ${c.events.map(e=>`<li class="day">${h(t(e.title))} · ${date(e.start)}</li>`+e.schedule.map(([clock,vi,en])=>`<li class="timeline__item" data-reveal><span class="timeline__dot"></span><time>${h(clock)}</time><h3>${h(t(vi,en))}</h3></li>`).join('')).join('')}</ol></section>`;
  function wire(){
    document.querySelector('#print').onclick=()=>window.print();
    document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
      const value=location(c.events[b.dataset.copy]);
      try{await navigator.clipboard.writeText(value);notify(t('Đã sao chép','Copied'))}
      catch{prompt(t('Sao chép địa chỉ','Copy address'),value)}
    });
  }
  return {html,wire};
}

export function countdown({c,t,date,time,reduced,featured}){
  const nodes=document.querySelectorAll('[data-unit]');
  const title=document.querySelector('.countdown h2'),label=document.querySelector('.countdown .kicker');
  let previous;
  function tick(){
    const now=Date.now();
    // Count down to the date on the cover. Later events can take over after it ends.
    const e=Date.parse(featured.end)>now ? featured : c.events.find(x=>Date.parse(x.end)>now);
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
