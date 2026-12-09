(() => {
  const launch=document.querySelector('.suitcase-game-launch');
  if(!launch || !window.SuitcaseRoute) return;
  const Route=window.SuitcaseRoute,W=800,H=480;
  const obstacles=[{x:226,y:125,w:84,h:106},{x:421,y:292,w:88,h:77},{x:601,y:178,w:76,h:82}];
  const origin={x:92,y:382},destination={x:710,y:82};
  const dialog=document.createElement('dialog');
  dialog.className='ecg-game suitcase-game';dialog.setAttribute('aria-labelledby','suitcase-game-title');
  dialog.innerHTML=`<div class="suitcase-game-panel">
    <header class="ecg-game-header"><span>03 / SMART SUITCASE · INTERACTIVE DEMO</span><button class="ecg-game-close suitcase-game-close" type="button" aria-label="Close suitcase game">×</button></header>
    <h2 id="suitcase-game-title">You lead. <em>It follows.</em></h2>
    <p class="suitcase-game-intro">Move the phone somewhere open, then press Start. The suitcase will find its way.</p>
    <div class="suitcase-game-field" aria-label="Navigation playground with three obstacles">
      <svg class="suitcase-game-map" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <defs><pattern id="suitcase-game-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40"/></pattern></defs>
        <rect class="sg-grid" x="0" y="0" width="800" height="480" fill="url(#suitcase-game-grid)"/>
        <rect class="sg-boundary" x="12" y="12" width="776" height="456" rx="16"/>
        <g class="sg-obstacles">
          <rect class="sg-obstacle-base" x="226" y="125" width="84" height="106" rx="10"/>
          <path class="sg-box-detail" d="M226 151h84m-42-26v26m-12 33h24m-24 9h17"/>
          <rect class="sg-obstacle-base" x="421" y="292" width="88" height="77" rx="10"/>
          <path class="sg-box-detail" d="M421 312h88m-44-20v20m-13 24h26m-26 9h17"/>
          <rect class="sg-planter" x="601" y="178" width="76" height="82" rx="12"/>
          <path class="sg-leaf" d="M638 229c-28-2-28-25-23-29 22 0 26 14 23 29Zm2 0c0-28 21-34 27-29 0 21-10 30-27 29Zm-1-5c-16-17-9-33-2-36 17 12 15 27 2 36Z"/>
        </g>
        <path class="suitcase-game-route"/>
        <path class="suitcase-game-trail"/>
        <g class="suitcase-game-actor">
          <ellipse class="sg-shadow" cx="0" cy="9" rx="38" ry="32"/>
          <path class="sg-handle" d="M-14-30v-10h28v10"/>
          <rect class="sg-case" x="-29" y="-31" width="58" height="64" rx="10"/>
          <path class="sg-case-detail" d="M-13-18v36M0-18v36m13-36v36"/>
          <rect class="sg-wheel" x="-26" y="28" width="10" height="11" rx="4"/><rect class="sg-wheel" x="16" y="28" width="10" height="11" rx="4"/>
          <circle class="sg-led" cx="0" cy="-25" r="3"/>
        </g>
      </svg>
      <button class="suitcase-game-phone" type="button" aria-label="Move the phone. Drag it, or use the arrow keys." aria-describedby="suitcase-phone-help">
        <svg viewBox="0 0 56 86" aria-hidden="true"><rect class="sg-phone-body" x="7" y="3" width="42" height="79" rx="9"/><rect class="sg-phone-screen" x="12" y="11" width="32" height="58" rx="3"/><path class="sg-phone-speaker" d="M23 7h10"/><circle class="sg-phone-home" cx="28" cy="75" r="2"/><path class="sg-phone-link" d="m21 38 5 5 10-11"/></svg>
      </button>
    </div>
    <div class="suitcase-game-bottom"><p class="suitcase-game-status" role="status">Pick a destination. Leave the navigating to the suitcase.</p><div class="suitcase-game-actions"><button class="suitcase-game-start" type="button">Start <span aria-hidden="true">↗</span></button><button class="suitcase-game-reset" type="button">Reset ↻</button></div></div>
    <p class="suitcase-game-note" id="suitcase-phone-help">Drag the phone, tap an open spot, or use arrow keys with the phone selected.</p>
  </div>`;
  document.querySelector('.stage').append(dialog);
  const field=dialog.querySelector('.suitcase-game-field'),phone=dialog.querySelector('.suitcase-game-phone'),actor=dialog.querySelector('.suitcase-game-actor');
  const path=dialog.querySelector('.suitcase-game-route'),trail=dialog.querySelector('.suitcase-game-trail');
  const status=dialog.querySelector('.suitcase-game-status'),start=dialog.querySelector('.suitcase-game-start'),closeButton=dialog.querySelector('.suitcase-game-close');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let position={...origin},target={...destination},phase='ready',drag=null,frame=0,closeTimer;
  const renderPhone=()=>{phone.style.left=`${target.x/W*100}%`;phone.style.top=`${target.y/H*100}%`;};
  const renderActor=()=>actor.setAttribute('transform',`translate(${position.x} ${position.y})`);
  function clearPath(){path.setAttribute('d','');trail.setAttribute('d','');}
  function cancelMotion(){cancelAnimationFrame(frame);frame=0;}
  function reset(){
    cancelMotion();drag=null;position={...origin};target={...destination};phase='ready';
    phone.disabled=false;start.disabled=false;
    dialog.classList.remove('is-moving','is-arrived','is-invalid','is-dragging');
    clearPath();renderPhone();renderActor();status.textContent='Pick a destination. Leave the navigating to the suitcase.';
  }
  function world(event){const r=field.getBoundingClientRect();return {x:(event.clientX-r.left)/r.width*W,y:(event.clientY-r.top)/r.height*H};}
  function valid(p){return Route.validPoint(p,obstacles);}
  function readyAt(p){
    if (!valid(p)){status.textContent='Leave a little room around the obstacles and the edges.';return false;}
    target={...p};phase='ready';dialog.classList.remove('is-arrived','is-invalid');clearPath();renderPhone();
    start.disabled=false;status.textContent='Phone placed. Ready when you are.';return true;
  }
  phone.addEventListener('pointerdown',event=>{
    if(phase==='moving' || event.button!==0)return;
    const p=world(event);drag={id:event.pointerId,original:{...target},offset:{x:target.x-p.x,y:target.y-p.y},x:event.clientX,y:event.clientY,moved:false};
    phone.setPointerCapture(event.pointerId);
  });
  phone.addEventListener('pointermove',event=>{
    if(!drag || drag.id!==event.pointerId)return;
    if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>4)drag.moved=true;
    if(!drag.moved)return;
    const p=world(event);target={x:Math.max(30,Math.min(W-30,p.x+drag.offset.x)),y:Math.max(44,Math.min(H-44,p.y+drag.offset.y))};
    dialog.classList.add('is-dragging');dialog.classList.remove('is-arrived');
    dialog.classList.toggle('is-invalid',!valid(target));start.disabled=true;clearPath();renderPhone();
  });
  function endDrag(cancelled=false){
    if(!drag)return;
    const {id,original,moved}=drag;
    if(phone.hasPointerCapture?.(id))phone.releasePointerCapture(id);
    drag=null;dialog.classList.remove('is-dragging');
    if(!moved)return;
    if(cancelled || !valid(target)){
      target=original;renderPhone();dialog.classList.remove('is-invalid');start.disabled=false;
      status.textContent='That spot is a little tight. Try an open space.';
    }else readyAt(target);
  }
  phone.addEventListener('pointerup',()=>endDrag());phone.addEventListener('pointercancel',()=>endDrag(true));
  phone.addEventListener('click',event=>event.stopPropagation());
  field.addEventListener('click',event=>{
    if(phase==='moving' || event.target.closest('button'))return;
    readyAt(world(event));
  });
  phone.addEventListener('keydown',event=>{
    const steps={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]};
    if(!steps[event.key] || phase==='moving')return;
    event.preventDefault();const [x,y]=steps[event.key];readyAt({x:target.x+x,y:target.y+y});
  });
  function arrive(){
    renderActor();phase='arrived';phone.disabled=false;start.disabled=false;
    dialog.classList.remove('is-moving');dialog.classList.add('is-arrived');
    status.textContent='Right here with you. Pick another spot?';
  }
  start.addEventListener('click',()=>{
    if(phase==='moving' || drag)return;
    if(Route.distance(position,target)<=82){status.textContent='Already by your side. Move the phone to try another route.';return;}
    const points=Route.planApproach(position,target,obstacles);
    if(!points){status.textContent='No clear route to that spot. Try moving the phone.';return;}
    const route=Route.roundedRoute(points,obstacles);
    phase='moving';phone.disabled=true;start.disabled=true;dialog.classList.remove('is-arrived');dialog.classList.add('is-moving');
    path.setAttribute('d',route.d);trail.setAttribute('d',route.d);
    trail.style.strokeDasharray=`${route.length} ${route.length}`;trail.style.strokeDashoffset=String(route.length);
    status.textContent='Route found. On the way.';
    const duration=Math.min(6200,Math.max(1800,route.length/145*1000));let began=null;
    function animate(now){
      if(began===null)began=now;
      const t=Math.min(1,(now-began)/duration),ease=t*t*(3-2*t),travel=ease*route.length;
      let i=1;while(i<route.lengths.length-1 && route.lengths[i]<travel)i++;
      const a=route.samples[i-1],b=route.samples[i],segment=route.lengths[i]-route.lengths[i-1],f=segment ? (travel-route.lengths[i-1])/segment : 1;
      position={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};renderActor();trail.style.strokeDashoffset=String(route.length-travel);
      if(t<1)frame=requestAnimationFrame(animate);else {frame=0;arrive();}
    }
    if(reduced.matches){position={...route.samples.at(-1)};trail.style.strokeDashoffset='0';arrive();}else frame=requestAnimationFrame(animate);
  });
  function close(){
    cancelMotion();endDrag(true);dialog.classList.remove('is-visible');
    closeTimer=setTimeout(()=>{dialog.close();launch.focus({preventScroll:true});},240);
  }
  launch.addEventListener('click',()=>{clearTimeout(closeTimer);reset();dialog.showModal();requestAnimationFrame(()=>dialog.classList.add('is-visible'));closeButton.focus({preventScroll:true});});
  closeButton.addEventListener('click',close);dialog.querySelector('.suitcase-game-reset').addEventListener('click',reset);
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});dialog.addEventListener('keydown',event=>event.stopPropagation());
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)close();});
  reset();
})();
