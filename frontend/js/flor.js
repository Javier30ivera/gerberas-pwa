/* ============================================================
   Gerbera 3D — motor de flor volumétrica con CSS 3D
   makeGerbera(opts) -> devuelve un elemento .gerbera-stage
   opts:
     palette: {base, mid, tip, edge, centerOuter, centerInner, centerDot, stem}
     size:    px (lado del cuadro). default 320
     detail:  'hero' | 'mid' | 'small'  (cantidad de pétalos)
     tilt:    grados de inclinación del tazón (default 42)
     spin:    true|false  giro idle lento
   ============================================================ */
(function () {
  if (document.getElementById('gerbera-css')) return init();
  const css = document.createElement('style');
  css.id = 'gerbera-css';
  css.textContent = `
  .gerbera-stage{position:relative;display:inline-block;perspective:900px;
    perspective-origin:50% 42%;}
  .gerbera-rotor{position:absolute;inset:0;transform-style:preserve-3d;
    transform:rotateX(var(--tilt,42deg)) rotateZ(var(--spin,0deg));}
  .gerbera-spin .gerbera-rotor{will-change:transform;animation:gbSpin var(--dur,26s) linear infinite;}
  @keyframes gbSpin{to{transform:rotateX(var(--tilt,42deg)) rotateZ(360deg);}}
  .gerbera-stage:hover .gerbera-rotor,.gerbera-stage.is-open .gerbera-rotor{
    --tilt:18deg;}
  .gb-petal{position:absolute;left:50%;top:50%;
    transform-origin:50% 100%;
    border-radius:50% 50% 46% 46% / 72% 72% 9% 9%;
    background:linear-gradient(to top,
      var(--base) 0%, var(--mid) 46%, var(--tip) 100%);
    box-shadow:inset 0 -10px 16px -9px rgba(120,30,50,.45),
               inset 0 16px 22px -12px rgba(255,255,255,.65);}
  .gb-petal::after{content:"";position:absolute;inset:0;
    border-radius:inherit;
    background:linear-gradient(105deg,transparent 38%,
      rgba(255,255,255,.42) 50%, transparent 62%);
    opacity:.0;transition:opacity .5s;}
  .gerbera-stage:hover .gb-petal::after{opacity:.7;}
  .gb-petal.vein::before{content:"";position:absolute;left:50%;top:14%;
    width:7%;height:74%;transform:translateX(-50%);border-radius:40%;
    background:linear-gradient(to top,var(--edge),transparent);opacity:.45;}
  .gb-disc{position:absolute;left:50%;top:50%;border-radius:50%;
    transform:translate(-50%,-50%) translateZ(var(--dz,10px));
    background:radial-gradient(circle at 42% 38%,
      var(--cInner) 0%, var(--cOuter) 58%, var(--cEdge,#0000) 100%);
    box-shadow:0 0 0 2px rgba(0,0,0,.06) inset,
               0 6px 18px -6px rgba(0,0,0,.35);}
  .gb-dot{position:absolute;border-radius:50%;
    background:radial-gradient(circle at 38% 32%,var(--dHi),var(--dLo));}
  .gerbera-rotor{transition:transform 1.1s cubic-bezier(.2,.8,.2,1);}
  /* ---- planta: tallo conectado por detrás de la flor + hoja ---- */
  .gb-plant{position:relative;display:inline-flex;flex-direction:column;
    align-items:center;}
  .gb-plant .gerbera-stage{position:relative;z-index:3;}
  .gb-stem{position:absolute;left:50%;z-index:1;transform-origin:top center;
    background:linear-gradient(90deg,#5f8157 0%,#8fb280 42%,#5e8056 100%);
    border-radius:2px;
    box-shadow:inset 1px 0 1.5px rgba(255,255,255,.4),
               0 8px 16px -8px rgba(60,90,50,.5);}
  .gb-leaf{position:absolute;left:50%;z-index:2;
    background:radial-gradient(130% 90% at 28% 26%,#a6c690,#76a06a 65%,#5d8456);
    box-shadow:inset 0 0 7px rgba(40,70,30,.35);}
  @media (prefers-reduced-motion: reduce){
    .gerbera-spin .gerbera-rotor{animation:none;}}
  `;
  document.head.appendChild(css);
  init();

  function init(){ window.makeGerbera = makeGerbera; window.makePlant = makePlant; window.revealStagger = revealStagger; }

  /* Entrada "plantado" a prueba de congelamiento: tween en JS puro (rAF),
     no depende de la línea de tiempo CSS. Red de seguridad: pase lo que pase,
     al final (o si rAF no corre) las flores quedan 100% visibles. */
  function revealStagger(els, opt){
    opt = opt || {};
    const dist = opt.dist!=null?opt.dist:26, scale = opt.scale!=null?opt.scale:0.66,
          dur = opt.dur||780, step = opt.step!=null?opt.step:80;
    els = [...els];
    const clear = el => { el.style.opacity=''; el.style.transform=''; };
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      els.forEach(clear); return;
    }
    if (typeof requestAnimationFrame !== 'function' || typeof performance === 'undefined'){
      els.forEach(clear); return;
    }
    const t0 = performance.now();
    els.forEach((el,i)=>{
      el.style.opacity='0';
      el.style.transform=`translateY(${dist}px) scale(${scale})`;
      const start = t0 + i*step;
      (function frame(now){
        const t = Math.min(1, Math.max(0, (now-start)/dur));
        const e = 1-Math.pow(1-t,3);
        el.style.opacity = String(e);
        el.style.transform = `translateY(${(dist*(1-e)).toFixed(2)}px) scale(${(scale+(1-scale)*e).toFixed(3)})`;
        if (t<1) requestAnimationFrame(frame); else clear(el);
      })(start);
    });
    // red de seguridad: si algo impide el tween, garantizar visibilidad
    setTimeout(()=>els.forEach(clear), dur + els.length*step + 400);
  }

  function makeGerbera(opts){
    opts = opts || {};
    const size = opts.size || 320;
    const P = opts.palette || PALETTES.coral;
    const detail = opts.detail || 'hero';
    const cfg = ({
      hero:  {rings:[[34,1.00,12,'vein'],[30,0.80,22,'vein'],[22,0.58,34,''],[14,0.40,46,'']], pw:0.085, disc:0.34, dots:88},
      mid:   {rings:[[26,1.00,14,''],[20,0.74,28,''],[12,0.46,42,'']], pw:0.10, disc:0.34, dots:42},
      small: {rings:[[18,1.00,16,''],[12,0.62,34,'']], pw:0.12, disc:0.36, dots:18},
    })[detail];

    const stage = document.createElement('div');
    stage.className = 'gerbera-stage' + (opts.spin ? ' gerbera-spin' : '');
    stage.style.width = size+'px';
    stage.style.height = size+'px';
    stage.style.setProperty('--tilt', (opts.tilt!=null?opts.tilt:42)+'deg');
    if (opts.dur) stage.style.setProperty('--dur', opts.dur+'s');

    const rotor = document.createElement('div');
    rotor.className = 'gerbera-rotor';
    setPalette(rotor, P);
    stage.appendChild(rotor);

    const R = size/2;
    const baseGap = R*0.13;           // hueco central donde nace el pétalo
    cfg.rings.forEach((ring, ri)=>{
      const [count, lenF, lift, mod] = ring;
      const len = R*lenF*0.80;
      const w   = size*cfg.pw*(1 - ri*0.10);
      const z   = ri*3;
      for(let i=0;i<count;i++){
        const a = (i/count)*360 + (ri%2?180/count:0);
        const p = document.createElement('div');
        p.className = 'gb-petal' + (mod?(' '+mod):'');
        p.style.width = w+'px';
        p.style.height = len+'px';
        p.style.marginLeft = (-w/2)+'px';
        p.style.marginTop = (-len)+'px';   // base del pétalo justo en el centro
        p.style.transform =
          `rotateZ(${a}deg) rotateX(${-lift}deg) translateY(${-baseGap}px) translateZ(${z}px)`;
        rotor.appendChild(p);
      }
    });

    // disco central domado, construido en anillos que sobresalen en Z
    const discD = size*cfg.disc;
    const discLayers = 4;
    for(let L=0; L<discLayers; L++){
      const d = discD*(1 - L*0.16);
      const disc = document.createElement('div');
      disc.className = 'gb-disc';
      disc.style.width = d+'px';
      disc.style.height = d+'px';
      disc.style.setProperty('--dz', (10 + L*5)+'px');
      disc.style.opacity = L===0?1:0;     // capas internas solo dan domo via dots
      rotor.appendChild(disc);
    }
    // florecillas del centro (textura punteada en espiral)
    const dl = document.createElement('div');
    dl.className = 'gb-disc';
    dl.style.width = discD+'px'; dl.style.height = discD+'px';
    dl.style.background = 'transparent'; dl.style.boxShadow='none';
    dl.style.setProperty('--dz','12px');
    rotor.appendChild(dl);
    const gold = 2.399963;
    for(let i=0;i<cfg.dots;i++){
      const r = (discD/2)*0.92*Math.sqrt(i/cfg.dots);
      const a = i*gold;
      const x = Math.cos(a)*r, y = Math.sin(a)*r;
      const ds = (discD/2)*0.11*(1 - r/(discD/2)*0.4);
      const dot = document.createElement('div');
      dot.className='gb-dot';
      dot.style.width=ds+'px'; dot.style.height=ds+'px';
      dot.style.left=`calc(50% + ${x}px - ${ds/2}px)`;
      dot.style.top=`calc(50% + ${y}px - ${ds/2}px)`;
      const zlift = 12 + (1 - r/(discD/2))*16;   // domo: centro sobresale
      dot.style.transform=`translateZ(${zlift}px)`;
      dl.appendChild(dot);
    }
    return stage;
  }

  /* makePlant: flor + tallo que nace por detrás del centro + hoja.
     El tallo se ancla al centro de la flor (no entra al rotor que gira),
     y la flor lo tapa arriba => se ven unidos. opts extra:
       stemLen: largo del tallo (px). default size*0.6
       leafSide: -1 | 1   bend: curvatura suave del tallo */
  function makePlant(opts){
    opts = opts || {};
    const size = opts.size || 160;
    const stemLen = opts.stemLen != null ? opts.stemLen : size*0.85;
    const sw = Math.max(2.4, size*0.020);
    const side = opts.leafSide != null ? opts.leafSide : (Math.random()>.5?1:-1);
    const bend = opts.bend != null ? opts.bend : (Math.random()*6-3);

    const plant = document.createElement('div');
    plant.className = 'gb-plant';
    plant.style.paddingBottom = (stemLen + (opts.labelGap||18)) + 'px';

    // tallo: empieza un poco DENTRO del centro de la flor y baja
    const topInset = size*0.07;
    const stem = document.createElement('div');
    stem.className = 'gb-stem';
    stem.style.top = (size*0.5 - topInset) + 'px';
    stem.style.width = sw + 'px';
    stem.style.height = (stemLen + topInset) + 'px';
    stem.style.transform = `translateX(-50%) rotate(${bend}deg)`;
    plant.appendChild(stem);

    // hoja sobre el tallo (sutil, no debe competir con la flor)
    const lw = size*0.17, lh = size*0.075;
    const leaf = document.createElement('div');
    leaf.className = 'gb-leaf';
    leaf.style.width = lw + 'px';
    leaf.style.height = lh + 'px';
    leaf.style.top = (size*0.5 + stemLen*0.64) + 'px';
    leaf.style.marginLeft = side>0 ? '-1px' : (-lw+1)+'px';
    leaf.style.borderRadius = side>0 ? '0 80% 0 80%' : '80% 0 80% 0';
    leaf.style.transform = `rotate(${side>0?22:-22}deg)`;
    leaf.style.opacity = '.92';
    plant.appendChild(leaf);

    const flower = makeGerbera(opts);
    plant.appendChild(flower);
    return plant;
  }

  function setPalette(el, P){
    el.style.setProperty('--base', P.base);
    el.style.setProperty('--mid',  P.mid);
    el.style.setProperty('--tip',  P.tip);
    el.style.setProperty('--edge', P.edge||P.base);
    el.style.setProperty('--cInner', P.centerInner);
    el.style.setProperty('--cOuter', P.centerOuter);
    el.style.setProperty('--cEdge', P.centerEdge||'rgba(0,0,0,0)');
    el.style.setProperty('--dHi', P.centerDotHi||'#fff7e0');
    el.style.setProperty('--dLo', P.centerDot||'#caa23a');
  }

  const PALETTES = {
    coral:   {base:'#e0567a',mid:'#f487a0',tip:'#ffd2dc',edge:'#c33d63',
              centerOuter:'#b8863a',centerInner:'#f6d98a',centerDot:'#9c6f22',centerDotHi:'#fff3c8'},
    peach:   {base:'#ef7d57',mid:'#f9a878',tip:'#ffe0c4',edge:'#d65f38',
              centerOuter:'#a86a2e',centerInner:'#f3cd86',centerDot:'#8f5a1e',centerDotHi:'#fff0cf'},
    rose:    {base:'#d24d86',mid:'#ef85ad',tip:'#ffd6e6',edge:'#b53a6e',
              centerOuter:'#9a6b3a',centerInner:'#f0cf8e',centerDot:'#7e521f',centerDotHi:'#fff1cf'},
    sun:     {base:'#f0a83a',mid:'#f8c96a',tip:'#fff0c2',edge:'#d88a1e',
              centerOuter:'#7a4f14',centerInner:'#caa23a',centerDot:'#5e3c0e',centerDotHi:'#ffe9a8'},
    blush:   {base:'#e86d6d',mid:'#f59a96',tip:'#ffdcd2',edge:'#cc4f50',
              centerOuter:'#a86a2e',centerInner:'#f0cd86',centerDot:'#8f5a1e',centerDotHi:'#fff0cf'},
  };
  window.GERBERA_PALETTES = PALETTES;
})();
