export function mediaUI({c,h,t,notify,reduced}){
  const m=c.media, photos=m.gallery, $=s=>document.querySelector(s);
  const gallery=c.sections.gallery&&photos.length;
  const film=c.sections.film&&m.film;
  const html=(gallery?`<section class="band" id="album">
    <p class="kicker">${t('Album ảnh','Photographs')}</p><h2 class="heading heading--script">${t('Những khoảnh khắc','Little moments')}</h2>
    <div class="photos">${photos.map((p,i)=>`<button data-photo="${i}" data-reveal="wipe">
    <img src="${h(p.thumb||p.src)}" alt="${h(t(p.caption))}" style="object-position:${h(p.focus||'center')}" loading="lazy" decoding="async">
    <span>0${i+1}  /  ${h(t(p.caption))}</span></button>`).join('')}</div></section>`:'')+
    (film?`<section class="band movie"><p class="kicker">${t('Phim cưới','Our film')}</p>
    <video controls playsinline preload="none" data-reveal="wipe" poster="${h(m.poster)}" src="${h(m.film)}"></video></section>`:'');
  const music=m.music?new Audio(m.music):null;
  const audioButton=music?'<button id="music" aria-pressed="false">♫</button>':'';
  let resume=false;
  function update(){
    if(!music)return;
    $('#music').setAttribute('aria-pressed',String(!music.paused));
    $('#music').title=music.paused?t('Bật nhạc','Play music'):t('Tắt nhạc','Pause music');
    $('#music').setAttribute('aria-label',$('#music').title);
  }
  async function play(){
    try{
      music.volume=0;await music.play();
      const start=performance.now();
      function fade(now){
        const p=Math.min(1,(now-start)/1600);
        music.volume=m.volume*Math.max(0,p);
        if(!music.paused&&p<1)requestAnimationFrame(fade);
      }
      requestAnimationFrame(fade);
    }catch{notify(t('Chạm ♫ để thử lại','Tap ♫ to try again'))}
  }
  function wire(){
    if(gallery)wireViewer();
    if(!music)return;
    music.loop=true;music.onplay=music.onpause=update;update();
    const video=$('video');
    $('#music').onclick=()=>{
      if(!music.paused){music.pause();return}
      resume=false;video?.pause();play();
    };
    if(video){
      video.onplay=()=>{resume=!music.paused;music.pause()};
      video.onpause=()=>{if(resume)play();resume=false};
    }
  }
  function wireViewer(){
    const dialog=$('#viewer'),img=$('#viewer img');
    const labels=[t('Trước','Previous'),t('Trình chiếu','Slideshow'),t('Sau','Next'),t('Đóng','Close')];
    $('.controls').innerHTML=['←','▶','→','×'].map((icon,i)=>`<button aria-label="${labels[i]}">${icon}</button>`).join('');
    const [prev,auto,next,close]=dialog.querySelectorAll('button');
    let i=0,timer,x;
    function show(index){
      i=(index+photos.length)%photos.length;
      const p=photos[i];
      img.src=p.src;img.alt=t(p.caption);
      $('#viewer p').textContent=(i+1)+' / '+photos.length+'  ·  '+img.alt;
      if(!reduced)img.animate([{opacity:.15,transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}],{duration:420});
    }
    function stop(){clearInterval(timer);timer=null;auto.textContent='▶';auto.setAttribute('aria-pressed','false')}
    document.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>{
      show(+b.dataset.photo);dialog.showModal();document.body.classList.add('viewing');
    });
    prev.onclick=()=>show(i-1);next.onclick=()=>show(i+1);close.onclick=()=>dialog.close();
    dialog.onclose=()=>{stop();document.body.classList.remove('viewing')};
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
    auto.onclick=()=>{
      if(timer)return stop();
      timer=setInterval(next.onclick,Math.max(2,m.slideSeconds)*1000);
      auto.textContent='Ⅱ';auto.setAttribute('aria-pressed','true');
    };
    dialog.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()};
    img.ontouchstart=e=>{x=e.touches.length===1?e.touches[0].clientX:null};
    img.ontouchend=e=>{
      if(x===null||e.touches.length)return;
      const dx=e.changedTouches[0].clientX-x;
      if(Math.abs(dx)>45)show(i-Math.sign(dx));
    };
  }
  return {html,audioButton,wire,start:skip=>{if(!skip&&music&&m.playOnOpen)play()}};
}
