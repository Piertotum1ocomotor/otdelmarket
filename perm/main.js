(() => {
  'use strict';
  const $ = (selector, node=document) => node.querySelector(selector);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const sign = $('.sky-sign');
  const sky = $('.sky'), panorama = $('.sky-art'), fan = $('.fan'), deck = $('.deck');
  const cards = Array.from(fan.children, el => ({el, link:$('.sample', el), info:JSON.parse(el.dataset.info)}));
  const count = cards.length;
  const mod = n => (n % count + count) % count;
  const clamp = (x, lo=0, hi=1) => Math.max(lo, Math.min(x, hi));
  const smooth = x => x*x*(3-2*x);
  const ease = x => 1 - Math.pow(1-x,4);
  const start = performance.now();
  let frame=0, last=0, position=0, target=0, scroll=0, lift=0, pointer=0, drift=0, selecting=false;
  let width, size, height, step, angle, extent;
  let drag=null, suppressClick=false, ready=reduce.matches, isNear=true;

  // Place the case studies around an elliptical arc. During the intro and
  // on the way out the radius contracts while the cards turn face-on.
  function render(time) {
    frame=0;
    const dt=clamp((time-last)/1000, .001, .05);
    last=time;
    const muted=reduce.matches;
    if (muted || time-start > 1690 || drag) ready=true;
    const intro=ready ? 1 : ease(clamp((time-start-370)/1260));
    const progress=muted ? 0 : smooth(clamp((scroll/height-.3)/.59));
    const radius=muted ? 1 : (intro * (1-progress*.91));
    const blend=muted?1:1-Math.exp(-dt*11.8);
    position+= (target-position)*(drag?.active||muted ? 1 : blend);
    if (Math.abs(target-position)<.001) position=target;
    drift+=(pointer-drift)*(muted?1:1-Math.exp(-dt*5));
    lift+=(progress-lift)*blend;
    const swing=muted?0:drift*size*.04;
    const rest=!ready ? ease(clamp((time-start-170)/630)) : 1;
    const offsetY=muted?0:((1-rest)*size*.58-lift*size*.1);
    sign.style.transform=muted?'none':'translate3d('+swing*.38+'px,'+(-Math.min(12,scroll*.023))+'px,0)';
    panorama.style.transform=muted ? 'none' : 'translate3d('+(-swing*.62)+'px,'+Math.min(53,scroll*.075)+'px,0) scale(1.025)';
    cards.forEach(({el},index) => {
      const diff = mod(index-position+count/2)-count/2;
      const dist = Math.abs(diff);
      const yaw = diff*angle;
      const fading = clamp((extent+.48-dist)/.56) * (dist<=.5 ? 1 : smooth(clamp((radius-.14)/.26)));
      let dx=(Math.sin(yaw)/angle*step*radius+diff*size*.014*(1-radius))+swing;
      if(dist===0 && radius===1)dx=Math.round(dx);
      const dy=(dist*dist*size*(width<680?.047:.018))*radius + offsetY;
      const roll=diff*(radius*1.77+(1-radius)*2.5)-(1-rest)*16;
      const turn=-yaw*54*radius;
      const scale=(.82+.18*rest)*(1-clamp(dist/4)*.08*radius);
      el.style.transform='translate3d(calc(-50% + '+dx+'px),'+dy+'px,0) perspective('+size*6+'px) rotateZ('+roll+'deg) rotateY('+turn+'deg) scale('+scale+')';
      el.style.opacity=rest*fading;
      el.style.zIndex=12-Math.round(dist*2);
      const far=fading < .08 || Math.abs(dx)>width/2+size*.22;
      el.style.visibility=far?'hidden':'visible';
    });
    if (!ready||position!==target||Math.abs(pointer-drift)>.001||Math.abs(lift-progress)>.01) schedule();
  }
  function schedule() {
    if (!frame && isNear) frame=requestAnimationFrame(render);
  }
  function onScroll() {
    scroll=clamp(scrollY-sky.offsetTop,0,height);
    const movement=reduce.matches?0:Math.min(scrollY, height*1.7)*.18;
    document.querySelectorAll('.clients').forEach(row=>{
      row.style.transform='translate3d(calc(-5% - '+movement+'px),0,0)';
    });
    schedule();
  }
  function measure() {
    width=fan.clientWidth;size=cards[0].el.offsetWidth;height=sky.offsetHeight;
    const range=width/size;
    angle=range>7.75?.304:range>6.1?.37:range>4.6?.39:.29;
    step=size*(range>4.6?1.13:1.085);
    extent=range>7.75?4.1:range>6.1?3.2:range>4.6?2.32:Math.ceil(range/2);
    onScroll();
  }
  measure();
  addEventListener('resize',measure,{passive:true});
  addEventListener('scroll',onScroll,{passive:true});
  reduce.addEventListener('change',measure);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{isNear=entry.isIntersecting;if(isNear)schedule()},{rootMargin:'120px'}).observe(sky);
  }
  sky.addEventListener('pointermove', e => {
    if(e.pointerType!=='mouse'||drag||reduce.matches)return;
    pointer=clamp((e.clientX/innerWidth-.5)*2,-1,1);schedule();
  });
  sky.addEventListener('pointerleave',()=>{pointer=0;schedule()});
  // Keep the tab stop on the chosen case, independent of intermediate frames.
  function setTabStop(index) {
    cards.forEach(({link},i)=>{link.tabIndex=i===index ? 0 : -1});
  }
  setTabStop(0);
  function go(index,focus=false) {
    target=Math.round(index);ready=true;
    const card=cards[mod(target)];
    setTabStop(mod(target));
    $('#announce').textContent=card.info.title+'. '+card.info.result;
    if (focus) {
      // Skip queued travel before it can hide the newly focused link.
      const limit=scroll>height*.3 ? .45 : clamp((width-size)/(2*step),.45,1);
      position=target+clamp(position-target,-limit,limit);
      selecting=true;
      card.el.style.visibility='visible';
      card.link.focus({preventScroll:true});
      selecting=false;
    }
    schedule();
  }
  deck.querySelectorAll('[data-shift]').forEach(btn=>btn.addEventListener('click',()=>go(target+Number(btn.dataset.shift))));
  deck.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const shift=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:e.key==='Home'?-mod(target):count-1-mod(target);
    const shortest=mod(shift+count/2)-count/2;
    go(target+shortest,fan.contains(e.target));
  });
  fan.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    suppressClick=false;
    drag={x:e.clientX, y:e.clientY, id:e.pointerId, time:e.timeStamp, active:false};
  });
  fan.addEventListener('dragstart',e=>e.preventDefault());
  function move(e) {
    if(!drag||drag.id!==e.pointerId)return;
    const x=e.clientX-drag.x, y=e.clientY-drag.y;
    if (!drag.active) {
      if (Math.max(Math.abs(x),Math.abs(y))<6)return;
      if (Math.abs(y)>=Math.abs(x)){drag=null;return}
      if (e.type==='pointermove')fan.setPointerCapture(e.pointerId);
      drag.active=true;
      drag.from=position;
      drag.startIndex=target;
      fan.classList.add('dragging');
    }
    target=drag.from-x/step;
    schedule();
  }
  window.addEventListener('pointermove',move);
  function drop(e) {
    if (!drag||e.pointerId!==drag.id)return;
    // A quick flick can end between two move events.
    if (e.type==='pointerup')move(e);
    const gesture=drag;
    drag=null;
    if (!gesture?.active)return;
    fan.classList.remove('dragging');
    suppressClick=true;
    const distance=gesture.x-e.clientX;
    const threshold=e.timeStamp-gesture.time<240 ? 14 : Math.min(32,step*.17);
    const shift=e.type==='pointerup' && Math.abs(distance)>=threshold
      ? Math.sign(distance)*Math.max(1,Math.round(Math.abs(distance)/step)) : 0;
    go(gesture.startIndex+shift);
  }
  addEventListener('pointerup',drop);
  addEventListener('pointercancel',drop);
  fan.addEventListener('lostpointercapture',e=>{if (e.target===fan)drop(e)});
  fan.addEventListener('click',e=>{
    // Block only the synthetic click after dragging, never keyboard activation.
    if (!suppressClick||!e.detail)return;
    e.preventDefault();
    e.stopPropagation();
  },true);

  // Trackpads keep emitting smaller wheel deltas after the fingers lift.
  // Advance once per horizontal gesture and ignore its momentum tail.
  let wheelTime=-Infinity, wheelTotal=0, wheelStepped=false;
  fan.addEventListener('wheel',e=>{
    if (drag||e.ctrlKey||e.metaKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
    if(e.cancelable)e.preventDefault();
    const dx=e.deltaX*(e.deltaMode===1?16:e.deltaMode===2?width:1);
    if (e.timeStamp-wheelTime>150 || (dx*wheelTotal<0 && Math.abs(dx)>4)) {
      wheelTotal=0;
      wheelStepped=false;
    }
    wheelTime=e.timeStamp;
    if(wheelStepped)return;
    wheelTotal+=dx;
    if(Math.abs(wheelTotal)<14)return;
    wheelStepped=true;
    go(target+Math.sign(wheelTotal));
  },{passive:false});

  // Native dialogs supply keyboard containment and return focus on close.
  const story=$('#case-modal'), contact=$('#contact-modal'), menu=$('#menu');
  function open(layer) {
    if (menu.open) menu.close();
    layer.showModal();
    layer.scrollTop=0;
  }
  $('.open-menu').addEventListener('click',()=>open(menu));
  document.querySelectorAll('[data-contact]').forEach(btn=>btn.addEventListener('click',()=>open(contact)));
  document.querySelectorAll('.layer').forEach(layer=>{
    layer.addEventListener('click',e=>{
      if(e.target.closest('[data-close],a[href^="#"]'))layer.close();
      if(e.target===layer) {
        const rect=layer.getBoundingClientRect();
        if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)layer.close();
      }
    });
  });
  cards.forEach(({info,link})=>link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(selecting)return;
    $('.story-image',story).replaceChildren();
    if(info.img){
      const image=new Image();
      image.alt='';image.src=info.img;
      $('.story-image',story).append(image);
    }
    $('.overline',story).textContent=info.kind;
    $('h2',story).textContent=info.title;
    $('strong',story).textContent=info.result;
    $('p',story).textContent=info.desc;
    $('.full-case',story).href=info.link;
    open(story);
  }));
  {
    matchMedia('(min-width:901px)').addEventListener('change',event=>{if(event.matches && menu.open)menu.close()});
  }
})();
