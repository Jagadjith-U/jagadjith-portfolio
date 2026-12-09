(() => {
  const launch = document.querySelector('.drivesync-game-launch');
  if (!launch) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'ecg-game drivesync-game';
  dialog.setAttribute('aria-labelledby', 'ds-game-title');
  dialog.innerHTML = `<header class="ecg-game-header"><span>05 / DRIVESYNC · INTERACTIVE DEMO</span><button class="ecg-game-close" aria-label="Close DriveSync game" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>
    <div class="ds-game-body"><h2 id="ds-game-title">Two folders. <em>Same page.</em></h2><p>A note on your phone. A checklist on your laptop. Bring them together.</p>
    <div class="ds-sync-scene"><section class="ds-folder"><h3>Phone</h3><small>Project notes / local</small><ul class="ds-files ds-phone-files"><li>ideas.md</li></ul></section><div class="ds-cloud-node"><svg viewBox="0 0 80 72" aria-hidden="true"><path d="M23 59H59C79 59 81 31 63 26C60 3 27 2 19 25C1 23 1 59 23 59Z"/><g transform="translate(40 38)"><path d="M-11-3a11 11 0 0 1 20-4l2 4m0-7v7H4M11 3a11 11 0 0 1-20 4l-2-4m0 7V3h7"/></g></svg><small>GOOGLE<br>DRIVE</small></div><section class="ds-folder"><h3>Laptop</h3><small>Project notes / Drive</small><ul class="ds-files ds-laptop-files"><li>checklist.md</li></ul></section></div>
    <footer class="ds-game-footer"><p class="ds-game-status" role="status">Each folder has something the other is missing.</p><div class="ds-game-buttons"><button class="ds-sync-start" type="button">Sync now ↗</button><button class="ds-sync-reset" type="button">Start over ↻</button></div></footer><small class="ds-game-note">A simulated two-way sync. The laptop represents the Drive folder, not a separate DriveSync desktop app.</small></div>`;
  document.querySelector('.stage').append(dialog);
  const scene = dialog.querySelector('.ds-sync-scene');
  const status = dialog.querySelector('.ds-game-status');
  const start = dialog.querySelector('.ds-sync-start');
  const resetButton = dialog.querySelector('.ds-sync-reset');
  const closeButton = dialog.querySelector('.ecg-game-close');
  let timers = new Set(), closing;
  const later = (fn, ms) => { const id=setTimeout(()=>{timers.delete(id);fn();},ms);timers.add(id); };
  function reset() {
    timers.forEach(clearTimeout);timers.clear();
    scene.className='ds-sync-scene';
    dialog.querySelector('.ds-phone-files').innerHTML='<li>ideas.md</li>';
    dialog.querySelector('.ds-laptop-files').innerHTML='<li>checklist.md</li>';
    status.textContent='Each folder has something the other is missing.';
    start.disabled=false;start.textContent='Sync now ↗';resetButton.disabled=false;
  }
  start.addEventListener('click',()=>{
    if(start.disabled)return;
    start.disabled=true;resetButton.disabled=true;
    scene.classList.add('is-outgoing');status.textContent='Sending ideas.md from phone to Drive…';
    later(()=>{
      dialog.querySelector('.ds-laptop-files').insertAdjacentHTML('beforeend','<li class="is-new">ideas.md</li>');
      scene.classList.replace('is-outgoing','is-incoming');status.textContent='Bringing checklist.md from Drive to phone…';
    },1100);
    later(()=>{
      dialog.querySelector('.ds-phone-files').insertAdjacentHTML('beforeend','<li class="is-new">checklist.md</li>');
      scene.classList.replace('is-incoming','is-synced');
      status.textContent='Folders in sync. Both files, on both sides.';start.textContent='In sync ✓';resetButton.disabled=false;
    },2200);
  });
  resetButton.addEventListener('click',reset);
  launch.addEventListener('click',()=>{clearTimeout(closing);reset();dialog.showModal();requestAnimationFrame(()=>dialog.classList.add('is-visible'));});
  function close(){if(!dialog.open||closing)return;timers.forEach(clearTimeout);timers.clear();dialog.classList.remove('is-visible');closing=setTimeout(()=>{dialog.close();closing=null;launch.focus({preventScroll:true});},240);}
  closeButton.addEventListener('click',close);
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();});
})();
