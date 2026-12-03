(() => {
  'use strict';

  const sectors = [...document.querySelectorAll('.demo-sector')];
  const links = [...document.querySelectorAll('.demo-switcher a')];
  const stopPlayback = new Map();
  const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

  function clonePanel(id) {
    return document.getElementById(id).content.firstElementChild.cloneNode(true);
  }

  function formatValue(value, unit) {
    const space = unit && unit !== '%' ? ' ' : '';
    return number.format(value) + space + unit;
  }

  function prepareDashboard(section) {
    const panels = section.querySelector('.demo-panels');
    const stage = panels.querySelector('.demo-stage');
    const scenes = [...stage.querySelectorAll('.demo-scene')];
    const settings = clonePanel('demo-settings');
    const readout = clonePanel('demo-readout');
    const viewport = clonePanel('demo-viewport');
    const canvas = viewport.querySelector('canvas');
    stage.prepend(viewport);
    viewport.prepend(...scenes);
    const dialogue = clonePanel('demo-dialogue');
    panels.prepend(settings);
    stage.append(readout);
    panels.append(dialogue);
    panels.classList.add('is-interactive');

    const scenario = settings.querySelector('[data-scenario]');
    const slider = settings.querySelector('[data-position]');
    const axisLabel = settings.querySelector('[data-axis-label]');
    const axisValue = settings.querySelector('[data-axis-value]');
    const traceToggle = settings.querySelector('[data-show-trace]');
    const trace = readout.querySelector('[data-trace]');
    const playButton = readout.querySelector('[data-play]');
    const display = settings.querySelector('[data-display]');
    const detail = settings.querySelector('[data-detail]');
    const speed = settings.querySelector('[data-speed]');
    const inputs = [...settings.querySelectorAll('[data-param]')];
    const speaker = dialogue.querySelector('[data-speaker]');
    const log = dialogue.querySelector('.demo-log');
    let data, samples, subject, points;
    let timer = null;
    let frame = null;
    let low, high;
    const canRender = Boolean(canvas.getContext('2d'));
    if (!canRender) {
      display.value = 'image';
      display.disabled = true;
    }

    function refreshField() {
      if (frame !== null || display.value === 'image' || section.hidden) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        if (section.hidden || display.value === 'image') return;
        const index = Number(slider.value);
        window.AgentomeFields.draw(canvas, {
          key: data.field, sector: section.id,
          a: Number(inputs[0].value), b: Number(inputs[1].value), detail: Number(detail.value),
          t: index / (samples.length - 1), value: (samples[index] - low) / (high - low || 1),
          samples, low, high,
        });
      });
    }
    // A newly selected sector gains dimensions even after the window has finished resizing.
    new ResizeObserver(refreshField).observe(canvas);

    function setDisplay() {
      const artwork = display.value === 'image';
      viewport.classList.toggle('is-artwork', artwork);
      settings.querySelector('[data-field-controls]').hidden = artwork;
      viewport.querySelector('[data-view-kind]').textContent = artwork ? 'Scenario artwork' : 'Illustrative geometry';
      viewport.querySelector('[data-view-key]').textContent = artwork ? '' : window.AgentomeFields.fields[data.field][1];
      canvas.hidden = artwork;
      refreshField();
    }

    function updateParams() {
      const defs = window.AgentomeFields.fields[data.field].slice(2);
      inputs.forEach((input, i) => {
        const value = input.value + defs[i].unit;
        input.closest('label').querySelector('output').textContent = value;
        input.setAttribute('aria-valuetext', value);
      });
      refreshField();
    }

    slider.id = section.id + '-position';
    axisValue.setAttribute('for', slider.id);
    axisLabel.id = section.id + '-axis';
    slider.setAttribute('aria-labelledby', axisLabel.id);
    log.setAttribute('aria-label', section.querySelector('h2').textContent + ' scripted conversation');
    for (const [index, scene] of scenes.entries()) {
      scenario.add(new Option(scene.querySelector('figcaption').textContent, String(index)));
    }

    function message(who, content, human = false) {
      const item = document.createElement('div');
      item.className = human ? 'demo-message is-human' : 'demo-message';
      const name = document.createElement('strong');
      name.textContent = who;
      const text = document.createElement('p');
      text.textContent = content;
      item.append(name, text);
      log.append(item);
      log.scrollTop = log.scrollHeight;
    }

    function stop() {
      window.clearInterval(timer);
      timer = null;
      playButton.textContent = 'Play samples';
    }
    stopPlayback.set(section.id, stop);

    function axisAt(index) {
      return formatValue(Number(data.start) + Number(data.step) * index, data.axisUnit);
    }

    function showSample() {
      const index = Number(slider.value);
      const displayed = axisAt(index);
      axisValue.textContent = displayed;
      slider.setAttribute('aria-valuetext', displayed);
      readout.querySelector('[data-reading]').textContent = formatValue(samples[index], data.unit);
      const [x, y] = points[index];
      const cursor = trace.querySelector('line');
      cursor.setAttribute('x1', x);
      cursor.setAttribute('x2', x);
      const marker = trace.querySelector('circle');
      marker.setAttribute('cx', x);
      marker.setAttribute('cy', y);
      canvas.setAttribute('aria-label', subject + '. ' + window.AgentomeFields.fields[data.field][1]
        + '. ' + data.axis + ' ' + displayed + '. ' + data.observable + ' ' + formatValue(samples[index], data.unit) + '.');
      refreshField();
    }

    function loadScene() {
      stop();
      const scene = scenes[scenario.selectedIndex];
      for (const item of scenes) item.hidden = item !== scene;
      data = scene.dataset;
      subject = scene.querySelector('figcaption').textContent;
      samples = data.samples.split(',').map(Number);
      slider.max = samples.length - 1;
      slider.value = Math.floor(samples.length / 2);
      axisLabel.textContent = data.axis;
      readout.querySelector('[data-observable]').textContent = data.observable;
      low = Math.min(...samples);
      high = Math.max(...samples);
      const span = high - low || 1;
      inputs.forEach((input, i) => {
        const def = window.AgentomeFields.fields[data.field][i + 2];
        Object.assign(input, { min: def.min, max: def.max, step: def.step, value: def.initial });
        const label = input.closest('label');
        const name = label.querySelector('[data-param-label]');
        name.textContent = def.label;
        name.id = section.id + '-param-label-' + i;
        input.id = section.id + '-param-' + i;
        input.setAttribute('aria-labelledby', name.id);
        label.querySelector('output').setAttribute('for', input.id);
      });
      readout.querySelector('[data-high]').textContent = number.format(high);
      readout.querySelector('[data-low]').textContent = number.format(low);
      readout.querySelector('[data-axis-name]').textContent = data.axis;
      readout.querySelector('[data-axis-start]').textContent = axisAt(0);
      readout.querySelector('[data-axis-end]').textContent = axisAt(samples.length - 1);
      points = samples.map((value, index) => [
        6 + 488 * index / (samples.length - 1),
        58 - 48 * (value - low) / span,
      ]);
      trace.querySelector('polyline').setAttribute('points', points.map(pair => pair.join(',')).join(' '));
      trace.querySelector('polygon').setAttribute('points', '6,62 ' + points.map(pair => pair.join(',')).join(' ') + ' 494,62');
      setDisplay();
      updateParams();
      showSample();
      log.replaceChildren();
      message(speaker.value, 'Open the ' + subject.toLowerCase() + ' scenario.', true);
      message(section.dataset.guide, subject + ' is open. ' + data.explanation);
    }

    scenario.addEventListener('change', loadScene);
    slider.addEventListener('input', () => {
      stop();
      showSample();
    });
    traceToggle.addEventListener('change', () => { trace.hidden = !traceToggle.checked; });
    display.addEventListener('change', setDisplay);
    detail.addEventListener('change', refreshField);
    inputs.forEach(input => input.addEventListener('input', updateParams));
    function startTimer() {
      window.clearInterval(timer);
      timer = window.setInterval(() => {
        slider.stepUp();
        showSample();
        if (Number(slider.value) === samples.length - 1) stop();
      }, 650 / Number(speed.value));
    }
    speed.addEventListener('change', () => { if (timer !== null) startTimer(); });
    playButton.addEventListener('click', () => {
      if (timer !== null) { stop(); return; }
      if (Number(slider.value) === samples.length - 1) slider.value = 0;
      showSample();
      playButton.textContent = 'Pause samples';
      startTimer();
    });
    settings.querySelector('[data-reset]').addEventListener('click', () => {
      scenario.selectedIndex = 0;
      display.value = canRender ? 'field' : 'image';
      detail.value = '1';
      speed.value = '1';
      traceToggle.checked = true;
      trace.hidden = false;
      speaker.selectedIndex = 0;
      loadScene();
    });
    for (const button of dialogue.querySelectorAll('[data-question]')) {
      button.addEventListener('click', () => {
        const index = Number(slider.value);
        const at = data.axis.toLowerCase() + ' ' + axisAt(index);
        if (button.dataset.question === 'sample') {
          message(speaker.value, 'Explain the sample at ' + at + '.', true);
          const reading = data.observable + ' is ' + formatValue(samples[index], data.unit) + '.';
          if (speaker.value === 'Researcher' && index > 0) {
            const change = formatValue(samples[index] - samples[index - 1], data.unit === '%' ? 'percentage points' : data.unit);
            message(section.dataset.guide, reading + ' It changed by ' + change + ' from the previous sample.');
          } else {
            message(section.dataset.guide, reading + ' ' + data.explanation);
          }
        } else {
          message(speaker.value, 'How would we check the ' + subject.toLowerCase() + ' sample?', true);
          message(section.dataset.reviewer, data.check);
        }
      });
    }
    loadScene();
  }

  function selectSector() {
    const requested = location.hash.slice(1);
    const active = sectors.find(section => section.id === requested) || sectors[0];
    for (const section of sectors) {
      section.hidden = section !== active;
      if (section.hidden) stopPlayback.get(section.id)();
    }
    for (const link of links) {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  sectors.forEach(prepareDashboard);
  links.forEach(link => link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    selectSector();
  }));
  window.addEventListener('popstate', selectSector);
  window.addEventListener('hashchange', selectSector);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopPlayback.forEach(stop => stop());
  });
  selectSector();
})();
