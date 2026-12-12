'use strict';

document.querySelectorAll('.agentome-architecture').forEach((root) => {
  const diagramId = root.id;
  const svg = root.querySelector('[data-agentome-canvas]');
  const selector = root.querySelector('[data-agentome-selector]');
  const title = root.querySelector('[data-agentome-title]');
  const description = root.querySelector('[data-agentome-description]');
  const badge = root.querySelector('[data-agentome-badge]');
  const expandButton = root.querySelector('[data-agentome-expand]');
  const viewport = root.querySelector('[data-agentome-viewport]');
  const layerButtons = [...root.querySelectorAll('[data-agentome-layer]')];
  const domain = root.dataset.mapDomain;
  const NS = 'http://www.w3.org/2000/svg';
  const coreButton = layerButtons.find((button) => button.dataset.agentomeLayer === 'core');
  const nodes = [
    {
      id: 'core',
      title: coreButton.textContent.trim(),
      layer: 'core',
      x: 450,
      y: 355,
    },
    {
      id: 'data-steward',
      slot: 'backend-1',
      layer: 'backend',
      x: 515,
      y: 198,
      tx: 487,
      ty: 240,
      anchor: 'start',
    },
    {
      id: 'record-keeper',
      slot: 'backend-2',
      layer: 'backend',
      x: 607,
      y: 290,
      tx: 628,
      ty: 289,
      anchor: 'start',
    },
    {
      id: 'model-builder',
      slot: 'backend-3',
      layer: 'backend',
      x: 607,
      y: 420,
      tx: 628,
      ty: 408,
      anchor: 'start',
    },
    {
      id: 'signal-engineer',
      slot: 'backend-4',
      layer: 'backend',
      x: 515,
      y: 512,
      tx: 487,
      ty: 464,
      anchor: 'start',
    },
    {
      id: 'monitoring-agent',
      slot: 'backend-5',
      layer: 'backend',
      x: 385,
      y: 512,
      tx: 413,
      ty: 464,
      anchor: 'end',
    },
    {
      id: 'deployment-coordinator',
      slot: 'backend-6',
      layer: 'backend',
      x: 293,
      y: 420,
      tx: 272,
      ty: 408,
      anchor: 'end',
    },
    {
      id: 'perturbation-analyst',
      slot: 'backend-7',
      layer: 'backend',
      x: 293,
      y: 290,
      tx: 272,
      ty: 289,
      anchor: 'end',
    },
    {
      id: 'consistency-checker',
      slot: 'backend-8',
      layer: 'backend',
      x: 385,
      y: 198,
      tx: 413,
      ty: 240,
      anchor: 'end',
    },
    {
      id: 'user-support-guide',
      slot: 'frontend-1',
      layer: 'frontend',
      x: 669,
      y: 136,
      tx: 692,
      ty: 95,
      anchor: 'start',
    },
    {
      id: 'track-designer',
      slot: 'frontend-2',
      layer: 'frontend',
      x: 669,
      y: 574,
      tx: 702,
      ty: 601,
      anchor: 'start',
    },
    {
      id: 'creative-restoration-guide',
      slot: 'frontend-3',
      layer: 'frontend',
      x: 231,
      y: 574,
      tx: 198,
      ty: 601,
      anchor: 'end',
    },
    {
      id: 'intervention-planner',
      slot: 'frontend-4',
      layer: 'frontend',
      x: 231,
      y: 136,
      tx: 208,
      ty: 95,
      anchor: 'end',
    },
  ];
  nodes.push({
    id: 'users',
    title: 'Users & investigators',
    lines: ['Users & investigators'],
    layer: 'users',
    x: 450,
    y: 735,
    tx: 450,
    ty: 773,
    anchor: 'middle',
  });
  const coreRoutes = {
    'data-steward': [
      [515, 198],
      [474, 198],
      [474, 274],
    ],
    'record-keeper': [
      [607, 290],
      [565, 290],
      [565, 332],
      [532, 332],
    ],
    'model-builder': [
      [607, 420],
      [565, 420],
      [565, 378],
      [532, 378],
    ],
    'signal-engineer': [
      [515, 512],
      [474, 512],
      [474, 436],
    ],
    'monitoring-agent': [
      [385, 512],
      [426, 512],
      [426, 436],
    ],
    'deployment-coordinator': [
      [293, 420],
      [335, 420],
      [335, 378],
      [368, 378],
    ],
    'perturbation-analyst': [
      [293, 290],
      [335, 290],
      [335, 332],
      [368, 332],
    ],
    'consistency-checker': [
      [385, 198],
      [426, 198],
      [426, 274],
    ],
  };
  const edges = Object.entries(coreRoutes).map(([id, points]) => ({
    from: id,
    to: 'core',
    points,
  }));
  edges.push(
    {
      from: 'user-support-guide',
      to: 'data-steward',
      points: [
        [669, 136],
        [669, 165],
        [560, 165],
        [560, 198],
        [515, 198],
      ],
    },
    {
      from: 'user-support-guide',
      to: 'record-keeper',
      points: [
        [669, 136],
        [690, 136],
        [690, 260],
        [607, 260],
        [607, 290],
      ],
    },
    {
      from: 'track-designer',
      to: 'model-builder',
      points: [
        [669, 574],
        [690, 574],
        [690, 450],
        [607, 450],
        [607, 420],
      ],
    },
    {
      from: 'track-designer',
      to: 'signal-engineer',
      points: [
        [669, 574],
        [669, 545],
        [560, 545],
        [560, 512],
        [515, 512],
      ],
    },
    {
      from: 'creative-restoration-guide',
      to: 'monitoring-agent',
      points: [
        [231, 574],
        [231, 545],
        [340, 545],
        [340, 512],
        [385, 512],
      ],
    },
    {
      from: 'creative-restoration-guide',
      to: 'deployment-coordinator',
      points: [
        [231, 574],
        [210, 574],
        [210, 450],
        [293, 450],
        [293, 420],
      ],
    },
    {
      from: 'intervention-planner',
      to: 'perturbation-analyst',
      points: [
        [231, 136],
        [210, 136],
        [210, 260],
        [293, 260],
        [293, 290],
      ],
    },
    {
      from: 'intervention-planner',
      to: 'consistency-checker',
      points: [
        [231, 136],
        [231, 165],
        [340, 165],
        [340, 198],
        [385, 198],
      ],
    },
    {
      from: 'creative-restoration-guide',
      to: 'users',
      points: [
        [231, 574],
        [231, 660],
        [395, 660],
        [395, 735],
        [450, 735],
      ],
    },
    {
      from: 'track-designer',
      to: 'users',
      points: [
        [669, 574],
        [669, 660],
        [505, 660],
        [505, 735],
        [450, 735],
      ],
    }
  );
  // Both upper frontend agents also reach the users through dedicated outer buses.
  edges.push(
    {
      from: 'user-support-guide',
      to: 'users',
      points: [
        [669, 136],
        [890, 136],
        [890, 706],
        [562, 706],
        [562, 735],
        [450, 735],
      ],
    },
    {
      from: 'intervention-planner',
      to: 'users',
      points: [
        [231, 136],
        [10, 136],
        [10, 706],
        [338, 706],
        [338, 735],
        [450, 735],
      ],
    }
  );
  // The map and its HTML fallback share role names and full descriptions.
  const prefix = root.dataset.mapPrefix || (domain ? domain.toLowerCase() + '-' : '');
  const domainElement = (suffix) => document.getElementById(prefix + suffix);
  const fallback = domainElement('agents');
  const groupDescription = (suffix) => {
    const group = domainElement(suffix);
    return group.dataset.mapDescription || group.querySelector(':scope > p')?.textContent.trim().replace(/\s+/g, ' ') || '';
  };
  const readText = (element) => element.textContent.trim().replace(/\s+/g, ' ');
  const roleCards = new Map(
    [...fallback.querySelectorAll('[data-map-slot]')].map((card) => [card.dataset.mapSlot, card])
  );
  const mappedIds = new Map();
  for (const node of nodes) {
    if (node.slot) {
      const card = roleCards.get(node.slot);
      const roleId = card.id.slice((prefix || 'agent-').length);
      mappedIds.set(node.id, roleId);
      node.id = roleId;
      node.target = card.id;
      node.title = readText(card.querySelector('summary'));
      node.lines = card.dataset.mapLabel.split('|');
      node.description = readText(card.querySelector('p'));
    } else if (node.id === 'core') {
      node.description = readText(domainElement('core').querySelector('p'));
    } else if (node.id === 'users') {
      if (domain) {
        node.title = 'Research investigators';
        node.lines = [node.title];
      }
      node.description = groupDescription('frontend-agents');
    }
  }
  for (const edge of edges) {
    edge.from = mappedIds.get(edge.from) || edge.from;
    edge.to = mappedIds.get(edge.to) || edge.to;
  }
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const layerCopy = {
    all: [readText(title), readText(description), 'Proposed research architecture', fallback.id],
    core: [nodes[0].title, nodes[0].description, 'Model core', domainElement('core').id],
    backend: ['Back-end agents', groupDescription('backend-agents'),
      'Data and model operations', domainElement('backend-agents').id],
    frontend: [readText(domainElement('frontend-agents').querySelector('h3')),
      groupDescription('frontend-agents'),
      domain ? 'Research review' : 'Participant and investigator support', domainElement('frontend-agents').id],
  };
  let selected = null;
  let hovered = null;
  let layer = 'all';
  const nodeElements = new Map();
  const edgeElements = [];
  function element(tag, attributes = {}, text) {
    const item = document.createElementNS(NS, tag);
    Object.entries(attributes).forEach(([key, value]) => item.setAttribute(key, String(value)));
    if (text !== undefined) item.textContent = text;
    return item;
  }
  function label(parent, x, y, lines, attributes = {}) {
    const text = element('text', { x, y, 'text-anchor': 'middle', ...attributes });
    lines.forEach((line, index) =>
      text.appendChild(element('tspan', { x, dy: index ? 23 : 0 }, line))
    );
    parent.appendChild(text);
  }
  // Signals use the centerline between the existing paired circuit traces.
  const signals = element('g', { class: 'agentome-signals', 'aria-hidden': 'true' });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let flowFrame = null;

  function clearFlow() {
    if (flowFrame !== null) cancelAnimationFrame(flowFrame);
    flowFrame = null;
    root.classList.remove('is-flowing');
    signals.replaceChildren();
    nodeElements.forEach((group) => group.classList.remove('is-flow-lit'));
    edgeElements.forEach(({ item, bundle }) => {
      item.classList.remove('is-flow-route');
      bundle?.classList.remove('is-flow-route');
    });
  }

  function startFlow(source) {
    const layers = source === 'core'
      ? ['core', 'backend', 'frontend']
      : ['users', 'frontend', 'backend', 'core'];
    const stages = layers.slice(1).map((toLayer, index) => {
      const fromLayer = layers[index];
      const routes = [];
      const arrivals = new Set();
      for (const { item, edge } of edgeElements) {
        const from = byId.get(edge.from).layer;
        const to = byId.get(edge.to).layer;
        const forward = from === fromLayer && to === toLayer;
        if (!forward && !(to === fromLayer && from === toLayer)) continue;
        const points = forward ? edge.points : [...edge.points].reverse();
        routes.push({ item, points: points.map(([x, y]) => x + ',' + y).join(' ') });
        arrivals.add(forward ? edge.to : edge.from);
      }
      const duration = fromLayer === 'users' ? 1400 : 850;
      return { routes, arrivals, duration };
    });

    function light(id) {
      nodeElements.get(id).classList.add('is-flow-lit');
    }
    light(source);
    if (reducedMotion.matches) {
      for (const { routes, arrivals } of stages) {
        routes.forEach(({ item }) => item.classList.add('is-flow-route'));
        arrivals.forEach(light);
      }
      return;
    }

    root.classList.add('is-flowing');
    let index = 0;
    let departAt = performance.now() + 280;
    let packets = null;

    function tick(now) {
      if (now >= departAt) {
        if (index === stages.length) {
          clearFlow();
          return;
        }
        const stage = stages[index];
        if (!packets) {
          packets = stage.routes.map(({ points }) => {
            const trail = element('polyline', { class: 'agentome-signal-trail', points, pathLength: 100 });
            const head = element('polyline', { class: 'agentome-signal-head', points, pathLength: 100 });
            signals.append(trail, head);
            return { trail, head };
          });
        }
        const distance = 100 * Math.min(1, (now - departAt) / stage.duration);
        for (const { trail, head } of packets) {
          trail.setAttribute('stroke-dashoffset', 12 - distance);
          head.setAttribute('stroke-dashoffset', 2 - distance);
        }
        if (distance === 100) {
          stage.routes.forEach(({ item }) => {
            item.classList.add('is-flow-route');
            edgeElements.find((entry) => entry.item === item)?.bundle?.classList.add('is-flow-route');
          });
          stage.arrivals.forEach(light);
          signals.replaceChildren();
          packets = null;
          index++;
          departAt = now + (index === stages.length ? 950 : 240);
        }
      }
      flowFrame = requestAnimationFrame(tick);
    }
    flowFrame = requestAnimationFrame(tick);
  }

  function redrawState() {
    const emphasis = hovered || selected;
    nodeElements.forEach((item, id) => {
      item.classList.toggle('is-selected', id === selected);
      item.classList.toggle('is-highlighted', id === emphasis);
      const nodeLayer = byId.get(id).layer;
      const visibleInLayer =
        layer === 'all' || nodeLayer === layer || (layer === 'frontend' && nodeLayer === 'users');
      item.classList.toggle('is-muted', !visibleInLayer);
      item.setAttribute('aria-pressed', String(id === selected));
    });
    edgeElements.forEach(({ item, edge }) => {
      const related = emphasis && (edge.from === emphasis || edge.to === emphasis);
      const inLayer =
        layer === 'all' || [edge.from, edge.to].some((id) => byId.get(id)?.layer === layer);
      item.classList.toggle('is-related', Boolean(related));
      item.classList.toggle('is-muted', !inLayer || Boolean(emphasis && !related));
    });
    edgeElements.forEach(({ item, bundle }) => {
      if (!bundle) return;
      bundle.classList.toggle('is-related', item.classList.contains('is-related'));
      bundle.classList.toggle('is-muted', item.classList.contains('is-muted'));
      bundle.classList.toggle('is-flow-route', item.classList.contains('is-flow-route'));
    });
  }
  function showLayer(next) {
    clearFlow();
    layer = next;
    selected = null;
    hovered = null;
    selector.value = '';
    layerButtons.forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.agentomeLayer === next))
    );
    const copy = layerCopy[next];
    title.textContent = copy[0];
    description.textContent = copy[1];
    if (badge) badge.textContent = copy[2];
    redrawState();
  }
  function selectNode(id) {
    const node = byId.get(id);
    if (!node) return;
    clearFlow();
    selected = id;
    hovered = null;
    layer = 'all';
    selector.value = id;
    layerButtons.forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.agentomeLayer === 'all'))
    );
    title.textContent = node.title;
    description.textContent = node.description;
    if (node.slot) {
      // Cross-layer wires are stored from the frontend agent to its backend partner.
      const frontend = node.layer === 'frontend';
      const partners = edges
        .filter(edge => frontend ? edge.from === id && byId.get(edge.to).layer === 'backend'
                                : edge.to === id && byId.get(edge.from).layer === 'frontend')
        .map(edge => byId.get(frontend ? edge.to : edge.from).title);
      const contacts = document.createElement('span');
      contacts.className = 'agentome-role-contacts';
      const heading = document.createElement('strong');
      heading.textContent = frontend ? 'Back-end partners' : 'Front-end contact';
      const names = document.createElement('span');
      names.textContent = partners.join(' · ');
      contacts.append(heading, names);
      description.appendChild(contacts);
    }
    if (badge) badge.textContent =
      node.layer === 'core'
        ? 'Model core'
        : node.layer === 'backend'
          ? 'Back-end agent'
          : node.layer === 'users'
            ? 'People & feedback'
            : 'Front-end agent';
    redrawState();
    if (id === 'core' || id === 'users') {
      description.textContent += id === 'core'
        ? ' The signal travels from the core through back-end agents to front-end agents.'
        : ' The signal travels through front-end agents, then back-end agents, and reaches the core.';
      startFlow(id);
    }
  }
  // The reference uses narrow necks with wider, returned T-shaped caps on all four sides.
  const enclosure = element('g', { class: 'agentome-enclosure', 'aria-hidden': 'true' });
  const left = -30,
    right = 930,
    top = -50,
    bottom = 830;
  const cx = 450,
    cy = 390;
  const neck = 64,
    capX = (right - left) / 4,
    capY = (bottom - top) / 4,
    neckDepth = 40,
    totalDepth = neckDepth + 22;
  const wall = [
    [left, top],
    [cx - neck, top],
    [cx - neck, top - neckDepth],
    [cx - capX, top - neckDepth],
    [cx - capX, top - totalDepth],
    [cx + capX, top - totalDepth],
    [cx + capX, top - neckDepth],
    [cx + neck, top - neckDepth],
    [cx + neck, top],
    [right, top],
    [right, cy - neck],
    [right + neckDepth, cy - neck],
    [right + neckDepth, cy - capY],
    [right + totalDepth, cy - capY],
    [right + totalDepth, cy + capY],
    [right + neckDepth, cy + capY],
    [right + neckDepth, cy + neck],
    [right, cy + neck],
    [right, bottom],
    [cx + neck, bottom],
    [cx + neck, bottom + neckDepth],
    [cx + capX, bottom + neckDepth],
    [cx + capX, bottom + totalDepth],
    [cx - capX, bottom + totalDepth],
    [cx - capX, bottom + neckDepth],
    [cx - neck, bottom + neckDepth],
    [cx - neck, bottom],
    [left, bottom],
    [left, cy + neck],
    [left - neckDepth, cy + neck],
    [left - neckDepth, cy + capY],
    [left - totalDepth, cy + capY],
    [left - totalDepth, cy - capY],
    [left - neckDepth, cy - capY],
    [left - neckDepth, cy - neck],
    [left, cy - neck],
  ];
  function outwardNormal(a, b) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    const length = Math.hypot(dx, dy);
    return [dy / length, -dx / length];
  }
  [0, 4, 8].forEach((offset) => {
    // Offset adjoining edges along their true normals, including the returned corners.
    // This keeps the three traces parallel through each T-shaped handle.
    const points = wall.map((point, index) => {
      const previous = wall[(index + wall.length - 1) % wall.length];
      const next = wall[(index + 1) % wall.length];
      const before = outwardNormal(previous, point);
      const after = outwardNormal(point, next);
      return [
        point[0] + offset * (before[0] + after[0]),
        point[1] + offset * (before[1] + after[1]),
      ];
    });
    points.push(points[0]);
    enclosure.appendChild(
      element('polyline', {
        points: points.map(([x, y]) => `${x},${y}`).join(' '),
        class: 'agentome-enclosure-trace',
      })
    );
  });
  svg.appendChild(enclosure);
  const background = element('g', { class: 'agentome-circuit-rings', 'aria-hidden': 'true' });
  [
    [330, 'frontend'],
    [210, 'backend'],
    [85, 'core'],
  ].forEach(([radius, name]) => {
    const ring = element('circle', { cx: 450, cy: 355, r: radius, class: 'agentome-ring ' + name });
    if (name === 'backend') {
      // Keep the layer tint continuous and leave a gap in its outline beside each side label.
      const maskId = diagramId + '-backend-label-clearance';
      const bounds = { x: 230, y: 135, width: 440, height: 440 };
      const mask = element('mask', { id: maskId, maskUnits: 'userSpaceOnUse', ...bounds });
      mask.appendChild(element('rect', { ...bounds, fill: 'white' }));
      const sideSlots = ['backend-2', 'backend-3', 'backend-6', 'backend-7'];
      for (const node of nodes.filter((node) => sideSlots.includes(node.slot))) {
        const left = node.anchor === 'start' ? node.tx - 5 : node.tx - 65;
        mask.appendChild(element('rect', {
          x: left, y: node.ty - 22, width: 70, height: 55, fill: 'black',
        }));
      }
      const defs = element('defs');
      defs.appendChild(mask);
      background.appendChild(defs);
      background.appendChild(element('circle', {
        cx: 450, cy: 355, r: radius, class: 'agentome-ring backend backend-fill',
      }));
      ring.setAttribute('class', 'agentome-ring backend backend-outline');
      ring.setAttribute('mask', 'url(#' + maskId + ')');
    }
    background.appendChild(ring);
  });
  svg.appendChild(background);
  const wiring = element('g', { 'aria-hidden': 'true' });
  edges.forEach((edge) => {
    const group = element('g', {
      class: 'agentome-circuit-trace',
      'data-from': edge.from,
      'data-to': edge.to,
    });
    [-2, 2].forEach((offset) =>
      group.appendChild(
        element('polyline', {
          points: edge.points.map(([x, y]) => `${x + offset},${y + offset}`).join(' '),
          class: 'agentome-wire',
        })
      )
    );
    edge.points
      .slice(1, -1)
      .forEach(([x, y]) =>
        group.appendChild(element('circle', { cx: x, cy: y, r: 1.4, class: 'agentome-via' }))
      );
    if (edge.to === 'users') {
      group.classList.toggle('agentome-user-connection', true);
      group.appendChild(
        element('polyline', {
          points: edge.points.map(([x, y]) => `${x},${y}`).join(' '),
          class: 'agentome-user-wire-hit',
        })
      );
      group.addEventListener('pointerenter', () => {
        hovered = 'users';
        redrawState();
      });
      group.addEventListener('pointerleave', () => {
        hovered = null;
        redrawState();
      });
      group.addEventListener('click', () => selectNode('users'));
    }
    wiring.appendChild(group);
    edgeElements.push({ item: group, edge });
  });
  // Glowing fibre bundles over the circuit traces (12 December 2026): each link becomes a
  // ribbon of strands that fan out along the route and gather at both nodes, and a heartbeat
  // pulse travels from the users through the front-end and back-end agents into the core.
  const flowOrder = { users: 0, frontend: 1, backend: 2, core: 3 };
  function unit(dx, dy) {
    const length = Math.hypot(dx, dy) || 1;
    return [dx / length, dy / length];
  }
  function bundlePath(points, offset) {
    const lengths = [];
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      const length = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
      lengths.push(length);
      total += length;
    }
    let travelled = 0;
    const shifted = points.map((point, i) => {
      if (i > 0) travelled += lengths[i - 1];
      const before = points[Math.max(0, i - 1)];
      const after = points[Math.min(points.length - 1, i + 1)];
      const [ux, uy] = unit(after[0] - before[0], after[1] - before[1]);
      const spread = offset * Math.sin(Math.PI * (total ? travelled / total : 0));
      return [point[0] - uy * spread, point[1] + ux * spread];
    });
    const f = (value) => value.toFixed(1);
    let d = 'M' + f(shifted[0][0]) + ',' + f(shifted[0][1]);
    for (let i = 1; i < shifted.length - 1; i++) {
      const [px, py] = shifted[i - 1];
      const [cx, cy] = shifted[i];
      const [nx, ny] = shifted[i + 1];
      const radius = Math.min(16, Math.hypot(cx - px, cy - py) / 2, Math.hypot(nx - cx, ny - cy) / 2);
      const [ax, ay] = unit(cx - px, cy - py);
      const [bx, by] = unit(nx - cx, ny - cy);
      d += ' L' + f(cx - ax * radius) + ',' + f(cy - ay * radius) +
        ' Q' + f(cx) + ',' + f(cy) + ' ' + f(cx + bx * radius) + ',' + f(cy + by * radius);
    }
    const last = shifted[shifted.length - 1];
    return d + ' L' + f(last[0]) + ',' + f(last[1]);
  }
  const bundles = element('g', { class: 'agentome-bundles', 'aria-hidden': 'true' });
  edgeElements.forEach((entry) => {
    const { edge } = entry;
    const fromOrder = flowOrder[byId.get(edge.from)?.layer] ?? 1;
    const toOrder = flowOrder[byId.get(edge.to)?.layer] ?? 1;
    // Orient every bundle along the heartbeat: users -> front-end -> back-end -> core.
    const points = fromOrder > toOrder ? [...edge.points].reverse() : edge.points;
    const group = element('g', { class: 'agentome-bundle', style: '--stage:' + Math.min(fromOrder, toOrder) });
    group.appendChild(element('path', { d: bundlePath(points, 0), class: 'agentome-bundle-halo' }));
    [-9, -6, -3, 0, 3, 6, 9].forEach((offset) =>
      group.appendChild(element('path', {
        d: bundlePath(points, offset),
        class: 'agentome-bundle-strand' + (offset === 0 ? ' is-centre' : ''),
      }))
    );
    group.appendChild(element('path', { d: bundlePath(points, 0), class: 'agentome-bundle-pulse', pathLength: 100 }));
    bundles.appendChild(group);
    entry.bundle = group;
  });
  svg.append(wiring, bundles, signals);
  // The heartbeat runs only while this diagram is on screen.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => root.classList.toggle('is-live', entry.isIntersecting), {
      rootMargin: '0px 0px -10% 0px',
    }).observe(root);
  } else {
    root.classList.add('is-live');
  }
  const captions = element('g', { class: 'agentome-circuit-labels', 'aria-hidden': 'true' });
  const labelPaths = element('defs');
  function circularLayerLabel(radius, name, layer) {
    const id = diagramId + '-agentome-' + layer + '-label-arc';
    const diagonal = radius * Math.SQRT1_2;
    labelPaths.appendChild(
      element('path', {
        id,
        d: `M ${450 - diagonal},${355 - diagonal} A ${radius},${radius} 0 0 1 ${450 + diagonal},${355 - diagonal}`,
      })
    );
    const text = element('text', {
      class: 'agentome-ring-label ' + layer,
      'text-anchor': 'middle',
    });
    text.appendChild(element('textPath', { href: '#' + id, startOffset: '50%' }, name));
    captions.appendChild(text);
  }
  // Labels sit well inside their rings so the dotted outlines stay clear (12 December 2026).
  circularLayerLabel(297, 'FRONT-END AGENTS', 'frontend');
  circularLayerLabel(182, 'BACK-END AGENTS', 'backend');
  svg.appendChild(labelPaths);
  svg.appendChild(captions);
  nodes.forEach((node) => {
    const group = element('g', {
      class: 'agentome-circuit-node ' + node.layer,
      role: 'button',
      tabindex: 0,
      'aria-label': node.title,
      'aria-pressed': 'false',
      'data-node-id': node.id,
    });
    group.appendChild(element('title', {}, node.title));
    group.appendChild(element('circle', {
      cx: node.x, cy: node.y, r: node.layer === 'core' ? 85 : 12,
      class: 'agentome-node-aura', 'aria-hidden': 'true',
    }));
    if (node.layer === 'core') {
      group.appendChild(element('circle', { cx: 450, cy: 355, r: 85, class: 'agentome-core-hit' }));
      const [domainName, ...modelName] = node.title.split(' ');
      // Names too wide for the core circle break at a syllable (Econophysics -> Econo- / physics).
      const coreBreaks = { Econophysics: ['Econo-', 'physics'] };
      const nameLines = coreBreaks[domainName] || [domainName];
      const lift = (nameLines.length - 1) * 12;
      label(group, 450, 350 - lift, nameLines, { class: 'agentome-core-name' });
      label(group, 450, 379 + lift, [modelName.join(' ')], { class: 'agentome-core-subtitle' });
    } else {
      group.appendChild(
        element('circle', { cx: node.x, cy: node.y, r: 13, class: 'agentome-node-hit' })
      );
      group.appendChild(
        element('circle', {
          cx: node.x,
          cy: node.y,
          r: 4.6,
          class: 'agentome-agent-dot',
        })
      );
      label(group, node.tx, node.ty, node.lines, {
        class:
          node.layer === 'users'
            ? 'agentome-agent-name agentome-users-label'
            : 'agentome-agent-name',
        'text-anchor': node.anchor,
      });
      if (node.layer === 'users')
        label(group, 450, 804, [root.dataset.mapContext || 'Goals · Preferences · Recordings · Feedback'], {
          class: 'agentome-user-context',
        });
    }
    group.addEventListener('click', () => selectNode(node.id));
    group.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      if (!event.repeat) selectNode(node.id);
    });
    group.addEventListener('pointerenter', () => {
      hovered = node.id;
      redrawState();
    });
    group.addEventListener('pointerleave', () => {
      hovered = null;
      redrawState();
    });
    svg.appendChild(group);
    nodeElements.set(node.id, group);
    const option = document.createElement('option');
    option.value = node.id;
    option.textContent = node.title;
    selector.appendChild(option);
  });
  layerButtons.forEach((button) =>
    button.addEventListener('click', () => showLayer(button.dataset.agentomeLayer))
  );
  selector.addEventListener('change', () =>
    selector.value ? selectNode(selector.value) : showLayer('all')
  );
  expandButton.addEventListener('click', () => {
    const expanded = expandButton.getAttribute('aria-pressed') !== 'true';
    expandButton.setAttribute('aria-pressed', String(expanded));
    root.classList.toggle('is-expanded', expanded);
    expandButton.textContent = expanded ? 'Compact view −' : 'Enlarge diagram +';
    if (expanded)
      viewport.scrollLeft = Math.max(
        0,
        (svg.getBoundingClientRect().width - viewport.clientWidth) / 2
      );
  });
  // Existing links to a role or its former directory now open the matching map view.
  function showLinkedRole() {
    const fragment = window.location.hash.slice(1);
    if (!fragment) return;
    const role = nodes.find((node) => node.slot && node.target === fragment);
    if (role) {
      selectNode(role.id);
    } else {
      const entry = Object.entries(layerCopy).find(([key, copy]) => key !== 'core' && copy[3] === fragment);
      if (!entry) return;
      showLayer(entry[0]);
    }
    root.scrollIntoView({ block: 'start' });
  }

  // Touch uses :active during contact. Only a hovering pointer should keep the boundary lit.
  root.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') root.classList.add('has-hover-pointer');
  });
  root.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'touch') root.classList.remove('has-hover-pointer');
  });
  reducedMotion.addEventListener('change', () => {
    if (selected === 'core' || selected === 'users') {
      clearFlow();
      startFlow(selected);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearFlow();
  });
  showLayer('all');
  root.hidden = false;
  fallback.remove();
  showLinkedRole();
  window.addEventListener('hashchange', showLinkedRole);
});
