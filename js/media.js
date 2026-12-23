export function mediaUI({c,h,t,notify,reduced,photoAttrs=()=>'',portrait}){
  const m=c.media, photos=m.gallery, $=s=>document.querySelector(s);
  const count=photos.length;
  const gallery=c.sections.gallery && count>0;
  const title=t('Album ảnh','Photographs');
  const caption=i=>t(photos[i].caption) || t('Ảnh ','Photo ')+(i+1);
  const alt=i=>t(photos[i].alt)||caption(i);
  const previous=t('Ảnh trước','Previous photo'), next=t('Ảnh sau','Next photo');
  const html=gallery?`<section class="band" id="album" aria-labelledby="album-title">
    <h2 id="album-title" class="heading heading--script">${title}</h2>
    <div class="album-stage">
      <div class="album-track">${photos.map((p,i)=>`
        <button type="button" data-photo="${i}" tabindex="-1">
          <img ${photoAttrs(p.thumb||p.src)} src="${h(p.thumb||p.src)}" draggable="false" alt="${h(alt(i))}"
            style="object-position:${h(p.focus||'center')}" loading="lazy" decoding="async">
        </button>`).join('')}</div>
      ${count>1?`<button type="button" class="album-arrow" data-step="-1" aria-label="${previous}">‹</button>
        <button type="button" class="album-arrow" data-step="1" aria-label="${next}">›</button>`:''}
    </div>
    <p class="album-caption" aria-live="polite" aria-atomic="true"></p>
    ${count>1?`<div class="album-dots" role="group" aria-label="${t('Chọn ảnh','Choose a photo')}">${photos.map((_,i)=>
      `<button type="button" data-slide="${i}" aria-label="${t('Đến ảnh ','Go to photo ')}${i+1}"></button>`).join('')}</div>`:''}
  </section>`:'';

  const music=m.music?new Audio(m.music):null;
  const audioButton=music?'<button id="music" aria-pressed="false">♫</button>':'';
  function update(){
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
    if(gallery)wireAlbum();
    if(!music)return;
    music.loop=true;music.onplay=music.onpause=update;update();
    $('#music').onclick=()=>music.paused?play():music.pause();
  }
  function wireAlbum(){
    const album=$('#album'), track=$('.album-track');
    const cards=[...track.querySelectorAll('[data-photo]')];
    const dots=[...album.querySelectorAll('[data-slide]')];
    const dialog=$('#viewer'),img=$('#viewer img'),status=$('.album-caption');
    const labels=[previous,t('Trình chiếu','Slideshow'),next,t('Đóng','Close')];
    $('.controls').innerHTML=['←','▶','→','×'].map((icon,i)=>
      `<button type="button" aria-label="${labels[i]}">${icon}</button>`).join('');
    const [prev,auto,forward,close]=dialog.querySelectorAll('button');
    if(count===1)prev.hidden=auto.hidden=forward.hidden=true;
    let current=0,timer;
    function select(index){
      current=(index+count)%count;
      const half=Math.floor(count/2);
      const focusCard=track.contains(document.activeElement);
      cards.forEach((card,i)=>{
        // Use the nearest position in the circular stack, with no cloned images.
        const offset=(i-current+count+half)%count-half;
        const depth=Math.abs(offset);
        card.style.setProperty('--side',Math.sign(offset));
        card.style.zIndex=String(10-Math.min(depth,9));
        card.dataset.depth=Math.min(depth,4);
        card.tabIndex=depth===0?0:-1;
        card.toggleAttribute('inert',depth>3);
        if(dots[i])dots[i].setAttribute('aria-current',String(i===current));
      });
      if(focusCard)cards[current].focus({preventScroll:true});
      status.textContent=caption(current);
      const active=dots[current];
      if(active){
        const row=active.parentElement;
        row.scrollLeft=active.offsetLeft+(active.offsetWidth-row.clientWidth)/2;
      }
      if(dialog.open){
        const src=photos[current].src;
        if(src===m.cover&&portrait?.srcset){
          img.sizes=portrait.sizes;img.srcset=portrait.srcset;
        }else{
          img.removeAttribute('srcset');img.removeAttribute('sizes');
        }
        img.src=src;img.alt=alt(current);
        $('#viewer-label').textContent=(current+1)+' / '+count+'  ·  '+caption(current);
        if(!reduced)img.animate([{opacity:.25,transform:'scale(.99)'},{opacity:1,transform:'none'}],{duration:320});
      }
    }
    function stop(){
      clearInterval(timer);timer=null;auto.textContent='▶';auto.setAttribute('aria-pressed','false');
    }
    function step(dir){stop();select(current+dir)}
    function keys(e){
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();
        step(e.key==='ArrowRight'?1:-1);
        if(e.target.matches('[data-slide]'))dots[current].focus({preventScroll:true});
      }
    }
    // A horizontal drag navigates. Ordinary vertical gestures still scroll the invitation.
    function swipe(area){
      let start,suppress=false;
      area.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0){start=null;return}
        suppress=false;
        start=[e.clientX,e.clientY];
        e.target.setPointerCapture(e.pointerId);
      });
      area.addEventListener('pointercancel',()=>{start=null});
      area.addEventListener('pointerup',e=>{
        if(!start)return;
        const dx=e.clientX-start[0],dy=e.clientY-start[1];
        start=null;
        if(Math.abs(dx)>32 && Math.abs(dx)>1.3*Math.abs(dy)){
          suppress=true;
          step(-Math.sign(dx));
        }
      });
      area.addEventListener('click',e=>{
        if(suppress&&e.detail){e.preventDefault();e.stopPropagation()}
        suppress=false;
      },true);
    }
    cards.forEach((card,i)=>card.onclick=()=>{
      if(i!==current){select(i);return}
      dialog.showModal();
      document.body.classList.add('viewing');
      select(i);
    });
    dots.forEach((dot,i)=>dot.onclick=()=>select(i));
    album.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>step(Number(b.dataset.step)));
    album.onkeydown=dialog.onkeydown=keys;
    img.draggable=false;
    if(count>1){swipe(track);swipe(img)}
    prev.onclick=()=>step(-1);forward.onclick=()=>step(1);close.onclick=()=>dialog.close();
    dialog.onclose=()=>{
      stop();document.body.classList.remove('viewing');
      cards[current].focus({preventScroll:true});
    };
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
    auto.onclick=()=>{
      if(timer)return stop();
      timer=setInterval(()=>select(current+1),Math.max(2,m.slideSeconds||5)*1000);
      auto.textContent='Ⅱ';auto.setAttribute('aria-pressed','true');
    };
    select(0);
  }
  return {html,audioButton,wire,start:skip=>{if(!skip&&music&&m.playOnOpen)play()}};
}
