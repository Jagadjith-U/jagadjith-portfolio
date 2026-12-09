/* Dates describe documented project use, not inferred first-use dates. */
const toolkitExperienceRecords = {
  code: [
    { summary: 'My familiarity with C centres on programming logic and the fundamentals used in embedded firmware.', focus: 'Control flow · Functions · Low-level code', context: 'Programming fundamentals and embedded learning' },
    { summary: 'I work with C++ through Arduino and ESP32 sketches, bringing together peripheral libraries, device state, and control logic.', focus: 'Arduino libraries · Device state · Peripheral control', context: 'LoRa Communication Device', dates: 'Dec 2025 – Mar 2026' },
    { summary: 'I use embedded programming to turn sensor inputs into useful behaviour, including movement control, display updates, and alerts.', focus: 'Sensor inputs · Control logic · Hardware outputs', context: 'Autonomous Smart Suitcase · Women’s Safety Alert System', dates: 'Sep–Dec 2024 · May–Jul 2025' },
    { summary: 'My practical Python work includes processing ECG data and connecting a forecasting model to its deployment on a Raspberry Pi.', focus: 'Signal processing · Model inference · Device integration', context: 'AFib Edge Prediction Capstone', dates: 'Aug–Nov 2026' },
    { summary: 'Java is part of my programming foundation, with a focus on structured code, object-oriented concepts, and application logic.', focus: 'Object-oriented programming · Application logic', context: 'General programming' },
    { summary: 'I use Kotlin for Android development. Dopamine Dot brings together app detection, session management, and controls for more intentional phone use.', focus: 'Android application logic · UI state · Local data', context: 'Dopamine Dot · AFib Android Application', dates: 'Aug–Nov 2026' },
  ],
  hardware: [
    { summary: 'I’ve used Arduino to turn sensor readings into practical behaviour: movement control in the suitcase and inputs, displays, and alerts in the safety system.', focus: 'Sensor integration · Prototyping · Control logic', context: 'Autonomous Smart Suitcase · Women’s Safety Alert System', dates: 'Sep–Dec 2024 · May–Jul 2025' },
    { summary: 'I use ESP32 firmware to connect peripherals and move data between devices. My projects include LoRa control and live ECG transfer over Wi-Fi.', focus: 'Peripheral interfaces · Wireless data · Firmware integration', context: 'LoRa Communication Device · AFib Edge Prediction Capstone', dates: 'Dec 2025 – Mar 2026 · Aug–Nov 2026' },
    { summary: 'The Raspberry Pi handles local ECG processing and ONNX inference in the AFib capstone, then shares progress and results with an Android application.', focus: 'Python services · Local inference · App communication', context: 'AFib Edge Prediction Capstone', dates: 'Aug–Nov 2026' },
    { summary: 'I worked with the MAX30003 as the ECG acquisition front end, connecting it to the ESP32 through SPI as part of the capstone’s sensing hardware.', focus: 'ECG acquisition · SPI integration · Hardware bring-up', context: 'AFib Edge Prediction Capstone', dates: 'Aug–Nov 2026' },
    { summary: 'My experience includes ultrasonic obstacle sensing, motor control, and the physical inputs and outputs that make an embedded prototype useful.', focus: 'Ultrasonic sensing · Motors · Buttons and alerts', context: 'Autonomous Smart Suitcase · Women’s Safety Alert System', dates: 'Sep–Dec 2024 · May–Jul 2025' },
  ],
  connect: [
    { summary: 'UART is part of my embedded interface toolkit for understanding serial links and communication between a controller and connected devices.', focus: 'Serial communication · Device interfaces', context: 'Embedded interface learning' },
    { summary: 'I used an I²C display in the women’s safety alert system to present device information alongside GPS, GSM, and physical inputs.', focus: 'Display integration · Peripheral communication', context: 'Women’s Safety Alert System · Maven Silicon Internship', dates: 'May–Jul 2025' },
    { summary: 'In the ECG acquisition system, SPI connects the ESP32 to the MAX30003 and microSD storage. This brings sensing and stored recordings into the same device workflow.', focus: 'ECG peripheral access · Storage interfaces', context: 'AFib Edge Prediction Capstone', dates: 'Aug–Nov 2026' },
    { summary: 'BLE is part of my wireless toolkit for low-energy links between nearby devices. I’m familiar with its role in connected embedded systems.', focus: 'Short-range wireless · Connected devices', context: 'Wireless interface learning' },
    { summary: 'My LoRa work includes device addressing, push-to-talk control, and busy-channel signalling for a portable radio device, alongside its custom hardware design.', focus: 'Radio control · Device addressing · Push-to-talk states', context: 'Portable LoRa Communication Device', dates: 'Dec 2025 – Mar 2026' },
    { summary: 'I integrated GSM into an Arduino-based women’s safety alert system alongside GPS, an I²C display, a buzzer, and physical inputs.', focus: 'Alert-system integration · Cellular communication', context: 'Women’s Safety Alert System · Maven Silicon Internship', dates: 'May–Jul 2025' },
  ],
  build: [
    { summary: 'I use Git and GitHub to keep project source organised and share the firmware, software, and design files behind my work.', focus: 'Version control · Source organisation · Collaboration', context: 'AFib Edge Prediction Capstone · LoRa Communication Device' },
    { summary: 'VS Code is part of my development workflow for reading, editing, and organising code across different parts of a project.', focus: 'Code editing · Project navigation', context: 'Software and embedded development' },
    { summary: 'I use Android Studio to develop Android applications, including Dopamine Dot and the interface for monitoring the AFib capstone.', focus: 'Android development · Kotlin · Application integration', context: 'Dopamine Dot · AFib Android Application', dates: 'Aug–Nov 2026' },
    { summary: 'I work with Arduino IDE for microcontroller sketches and hardware integration, from Arduino prototypes to ESP32 firmware.', focus: 'Sketch development · Libraries · Device programming', context: 'Smart Suitcase · Safety Alert System · ESP32 Projects', dates: 'Documented projects from 2024–2026' },
    { summary: 'I used Autodesk Fusion for the AFib acquisition unit’s enclosure, working around the board, mounting points, and space needed by the hardware.', focus: 'Enclosure modelling · Mechanical fit', context: 'AFib Carrier Enclosure', dates: '2026' },
    { summary: 'My KiCad work covers schematic and PCB design for embedded hardware, including component interfaces, routing, and checking the board design.', focus: 'Schematics · PCB layout · Design checks', context: 'AFib Acquisition Board · LoRa Device Hardware', dates: '2026 hardware work' },
    { summary: 'Keil µVision is part of my embedded development toolkit for working with microcontroller code and the development workflow around it.', focus: 'Microcontroller development · Embedded code', context: 'Embedded development and learning' },
  ],
  creative: [
    { summary: 'I used DaVinci Resolve for video editing during my freelance work for a couple of YouTube channels.', focus: 'Video editing · Visual pacing', context: 'Freelance YouTube Content Work', dates: '2024' },
    { summary: 'Premiere Pro is part of my creative toolkit for video editing and arranging footage into a clear sequence.', focus: 'Video editing · Timeline workflow', context: 'Creative video work' },
    { summary: 'I used Photoshop to design thumbnails for YouTube channels, working with composition, emphasis, and the details that help a thumbnail read clearly.', focus: 'Thumbnail design · Composition · Visual hierarchy', context: 'Freelance YouTube Content Work', dates: '2024' },
    { summary: 'Canva is part of my toolkit for visual layouts and quick design work around a project.', focus: 'Visual layouts · Design communication', context: 'Creative and project work' },
    { summary: 'I use Obsidian to organise notes and connect ideas, keeping the thinking around my work in one place.', focus: 'Note organisation · Connected ideas', context: 'Personal knowledge and learning' },
  ],
};

/* The toolkit uses the same live palette as the rest of the portfolio. */
class ToolkitWorkbench {
  constructor(section) {
    if (!section) return;
    this.section = section;
    this.tabs = [...section.querySelectorAll('[role="tab"]')];
    this.panel = section.querySelector('[role="tabpanel"]');
    this.grid = section.querySelector('.toolkit-tool-grid');
    this.instrument = section.querySelector('.toolkit-instrument');
    this.symbol = section.querySelector('.toolkit-symbol');
    this.name = section.querySelector('.toolkit-feature-name');
    this.note = section.querySelector('.toolkit-feature-note');
    this.opener = section.querySelector('.toolkit-orb-button');
    this.dialog = section.querySelector('.toolkit-detail');
    this.scroller = section.closest('.homepage');
    this.closing = false;
    this.motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.category = 'hardware';
    this.selected = 0;
    this.animation = null;
    this.groups = {
      code: {
        name: 'Programming', type: 'Language',
        note: 'Languages for firmware, applications, and working with data.',
        tools: [
          ['C', 'C', 'Low-level programming'],
          ['C++', 'C++', 'Embedded development'],
          ['Embedded C', '{ C }', 'Microcontroller firmware'],
          ['Python', 'Py', 'Data and automation'],
          ['Java', 'Jv', 'Application programming'],
          ['Kotlin', 'Kt', 'Android development'],
        ],
      },
      hardware: {
        name: 'Embedded Systems',
        note: 'Boards, sensors, and the hardware behind my projects.',
        tools: [
          ['Arduino Uno', 'UNO', 'Microcontroller prototyping'],
          ['ESP32', 'ESP', 'Connected embedded systems'],
          ['Raspberry Pi', 'Pi', 'Edge computing'],
          ['MAX30003', 'ECG', 'Single-lead ECG acquisition'],
          ['Sensors & actuators', 'I/O', 'Sensing and physical control'],
        ],
      },
      connect: {
        name: 'Interfaces & Wireless',
        note: 'The connections that let devices exchange information.',
        tools: [
          ['UART', 'UART', 'Serial communication'],
          ['I²C', 'I²C', 'Two-wire device interfaces'],
          ['SPI', 'SPI', 'Peripheral communication'],
          ['BLE', 'BLE', 'Bluetooth Low Energy'],
          ['LoRa / SX127x', 'LoRa', 'Long-range radio'],
          ['GSM', 'GSM', 'Cellular communication'],
        ],
      },
      build: {
        name: 'Design & Development',
        note: 'Tools for writing, designing, testing, and collaborating.',
        tools: [
          ['Git & GitHub', 'Git', 'Version control and collaboration'],
          ['VS Code', '</>', 'Code editing'],
          ['Android Studio', 'AS', 'Android app development'],
          ['Arduino IDE', 'IDE', 'Firmware development'],
          ['Autodesk Fusion', '3D', 'CAD and enclosure design'],
          ['KiCad', 'PCB', 'Schematic and PCB design'],
          ['Keil µVision 5', 'µV', 'Embedded development'],
        ],
      },
      creative: {
        name: 'Creative & Other',
        note: 'For the visual work, editing, and ideas around the engineering.',
        tools: [
          ['DaVinci Resolve', 'Dr', 'Video editing and colour'],
          ['Premiere Pro', 'Pr', 'Video editing'],
          ['Photoshop', 'Ps', 'Thumbnails and graphic design'],
          ['Canva', 'Ca', 'Visual communication'],
          ['Obsidian', 'Ob', 'Notes and connected ideas'],
        ],
      },
    };

    this.tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => this.setCategory(tab.dataset.toolkitCategory));
      tab.addEventListener('keydown', (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const directions = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
        let next;
        if (event.key in directions) next = (index + directions[event.key] + this.tabs.length) % this.tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = this.tabs.length - 1;
        else return;
        event.preventDefault();
        this.tabs[next].focus();
        this.setCategory(this.tabs[next].dataset.toolkitCategory);
      });
    });

    this.grid.addEventListener('click', (event) => {
      this.selectFromEvent(event);
    });
    this.grid.addEventListener('focusin', (event) => this.selectFromEvent(event));
    this.grid.addEventListener('pointerover', (event) => {
      if (event.pointerType === 'mouse' && !this.dialog.open) this.selectFromEvent(event);
    });

    this.opener.addEventListener('click', () => this.openDetails());
    this.dialog.querySelector('.toolkit-detail-close').addEventListener('click', () => this.closeDetails());
    this.dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.closeDetails();
    });
    this.dialog.addEventListener('click', (event) => {
      if (event.target !== this.dialog) return;
      const bounds = this.dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) this.closeDetails();
    });
    this.dialog.addEventListener('close', () => {
      this.detailMorph?.cancel();
      this.detailContent?.cancel();
      this.dialog.classList.remove('is-closing');
      this.scroller?.classList.remove('is-toolkit-detail-open');
      this.opener.setAttribute('aria-expanded', 'false');
      this.closing = false;
      (this.detailReturnFocus || this.opener).focus({ preventScroll: true });
      clearTimeout(this.detailFocusTimer);
      this.opener.classList.remove('is-detail-transitioning');
      if (this.scroller && Number.isFinite(this.detailScrollTop)) {
        this.scroller.scrollTop = this.detailScrollTop;
        requestAnimationFrame(() => { this.scroller.scrollTop = this.detailScrollTop; });
      }
    });

    this.observer = new IntersectionObserver((entries) => {
      this.section.classList.toggle('is-toolkit-visible', entries[0].isIntersecting);
    }, { root: document.querySelector('.homepage'), threshold: 0.22 });
    this.observer.observe(section);
  }

  selectFromEvent(event) {
    const button = event.target.closest('[data-tool]');
    if (button && this.grid.contains(button)) this.selectTool(Number(button.dataset.tool));
  }

  setCategory(category) {
    if (category === this.category) return;
    const scroller = this.section.closest('.homepage');
    const sectionRect = this.section.getBoundingClientRect();
    const viewport = scroller?.clientHeight || window.innerHeight;
    const keepFullScreen = window.innerWidth > 760
      && Math.abs(sectionRect.top) < viewport * 0.15
      && !scroller?.classList.contains('is-guided-navigation');
    const sectionTop = scroller
      ? sectionRect.top - scroller.getBoundingClientRect().top + scroller.scrollTop
      : 0;
    this.category = category;
    const group = this.groups[category];
    this.tabs.forEach((tab) => {
      const active = tab.dataset.toolkitCategory === category;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    this.panel.setAttribute('aria-labelledby', `toolkit-tab-${category}`);
    this.section.querySelector('.toolkit-category-note').textContent = group.note;
    this.section.querySelector('.toolkit-category-name').textContent = group.name;
    this.section.querySelector('.toolkit-tool-count').textContent = `${group.tools.length} tools`;

    const buttons = group.tools.map(([name, symbol, note], index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'toolkit-tool';
      button.dataset.tool = index;
      button.setAttribute('aria-pressed', 'false');
      const label = document.createElement('span');
      label.textContent = name;
      const description = document.createElement('small');
      description.textContent = note;
      button.append(label, description);
      return button;
    });
    this.grid.replaceChildren(...buttons);
    if (!this.motion.matches) {
      this.grid.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
    this.selected = -1;
    this.selectTool(0);
    // Changing a category must not let focus or browser anchoring pan the page.
    if (keepFullScreen && scroller) {
      scroller.scrollTop = sectionTop;
      requestAnimationFrame(() => {
        if (this.category === category) scroller.scrollTop = sectionTop;
      });
    }
  }

  selectTool(index) {
    if (index === this.selected) return;
    this.selected = index;
    const [name, symbol, note] = this.groups[this.category].tools[index];
    this.grid.querySelectorAll('.toolkit-tool').forEach((button, buttonIndex) => {
      const active = buttonIndex === index;
      button.classList.toggle('is-selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
    this.animation?.cancel();
    this.symbol.textContent = symbol;
    this.symbol.classList.toggle('is-long', symbol.length > 3);
    this.name.textContent = name;
    this.note.textContent = note;
    this.opener.setAttribute('aria-label', `View ${name} experience`);
    if (!this.motion.matches) {
      this.animation = this.symbol.animate([
        { opacity: 0, transform: 'translateY(8px) scale(0.97)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ], { duration: 330, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
  }

  openDetails(originElement = this.opener) {
    if (this.dialog.open) return;
    const [name, symbol] = this.groups[this.category].tools[this.selected];
    const record = toolkitExperienceRecords[this.category][this.selected];
    this.dialog.querySelector('.toolkit-detail-category').textContent = this.groups[this.category].name;
    this.dialog.querySelector('#toolkit-detail-title').textContent = name;
    this.dialog.querySelector('.toolkit-detail-symbol').textContent = symbol;
    this.dialog.querySelector('#toolkit-detail-description').textContent = record.summary;
    this.dialog.querySelector('.toolkit-detail-focus').textContent = record.focus;
    this.dialog.querySelector('.toolkit-detail-context-label').textContent = record.dates ? 'Used in' : 'Use context';
    this.dialog.querySelector('.toolkit-detail-context').textContent = record.context;
    this.dialog.querySelector('.toolkit-detail-date-row').hidden = !record.dates;
    this.dialog.querySelector('.toolkit-detail-dates').textContent = record.dates || '';
    const origin = originElement.getBoundingClientRect();
    this.detailReturnFocus = originElement;
    clearTimeout(this.detailFocusTimer);
    this.opener.classList.add('is-detail-transitioning');
    this.detailScrollTop = this.scroller?.scrollTop;
    this.dialog.classList.remove('is-closing');
    this.scroller?.classList.add('is-toolkit-detail-open');
    this.dialog.showModal();
    this.dialog.scrollTop = 0;
    this.opener.setAttribute('aria-expanded', 'true');
    if (this.scroller) {
      this.scroller.scrollTop = this.detailScrollTop;
      requestAnimationFrame(() => { this.scroller.scrollTop = this.detailScrollTop; });
    }

    if (this.motion.matches) return;
    const bounds = this.dialog.getBoundingClientRect();
    const x = origin.left + origin.width / 2 - bounds.left - bounds.width / 2;
    const y = origin.top + origin.height / 2 - bounds.top - bounds.height / 2;
    const scaleX = origin.width / bounds.width;
    const scaleY = origin.height / bounds.height;
    this.detailOrigin = { opacity: 0.4, transform: `translate(${x}px, ${y}px) scale(${scaleX}, ${scaleY})`, borderRadius: '50%' };
    this.detailMorph = this.dialog.animate([
      this.detailOrigin,
      { opacity: 1, transform: 'translate(0, 0) scale(1, 1)', borderRadius: '14px' },
    ], { duration: 460, fill: 'both', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    this.detailContent = this.dialog.querySelector('.toolkit-detail-inner').animate([
      { opacity: 0 }, { opacity: 1 },
    ], { duration: 260, delay: 110, fill: 'both', easing: 'ease-out' });
  }

  async closeDetails() {
    if (!this.dialog.open || this.closing) return;
    this.closing = true;
    if (!this.motion.matches && this.detailMorph) {
      // Match the opening's duration and easing rather than reversing its ease-out.
      const duration = Math.min(460, Math.max(1, Number(this.detailMorph.currentTime) || 0));
      const appearance = getComputedStyle(this.dialog);
      const current = { opacity: appearance.opacity, transform: appearance.transform, borderRadius: appearance.borderRadius };
      this.dialog.style.setProperty('--toolkit-close-duration', `${duration}ms`);
      this.dialog.classList.add('is-closing');
      const inner = this.dialog.querySelector('.toolkit-detail-inner');
      const opacity = getComputedStyle(inner).opacity;
      this.detailContent?.cancel();
      this.detailContent = inner.animate([{ opacity }, { opacity: 0 }],
        { duration: Math.min(260, duration), fill: 'both', easing: 'ease-out' });
      this.detailMorph.cancel();
      // Finish transparent so removing the dialog cannot flash over the circle.
      this.detailMorph = this.dialog.animate([current, { ...this.detailOrigin, opacity: 0 }],
        { duration, fill: 'both', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      // Resolve the 160ms blur transition shortly before the circle settles.
      this.detailFocusTimer = setTimeout(() => {
        this.opener.classList.remove('is-detail-transitioning');
      }, Math.max(0, duration - 220));
      await this.detailMorph.finished.catch(() => {});
    }
    this.dialog.close();
  }
}

new ToolkitWorkbench(document.getElementById('toolkit'));

// A small landing zone, matching the gentle settle used on project screens.
class ToolkitSettle {
  constructor(section) {
    this.section = section;
    this.scroller = section?.closest('.homepage');
    this.motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!this.scroller) return;
    this.cancel = this.cancel.bind(this);
    this.scroller.addEventListener('scroll', () => {
      if (this.settling) return;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.settle(), 130);
    }, { passive: true });
    ['wheel', 'touchstart', 'pointerdown'].forEach((type) => {
      this.scroller.addEventListener(type, this.cancel, { passive: true });
    });
    window.addEventListener('resize', this.cancel, { passive: true });
    window.addEventListener('keydown', (event) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) this.cancel();
    });
  }

  cancel() {
    clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
    this.settling = false;
  }

  blocked() {
    return !this.scroller.classList.contains('is-ready')
      || this.scroller.matches('.is-guided-navigation, .is-about-locked, .is-toolkit-detail-open, .is-project-detail-open');
  }

  settle() {
    if (this.blocked() || this.motion.matches || this.section.offsetHeight > this.scroller.clientHeight + 2) return;
    const from = this.scroller.scrollTop;
    const destination = this.section.getBoundingClientRect().top - this.scroller.getBoundingClientRect().top + from;
    const distance = destination - from;
    const viewport = this.scroller.clientHeight;
    if (Math.abs(distance) < 1 || Math.abs(distance) > viewport * 0.12) return;
    const duration = Math.min(440, Math.max(260, 260 + Math.abs(distance) / viewport * 900));
    const start = performance.now();
    this.settling = true;
    const move = (now) => {
      if (this.blocked()) { this.cancel(); return; }
      const t = Math.min(1, (now - start) / duration);
      const eased = t ** 3 * (t * (t * 6 - 15) + 10);
      this.scroller.scrollTop = from + distance * eased;
      if (t < 1) this.frame = requestAnimationFrame(move);
      else this.settling = false;
    };
    this.frame = requestAnimationFrame(move);
  }
}

new ToolkitSettle(document.getElementById('toolkit'));
