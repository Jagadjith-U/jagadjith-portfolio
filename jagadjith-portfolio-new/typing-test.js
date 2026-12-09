(() => {
  const dialog = document.querySelector('.typing-test');
  const launch = document.querySelector('.typing-launch');
  if (!dialog || !launch) return;
  const personalPassage = 'I build hardware, write software, and spend a fair amount of time getting them to agree. If your team could use someone who enjoys that sort of thing, we should talk.';
  let passage = personalPassage;
  const wordBank = 'after again almost along always another answer around before begin better between build change clear close coffee colour could detail different early enough every field find first follow form fresh friend from garden good great green hand happy home idea keep kind know later learn light little long look make might moment morning move music near next night often open other paper people place point quiet ready right river round simple small something sound space start still story summer table take team thing think through time together today under until useful walk warm water where while window work world write'.split(' ');
  function randomPassage() {
    const words = [...wordBank];
    for (let i=words.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [words[i],words[j]] = [words[j],words[i]];
    }
    let next = words.slice(0,24).join(' ');
    if (next === passage) next = words.slice(1,25).join(' ');
    return next;
  }
  const input = dialog.querySelector('textarea');
  const text = dialog.querySelector('.typing-passage');
  const surface = dialog.querySelector('.typing-surface');
  const caret = dialog.querySelector('.typing-caret');
  const startButton = dialog.querySelector('.typing-start');
  const reference = dialog.querySelector('#typing-reference');
  const intro = dialog.querySelector('.typing-intro');
  const contact = dialog.querySelector('.typing-contact');
  const footer = dialog.querySelector('.typing-footer');
  const result = dialog.querySelector('.typing-result-layer');
  const resultAction = dialog.querySelector('.typing-result-action');
  const status = dialog.querySelector('.typing-status');
  const progress = dialog.querySelector('#typing-progress');
  const wpm = dialog.querySelector('#typing-wpm');
  const accuracy = dialog.querySelector('#typing-accuracy');
  let ready = false, started = null, finished = false, interval, closeTimer, resultTimer, previous = '', attempts = 0, correctAttempts = 0;
  const letters = [];
  function renderPassage() {
    reference.textContent = passage;
    input.maxLength = passage.length;
    text.replaceChildren();
    letters.length = 0;
    passage.split(/( )/).forEach(word => {
    const group = document.createElement('span');
    group.className = word === ' ' ? 'typing-space' : 'typing-word';
    [...word].forEach(letter => {
      const span = document.createElement('span');
      span.textContent = letter;
      group.append(span); letters.push(span);
    });
    text.append(group);
    });
    text.scrollTop = 0;
  }
  function positionCaret() {
    const current = letters[Math.min(input.value.length,letters.length-1)];
    if (!current || !dialog.open) return;
    text.scrollTop = Math.max(0,current.offsetTop-text.clientHeight/3);
    const r = current.getBoundingClientRect(), box = surface.getBoundingClientRect();
    const x = input.value.length === passage.length ? r.right : r.left;
    caret.style.transform = `translate3d(${x-box.left}px,${r.top-box.top}px,0)`;
    caret.style.height = `${r.height}px`;
  }
  function paint() {
    letters.forEach((letter,i) => {
      letter.className = i < input.value.length ? (input.value[i] === passage[i] ? 'is-correct' : 'is-wrong') : (i === input.value.length ? 'is-current' : '');
    });
    positionCaret();
  }
  function metrics(now = performance.now()) {
    const elapsed = started === null ? 0 : Math.max(0,now-started);
    const correct = [...input.value].filter((letter,i) => letter === passage[i]).length;
    progress.textContent = `${Math.floor(correct/passage.length*100)}%`;
    wpm.textContent = String(elapsed >= 1000 ? Math.round((correct/5)/(elapsed/60000)) : 0);
    accuracy.textContent = attempts ? `${Math.round(correctAttempts/attempts*100)}%` : '—';
    return elapsed;
  }
  function finish() {
    if (finished) return;
    finished = true;
    clearInterval(interval);
    metrics();
    input.readOnly = true;
    input.disabled = true;
    surface.classList.add('is-finished');
    dialog.classList.add('is-complete');
    result.hidden = false;
    resultTimer = setTimeout(() => {
      resultAction.append(contact);
      result.classList.add('is-visible');
    },180);
    input.blur();
    status.textContent = `Complete. ${wpm.textContent} WPM · ${accuracy.textContent} accuracy.`;
  }
  function reset(nextPassage = passage) {
    clearInterval(interval);
    clearTimeout(resultTimer);
    footer.append(contact);
    result.hidden = true;
    result.classList.remove('is-visible');
    dialog.classList.remove('is-complete');
    passage = nextPassage;
    renderPassage();
    intro.textContent = passage === personalPassage ? 'A short passage. No time limit.' : 'So you like typing tests. Try these random words.';
    started = null; finished = false; previous = ''; attempts = 0; correctAttempts = 0;
    ready = false;
    input.value = ''; input.readOnly = false; input.disabled = true;
    startButton.disabled = false;
    reference.hidden = true;
    surface.classList.remove('is-ready');
    surface.classList.remove('is-finished');
    status.textContent = 'Select Ready? to reveal the passage.';
    paint(); metrics();
  }
  input.addEventListener('input',event => {
    if (!ready || finished) { input.value = previous; return; }
    if (input.isComposing || event.isComposing) return;
    const value = input.value;
    if (started === null && value.length) {
      started = performance.now();
      interval = setInterval(() => metrics(),250);
      status.textContent = 'Finish the passage at your own pace.';
    }
    let prefix = 0, suffix = 0;
    while (prefix < Math.min(previous.length,value.length) && previous[prefix] === value[prefix]) prefix++;
    while (suffix < Math.min(previous.length-prefix,value.length-prefix) && previous[previous.length-1-suffix] === value[value.length-1-suffix]) suffix++;
    for (let i=prefix;i<value.length-suffix;i++) { attempts++; if (value[i] === passage[i]) correctAttempts++; }
    previous = value;
    paint(); metrics();
    if (value === passage) finish();
  });
  input.addEventListener('paste',event => { event.preventDefault(); status.textContent = 'Type it yourself to get a meaningful result.'; });
  input.addEventListener('drop',event => event.preventDefault());
  function close() {
    clearInterval(interval);
    dialog.classList.remove('is-visible');
    closeTimer = setTimeout(() => { dialog.close(); launch.focus({preventScroll:true}); },220);
  }
  launch.addEventListener('click',() => {
    clearTimeout(closeTimer); reset(personalPassage); dialog.showModal();
    requestAnimationFrame(() => { dialog.classList.add('is-visible'); positionCaret(); });
    startButton.focus({preventScroll:true});
  });
  dialog.querySelector('.typing-close').addEventListener('click',close);
  dialog.addEventListener('cancel',event => { event.preventDefault(); close(); });
  dialog.addEventListener('click',event => { if (event.target === dialog) { const r=dialog.getBoundingClientRect(); if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) close(); } });
  startButton.addEventListener('click',() => {
    ready = true; input.disabled = false; startButton.disabled = true; reference.hidden = false;
    surface.classList.add('is-ready');
    status.textContent = 'Start typing when you’re ready. There is no time limit.';
    input.focus({preventScroll:true});
    positionCaret();
  });
  dialog.querySelector('.typing-restart').addEventListener('click',() => { reset(finished ? randomPassage() : passage); startButton.focus({preventScroll:true}); });
  input.addEventListener('focus',positionCaret);
  window.addEventListener('resize',positionCaret);
  reset();
})();
