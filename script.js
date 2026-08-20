const root = document.documentElement;
const heroSection = document.querySelector('[data-scroll-section="hero"]');
const detailSection = document.querySelector('[data-scroll-section="details"]');
const revealItems = document.querySelectorAll('.reveal');
const callouts = Array.from(document.querySelectorAll('.callout'));
const selectors = document.querySelectorAll('.selector');
const configPreview = document.querySelector('.config-preview');
const configImage = document.getElementById('config-image');
const summaryMaterial = document.getElementById('summary-material');
const summarySpec = document.getElementById('summary-spec');
const reservationForm = document.getElementById('reservation-form');
const confirmationMessage = document.getElementById('confirmation-message');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  case: 'steel',
  dial: 'obsidian',
  strap: 'charcoal',
  buckle: 'deployant',
  movement: 'automatic',
};

const labels = {
  case: {
    steel: '316L Steel',
    titanium: 'Titanium',
    ceramic: 'Ceramic',
  },
  dial: {
    obsidian: 'Obsidian',
    ivory: 'Ivory',
    champagne: 'Champagne',
  },
  strap: {
    charcoal: 'charcoal leather',
    umber: 'umber leather',
    graphite: 'graphite bracelet',
  },
  buckle: {
    deployant: 'deployant clasp',
    pin: 'pin buckle',
    hidden: 'hidden clasp',
  },
  movement: {
    automatic: 'automatic calibre',
    manual: 'manual-wind calibre',
    chronometer: 'chronometer calibre',
  },
};

const themeImages = {
  nocturne: 'images/optimized/collection-nocturne.webp',
  solstice: 'images/optimized/collection-solstice.webp',
  meridian: 'images/optimized/collection-meridian.webp',
};

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smoothstep = (value) => value * value * (3 - 2 * value);

const sectionProgress = (section) => {
  if (!section) return 1;
  const rect = section.getBoundingClientRect();
  const max = Math.max(section.offsetHeight - window.innerHeight, 1);
  return clamp(-rect.top / max, 0, 1);
};

const rangeProgress = (progress, start, end) => {
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  return smoothstep((progress - start) / (end - start));
};

const updateScrollEffects = () => {
  const heroProgress = prefersReducedMotion ? 1 : sectionProgress(heroSection);
  const detailProgress = prefersReducedMotion ? 1 : sectionProgress(detailSection);

  root.style.setProperty('--hero-progress', heroProgress.toFixed(4));
  root.style.setProperty('--detail-progress', detailProgress.toFixed(4));

  callouts.forEach((callout, index) => {
    const start = 0.08 + index * 0.1;
    const end = start + 0.18;
    const alpha = rangeProgress(detailProgress, start, end);
    callout.style.setProperty('--alpha', alpha.toFixed(4));
  });
};

let ticking = false;
const requestScrollUpdate = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateScrollEffects();
    ticking = false;
  });
};

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      }
    });
  },
  {
    threshold: 0.14,
    rootMargin: '0px 0px -8% 0px',
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

const inferTheme = () => {
  if (state.dial === 'champagne' || state.case === 'titanium' || state.strap === 'umber') {
    return 'solstice';
  }

  if (state.dial === 'ivory' || state.case === 'ceramic' || state.strap === 'graphite') {
    return 'meridian';
  }

  return 'nocturne';
};

const updateConfigurator = () => {
  const theme = inferTheme();
  const material = `${labels.case[state.case]} / ${labels.dial[state.dial]} Dial`;
  const spec = `${labels.movement[state.movement]} · ${labels.buckle[state.buckle]} · ${labels.strap[state.strap]}`;

  summaryMaterial.textContent = material;
  summarySpec.textContent = spec;
  configPreview.dataset.theme = theme;

  const nextSrc = themeImages[theme];
  if (configImage.getAttribute('src') !== nextSrc) {
    configPreview.classList.add('is-changing');
    configImage.src = nextSrc;
    configImage.onload = () => {
      window.setTimeout(() => configPreview.classList.remove('is-changing'), 180);
    };
  } else {
    configPreview.classList.add('is-changing');
    window.clearTimeout(updateConfigurator.timeoutId);
    updateConfigurator.timeoutId = window.setTimeout(() => {
      configPreview.classList.remove('is-changing');
    }, 220);
  }
};

selectors.forEach((button) => {
  button.addEventListener('click', () => {
    const { group, value } = button.dataset;
    if (!group || !value) return;

    state[group] = value;

    document
      .querySelectorAll(`.selector[data-group="${group}"]`)
      .forEach((item) => item.classList.toggle('active', item === button));

    updateConfigurator();
  });
});

reservationForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const data = new FormData(reservationForm);
  const name = data.get('name')?.toString().trim() || 'Collector';
  const selection = `${labels.case[state.case].toLowerCase()} with a ${labels.dial[state.dial].toLowerCase()} dial`;

  confirmationMessage.textContent = `${name}, your private viewing request for the ${selection} has been received.`;
});

window.addEventListener('scroll', requestScrollUpdate, { passive: true });
window.addEventListener('resize', requestScrollUpdate);

updateConfigurator();
updateScrollEffects();
