export function animate(motion, reduced, onOpen) {
  /* ---------------------------------------------------------------------------
     Petals: drifting rose petals in the ambient layer
     --------------------------------------------------------------------------- */
  function seedPetals() {
    var host = document.getElementById('petals');
    if (!host || reduced) return;
    var count = Math.round(motion.petals * (innerWidth < 700 ? 0.6 : 1));
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      p.className = 'petal';
      p.style.left = (Math.random() * 100).toFixed(2) + '%';
      p.style.setProperty('--w', (7 + Math.random() * 11).toFixed(1) + 'px');
      p.style.setProperty('--x', (Math.random() * 220 - 110).toFixed(0) + 'px');
      p.style.setProperty('--t', (13 + Math.random() * 16).toFixed(1) + 's');
      p.style.setProperty('--delay', (-Math.random() * 22).toFixed(1) + 's');
      p.style.setProperty('--o', (0.25 + Math.random() * 0.4).toFixed(2));
      frag.appendChild(p);
    }
    host.appendChild(frag);
  }

  /* ---------------------------------------------------------------------------
     Split headline text into per-character spans with staggered delays
     --------------------------------------------------------------------------- */
  function splitText(el, base, step, tracked) {
    var text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-label', text);
    for (var i = 0; i < text.length; i++) {
      var span = document.createElement('span');
      span.className = tracked ? 'ch ch--trk' : 'ch';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = text[i];
      span.style.setProperty('--cd', (base + i * step).toFixed(3) + 's');
      el.appendChild(span);
    }
  }

  function prepareHeroType() {
    var eyebrow = document.querySelector('[data-letters]');
    if (eyebrow) splitText(eyebrow, 0.85, 0.028, true);
  }

  /* ---------------------------------------------------------------------------
     The gate: envelope opens, curtains part
     --------------------------------------------------------------------------- */
  function revealEnvelope(){
    const intro=document.getElementById('intro');
    if(!intro || intro.classList.contains('is-opening')) return;
    const curtain=document.getElementById('intro-stage');
    const gate=document.getElementById('gate');
    const focusSeal=intro.contains(document.activeElement);
    intro.classList.add('is-opening');
    window.setTimeout(()=>{
      if(!intro.isConnected) return;
      intro.classList.add('is-done');
      curtain.classList.add('parting');
      gate.inert=false;
      intro.inert=true;
      if(focusSeal) document.getElementById('seal').focus({preventScroll:true});
      window.setTimeout(()=>{intro.remove();curtain.remove()}, reduced?0:1900);
    },reduced?0:1150);
  }

  function openGate(skip = false) {
    var gate = document.getElementById('gate');
    if (!gate || gate.classList.contains('is-opening')) return;

    skip = skip === true;
    document.getElementById('intro')?.remove();
    document.getElementById('intro-stage')?.remove();
    onOpen(skip);
    if (skip) document.body.classList.add('skip');
    gate.classList.add('is-opening');

    // The paper tears away first, then the stage takes over.
    window.setTimeout(function () {
      gate.classList.add('is-done');
      document.body.classList.remove('is-sealed');
      document.body.classList.add('is-open');
      window.scrollTo(0, 0);
      document.querySelector('main').inert=false;
      document.querySelector('#dock').hidden=false;
      if (skip) document.querySelector('#events').scrollIntoView();
      revealPass();
    }, reduced || skip ? 0 : 1150);

    // Once the curtains have finished travelling, retire the stage layer so it
    // stops sitting over the page and swallowing pointer events.
    window.setTimeout(function () {
      document.body.classList.add('stage-retired');
      var stage = document.getElementById('stage');
      if (stage) stage.style.display = 'none';
    }, reduced || skip ? 0 : 4400);
  }

  function wireGate() {
    var seal = document.getElementById('seal');
    var gate = document.getElementById('gate');
    if (!seal || !gate) return;
    const intro=document.getElementById('intro');
    intro?.addEventListener('click',revealEnvelope);
    gate.addEventListener('click', () => openGate());
    document.addEventListener('keydown', function (e) {
      if (e.target === document.body && document.body.classList.contains('is-sealed') &&
          (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        if(intro?.isConnected && !intro.inert) revealEnvelope();
        else openGate();
      }
    });
  }

  /* ---------------------------------------------------------------------------
     Scroll reveals

     Driven by geometry rather than IntersectionObserver. An earlier version
     observed the elements directly, which deadlocked the `wipe` variant: its
     resting state is clip-path: inset(0 0 100% 0), Chrome folds an element's
     own clip into its intersection rectangle, so a clipped element reports
     zero intersection and never earns the class that would unclip it.
     Measuring the layout box sidesteps that entirely, and it degrades to
     "everything visible" if anything here throws.
     --------------------------------------------------------------------------- */
  var revealQueue = [];

  function revealPass() {
    if (!revealQueue.length) return;
    var vh = window.innerHeight;
    var still = [];
    for (var i = 0; i < revealQueue.length; i++) {
      var el = revealQueue[i];
      var r = el.getBoundingClientRect();
      // visible once its top edge has risen above 94% of the viewport, or if
      // it straddles the viewport entirely (taller than the screen)
      if (r.top < vh * 0.94) {
        el.classList.add('in');
      } else {
        still.push(el);
      }
    }
    revealQueue = still;
  }

  function wireReveals() {
    var items = document.querySelectorAll('[data-reveal]');
    for (var i = 0; i < items.length; i++) revealQueue.push(items[i]);
    revealPass();
  }

  function wireScrollMotion() {
    var layers = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
    var queued = false;

    function frame() {
      queued = false;
      var vh = window.innerHeight;

      revealPass();
      if (reduced) return;

      layers.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom < -vh || rect.top > vh * 2) return;
        var depth = parseFloat(el.dataset.parallax) || 0.1;
        var offset = (rect.top + rect.height / 2 - vh / 2) * depth * motion.parallax;
        el.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)';
      });

    }

    function onScroll() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(frame);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    frame();
  }


  seedPetals();
  prepareHeroType();
  wireGate();
  document.querySelector('#skip').onclick=()=>openGate(true);
  wireReveals();
  if (reduced) revealQueue=[];
  wireScrollMotion();
}
