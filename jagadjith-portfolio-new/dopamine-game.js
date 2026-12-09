((root,factory)=>{
  const api=factory();
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else api.mount(root);
})(typeof window!=='undefined'?window:null,()=>{
  class Session {
    constructor(){this.phase='intro';this.deadline=null;}
    start(now){if(this.phase!=='intro')return false;this.deadline=now+10000;this.phase='feed';return true;}
    remaining(now){return this.deadline===null?10000:Math.max(0,this.deadline-now);}
    expire(now){if(this.phase==='feed' && now>=this.deadline){this.phase='ended';return true;}return false;}
    review(){if(this.phase!=='ended')return false;this.phase='tasks';return true;}
    complete(checked){if(this.phase!=='tasks' || !checked)return false;this.phase='complete';return true;}
    restart(){if(this.phase!=='complete')return false;this.phase='intro';this.deadline=null;return true;}
  }
  function mount(win){
    const doc=win.document,launch=doc.querySelector('.dopamine-game-launch');
    if(!launch)return;
    const dialog=doc.createElement('dialog');
    dialog.className='ecg-game dopamine-game';dialog.setAttribute('aria-labelledby','dd-game-title');
    const circuit=`<svg viewBox="0 0 240 300" aria-hidden="true"><rect class="dd-board" x="28" y="88" width="184" height="120" rx="12"/><g class="dd-holes">${Array.from({length:6},(_,r)=>Array.from({length:12},(_,c)=>`<circle cx="${43+c*14}" cy="${104+r*16}" r="1.8"/>`).join('')).join('')}</g><path class="dd-wire" d="M58 166V65q0-14 14-14h49v65m-7 52v72h66v-90"/><rect class="dd-resistor" x="100" y="151" width="28" height="12" rx="4"/><path class="dd-led-legs" d="M148 125v29m14-29v29"/><path class="dd-led" d="M143 124v-15a12 12 0 0 1 24 0v15Z"/><circle class="dd-led-halo" cx="155" cy="110" r="27"/></svg>`;
    const landscape=`<svg viewBox="0 0 240 300" aria-hidden="true"><circle class="dd-sun" cx="163" cy="87" r="32"/><path class="dd-ridge dd-ridge--back" d="M0 204 75 112 144 190 192 136 240 184v116H0Z"/><path class="dd-ridge" d="M0 238 92 161 175 244 240 202v98H0Z"/><path class="dd-river" d="M140 209q-68 24-22 45t-4 46"/><path class="dd-cloud" d="M33 79h43m-27-8h46"/></svg>`;
    const motion=`<svg viewBox="0 0 240 300" aria-hidden="true"><path class="dd-motion-track" d="M40 210h160M40 155h160M40 100h160"/><g class="dd-motion-dots"><circle cx="60" cy="210" r="12"/><circle cx="120" cy="155" r="12"/><circle cx="180" cy="100" r="12"/></g><path class="dd-motion-arch" d="M60 210q0-110 120-110"/></svg>`;
    const orbit=`<svg viewBox="0 0 240 300" aria-hidden="true"><circle class="dd-orbit-planet" cx="120" cy="140" r="35"/><ellipse class="dd-orbit-track" cx="120" cy="140" rx="86" ry="44" transform="rotate(-24 120 140)"/><g class="dd-orbit-moon"><circle cx="194" cy="111" r="7"/></g><g class="dd-stars"><circle cx="51" cy="69" r="1.5"/><circle cx="183" cy="59" r="2"/><circle cx="65" cy="215" r="1.5"/></g></svg>`;
    const coffee=`<svg viewBox="0 0 240 300" aria-hidden="true"><ellipse class="dd-coffee-saucer" cx="111" cy="226" rx="68" ry="8"/><path class="dd-coffee-handle" d="M158 145h17q32 0 27 26t-43 15"/><path class="dd-coffee-cup" d="M58 137h108l-7 63q-2 23-47 23t-47-23Z"/><ellipse class="dd-coffee-surface" cx="112" cy="138" rx="54" ry="9"/><g class="dd-coffee-steam"><path d="M91 113q-11-16 0-31t0-26"/><path d="M116 106q-11-16 0-31t0-26"/><path d="M141 113q-11-16 0-31t0-26"/></g></svg>`;
    const ball=`<svg viewBox="0 0 240 300" aria-hidden="true"><path class="dd-ball-ground" d="M38 239h164"/><ellipse class="dd-ball-shadow" cx="120" cy="232" rx="32" ry="5"/><g class="dd-ball"><circle cx="120" cy="166" r="35"/><path d="m120 148 18 13-7 21h-22l-7-21Zm-27-4 9 17m36 0 10-17m-17 38 11 15m-33-15-11 15m22-66v17"/></g></svg>`;
    const book=`<svg viewBox="0 0 240 300" aria-hidden="true"><path class="dd-book-cover" d="M35 113q43-15 85 3 42-18 85-3v113q-43-15-85 3-42-18-85-3Z"/><path class="dd-book-pages" d="M44 105q36-13 76 4 40-17 76-4v111q-36-13-76 4-40-17-76-4Z"/><path class="dd-book-lines" d="M120 109v111m-63-89q24-7 49 2m-49 14q24-7 49 2m-49 14q24-7 49 2m-49 14q24-7 49 2m29-48q24-9 49-2m-49 18q24-9 49-2m-49 18q24-9 49-2"/><path class="dd-book-ribbon" d="M157 103v45l8-7 8 7v-47"/></svg>`;
    const rain=`<svg viewBox="0 0 240 300" aria-hidden="true"><rect class="dd-window-frame" x="42" y="47" width="156" height="190" rx="55"/><path class="dd-window-cross" d="M120 47v190M42 144h156"/><path class="dd-window-hill" d="m52 203 43-38 52 43 40-25v43H52Z"/><g class="dd-rain"><path d="m74 77-5 15m32-24-5 15m58-7-5 15m25 15-5 15m-92 3-5 15m65-17-5 15m43 34-5 15m-71-16-5 15"/></g></svg>`;
    const posts=[
      {tag:'SELECTED TUTORIAL',title:'One circuit. One LED.',caption:'A small build, from connection to light.',art:circuit},
      {tag:'A MOMENT OUTSIDE',title:'Take the quieter route.',caption:'A little space between everything else.',art:landscape},
      {tag:'MOTION STUDY',title:'Small steps, in sync.',caption:'Simple shapes. A steady rhythm.',art:motion},
      {tag:'A LITTLE SPACE',title:'Around we go.',caption:'One orbit at a time.',art:orbit},
      {tag:'SLOW MORNING',title:'Before the first sip.',caption:'A familiar pause in the day.',art:coffee},
      {tag:'AFTER HOURS',title:'Keep it off the ground.',caption:'Just one more touch.',art:ball},
      {tag:'BETWEEN THE PAGES',title:'A page worth staying on.',caption:'Something to take away from the scroll.',art:book},
      {tag:'WINDOW SEAT',title:'Let the rain do its thing.',caption:'No rush on the other side of the glass.',art:rain},
    ];
    dialog.innerHTML=`<div class="dd-game-shell">
      <header class="ecg-game-header"><span>04 / DOPAMINE DOT · INTERACTIVE DEMO</span><button class="ecg-game-close dd-close" type="button" aria-label="Close Dopamine Dot demo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg></button></header>
      <h2 id="dd-game-title" class="dd-sr">Dopamine Dot interactive demo</h2>
      <div class="dd-phone"><div class="dd-phone-screen">
        <div class="dd-statusbar" aria-hidden="true"><span>9:41</span><i></i><svg viewBox="0 0 34 14"><path d="M1 10V8m4 2V5m4 5V2"/><rect x="17" y="2" width="13" height="9" rx="2"/><path d="M32 5v3"/></svg></div>
        <section class="dd-screen dd-screen--intro is-visible" data-screen="intro" aria-labelledby="dd-intro-title">
          <div class="dd-intro-dot" aria-hidden="true"></div><span class="dd-eyebrow">DOPAMINE DOT</span>
          <h3 id="dd-intro-title">Give your scrolling a purpose.</h3>
          <div class="dd-intention"><span>YOUR INTENTION</span><p>Watch the selected tutorial</p></div>
          <button class="dd-start" type="button">Start Session <span aria-hidden="true">↗</span></button><small>10-second demonstration</small>
        </section>
        <section class="dd-screen dd-screen--feed" data-screen="feed" hidden inert aria-label="Simulated social media app">
          <header class="dd-feed-top"><strong>loop</strong><span>FOR YOU</span><small>DEMO FEED</small></header>
          <div class="dd-feed" tabindex="0" role="region" aria-label="Video feed. Scroll or swipe vertically, or use arrow keys.">
            ${posts.map((post,i)=>`<article class="dd-post dd-post--${i}" aria-label="${post.title}"><div class="dd-post-art">${post.art}</div><div class="dd-post-caption"><span>${post.tag}</span><h4>${post.title}</h4><p>${post.caption}</p></div><span class="dd-post-position" aria-hidden="true">${String(i+1).padStart(2,'0')} / ${String(posts.length).padStart(2,'0')}</span></article>`).join('')}
          </div>
          <div class="dd-floating-dot" role="timer" aria-label="Session time remaining" aria-live="off"><svg viewBox="0 0 54 54" aria-hidden="true"><circle class="dd-dot-track" cx="27" cy="27" r="23"/><circle class="dd-dot-progress" cx="27" cy="27" r="23" pathLength="1"/></svg><span class="dd-seconds">10</span></div>
          <div class="dd-swipe-hint" aria-hidden="true">Swipe or scroll <span>⌄</span></div>
        </section>
        <section class="dd-screen dd-screen--ended" data-screen="ended" hidden inert aria-labelledby="dd-ended-title"><span class="dd-ended-dot" aria-hidden="true"></span><span class="dd-eyebrow">SESSION LIMIT REACHED</span><h3 id="dd-ended-title">Session Ended.</h3><p>Your time is up. Let’s see what you accomplished.</p></section>
        <section class="dd-screen dd-screen--tasks" data-screen="tasks" hidden inert aria-labelledby="dd-tasks-title"><span class="dd-eyebrow">YOUR INTENTION</span><h3 id="dd-tasks-title">Back to what you came for.</h3><p>Finished the tutorial? Mark it complete.</p><label class="dd-task"><input type="checkbox" disabled/><span class="dd-checkbox" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="m4 10 4 4 8-8"/></svg></span><span>Watch the selected tutorial</span></label><small>Only you can tick this one.</small></section>
        <section class="dd-screen dd-screen--complete" data-screen="complete" hidden inert aria-labelledby="dd-complete-title"><div class="dd-completion-mark" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27"/><path d="m20 33 8 8 17-19" pathLength="1"/></svg></div><h3 id="dd-complete-title">Intentional usage.<br/>Meaningful progress.</h3><p>You set an intention.<br/>You followed through.</p><button class="dd-replay" type="button">Play again <span aria-hidden="true">↻</span></button></section>
        <div class="dd-homebar" aria-hidden="true"></div>
      </div></div>
      <p class="dd-demo-note">An intention. A session limit. A task completed by you.</p>
      <p class="dd-announcement dd-sr" role="status"></p>
    </div>`;
    doc.querySelector('.stage').append(dialog);
    const model=new Session(),panels=[...dialog.querySelectorAll('[data-screen]')],feed=dialog.querySelector('.dd-feed');
    const start=dialog.querySelector('.dd-start'),checkbox=dialog.querySelector('.dd-task input'),closeButton=dialog.querySelector('.dd-close');
    const seconds=dialog.querySelector('.dd-seconds'),arc=dialog.querySelector('.dd-dot-progress'),announcement=dialog.querySelector('.dd-announcement');
    const reduced=win.matchMedia('(prefers-reduced-motion:reduce)');
    const feedPosts=[...feed.querySelectorAll('.dd-post')];
    function syncPost(){
      const current=Math.max(0,Math.min(feedPosts.length-1,Math.round(feed.scrollTop/Math.max(1,feed.clientHeight))));
      feedPosts.forEach((post,i)=>post.classList.toggle('is-current',i===current));
    }
    let interval=null,deadlineTimer=null,reviewTimer=null,closeTimer=null,feedEvents=null,view='intro';
    const transitionTimers=new Set();
    const now=()=>win.performance.now();
    function show(name){
      view=name;dialog.dataset.phase=name;
      panels.forEach(panel=>{
        const active=panel.dataset.screen===name;panel.inert=!active;
        if(active){panel.hidden=false;win.requestAnimationFrame(()=>{if(view===name)panel.classList.add('is-visible');});}
        else {panel.classList.remove('is-visible');if(!panel.hidden){const id=win.setTimeout(()=>{transitionTimers.delete(id);if(panel.dataset.screen!==view)panel.hidden=true;},180);transitionTimers.add(id);}}
      });
    }
    function stopFeed(){
      win.clearInterval(interval);win.clearTimeout(deadlineTimer);interval=null;deadlineTimer=null;
      feedEvents?.abort();feedEvents=null;
    }
    function review(){
      if(!model.review())return;
      show('tasks');checkbox.disabled=false;
      announcement.textContent='Your session has ended. You can now mark your selected task complete.';
    }
    function ended(){
      stopFeed();show('ended');seconds.textContent='0';arc.style.strokeDashoffset='1';
      announcement.textContent='Session ended. Your time is up. Let’s see what you accomplished.';
      reviewTimer=win.setTimeout(review,1800);
    }
    function tick(){
      const remaining=model.remaining(now());seconds.textContent=String(Math.ceil(remaining/1000));arc.style.strokeDashoffset=String(1-remaining/10000);
      if(model.expire(now()))ended();
    }
    function runFeed(){
      stopFeed();show('feed');tick();
      if(model.phase!=='feed')return;
      feedEvents=new win.AbortController();const signal=feedEvents.signal;
      syncPost();feed.addEventListener('scroll',syncPost,{passive:true,signal});
      const guard=event=>{if(now()>=model.deadline){event.preventDefault();tick();}event.stopPropagation();};
      feed.addEventListener('wheel',guard,{passive:false,signal});
      feed.addEventListener('touchstart',guard,{passive:false,signal});
      feed.addEventListener('touchmove',guard,{passive:false,signal});
      doc.addEventListener('visibilitychange',()=>{if(dialog.open && !doc.hidden && model.phase==='feed')tick();},{signal});
      feed.addEventListener('keydown',event=>{
        if(now()>=model.deadline){event.preventDefault();tick();return;}
        const directions={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1};
        if(event.key in directions){event.preventDefault();feed.scrollTo({top:feed.scrollTop+directions[event.key]*feed.clientHeight,behavior:reduced.matches?'instant':'smooth'});}
      },{signal});
      interval=win.setInterval(tick,80);
      deadlineTimer=win.setTimeout(tick,Math.max(0,model.deadline-now()));
    }
    start.addEventListener('click',()=>{
      if(!model.start(now()))return;
      start.disabled=true;feed.scrollTop=0;runFeed();feed.focus({preventScroll:true});
      announcement.textContent='Session started. Ten seconds. Scroll or swipe through the feed.';
    });
    checkbox.addEventListener('change',()=>{
      if(!model.complete(checkbox.checked))return;
      checkbox.disabled=true;win.clearTimeout(reviewTimer);stopFeed();show('complete');
      announcement.textContent='Intentional usage. Meaningful progress. Your selected task is complete.';
    });
    dialog.querySelector('.dd-replay').addEventListener('click',()=>{
      if(!model.restart())return;
      stopFeed();win.clearTimeout(reviewTimer);transitionTimers.forEach(win.clearTimeout);transitionTimers.clear();
      checkbox.checked=false;checkbox.disabled=true;start.disabled=false;
      feed.scrollTop=0;seconds.textContent='10';arc.style.strokeDashoffset='0';
      show('intro');start.focus({preventScroll:true});
      announcement.textContent='A fresh game. Choose Start Session when you’re ready.';
    });
    function close(){
      stopFeed();win.clearTimeout(reviewTimer);transitionTimers.forEach(win.clearTimeout);transitionTimers.clear();dialog.classList.remove('is-visible');
      closeTimer=win.setTimeout(()=>{dialog.close();launch.focus({preventScroll:true});},240);
    }
    launch.addEventListener('click',()=>{
      win.clearTimeout(closeTimer);dialog.showModal();
      // Closing and reopening never resets the ten-second deadline or unlocks
      // the feed once it has ended. Only Play again after completion resets it.
      if(model.phase==='feed')runFeed();
      else if(model.phase==='ended'){show('ended');reviewTimer=win.setTimeout(review,1800);}
      else show(model.phase);
      win.requestAnimationFrame(()=>dialog.classList.add('is-visible'));closeButton.focus({preventScroll:true});
    });
    closeButton.addEventListener('click',close);
    dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
    dialog.addEventListener('keydown',event=>event.stopPropagation());
    dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)close();});
    show('intro');
  }
  return {Session,mount};
});
