(() => {
  const launch = document.querySelector('.lora-game-launch');
  if (!launch) return;
  const traveller = (x,y,hill) => `<g class="lora-traveller ${hill ? 'lora-traveller--hill' : ''}" transform="translate(${x} ${y})">
    <path class="lora-boots" d="M-16 94h14v13h-23q-3-7 9-13ZM4 94h14q12 6 9 13H4Z"/>
    <path class="lora-trousers" d="M-18 66h36l-2 30H3L0 75l-3 21h-13Z"/>
    <path class="lora-shirt" d="M-15 28q15-8 30 0l9 40q-24 10-48 0Z"/>
    <path class="lora-arm" d="M-18 36-27 59l12 11M18 36l12 21 14-3"/>
    <path class="lora-neck" d="M-7 18H7v13H-7Z"/>
    <circle class="lora-skin" cx="0" cy="0" r="24"/>
    <path class="lora-hair" d="M-24 0q-6-31 20-29 27-7 29 26l-9-12Q3-9-6-19q-2 14-18 19Z"/>
    <g class="lora-face"><circle cx="-8" cy="2" r="1.8"/><circle cx="8" cy="2" r="1.8"/></g>
    ${hill ? '<path class="lora-worried" d="m-13-6 9-3m8 0 9 3M-6 16q6-7 12 0"/><path class="lora-relieved" d="M-7 12q7 9 14 0"/>' : '<path class="lora-friendly" d="M-7 12q7 9 14 0"/>'}
  </g>`;
  const dialog = document.createElement('dialog');
  dialog.className = 'ecg-game lora-game';
  dialog.setAttribute('aria-labelledby','lora-game-title');
  dialog.innerHTML = `<div class="lora-game-panel">
    <header class="ecg-game-header"><span>02 / LORA · INTERACTIVE DEMO</span><button class="ecg-game-close lora-game-close" type="button" aria-label="Close LoRa game">×</button></header>
    <h2 id="lora-game-title">A little help, <em>over the air.</em></h2>
    <p class="lora-game-intro">No mobile signal. Two radios. Switch them both on.</p>
    <div class="lora-game-scene">
      <svg class="lora-game-landscape" viewBox="0 0 800 420" aria-hidden="true">
        <path class="lora-distant-hill" d="M0 286 126 172 185 220 347 96 520 282 615 208 800 326V420H0Z"/>
        <path class="lora-hill" d="M0 364 89 298 191 213q26-18 55 0l126 116 96 37V420H0Z"/>
        <path class="lora-ground" d="M0 392q189-38 362-17 180-35 438-9v54H0Z"/>
        <path class="lora-contour" d="m16 351 82-43 108-77m-55 92 68-63 85 49"/>
        <path class="lora-cloud" d="M457 62h55m-42-9h68M101 74h47m-33-10h53"/>
        <circle class="lora-sun" cx="688" cy="89" r="25"/>
        <path class="lora-tree" d="M525 346v-51m-18 33 18-43 18 43Zm181 27v-61m-20 40 20-49 20 49Z"/>
        ${traveller(220,103,true)}${traveller(600,256,false)}
        <path class="lora-game-route" d="M270 163C393 112 525 277 650 316"/>
        <circle class="lora-game-packet lora-game-packet--hill" r="4"><animateMotion class="lora-hill-motion" dur="0.85s" begin="indefinite" fill="freeze" path="M270 163C393 112 525 277 650 316"/></circle>
        <circle class="lora-game-packet lora-game-packet--ground" r="4"><animateMotion class="lora-ground-motion" dur="0.85s" begin="indefinite" fill="freeze" path="M650 316C525 277 393 112 270 163"/></circle>
      </svg>
      <button class="lora-game-device lora-game-device--hill" type="button" data-radio="hill" aria-label="Switch on the hill device" aria-pressed="false"><i aria-hidden="true"></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8m-5-6a8 8 0 1 0 10 0"/></svg><span>Hill</span></button>
      <button class="lora-game-device lora-game-device--ground" type="button" data-radio="ground" aria-label="Switch on the ground device" aria-pressed="false"><i aria-hidden="true"></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8m-5-6a8 8 0 1 0 10 0"/></svg><span>Ground</span></button>
      <div class="lora-game-speech lora-game-speech--hill" aria-hidden="true"><span>HILL</span><p></p></div>
      <div class="lora-game-speech lora-game-speech--ground" aria-hidden="true"><span>GROUND</span><p></p></div>
    </div>
    <footer class="lora-game-footer"><p class="lora-game-status" role="status">Tap each device to switch it on.</p><button class="lora-game-replay" type="button">Start over ↻</button></footer>
    <span class="lora-game-note">A small conversation over a direct radio link.</span>
  </div>`;
  document.querySelector('.stage').append(dialog);
  const radios = [...dialog.querySelectorAll('[data-radio]')];
  const status = dialog.querySelector('.lora-game-status');
  const replay = dialog.querySelector('.lora-game-replay');
  const scene = dialog.querySelector('.lora-game-scene');
  const landscape = dialog.querySelector('svg.lora-game-landscape');
  const closeButton = dialog.querySelector('.lora-game-close');
  const compact = matchMedia('(max-width:600px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const messages = [
    {from:'hill',text:'Hello, anyone there?'},
    {from:'ground',text:'I’m here. What’s up?'},
    {from:'hill',text:'Could use a hand.'},
    {from:'ground',text:'On my way.'},
  ];
  let active = new Set(), phase = 'setup', timers = new Set(), closeTimer;
  const syncView = () => landscape.setAttribute('viewBox',compact.matches ? '100 0 600 420' : '0 0 800 420');
  compact.addEventListener('change',syncView);syncView();
  function later(fn,delay) {
    const id = setTimeout(() => { timers.delete(id);fn(); },delay);
    timers.add(id);
  }
  function cancelConversation() { timers.forEach(clearTimeout);timers.clear(); }
  function syncRadios() {
    radios.forEach(radio => {
      const name = radio.dataset.radio, on = active.has(name);
      radio.setAttribute('aria-pressed',String(on));
      radio.setAttribute('aria-label',phase === 'setup' ? `Switch ${on ? 'off' : 'on'} the ${name} device` : `${name === 'hill' ? 'Hill' : 'Ground'} device connected`);
      radio.disabled = phase !== 'setup';
    });
  }
  function reset() {
    cancelConversation();active.clear();phase = 'setup';
    landscape.pauseAnimations?.();
    dialog.classList.remove('is-connected','is-relieved');
    scene.classList.remove('is-hill-sending','is-ground-sending');
    dialog.querySelectorAll('.lora-game-speech').forEach(bubble => { bubble.classList.remove('is-visible');bubble.querySelector('p').textContent = ''; });
    status.textContent = 'Tap each device to switch it on.';replay.textContent = 'Start over ↻';syncRadios();
  }
  function send(index) {
    const message = messages[index];
    scene.classList.remove('is-hill-sending','is-ground-sending');
    scene.classList.add(`is-${message.from}-sending`);
    if (!reduced.matches) {
      landscape.unpauseAnimations?.();
      dialog.querySelector(`.lora-${message.from}-motion`).beginElement?.();
    }
    status.textContent = `${message.from === 'hill' ? 'Hill' : 'Ground'} is sending…`;
    later(() => {
      scene.classList.remove('is-hill-sending','is-ground-sending');
      const bubble = dialog.querySelector(`.lora-game-speech--${message.from}`);
      bubble.querySelector('p').textContent = message.text;bubble.classList.add('is-visible');
      status.textContent = `${message.from === 'hill' ? 'Hill' : 'Ground'}: ${message.text}`;
      if (index < messages.length-1) later(() => send(index+1),1700);
      else {
        phase = 'complete';dialog.classList.add('is-relieved');replay.textContent = 'Play again ↻';
        later(() => { status.textContent = 'Message received. Help is on the way.'; },1200);
      }
    },850);
  }
  radios.forEach(radio => radio.addEventListener('click',() => {
    if (phase !== 'setup') return;
    const name = radio.dataset.radio;
    active.has(name) ? active.delete(name) : active.add(name);
    if (active.size === 2) { phase = 'conversation';dialog.classList.add('is-connected');syncRadios();send(0); }
    else { syncRadios();status.textContent = active.size ? `${active.has('hill') ? 'Hill' : 'Ground'} device on. Switch on the other one.` : 'Tap each device to switch it on.'; }
  }));
  function close() {
    cancelConversation();scene.classList.remove('is-hill-sending','is-ground-sending');dialog.classList.remove('is-visible');
    landscape.pauseAnimations?.();
    closeTimer = setTimeout(() => { dialog.close();launch.focus({preventScroll:true}); },240);
  }
  launch.addEventListener('click',() => { clearTimeout(closeTimer);reset();dialog.showModal();requestAnimationFrame(() => dialog.classList.add('is-visible'));closeButton.focus({preventScroll:true}); });
  closeButton.addEventListener('click',close);replay.addEventListener('click',reset);
  dialog.addEventListener('cancel',event => { event.preventDefault();close(); });
  dialog.addEventListener('keydown',event => event.stopPropagation());
  dialog.addEventListener('click',event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) close();
  });
  reset();
})();
