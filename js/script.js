document.documentElement.classList.add('has-js');

const solarVideo = document.querySelector('.solar-video');
if (solarVideo && window.location.protocol.startsWith('http')) {
  const videoUrl = new URL(solarVideo.src);
  videoUrl.searchParams.set('origin', window.location.origin);
  solarVideo.src = videoUrl.toString();
}

const isLocalFile = window.location.protocol === 'file:';

if (isLocalFile) {
  const sbSection = document.querySelector('.solar-band');

  if (sbSection) {
    sbSection.querySelectorAll('.sb-reveal').forEach((item) => item.classList.add('is-visible'));

    const sbOptions = [...sbSection.querySelectorAll('.sb-option')];
    const sbPanels = [...sbSection.querySelectorAll('.sb-panel')];
    const sbMobile = window.matchMedia('(max-width: 760px)');

    const syncSbOpen = () => {
      sbOptions.forEach((option) => {
        option.open = !sbMobile.matches && option.dataset.sbPanel === sbSection.dataset.activePanel;
      });
    };

    const setSbPanel = (name) => {
      sbSection.dataset.activePanel = name;
      sbOptions.forEach((option) => {
        const active = option.dataset.sbPanel === name;
        option.classList.toggle('is-active', active);
        const body = option.querySelector('.sb-option-body');
        body?.classList.remove('is-opening');
        if (active && !sbMobile.matches) {
          requestAnimationFrame(() => body?.classList.add('is-opening'));
        }
      });
      syncSbOpen();
      sbPanels.forEach((panel) => {
        const active = panel.dataset.sbPanel === name;
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      });
    };

    const scrollSbOption = (summary) => {
      const list = summary?.closest('.sb-options');
      if (!list || !sbMobile.matches) return;
      const listRect = list.getBoundingClientRect();
      const targetRect = summary.getBoundingClientRect();
      const delta = targetRect.left + targetRect.width / 2 - (listRect.left + listRect.width / 2);
      list.scrollBy({ left: delta, behavior: 'smooth' });
    };

    sbOptions.forEach((option, index) => {
      const summary = option.querySelector('summary');
      summary?.addEventListener('click', (event) => {
        event.preventDefault();
        setSbPanel(option.dataset.sbPanel);
        scrollSbOption(summary);
      });
      summary?.addEventListener('keydown', (event) => {
        if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
        event.preventDefault();
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        const next = sbOptions[(index + direction + sbOptions.length) % sbOptions.length];
        const nextSummary = next.querySelector('summary');
        nextSummary?.focus({ preventScroll: true });
        setSbPanel(next.dataset.sbPanel);
        scrollSbOption(nextSummary);
      });
    });

    sbMobile.addEventListener?.('change', syncSbOpen);
    syncSbOpen();

    const swatches = [...sbSection.querySelectorAll('[data-sb-color]')];
    const colorName = sbSection.querySelector('[data-sb-color-name]');
    const colorCarousel = sbSection.querySelector('[data-color-carousel]');
    const colorCards = [...sbSection.querySelectorAll('[data-sb-color-card]')];
    swatches.forEach((button, index) => {
      button.addEventListener('click', () => {
        swatches.forEach((item, itemIndex) => {
          const active = itemIndex === index;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', String(active));
        });
        if (colorName) colorName.textContent = button.textContent.trim();
        colorCarousel?.setAttribute('data-active-color', button.dataset.sbColor);
        colorCards.forEach((card) => {
          card.classList.toggle('is-active', card.dataset.sbColorCard === button.dataset.sbColor);
        });
      });
    });

    document.querySelectorAll('[data-sb-view]').forEach((host) => {
      host.classList.add('is-fallback', 'is-image-fallback');
      const image = document.createElement('img');
      image.src = '../assets/images/smartwatch.png';
      image.alt = host.getAttribute('aria-label') || 'Solar Band';
      host.appendChild(image);
    });

    const sbOrbit = sbSection.querySelector('.sb-orbit-indicator');
    if (sbOrbit) sbOrbit.hidden = true;
  }
}

if (!isLocalFile) {
  window.setTimeout(() => {
    const sbSection = document.querySelector('.solar-band');
    if (sbSection && sbSection.dataset.solarBandReady !== 'true') {
      sbSection.querySelectorAll('.sb-reveal').forEach((item) => item.classList.add('is-visible'));
    }
  }, 1500);
}

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');

menuButton?.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navigation.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
  });
});

const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.nav-link')];
const siteHeader = document.querySelector('[data-header]');

const updateHeaderState = () => {
  siteHeader?.classList.toggle('is-floating', window.scrollY > 24);
};

const updateActiveLink = () => {
  const current = sections.reduce((active, section) => {
    const distance = Math.abs(section.getBoundingClientRect().top - 120);
    return distance < active.distance ? { id: section.id, distance } : active;
  }, { id: 'inicio', distance: Number.POSITIVE_INFINITY });

  navLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${current.id}`));
};

window.addEventListener('scroll', updateActiveLink, { passive: true });
window.addEventListener('scroll', updateHeaderState, { passive: true });
window.addEventListener('resize', updateHeaderState, { passive: true });
updateActiveLink();
updateHeaderState();

const revealItems = document.querySelectorAll('.reveal-on-scroll');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const comparison = document.querySelector('.comparison');
const comparisonRange = document.querySelector('.comparison-range');
const visibleLabel = document.querySelector('.label-visible');
const uvLabel = document.querySelector('.label-uv');
const comparisonStage = document.querySelector('.comparison-stage');

const updateComparison = (value) => {
  const split = Number(value);
  if (!comparison || !comparisonStage || !visibleLabel || !uvLabel) return;

  comparison?.style.setProperty('--split', `${split}%`);

  const stageRect = comparisonStage.getBoundingClientRect();
  const dividerX = stageRect.left + (stageRect.width * split) / 100;
  const visibleRect = visibleLabel.getBoundingClientRect();
  const uvRect = uvLabel.getBoundingClientRect();
  const clamp = (number) => Math.min(100, Math.max(0, number));

  const visibleRightInset = clamp(((visibleRect.right - dividerX) / visibleRect.width) * 100);
  const uvLeftInset = clamp(((dividerX - uvRect.left) / uvRect.width) * 100);

  visibleLabel.style.clipPath = `inset(0 ${visibleRightInset}% 0 0)`;
  uvLabel.style.clipPath = `inset(0 0 0 ${uvLeftInset}%)`;
};

comparisonRange?.addEventListener('input', ({ target }) => updateComparison(target.value));
updateComparison(comparisonRange?.value ?? 50);
window.addEventListener('resize', () => updateComparison(comparisonRange?.value ?? 50));

const appExperience = document.querySelector('.app-experience');
const appFeatures = [...document.querySelectorAll('.app-feature')];
const appFeatureViewport = document.querySelector('.app-features');
let appFeatureTrack = null;
let appCarouselPosition = appFeatures.length * 3;
let appCarouselResetTimer;
const appDirectionButtons = [...document.querySelectorAll('[data-app-direction]')];
const appToggleButton = document.querySelector('[data-app-toggle]');
let appTouchStart = 0;
let appCycleTimer;
let appCyclePaused = false;
let appSectionVisible = false;
let appSwitchTimer;
const appSection = document.querySelector('.app-section');
const appPhones = {
  alerts: document.querySelector('.app-phone-alerts'),
  weather: document.querySelector('.app-phone-weather'),
  exposure: document.querySelector('.app-phone-exposure'),
};
const appPhoneTransforms = {
  0: { alerts: 'translate(-50%,-50%) rotate(-6deg) scale(1)', weather: 'translate(18%,-50%) rotate(10deg) scale(.68)', exposure: 'translate(-118%,-50%) rotate(-18deg) scale(.68)' },
  1: { alerts: 'translate(-118%,-50%) rotate(-18deg) scale(.68)', weather: 'translate(-50%,-50%) rotate(-6deg) scale(1)', exposure: 'translate(18%,-50%) rotate(10deg) scale(.68)' },
  2: { alerts: 'translate(18%,-50%) rotate(10deg) scale(.68)', weather: 'translate(-118%,-50%) rotate(-18deg) scale(.68)', exposure: 'translate(-50%,-50%) rotate(-6deg) scale(1)' },
};
const mobilePhoneTransforms = {
  0: { alerts: 'translate(-50%,-50%) rotate(-6deg) scale(1)', weather: 'translate(8%,-50%) rotate(10deg) scale(.55)', exposure: 'translate(-108%,-50%) rotate(-18deg) scale(.55)' },
  1: { alerts: 'translate(-108%,-50%) rotate(-18deg) scale(.55)', weather: 'translate(-50%,-50%) rotate(-6deg) scale(1)', exposure: 'translate(8%,-50%) rotate(10deg) scale(.55)' },
  2: { alerts: 'translate(8%,-50%) rotate(10deg) scale(.55)', weather: 'translate(-108%,-50%) rotate(-18deg) scale(.55)', exposure: 'translate(-50%,-50%) rotate(-6deg) scale(1)' },
};

if (appFeatureViewport && appFeatures.length) {
  appFeatureTrack = document.createElement('div');
  appFeatureTrack.className = 'app-feature-track';
  const createClone = (feature) => {
    const clone = feature.cloneNode(true);
    clone.classList.add('app-feature-clone');
    clone.setAttribute('aria-hidden', 'true');
    clone.tabIndex = -1;
    return clone;
  };
  const before = Array.from({ length: 3 }, () => appFeatures.map(createClone)).flat();
  const after = Array.from({ length: 3 }, () => appFeatures.map(createClone)).flat();
  appFeatureTrack.append(...before, ...appFeatures, ...after);
  appFeatureViewport.replaceChildren(appFeatureTrack);
}

const animateOrbit = (fromIndex, toIndex) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const transforms = window.matchMedia('(max-width:760px)').matches ? mobilePhoneTransforms : appPhoneTransforms;
  const direction = (toIndex - fromIndex + 3) % 3 === 1 ? 1 : -1;
  Object.entries(appPhones).forEach(([name, phone]) => {
    if (!phone) return;
    const isOutgoing = name === ['alerts', 'weather', 'exposure'][fromIndex];
    const isIncoming = name === ['alerts', 'weather', 'exposure'][toIndex];
    const middle = isOutgoing
      ? `translate(${direction > 0 ? '-148%' : '48%'},-58%) rotate(${direction > 0 ? '-25deg' : '25deg'}) scale(.62)`
      : isIncoming
        ? `translate(${direction > 0 ? '36%' : '-136%'},-56%) rotate(${direction > 0 ? '20deg' : '-20deg'}) scale(.7)`
        : 'translate(-50%,-72%) rotate(0deg) scale(.6)';

    phone.animate([
      { transform: transforms[fromIndex][name] },
      { transform: middle, offset: .62 },
      { transform: transforms[toIndex][name] },
    ], { duration: 1800, easing: 'cubic-bezier(.2,.78,.24,1)', fill: 'none' });
  });
};

const centerAppFeature = (index, fromIndex = index) => {
  if (!appFeatureViewport || !appFeatures[index]) return;
  const movedForward = (index - fromIndex + 3) % 3 === 1;
  const movedBackward = (index - fromIndex + 3) % 3 === 2;
  if (movedForward) appCarouselPosition += 1;
  if (movedBackward) appCarouselPosition -= 1;

  const feature = appFeatureTrack?.children[appCarouselPosition] || appFeatures[index];
  const targetLeft = feature.offsetLeft - (appFeatureViewport.clientWidth - feature.clientWidth) / 2;
  appFeatureViewport.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });

  window.clearTimeout(appCarouselResetTimer);
  if (appFeatureTrack && (appCarouselPosition <= appFeatures.length - 1 || appCarouselPosition >= appFeatures.length * 6)) {
    appCarouselResetTimer = window.setTimeout(() => {
      appCarouselPosition = appFeatures.length * 3 + index;
      const resetFeature = appFeatureTrack.children[appCarouselPosition];
      const resetLeft = resetFeature.offsetLeft - (appFeatureViewport.clientWidth - resetFeature.clientWidth) / 2;
      appFeatureViewport.scrollTo({ left: Math.max(0, resetLeft), behavior: 'auto' });
      appFeatureTrack.querySelectorAll('.app-feature-clone').forEach((feature) => feature.classList.remove('is-active'));
    }, 1850);
  }
};

const setAppView = (index, shouldCenter = false) => {
  if (!appExperience) return;
  const currentIndex = Number(appExperience.dataset.active || 0);
  const normalizedIndex = (index + 3) % 3;
  appExperience.dataset.active = String(normalizedIndex);
  if (currentIndex !== normalizedIndex) animateOrbit(currentIndex, normalizedIndex);
  appExperience.classList.add('is-switching');
  window.clearTimeout(appSwitchTimer);
  appSwitchTimer = window.setTimeout(() => appExperience.classList.remove('is-switching'), 1800);
  appFeatures.forEach((feature, featureIndex) => {
    const isActive = featureIndex === normalizedIndex;
    feature.classList.toggle('is-active', isActive);
    feature.setAttribute('aria-selected', String(isActive));
  });
  // Cada cambio debe llevar la tarjeta activa al centro, incluso durante el ciclo.
  if (shouldCenter || currentIndex !== normalizedIndex) {
    centerAppFeature(normalizedIndex, currentIndex);
  }
  appFeatureTrack?.querySelectorAll('.app-feature-clone').forEach((feature) => feature.classList.remove('is-active'));
  appFeatureTrack?.children[appCarouselPosition]?.classList.add('is-active');
};

setAppView(Number(appExperience?.dataset.active || 0), true);

appFeatureViewport?.addEventListener('click', (event) => {
  const feature = event.target.closest('.app-feature');
  if (!feature) return;
  setAppView(Number(feature.dataset.appIndex), true);
});

appFeatureViewport?.addEventListener('touchstart', (event) => {
  appTouchStart = event.changedTouches[0].clientX;
}, { passive: true });

appFeatureViewport?.addEventListener('touchend', (event) => {
  const distance = event.changedTouches[0].clientX - appTouchStart;
  if (Math.abs(distance) < 45) return;
  const current = Number(appExperience.dataset.active || 0);
  setAppView(current + (distance < 0 ? 1 : -1), true);
}, { passive: true });

const moveAppView = (direction) => {
  if (!appExperience) return;
  const current = Number(appExperience.dataset.active || 0);
  setAppView(current + direction, true);
};

appDirectionButtons.forEach((button) => {
  button.addEventListener('click', () => moveAppView(button.dataset.appDirection === 'next' ? 1 : -1));
});

const updateAppCycle = () => {
  if (appCyclePaused || document.hidden || !appExperience || !appSectionVisible) return;
  // El ciclo cambia las pantallas, pero no desplaza la página ni el texto del bloque.
  setAppView(Number(appExperience.dataset.active || 0) + 1, true);
};

appCycleTimer = window.setInterval(updateAppCycle, 2500);

appToggleButton?.addEventListener('click', () => {
  appCyclePaused = !appCyclePaused;
  appToggleButton.textContent = appCyclePaused ? '▶' : '⏸';
  appToggleButton.setAttribute('aria-label', appCyclePaused ? 'Reanudar ciclo' : 'Pausar ciclo');
  appToggleButton.setAttribute('aria-pressed', String(appCyclePaused));
});

if ('IntersectionObserver' in window) {
  const appSectionObserver = new IntersectionObserver(([entry]) => {
    appSectionVisible = entry.isIntersecting;
  }, { threshold: 0.15 });
  if (appSection) appSectionObserver.observe(appSection);
} else {
  appSectionVisible = Boolean(appSection);
}

const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');

const faqItems = [...document.querySelectorAll('.faq-item')];
const faqClose = (item) => {
  if (!item.open) return;
  item.classList.add('is-closing');
  window.setTimeout(() => {
    item.open = false;
    item.classList.remove('is-closing');
  }, 360);
};

faqItems.forEach((item) => {
  const summary = item.querySelector('summary');
  summary?.addEventListener('click', (event) => {
    event.preventDefault();
    const willOpen = !item.open;
    faqItems.forEach((other) => {
      if (other !== item) faqClose(other);
    });
    if (willOpen) {
      item.classList.remove('is-closing');
      item.open = true;
    } else {
      faqClose(item);
    }
  });
});

contactForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!formStatus) return;
  formStatus.textContent = '¡Gracias! Recibimos tu mensaje y te contactaremos pronto.';
  contactForm.reset();
});

const featureCarousel = document.querySelector('[data-feature-carousel]');
const featureTrack = featureCarousel?.querySelector('.feature-carousel-track');
const featureOriginalCards = featureTrack ? [...featureTrack.children] : [];

if (featureCarousel && featureTrack && featureOriginalCards.length) {
  const before = featureOriginalCards.map((card) => card.cloneNode(true));
  const after = featureOriginalCards.map((card) => card.cloneNode(true));
  featureTrack.prepend(...before);
  featureTrack.append(...after);

  let featureSetWidth = 0;
  let featureOffset = 0;
  let featureHasStarted = false;
  let featureLastFrame = performance.now();
  const featureSpeed = 42;

  const measureFeatureSet = () => {
    const first = featureTrack.children[0];
    const setEnd = featureTrack.children[featureOriginalCards.length];
    if (!first || !setEnd) return;
    featureSetWidth = setEnd.offsetLeft - first.offsetLeft;
    if (!featureHasStarted) {
      const firstOriginal = featureTrack.children[featureOriginalCards.length];
      featureOffset = featureCarousel.clientWidth / 2
        - firstOriginal.offsetLeft
        - firstOriginal.offsetWidth / 2;
      featureHasStarted = true;
    } else {
      featureOffset = Math.max(-featureSetWidth, Math.min(0, featureOffset));
    }
  };

  const renderFeatureMarquee = () => {
    featureTrack.style.transform = `translate3d(${featureOffset}px, 0, 0)`;
  };

  const normalizeFeatureOffset = () => {
    if (!featureSetWidth) return;
    while (featureOffset <= -featureSetWidth) featureOffset += featureSetWidth;
    while (featureOffset > 0) featureOffset -= featureSetWidth;
  };

  const animateFeatureMarquee = (now) => {
    const elapsed = Math.min(now - featureLastFrame, 50) / 1000;
    featureLastFrame = now;
    if (!document.hidden) {
      featureOffset -= featureSpeed * elapsed;
      normalizeFeatureOffset();
      renderFeatureMarquee();
    }
    window.requestAnimationFrame(animateFeatureMarquee);
  };

  window.addEventListener('resize', () => {
    measureFeatureSet();
    renderFeatureMarquee();
  });

  window.requestAnimationFrame(() => {
    measureFeatureSet();
    renderFeatureMarquee();
    window.requestAnimationFrame(animateFeatureMarquee);
  });
}
