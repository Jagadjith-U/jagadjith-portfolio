(() => {
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  const root = document.documentElement;
  const palette = document.querySelector('.stage') || root;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // One path defines both states; identical dimensions and hotspot throughout.
  // Reflect both wings across the same 22.5-degree axis. The outer edges
  // are both 25 units, and the two edges meeting at the notch also match.
  const axis = Math.PI / 8;
  const notchX = 4 + 19.8 * Math.sin(axis);
  const notchY = 3 + 19.8 * Math.cos(axis);
  const wingX = 4 + 25 / Math.SQRT2;
  const wingY = 3 + 25 / Math.SQRT2;
  const point = (x,y) => `${x * .8 - .2} ${y * .8 - .4}`;
  const toward = (x,y,targetX,targetY,distance) => {
    const length = Math.hypot(targetX-x,targetY-y);
    return point(x+(targetX-x)*distance/length,y+(targetY-y)*distance/length);
  };
  const join = (x,y) => {
    const length = Math.hypot(x - notchX,y - notchY);
    return point(notchX + (x - notchX) * 3.2 / length,notchY + (y - notchY) * 3.2 / length);
  };
  const leftLength = Math.hypot(4-notchX,28-notchY);
  const rightLength = Math.hypot(wingX-notchX,wingY-notchY);
  const cosine = ((4-notchX)*(wingX-notchX)+(28-notchY)*(wingY-notchY))/(leftLength*rightLength);
  const radius = 3.2 * Math.sqrt((1-cosine)/(1+cosine));
  const bendRadius = .8 * radius;
  const bendOffset = radius * (1 / Math.sqrt((1-cosine)/2) - 1);
  const bendCenter = point(notchX + bendOffset*Math.sin(axis),notchY + bendOffset*Math.cos(axis));
  // A circular fillet has constant curvature and meets both lower edges
  // tangentially, so neither side develops a kink at the inner bend.
  // Round the two matching wing corners, keeping the existing center bend.
  // Coordinates are baked at display size rather than transformed at raster time.
  const outline = `M${point(4,3)}L${toward(4,28,4,3,.9)}Q${point(4,28)} ${toward(4,28,notchX,notchY,.9)}L${join(4,28)}A${bendRadius} ${bendRadius} 0 0 1 ${bendCenter}A${bendRadius} ${bendRadius} 0 0 1 ${join(wingX,wingY)}L${toward(wingX,wingY,notchX,notchY,.9)}Q${point(wingX,wingY)} ${toward(wingX,wingY,4,3,.9)}Z`;
  const cursorPath = new Path2D(outline);
  const renderCanvas = document.createElement('canvas');
  renderCanvas.width = 208; renderCanvas.height = 240;
  const renderContext = renderCanvas.getContext('2d');
  const outputCanvas = document.createElement('canvas');
  function drawCursor(rgb, sweep = null) {
    // Rasterize once at 8x, then downsample with premultiplied alpha. This
    // avoids the native SVG cursor rasterizer's fringes on the shallow notch.
    renderContext.setTransform(1,0,0,1,0,0);
    renderContext.clearRect(0,0,208,240);
    renderContext.scale(8,8);
    renderContext.fillStyle = '#000000';
    if (sweep) {
      const { nx, ny, progress } = sweep;
      const extent = Math.abs(nx)*13 + Math.abs(ny)*15;
      const feather = 14;
      const eased = progress*progress*(3-2*progress);
      const front = -extent-feather + (2*extent+2*feather)*eased;
      const gradient = renderContext.createLinearGradient(
        13+nx*(front-feather/2),15+ny*(front-feather/2),
        13+nx*(front+feather/2),15+ny*(front+feather/2),
      );
      gradient.addColorStop(0,`rgb(${rgb})`);
      gradient.addColorStop(1,'#ffffff');
      renderContext.strokeStyle = gradient;
    } else renderContext.strokeStyle = `rgb(${rgb})`;
    renderContext.lineWidth = 1.6;
    renderContext.lineJoin = 'round';
    renderContext.lineCap = 'round';
    renderContext.fill(cursorPath);
    renderContext.stroke(cursorPath);
    const density = Math.min(3,Math.max(1,Math.ceil(devicePixelRatio || 1)));
    if (outputCanvas.width !== 26*density) outputCanvas.width = 26*density;
    if (outputCanvas.height !== 30*density) outputCanvas.height = 30*density;
    const context = outputCanvas.getContext('2d');
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.clearRect(0,0,outputCanvas.width,outputCanvas.height);
    context.drawImage(renderCanvas,0,0,outputCanvas.width,outputCanvas.height);
  }
  let previous = '', colourTimer;
  let pointer = null;
  let revealState = null;
  let revealFrame = null;
  const pointerLayer = document.createElement('div');
  pointerLayer.className = 'portfolio-pointer';
  pointerLayer.setAttribute('aria-hidden','true');
  const pointerTopLayer = typeof pointerLayer.showPopover === 'function';
  if (pointerTopLayer) pointerLayer.setAttribute('popover','manual');
  else pointerLayer.hidden = true;
  pointerLayer.append(outputCanvas);
  document.body.append(pointerLayer);
  let activeDialog = null;
  function hidePointer() {
    if (pointerTopLayer) {
      if (pointerLayer.matches(':popover-open')) pointerLayer.hidePopover();
    } else pointerLayer.hidden = true;
  }
  function showPointer() {
    if (!pointer || !finePointer.matches) return;
    pointerLayer.style.transform = `translate3d(${pointer.x-3}px,${pointer.y-2}px,0)`;
    const dialog = document.querySelector('dialog[open]');
    if (dialog !== activeDialog) {
      // Keep the same pointer above a newly opened dialog, without replacing it.
      hidePointer();
      activeDialog = dialog;
    }
    if (pointerTopLayer) {
      if (!pointerLayer.matches(':popover-open')) pointerLayer.showPopover();
    } else pointerLayer.hidden = false;
    root.classList.add('has-drawn-cursor');
  }
  const trackPointer = event => {
    if (event.pointerType !== 'mouse') return;
    pointer = { x: event.clientX, y: event.clientY };
    showPointer();
  };
  document.addEventListener('pointermove',trackPointer,{passive:true});
  document.addEventListener('pointerdown',trackPointer,{passive:true});
  document.addEventListener('pointerover',trackPointer,{passive:true});
  document.documentElement.addEventListener('pointerleave',hidePointer);
  window.addEventListener('blur',hidePointer);
  window.addEventListener('focus',showPointer);
  new MutationObserver(showPointer).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});

  function followReveal(now) {
    revealFrame = null;
    if (!revealState) return;
    if (palette.classList.contains('is-intro-black') || !finePointer.matches || reduced.matches) {
      revealState = null;
      previous = '';
      syncColour();
      return;
    }
    const timing = revealState.animation.effect.getComputedTiming();
    if (revealState.touchedAt === null) {
      // Read the actual animated circle so the cursor follows its easing,
      // viewport size and position rather than a separate approximate timer.
      const clip = getComputedStyle(document.querySelector('.homepage')).clipPath;
      const match = clip.match(/circle\(([\d.]+)(px|vmax|vw|vh|%)?/);
      let radius = match ? Number(match[1]) : 0;
      const unit = match?.[2];
      if (unit === 'vmax') radius *= Math.max(innerWidth,innerHeight) / 100;
      else if (unit === 'vw') radius *= innerWidth / 100;
      else if (unit === 'vh') radius *= innerHeight / 100;
      else if (unit === '%') radius *= Math.hypot(innerWidth,innerHeight) / Math.SQRT2 / 100;
      const reachedPointer = pointer && Math.hypot(pointer.x-innerWidth/2,pointer.y-innerHeight/2) <= radius;
      if (revealState.ready && (reachedPointer || timing.progress === 1 || revealState.animation.playState === 'finished')) {
        revealState.touchedAt = now;
        const dx = pointer ? pointer.x-innerWidth/2 : 0;
        const dy = pointer ? pointer.y-innerHeight/2 : 1;
        const distance = Math.hypot(dx,dy) || 1;
        revealState.nx = dx/distance;
        revealState.ny = (dx || dy) ? dy/distance : 1;
      }
    }
    syncColour();
    if (!revealState) return;
    if (revealState.touchedAt !== null && now - revealState.touchedAt >= 440) {
      revealState = null;
      previous = '';
      syncColour();
      return;
    }
    revealFrame = requestAnimationFrame(followReveal);
  }
  palette.addEventListener('intro:reveal',event => {
    if (!finePointer.matches || reduced.matches) return;
    if (revealFrame !== null) cancelAnimationFrame(revealFrame);
    revealState = { animation: event.detail.animation, touchedAt: null, ready: true, nx: 0, ny: 1 };
    syncColour();
    revealFrame = requestAnimationFrame(followReveal);
  });
  function syncColour() {
    colourTimer = null;
    const styles = getComputedStyle(palette);
    const accent = (styles.getPropertyValue('--active-rgb') || styles.getPropertyValue('--accent') || '66 174 190').trim();
    let rgb = palette.classList.contains('is-intro-black')
      ? '255 255 255'
      : accent;
    if (palette.classList.contains('is-intro-black') && revealState) {
      if (revealFrame !== null) cancelAnimationFrame(revealFrame);
      revealFrame = null;
      revealState = null;
    }
    if (revealState) {
      const elapsed = revealState.touchedAt === null ? 0 : performance.now()-revealState.touchedAt;
      const t = Math.min(1,Math.max(0,elapsed/440));
      const blend = t*t*(3-2*t);
      rgb = rgb.split(/\s+/).map(channel=>Math.round(255+(Number(channel)-255)*blend)).join(' ');
      if (revealState.touchedAt !== null) {
        drawCursor(accent,{nx:revealState.nx,ny:revealState.ny,progress:t});
        previous = rgb;
        root.style.setProperty('--cursor-rgb',rgb);
        return;
      }
    }
    if (rgb === previous) return;
    previous = rgb;
    drawCursor(rgb);
    root.style.setProperty('--cursor-rgb',rgb);
  }
  syncColour();
  // A single static fallback covers the instant before the first mouse event.
  // Once positioned, this canvas remains the cursor throughout the entire site.
  const fallbackCanvas = document.createElement('canvas');
  fallbackCanvas.width = 26; fallbackCanvas.height = 30;
  fallbackCanvas.getContext('2d').drawImage(outputCanvas,0,0,26,30);
  root.style.setProperty('--portfolio-cursor',`url("${fallbackCanvas.toDataURL('image/png')}") 3 2`);
  root.classList.toggle('has-portfolio-cursor',finePointer.matches);
  finePointer.addEventListener('change',()=>{
    root.classList.toggle('has-portfolio-cursor',finePointer.matches);
    if (finePointer.matches) { previous=''; syncColour(); showPointer(); }
    else { hidePointer(); root.classList.remove('has-drawn-cursor'); }
  });
  window.addEventListener('resize',()=>{previous='';syncColour();},{passive:true});
  new MutationObserver(records => {
    if (!finePointer.matches) return;
    if (records.some(record => record.attributeName === 'class')) {
      clearTimeout(colourTimer);
      syncColour();
      return;
    }
    if (!colourTimer) colourTimer = setTimeout(syncColour,100);
  }).observe(palette,{attributes:true,attributeFilter:['style','class']});

  const rays = document.createElement('div');
  rays.className = 'cursor-click-rays';
  rays.setAttribute('aria-hidden','true');
  // Build the flanking rays as a mirrored pair around the existing center ray.
  const rayAxis = -Math.PI / 2 - axis;
  const raySpread = 40 * Math.PI / 180;
  const rayPath = [-raySpread,0,raySpread].map(offset => {
    const angle = rayAxis + offset;
    const point = radius => `${24 + radius * Math.cos(angle)} ${24 + radius * Math.sin(angle)}`;
    return `M${point(11)}L${point(18)}`;
  }).join('');
  rays.innerHTML = `<svg viewBox="0 0 48 48"><path d="${rayPath}"/></svg>`;
  const topLayer = typeof rays.showPopover === 'function';
  if (topLayer) rays.setAttribute('popover','manual');
  else rays.hidden = true;
  document.body.append(rays);
  let effect, sequence = 0;
  let clickCandidate = null;
  document.addEventListener('pointerdown',event => {
    clickCandidate = null;
    if (!finePointer.matches || event.pointerType !== 'mouse' || event.button !== 0 || reduced.matches) return;
    clickCandidate = {id:event.pointerId,x:event.clientX,y:event.clientY,selection:document.getSelection()?.toString() || ''};
  },{passive:true});
  document.addEventListener('pointermove',event => {
    if (!clickCandidate || event.pointerId !== clickCandidate.id) return;
    if (Math.hypot(event.clientX-clickCandidate.x,event.clientY-clickCandidate.y) > 4) clickCandidate = null;
  },{passive:true});
  document.addEventListener('pointercancel',()=>{clickCandidate=null;},{passive:true});
  document.addEventListener('dragstart',()=>{clickCandidate=null;},{passive:true});
  window.addEventListener('blur',()=>{clickCandidate=null;});
  document.addEventListener('click',event => {
    const candidate = clickCandidate;
    clickCandidate = null;
    if (!candidate || event.button !== 0 || event.detail !== 1 || !finePointer.matches || reduced.matches) return;
    const selection = document.getSelection();
    if (selection && !selection.isCollapsed && selection.toString() !== candidate.selection) return;
    if (Math.hypot(event.clientX-candidate.x,event.clientY-candidate.y) > 4) return;
    const token = ++sequence;
    effect?.cancel();
    rays.style.left = `${event.clientX - 24}px`;
    rays.style.top = `${event.clientY - 24}px`;
    rays.style.setProperty('--cursor-rgb',previous);
    if (topLayer) rays.showPopover();
    else rays.hidden = false;
    effect = rays.animate([
      {opacity:0,transform:'scale(.75)',offset:0},
      {opacity:.95,transform:'scale(1)',offset:.22},
      {opacity:0,transform:'scale(1.25)',offset:1}
    ],{duration:320,easing:'cubic-bezier(.22,.61,.36,1)',fill:'both'});
    effect.finished.then(() => {
      if (token !== sequence) return;
      if (topLayer) {
        if (rays.matches(':popover-open')) rays.hidePopover();
      } else rays.hidden = true;
    }).catch(() => {});
  },{passive:true});
})();
