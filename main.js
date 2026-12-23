import {normalizeEvents} from './js/config.js';
import {opening,story,bindBook} from './js/book.js';
import {animate} from './js/motion.js';
import {eventUI,countdown} from './js/events.js';
import {mediaUI} from './js/media.js';
import {preview,bindPreview} from './js/preview.js';

const $=s=>document.querySelector(s);
const h=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let pending;
function notify(text){
  $('#notice').textContent=text;clearTimeout(pending);
  pending=setTimeout(()=>$('#notice').textContent='',2800);
}
async function init(){
  const res=await fetch('./wedding.json',{cache:'no-cache'});
  if(!res.ok)throw Error(res.status);
  const c=await res.json();
  const vi=(new URLSearchParams(location.search).get('lang')||c.language)==='vi';
  const t=(a,b)=>Array.isArray(a)?a[vi?0:1]:(vi?a:b??a);
  const root=document.documentElement;
  root.lang=t('vi','en');
  const format=opts=>new Intl.DateTimeFormat(t('vi-VN','en-GB'),{timeZone:c.timezone,...opts});
  const day=format({dateStyle:'full'}),hour=format({hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const date=v=>day.format(new Date(v)),time=v=>hour.format(new Date(v));
  const featured = normalizeEvents(c);
  const names=c.couple.join(' & '),m=c.media,s=c.sections;
  const reduced=!c.motion.enabled||matchMedia('(prefers-reduced-motion:reduce)').matches;
  root.classList.toggle('still',reduced);
  Object.entries(c.theme).forEach(([key,value])=>root.style.setProperty('--'+key,value));
  root.style.setProperty('--zoom',c.motion.zoomSeconds+'s');
  root.style.setProperty('--reveal',c.motion.revealSeconds+'s');
  $('.grain').hidden=!c.motion.grain;
  document.title=names+' · '+t('Thiệp cưới','Wedding invitation');
  $('meta[name=description]').content=document.title+' · '+date(featured.start);
  $('meta[name=theme-color]').content=c.theme.cream;
  $('#language').textContent=t('EN','VI');$('#language').href=t('?lang=en','?lang=vi');
  $('#skip').textContent=t('Xem địa điểm ↓','Skip to venues ↓');
  $('.seal__monogram').textContent=c.monogram;
  const hero=$('.hero__img'),picture=document.createElement('picture');
  hero.before(picture);
  if(m.heroMobile){
    const src=document.createElement('source');
    src.media='(max-width: 700px)';src.srcset=m.heroMobile;picture.append(src);
  }
  picture.append(hero);hero.src=m.hero;hero.style.objectPosition=m.focus;
  $('.hero__eyebrow').textContent=t('Chúng mình cưới','We’re getting married');
  document.querySelectorAll('.hero__name').forEach((n,i)=>{
    n.textContent=c.couple[i];n.style.setProperty('--len',Math.max(5,n.textContent.length));
  });
  $('.hero__hint').lastChild.textContent=t('Cuộn xuống','Scroll');
  document.querySelectorAll('.clock__label').forEach((n,i)=>n.textContent=t(['Ngày','Giờ','Phút','Giây'][i],['Days','Hours','Minutes','Seconds'][i]));
  const ctx={c,t,h,date,time,names,notify,reduced,featured};
  opening(ctx);
  const events=eventUI(ctx),media=mediaUI(ctx);
  const band=(title,body)=>`<section class="band" data-reveal><p class="kicker">${title}</p>${body}</section>`;
  $('#content').innerHTML=
    (s.families?band(t('Hai gia đình','Our families'),`<div class="families">${c.families.map(f=>`<div><h3>${h(t(f.side))}</h3>${f.parents.map(h).join('<br>')}<p><i>${h(f.city)}</i></p></div>`).join('')}</div>`):'')+
    (s.story?story(ctx):'')+
    events.html+
    (s.dress?band(t('Trang phục','Dress code'),`<h2 class="heading">${h(t(c.dress))}</h2><div class="colors">${c.palette.map(color=>'<i style="background:'+h(color)+'"></i>').join('')}</div>`):'')+
    media.html+
    (s.gift?band(t('Quà cưới','Wedding gifts'),'<h2 class="heading">'+h(t(c.gift))+'</h2>'):'')+
    preview(ctx)+`<footer class="band"><img class="endpaper" loading="lazy" alt="" src="${h(m.cover||m.hero)}"><p class="kicker">${t('Chân thành cảm ơn','With love')}</p><div class="heading heading--script">${h(names)}</div><i>${h(t(c.dedication||""))}</i></footer>`;
  $('#dock').innerHTML=media.audioButton+`<a href="#events">${t('Địa điểm','Venues')}</a><a href="#schedule">${t('Lịch trình','Schedule')}</a>${s.gallery&&m.gallery.length?'<a href="#album">Album</a>':''}<a href="#hero" aria-label="${t('Đầu trang','Top')}">↑</a>`;
  bindBook(ctx);events.wire();media.wire();bindPreview(ctx);countdown(ctx);
  animate(c.motion,reduced,skip=>{$('#skip').hidden=true;media.start(skip)});
}
init().catch(err=>{
  console.error(err);
  $('#gate').textContent='Check wedding.json and run via HTTP · '+err.message;
});
