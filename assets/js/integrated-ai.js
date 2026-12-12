(() => {
  'use strict';
  const mindverseSiteRoot=new URL('../../',document.currentScript.src);
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.main-nav');
  const closeMenu = () => {
    menu?.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    if (menuButton) menuButton.textContent = 'Menu +';
    document.body.classList.remove('menu-open');
    document.querySelectorAll('.domain-menu[open]').forEach((item) => {
      item.open = false;
    });
  };
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'Close −' : 'Menu +';
    menu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
  });
  menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const wasOpen = menuButton?.getAttribute('aria-expanded') === 'true';
      const openDisclosure = document.querySelector('.domain-menu[open]');
      closeMenu();
      if (wasOpen) menuButton.focus();
      else openDisclosure?.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', (event) => {
    document.querySelectorAll('.domain-menu[open]').forEach((item) => {
      if (!item.contains(event.target)) item.open = false;
    });
  });
  document.querySelectorAll('.domain-menu').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      document.querySelectorAll('.domain-menu[open]').forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', (event) => {
    if (event.matches) closeMenu();
  });

  document.querySelectorAll('[data-js-controls]').forEach((item) => {
    item.hidden = false;
  });
  const scenes = {
    "quantum-fields": {"image": "assets/images/quantum/usecase-interacting-fields.jpg?v=3ef6039a1d4c", "alt": "Magenta and pale-blue field wave packets overlap above a faint spacetime grid", "label": "Quantum Fields · Planned"},
    chemistry: {"image": "assets/images/quantum/usecase-quantum-chemistry.jpg?v=f68d035a3a8f", "alt": "Representative molecular illustration for electronic-structure research", "label": "Quantum Chemistry"},
    trading: {"image": "assets/images/quantum/usecase-strategy-evaluation.jpg?v=f2efaa9aab9e", "alt": "Representative strategy-evaluation chart illustrating time-ordered financial research", "label": "Futures & Systematic Trading"},
    "quantum-finance": {"image": "assets/images/subjects/quantum-finance-v2.png?v=fbb978523133", "alt": "Luminous amber quantum circuit flowing into a probability ribbon and financial surface", "label": "Quantum Finance · Planned"},

    fluid: {
      image: 'assets/images/physics/fluid-dynamics.jpg?v=13573cdd884f',
      alt: 'Representative illustration of cyan fluid streamlines around a curved body',
      label: 'Fluid Dynamics',
    },
    plasma: {
      image: 'assets/images/physics/plasma-dynamics.jpg?v=a26b5a8a0c38',
      alt: 'A luminous violet torus with fine field lines looping around the confined plasma',
      label: 'Plasma Dynamics',
    },
    matter: {
      image: 'assets/images/physics/quantum-matter.jpg?v=9afcb676ffa6',
      alt: 'Magenta and pale blue four-lobed orbitals cover a layered crystal. Rows of bonded atoms run along its polished front edge.',
      label: 'Quantum Matter',
    },
    omics: {
      image: 'assets/images/quantum/quantum-omics.jpg?v=425c18b72078',
      alt: 'Violet translucent cellular model with a luminous nucleus and molecular pathways',
      label: 'Multi-Omics Integration',
    },
    mind: {
      image: 'assets/images/bci/bci-network-brain-v3.jpg?v=4b59e6b560ad',
      alt: 'Illustration of a brain-shaped network beside a set of EEG traces',
      label: 'Brain Computer Interface',
    },
    finance: {
      image: 'assets/images/quantum/quantum-finance.jpg?v=28f72aff420f',
      alt: 'Orange wireframe market landscape with linked paths across its peaks and troughs',
      label: 'Market Surrogates',
    },
  };
  const workflows = {
    "quantum-fields": ["Action or Hamiltonian, gauge group, lattice spacing and volume, boundary conditions, parameters, ensemble or initial state, and target observables.", "Computational quantum field theory, lattice gauge theory and lattice QCD. Compare Monte Carlo references, quantum simulation and learned sampling or observable surrogates within a declared theory and discretization.", "Check gauge constraints, autocorrelation and effective sample size where applicable. Match reference observables and separate finite-volume, discretization, truncation, sampling and surrogate errors. Small Schwinger-model studies do not establish full-QCD performance."],
    chemistry: ["Molecular geometry, orbital basis, charge/spin, active space, Hamiltonian and the target observable.", "SDKs and pipelines for electronic-structure calculations, molecular representations and chemistry surrogates. Quantum algorithms such as the variational quantum eigensolver run on simulators or hardware against classical reference methods, and the pipelines connect to atomistic foundation models such as Meta FAIR’s Universal Models for Atoms (UMA) and machine-learned exchange–correlation functionals such as Microsoft’s Skala, where their providers release them. These models are developed and licensed by their providers; the pipelines prepare molecular inputs, call the models and compare energies, forces and observables with a matched reference in the same basis and active space.", "Compare energies, forces or observables with a matched reference in the same basis and active space. Account for state preparation, optimization, sampling and model error."],
    trading: ["As-of price/contract histories, session/calendar rules, split boundaries, multipliers, costs and position constraints.", "SDKs and pipelines for futures data, strategy research and contract-aware surrogates, with time-ordered validation and explicit trading costs. The proposed Large Quantitative Model (LQM) for Futures & Systematic Trading connects subject-specific surrogate models with agentic interfaces for backend development and frontend research communication.", "Use time-ordered held-out periods and training-only transformations. Reconcile contract P&L, roll treatment and costs; synthetic results do not establish live trading performance."],
    "quantum-finance": ["Planned: inputs will be specified for each financial problem.", "Quantum and hybrid approaches to financial modeling, with classical benchmarks and explicit resource accounting.", "Planned: compare classical references, total resource costs and approximation errors. No performance results are claimed."],

    fluid: ['Reference flow fields, geometry, boundary conditions, and grid resolution.', "SDKs and pipelines for physics-informed neural networks, neural operators and fluid dynamics surrogates. The proposed Large Physics Model (LPM) for Fluid Dynamics connects subject-specific surrogate models with agentic interfaces for backend development and frontend research communication.", 'Compare with an analytical solution or a grid-refined simulation. Test fields and derived quantities on independent runs.'],
    plasma: ['Velocity distributions, field histories, diagnostic samples, and recorded boundary conditions.', "SDKs and pipelines for physics-informed neural networks, kinetic and fluid models, and plasma dynamics surrogates. The proposed Large Physics Model (LPM) for Plasma Dynamics connects subject-specific surrogate models with agentic interfaces for backend development and frontend research communication.", 'Compare wave rates, port-energy balance, or magnetic topology with the reference appropriate to each model.'],
    matter: ["Lattice Hamiltonian, coupling constants, symmetry sector, initial state and target observables.", "SDKs and pipelines for many-body simulation, quantum-state representations and matter surrogates. Lattice Hamiltonians are studied with quantum simulation on simulators or hardware and with neural-network quantum states (NQS), including published foundation NQS that are pretrained across families of Hamiltonians and fine-tuned for a specific system. Results are compared with exact diagonalization, tensor-network or Monte Carlo references on finite systems, with symmetry, truncation and finite-size assumptions recorded.", "Compare energy, correlations and dynamics with exact or converged many-body references. Report finite-size, representation and solver errors."],
    omics: ['Multi-omics profiles with donor, tissue, cell-type, assay, and condition annotations.', "SDKs and pipelines for multi-omics data integration, cellular-state representations and subject-specific surrogates. The pipelines connect research workflows to large omics models such as Google DeepMind’s CellGemma and AlphaGenome through their published APIs and open weights. These models are developed and licensed by their providers; the pipelines prepare assay data, call the models and evaluate their outputs against independent biological references.", 'Compare within-cell-type responses across held-out donors and reference atlases. Check biomarker associations in independent cohorts.'],
    mind: ['Repeated EEG recordings with channel layouts, sampling rates, artifact flags, and task events.', "SDKs and pipelines for EEG processing, neural decoding and neural dynamics surrogates. The pipelines connect research workflows to brain foundation models such as Meta FAIR’s Universal Brain Model (UBM), which reads EEG, MEG, iEEG, fMRI and fNIRS recordings. The model is developed and licensed by Meta; the pipelines prepare recordings, run the model and evaluate decoding on held-out sessions and subjects.", 'Measure forecast error at the same horizon on later sessions. Compare each candidate with a frozen personal model and conventional EEG baselines.'],
    finance: ["As-of data vintages, macro/sector variables, scenario assumptions, observation timing and explicit model boundaries.", "SDKs and pipelines for market data preparation, forecasting and market dynamics surrogates, including finance-informed neural networks (FINNs) that build financial constraints such as no-arbitrage pricing into training. The proposed Large Quantitative Model (LQM) for Market Surrogates connects subject-specific surrogate models with agentic interfaces for backend development and frontend research communication.", "Hold out time periods, check data availability and compare conventional forecasts. Distinguish assumed mechanism responses from identified causal effects and real-market replication."],
  };
  document.querySelectorAll('[data-scene]').forEach((button) => {
    button.addEventListener('click', () => {
      const scene = scenes[button.dataset.scene];
      const picture = document.getElementById('hero-image');
      if (!picture || !scene) return;
      picture.src = new URL(scene.image,mindverseSiteRoot).href;
      picture.alt = scene.alt;
      document
        .querySelectorAll('[data-scene]')
        .forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      document.getElementById('scene-caption').textContent =
        `${scene.label} · Representative illustration`;
      window.MindverseAnalytics?.track('select_content', {
        content_type: 'hero_domain',
        item_id: button.dataset.scene,
      });
    });
  });
  document.querySelectorAll('[data-workflow]').forEach((button) => {
    button.addEventListener('click', () => {
      const workflow = workflows[button.dataset.workflow];
      if (!workflow) return;
      document
        .querySelectorAll('[data-workflow]')
        .forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      workflow.forEach((text, index) => {
        document.getElementById(`workflow-${index}`).textContent = text;
      });
      window.MindverseAnalytics?.track('select_content', {
        content_type: 'modeling_workflow',
        item_id: button.dataset.workflow,
      });
    });
  });
  const imagePreview = document.getElementById('usecase-image-preview');
  if (imagePreview && typeof imagePreview.showModal === 'function') {
    const previewMedia = document.getElementById('image-preview-media');
    const previewCaption = document.getElementById('image-preview-caption');
    const defaultCaption = previewCaption.textContent.trim();
    let previewTrigger = null;
    document.querySelectorAll('.usecase-art-link').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        previewTrigger = link;
        const picture = new Image();
        picture.src = link.href;
        picture.alt = link.querySelector('img').alt;
        previewMedia.replaceChildren(picture);
        previewCaption.textContent = link.dataset.previewCaption || defaultCaption;
        document.getElementById('image-preview-title').textContent = link.dataset.previewTitle;
        document.body.classList.add('image-open');
        imagePreview.showModal();
        imagePreview.querySelector('.image-preview-close').focus();
        window.MindverseAnalytics?.track('application_preview', {
          application_id: new URL(link.href).pathname.split('/').pop(),
        });
      });
    });
    imagePreview
      .querySelector('.image-preview-close')
      .addEventListener('click', () => imagePreview.close());
    imagePreview.addEventListener('click', (event) => {
      if (event.target !== imagePreview) return;
      const bounds = imagePreview.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      )
        imagePreview.close();
    });
    imagePreview.addEventListener('close', () => {
      previewMedia.replaceChildren();
      document.body.classList.remove('image-open');
      previewTrigger?.focus();
    });
  }

  const form = document.getElementById('application-form');
  if (form) {
    const contactReady = window.MindverseContactService?.configured === true;
    form.querySelector('fieldset').disabled = !contactReady;
    const params = new URLSearchParams(location.search);
    const domainField = form.elements.namedItem('domain');
    const intentField = form.elements.namedItem('intent');
    const aliases = {
      Matter: 'Quantum Matter',
      Omics: 'Multi-Omics Integration',
      BCI: 'Brain Computer Interface',
      'Shared Integrated AI methods': 'Shared modeling methods',
      'Shared Quantum AI methods': 'Shared modeling methods',
    };
    const requestedDomain = aliases[params.get('domain')] || params.get('domain');
    if ([...domainField.options].some((o) => o.value === requestedDomain))
      domainField.value = requestedDomain;
    if ([...intentField.options].some((o) => o.value === params.get('intent')))
      intentField.value = params.get('intent');
    const contexts = {
      'quantum-chemistry': { name: 'quantum chemistry', domain: 'Quantum Chemistry' },
      'condensed-matter': { name: 'condensed matter', domain: 'Quantum Matter' },
      'quantum-fields': { name: 'quantum fields', domain: 'Quantum Fields' },
      'battery-materials': { name: 'battery materials', domain: 'Quantum Matter' },
      'semiconductor-materials': {
        name: 'semiconductors and thin films',
        domain: 'Quantum Matter',
      },
      'catalysts-synthesis': { name: 'catalysts and material synthesis', domain: 'Quantum Matter' },
      'tokamak-plasma': { name: 'tokamak plasma', domain: 'Plasma Dynamics' },
      'frc-compression': { name: 'pulsed FRC compression', domain: 'Plasma Dynamics' },
      'plasma-processing': { name: 'plasma processing', domain: 'Plasma Dynamics' },
      'nanopore-fluid-dynamics': { name: 'nanopore fluid dynamics', domain: 'Fluid Dynamics' },
      'flying-saucer-dynamics': { name: 'inclined-disc aerodynamics', domain: 'Fluid Dynamics' },
      'aircraft-aerodynamics': { name: 'aircraft aerodynamics', domain: 'Fluid Dynamics' },
      'automotive-aerodynamics': { name: 'automotive aerodynamics', domain: 'Fluid Dynamics' },
      'high-speed-aerospace': { name: 'high-speed compressible flow', domain: 'Fluid Dynamics' },
      'finance-case-1': { name: 'Market regimes & risk', domain: 'Market Surrogates' },
      'finance-case-2': { name: 'Portfolio optimization', domain: 'Market Surrogates' },
      'finance-case-3': { name: 'Strategy evaluation', domain: 'Futures & Systematic Trading' },
      'omics-case-1': { name: 'Cellular response models', domain: 'Multi-Omics Integration' },
      'omics-case-2': { name: 'Cellular perturbation and atlas studies', domain: 'Multi-Omics Integration' },
      'omics-case-3': { name: 'Biomarkers & disease mechanisms', domain: 'Multi-Omics Integration' },
      'mind-atlas': { name: 'Mind Atlas', domain: 'Brain Computer Interface' },
      'adaptive-session': { name: 'Adaptive Session Engine', domain: 'Brain Computer Interface' },
      'longitudinal-record': { name: 'Longitudinal State Record', domain: 'Brain Computer Interface' },
      'mind-case-1': { name: 'Neural & cognitive states', domain: 'Brain Computer Interface' },
      'mind-case-2': { name: 'Adaptive neurofeedback', domain: 'Brain Computer Interface' },
      'mind-case-3': { name: 'Neural interface research', domain: 'Brain Computer Interface' },
    };
    const selected = Object.hasOwn(contexts, params.get('case'))
      ? contexts[params.get('case')]
      : null;
    if (selected) {
      domainField.value = selected.domain;
      form.elements.namedItem('message').value =
        `I would like to discuss the ${selected.name} research application.\n\nMy research question and desired outcome:\n`;
    } else if (params.get('topic') && params.get('topic').length <= 250) {
      form.elements.namedItem('message').value =
        `I would like to discuss: ${params.get('topic')}\n\nMy question:\n`;
      if (!domainField.value) domainField.value = 'Shared modeling methods';
    }
    let pending = false;
    let preservedMessage = '';
    const fieldset = form.querySelector('fieldset');
    const button = form.querySelector('button[type="submit"]');
    const buttonMarkup = button.innerHTML;
    const status = document.getElementById('contact-status');
    const copyButton = document.getElementById('copy-inquiry');
    if (!contactReady) {
      status.textContent = 'The inquiry form is temporarily unavailable. Please check back soon.';
      status.dataset.state = 'unavailable';
    }
    const clearStatus = () => {
      if (pending || !contactReady) return;
      status.textContent = '';
      status.removeAttribute('data-state');
      copyButton.hidden = true;
      copyButton.textContent = 'Copy your message';
    };
    form.addEventListener('input', clearStatus);
    form.addEventListener('change', clearStatus);
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!contactReady || pending || !form.reportValidity()) return;
      const data = new FormData(form);
      const value = (key) => String(data.get(key) || '').trim();
      const subject = `${intentField.selectedOptions[0].textContent} — ${value('domain')}`;
      const message = `Organization: ${value('organization') || 'Not provided'}\nDomain: ${value('domain')}\nInquiry: ${intentField.selectedOptions[0].textContent}\n\n${value('message')}`;
      const fields = { name: value('name'), email: value('email'), subject, message };
      preservedMessage = `Name: ${fields.name}\nReply address: ${fields.email}\nSubject: ${subject}\n\n${message}`;
      pending = true;
      fieldset.disabled = true;
      button.disabled = true;
      form.setAttribute('aria-busy', 'true');
      button.textContent = 'Sending…';
      status.textContent = 'Sending your inquiry…';
      status.dataset.state = 'pending';
      copyButton.hidden = true;
      try {
        await window.MindverseContactService.send(fields);
        window.MindverseAnalytics?.track('generate_lead', { lead_type: 'research_inquiry' });
        status.textContent = 'Thank you. Your inquiry has been sent to our team.';
        status.dataset.state = 'success';
        form.reset();
        preservedMessage = '';
      } catch {
        status.textContent =
          'We couldn’t confirm your inquiry. Your message has been kept. Please try again later, or copy it for your records.';
        status.dataset.state = 'error';
        copyButton.hidden = false;
      } finally {
        pending = false;
        fieldset.disabled = false;
        button.disabled = false;
        button.innerHTML = buttonMarkup;
        form.removeAttribute('aria-busy');
        status.focus();
      }
    });
    copyButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(preservedMessage);
        copyButton.textContent = 'Copied';
      } catch {
        copyButton.textContent = 'Your message remains in the form above';
      }
    });
  }

  const newsletter = document.getElementById('footer-subscribe-form');
  if (newsletter) {
    const ready = window.MindverseSubscriptionService?.configured === true;
    const fields = newsletter.querySelector('fieldset');
    const button = newsletter.querySelector('button[type="submit"]');
    const note = document.getElementById('subscribe-message');
    const markup = button.innerHTML;
    let pending = false;
    fields.disabled = !ready;
    if (!ready) note.textContent = 'Subscriptions are temporarily unavailable.';
    newsletter.addEventListener('input', () => {
      if (!pending && ready) {
        note.textContent = '';
        delete note.dataset.state;
      }
    });
    newsletter.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!ready || pending || !newsletter.reportValidity()) return;
      const email = newsletter.elements.namedItem('email').value.trim();
      pending = true;
      fields.disabled = true;
      button.disabled = true;
      button.textContent = 'Submitting…';
      newsletter.setAttribute('aria-busy', 'true');
      note.textContent = 'Submitting your subscription request…';
      note.dataset.state = 'pending';
      try {
        await window.MindverseSubscriptionService.send(email);
        window.MindverseAnalytics?.track('generate_lead', { lead_type: 'newsletter' });
        note.textContent = 'Thank you. Your subscription request has been submitted.';
        note.dataset.state = 'success';
        newsletter.reset();
      } catch {
        note.textContent =
          'We couldn’t confirm your subscription request. Your email has been kept. Please try again later.';
        note.dataset.state = 'error';
      } finally {
        pending = false;
        fields.disabled = false;
        button.disabled = false;
        button.innerHTML = markup;
        newsletter.removeAttribute('aria-busy');
      }
    });
  }

  document
    .querySelectorAll('[data-year]')
    .forEach((item) => (item.textContent = new Date().getFullYear()));
  if (
    'IntersectionObserver' in window &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll('.reveal').forEach((item) => observer.observe(item));
    document.documentElement.classList.add('js');
  }
})();
