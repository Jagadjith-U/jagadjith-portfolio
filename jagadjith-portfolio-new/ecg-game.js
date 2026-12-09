(() => {
  const dialog = document.querySelector('.ecg-game');
  const launch = document.querySelector('.ecg-game-launch');
  if (!dialog || !launch) return;
  // Inherit the live site palette while the native dialog remains in the top layer.
  document.querySelector('.stage')?.append(dialog);
  const nodes = [...dialog.querySelectorAll('[data-node]')];
  const sites = [...dialog.querySelectorAll('[data-site]')];
  const status = dialog.querySelector('.ecg-game-status');
  const test = dialog.querySelector('.ecg-game-test');
  const step = dialog.querySelector('.ecg-game-step');
  const heading = dialog.querySelector('h3');
  const names = {right:'right chest',left:'left chest',abdomen:'right abdomen'};
  let placements = {}, selected = null, phase = 'setup', testTimer, closeTimer, drag = null;
  const ghost = document.createElement('div');
  ghost.className = 'ecg-game-drag'; ghost.hidden = true; ghost.setAttribute('aria-hidden','true');
  dialog.append(ghost);
  function render() {
    const used = Object.values(placements);
    nodes.forEach((node,i) => {
      node.disabled = phase !== 'setup' || used.includes(i);
      node.setAttribute('aria-pressed',String(selected === i));
    });
    sites.forEach(site => {
      const id = site.dataset.site, filled = placements[id] !== undefined;
      site.classList.toggle('is-filled',filled);
      site.querySelector('span').textContent = filled ? String(placements[id]+1).padStart(2,'0') : '+';
      site.setAttribute('aria-label',filled ? `Remove node from the character’s ${names[id]}` : `Place a node on the character’s ${names[id]}`);
      site.disabled = phase !== 'setup';
    });
    test.disabled = used.length !== 3 || phase !== 'setup';
  }
  function select(i) {
    if (phase !== 'setup' || nodes[i].disabled) return;
    selected = i;
    status.textContent = `Node ${String(i+1).padStart(2,'0')} selected. Choose an empty guide.`;
    render();
  }
  function place(site) {
    if (phase !== 'setup') return;
    const id = site.dataset.site;
    if (placements[id] !== undefined) {
      selected = placements[id]; delete placements[id];
      status.textContent = 'Node lifted. Choose a guide to place it again.';
    } else if (selected !== null) {
      placements[id] = selected; selected = null;
      const count = Object.keys(placements).length;
      status.textContent = count === 3 ? 'All connected. Ready for a little check?' : `${count} of 3 connected. Place the next node.`;
    } else status.textContent = 'Select a node first, then choose a guide.';
    render();
  }
  function endDrag() {
    if (drag?.button.hasPointerCapture?.(drag.pointerId)) drag.button.releasePointerCapture(drag.pointerId);
    drag = null; ghost.hidden = true;
    sites.forEach(site => site.classList.remove('is-drop-target'));
  }
  function reset() {
    clearTimeout(testTimer); endDrag();
    placements = {}; selected = null; phase = 'setup';
    dialog.classList.remove('is-testing','is-success');
    step.textContent = '01 / CONNECT'; heading.textContent = 'Make the connection.';
    status.textContent = 'Place the three nodes to get started.';
    test.querySelector('span').textContent = '↗';
    render();
  }
  nodes.forEach((button,i) => {
    button.addEventListener('click',() => select(i));
    button.addEventListener('pointerdown',event => {
      if (event.button !== 0 || button.disabled) return;
      select(i);
      drag = {button,pointerId:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointermove',event => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>6) drag.moved = true;
      if (!drag.moved) return;
      ghost.hidden = false;
      ghost.style.transform = `translate3d(${event.clientX-16}px,${event.clientY-16}px,0)`;
      const target = document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-site]');
      sites.forEach(site => site.classList.toggle('is-drop-target',site === target && placements[site.dataset.site] === undefined));
    });
    button.addEventListener('pointerup',event => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const moved = drag.moved;
      const target = document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-site]');
      endDrag();
      if (moved) {
        if (sites.includes(target) && placements[target.dataset.site] === undefined) place(target);
        else status.textContent = 'Drop onto a guide, or tap one to connect this node.';
      }
    });
    button.addEventListener('pointercancel',endDrag);
  });
  sites.forEach(site => site.addEventListener('click',() => place(site)));
  test.addEventListener('click',() => {
    if (phase !== 'setup' || Object.keys(placements).length !== 3) return;
    phase = 'testing'; dialog.classList.add('is-testing');
    step.textContent = '02 / CHECK'; heading.textContent = 'A moment, please.';
    status.textContent = 'Checking the connections…';render();
    testTimer = setTimeout(() => {
      phase = 'success';dialog.classList.remove('is-testing');dialog.classList.add('is-success');
      step.textContent = '03 / ALL SET';heading.textContent = 'Looking good.';
      status.textContent = 'Three nodes connected. One happy volunteer.';
      render();
    },1400);
  });
  function close() {
    clearTimeout(testTimer); endDrag(); dialog.classList.remove('is-visible');
    closeTimer = setTimeout(() => { dialog.close(); launch.focus({preventScroll:true}); },240);
  }
  launch.addEventListener('click',() => {
    clearTimeout(closeTimer);reset();dialog.showModal();
    requestAnimationFrame(() => dialog.classList.add('is-visible'));
    dialog.querySelector('.ecg-game-close').focus({preventScroll:true});
  });
  dialog.querySelector('.ecg-game-close').addEventListener('click',close);
  dialog.querySelector('.ecg-game-reset').addEventListener('click',reset);
  dialog.addEventListener('cancel',event => { event.preventDefault();close(); });
  dialog.addEventListener('keydown',event => event.stopPropagation());
  dialog.addEventListener('click',event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) close();
  });
  reset();
})();
