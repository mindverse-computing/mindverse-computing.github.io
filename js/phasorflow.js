'use strict';

(() => {
  const map = document.querySelector('.phasor-map');
  if (!map) return;

  const art = map.querySelector('.phasor-art');
  const ink = map.querySelector('.phasor-ink');
  const lines = map.querySelector('.phasor-lines');
  const targets = map.querySelector('.phasor-targets');
  const detail = map.querySelector('.phasor-detail');
  const summary = detail.querySelector('p');
  const instruction = summary.textContent;
  const link = detail.querySelector('a');
  const matterButton = detail.querySelector('button');
  const enlarge = document.querySelector('#phasor-enlarge');
  const dialog = document.querySelector('.phasor-dialog');
  const slot = map.parentElement;
  const scroll = map.querySelector('.phasor-scroll');
  const image = art.querySelector('img');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const nodes = new Map();
  let selected = null;
  let preview = null;
  let animations = [];

  // Coordinates follow the original 1100 × 614 artwork, including its five distinct QPU ports.
  const branches = [
    { key: 'plasma', name: 'PlasmaPhasor', domain: 'Plasma Dynamics', theme: 'plasma',
      target: 'agentic-plasma', y: 147, right: 801,
      incoming: 'M482 292 C491 292 501 287 510 280 C515 276 520 266 525 254 C528 246 532 228 535 214 C538 200 542 178 545 170 C548 162 552 156 555 154 C562 150 568 147 575 147 C579 147 583 147 587 147',
      outgoing: 'M801 147 C809 147 817 148 825 150 C829 151 833 154 837 159 C840 163 843 171 846 181 C849 190 851 216 854 226 C858 240 861 252 865 256 C870 262 876 265 881 266 C888 267 894 268 901 268',
      summary: 'Track phase mixing in a plasma and compare it with a kinetic reference.' },
    { key: 'fluid', name: 'FluidPhasor', domain: 'Fluid Dynamics', theme: 'fluid',
      target: 'agentic-fluid', y: 230, right: 798,
      incoming: 'M482 292 C491 292 501 291 510 289 C515 288 520 286 525 282 C528 280 532 274 535 269 C538 264 542 253 545 248 C548 243 552 238 555 236 C559 233 564 230 568 230 C574 230 581 230 587 230',
      outgoing: 'M798 230 C804 230 809 230 815 230 C821 230 826 233 832 237 C835 239 839 244 842 249 C846 255 850 268 854 273 C858 278 861 282 865 284 C870 287 876 289 881 290 C888 291 894 292 901 292',
      summary: 'Trace circulation around a loop and follow the phases of flow modes.' },
    { key: 'omics', name: 'BioPhasor', domain: 'Quantum Virtual Omics', theme: 'omics',
      target: 'agentic-omics', y: 313, right: 798,
      incoming: 'M503 313 H587', outgoing: 'M798 313 H901',
      summary: 'Compare molecular profiles encoded by amplitude and phase across cell populations.' },
    { key: 'mind', name: 'NeuroPhasor', domain: 'Quantum Virtual Mind', theme: 'mind',
      target: 'agentic-bci', y: 400, right: 798,
      incoming: 'M482 334 C491 334 501 335 510 336 C515 337 520 340 525 344 C528 347 532 351 535 357 C538 363 542 375 545 380 C548 385 552 390 555 392 C559 395 564 397 568 398 C574 399 580 400 586 400',
      outgoing: 'M798 400 C804 400 809 399 815 398 C821 397 826 394 832 390 C835 388 839 383 842 378 C846 372 850 358 854 353 C858 348 861 344 865 342 C870 339 876 337 881 336 C888 335 894 334 901 334',
      summary: 'Follow phase and instantaneous frequency across EEG channels.' },
    { key: 'finance', name: 'EconoPhasor', domain: 'Quantum Virtual Finance', theme: 'finance',
      target: 'agentic-finance', y: 485, right: 798,
      incoming: 'M482 334 C491 334 501 340 510 348 C515 352 520 361 525 374 C528 383 532 403 535 418 C538 433 542 457 545 464 C548 471 552 476 555 478 C559 481 564 484 568 484 C574 485 580 485 586 485',
      outgoing: 'M798 486 C804 486 809 486 815 485 C821 484 826 482 832 478 C835 476 839 470 842 462 C845 455 847 433 850 420 C853 406 856 386 859 380 C864 370 868 364 873 362 C879 360 884 359 890 358 C894 358 897 357 901 357',
      summary: 'Explore changing market regimes and relationships between assets.' },
  ];

  function svg(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    return el;
  }

  function wire(group, d) {
    group.append(svg('path', { d, class: 'phasor-route' }));
    const signal = svg('path', { d, class: 'phasor-signal', pathLength: '1' });
    group.append(signal);
    return signal;
  }

  function hotspot(item, x, y, width, height) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'phasor-target';
    const name = item.domain ? item.name + ' · ' + item.domain : item.name;
    b.setAttribute('aria-label', name);
    b.setAttribute('aria-pressed', 'false');
    b.title = name;
    Object.assign(b.style, {
      left: (x / 11) + '%', top: (y / 6.14) + '%',
      width: (width / 11) + '%', height: (height / 6.14) + '%',
    });
    targets.append(b);
    return b;
  }

  function hardware(key, name, text, bounds, shape, attrs) {
    const group = svg('g', { class: 'phasor-hardware' });
    group.append(svg(shape, { ...attrs, class: 'phasor-outline' }));
    lines.append(group);
    const item = { key, name, summary: text, group };
    item.button = hotspot(item, ...bounds);
    nodes.set(key, item);
    return item;
  }

  const ppu = hardware('ppu', 'Phasor Processing Unit',
    'The PPU supplies the phasor data stream to the PhasorFlow engine.',
    [82, 248, 115, 130], 'rect', { x: 97, y: 272, width: 84, height: 83, rx: 5 });
  const stem = wire(ppu.group, 'M193 313 H301');
  const engine = hardware('engine', 'PhasorFlow engine',
    'The engine branches into five scientific models before quantum mapping or simulation.',
    [319, 236, 154, 154], 'circle', { cx: 397, cy: 313, r: 65 });
  for (const item of branches) {
    const y = item.y;
    const end = item.right;
    const d = 'M644 ' + (y - 17) + ' H' + (end - 7) + ' Q' + end + ' ' + (y - 17) + ' ' +
      end + ' ' + (y - 10) + ' V' + (y + 10) + ' Q' + end + ' ' + (y + 17) + ' ' +
      (end - 7) + ' ' + (y + 17) + ' H644 A28 28 0 1 1 644 ' + (y - 17) + 'Z';
    const color = 'var(--' + item.theme + ')';
    ink.append(svg('path', { d, fill: color }));
    ink.append(svg('path', { d: item.incoming + ' ' + item.outgoing, fill: 'none', stroke: color, 'stroke-width': 6 }));
    item.group = svg('g', {});
    item.group.style.color = color;
    item.input = wire(item.group, item.incoming);
    item.output = wire(item.group, item.outgoing);
    item.group.append(svg('path', { d, class: 'phasor-outline' }));
    lines.append(item.group);
    item.button = hotspot(item, 587, y - 32, end - 587 + 7, 64);
    nodes.set(item.key, item);
  }
  const qpu = hardware('qpu', 'Quantum Processing Unit',
    'The five model paths converge at quantum mapping or simulation.',
    [912, 260, 110, 107], 'rect', { x: 932, y: 278, width: 70, height: 71, rx: 6 });
  const matter = { key: 'matter', name: 'Quantum Matter', theme: 'matter', target: 'agentic-matter',
    summary: 'Map a matter Hamiltonian to qubits and compare its observables with a classical reference.',
    button: matterButton };
  nodes.set(matter.key, matter);

  function pulse(signal, delay) {
    if (!signal.animate) return;
    animations.push(signal.animate([
      { strokeDashoffset: '0.1', opacity: 0 }, { opacity: 1, offset: 0.12 },
      { opacity: 1, offset: 0.85 }, { strokeDashoffset: '-1', opacity: 0 },
    ], { duration: 560, delay, easing: 'linear' }));
  }

  function paint(play) {
    for (const a of animations) a.cancel();
    animations = [];
    const active = preview || selected;
    const overview = active === ppu || active === engine || active === qpu;
    map.style.setProperty('--trace-color', active?.theme ? 'var(--' + active.theme + ')' : 'var(--blue)');
    for (const item of nodes.values()) item.button.setAttribute('aria-pressed', String(item === selected));
    for (const item of [ppu, engine]) item.group.classList.toggle('phasor-lit', !!active && active !== matter);
    qpu.group.classList.toggle('phasor-lit', !!active);
    const motion = play && active && !reduceMotion.matches;
    if (motion && active !== matter) pulse(stem, 0);
    for (const item of branches) {
      const lit = overview || item === active;
      item.group.classList.toggle('phasor-lit', lit);
      if (motion && lit) {
        pulse(item.input, 400);
        pulse(item.output, 860);
      }
    }
  }

  function select(item) {
    selected = item;
    preview = null;
    summary.textContent = item ? item.name + ' · ' + item.summary : instruction;
    link.hidden = !item?.target;
    if (item?.target) {
      link.href = '#' + item.target;
      link.style.color = 'var(--' + item.theme + ')';
      link.setAttribute('aria-label', 'Explore ' + (item.domain || item.name) + ' research');
    } else {
      link.removeAttribute('href');
    }
    paint(true);
  }
  for (const item of nodes.values()) {
    const show = () => {
      if (preview !== item) {
        preview = item;
        paint(true);
      }
    };
    const leave = () => {
      if (preview === item) {
        preview = null;
        paint(false);
      }
    };
    item.button.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') show(); });
    item.button.addEventListener('pointerleave', leave);
    item.button.addEventListener('focus', () => { if (item.button.matches(':focus-visible')) show(); });
    item.button.addEventListener('blur', leave);
    item.button.addEventListener('click', () => select(item));
  }
  map.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || dialog.open) return;
    if (document.activeElement === link) selected?.button.focus();
    select(null);
  });
  reduceMotion.addEventListener('change', () => paint(false));

  function centerModels() {
    if (scroll.clientWidth < art.clientWidth) {
      scroll.scrollLeft = art.clientWidth * 0.61 - scroll.clientWidth / 2;
    }
  }
  const scale = dialog.querySelector('.phasor-scale');
  art.style.setProperty('--source-width', image.getAttribute('width') + 'px');
  scale.addEventListener('click', () => {
    const native = dialog.classList.toggle('is-native');
    scale.setAttribute('aria-pressed', String(native));
    const focus = selected?.button.closest('.phasor-target') || nodes.get('omics').button;
    const nodeBox = focus.getBoundingClientRect();
    const artBox = art.getBoundingClientRect();
    scroll.scrollLeft = nodeBox.left - artBox.left + (nodeBox.width - scroll.clientWidth) / 2;
    scroll.scrollTop = nodeBox.top - artBox.top + (nodeBox.height - scroll.clientHeight) / 2;
  });
  let previousScroll = 0;
  enlarge.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || typeof dialog.showModal !== 'function') return;
    e.preventDefault();
    previousScroll = scroll.scrollLeft;
    dialog.append(map);
    dialog.showModal();
    image.src = enlarge.href;
    centerModels();
  });
  dialog.querySelector('.phasor-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    dialog.classList.remove('is-native');
    scale.setAttribute('aria-pressed', 'false');
    slot.append(map);
    scroll.scrollTop = 0;
    scroll.scrollLeft = previousScroll;
    preview = null;
    paint(false);
  });
  link.addEventListener('click', (e) => {
    if (dialog.open && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) dialog.close();
  });
  detail.hidden = false;
  centerModels();
})();

