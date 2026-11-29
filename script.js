const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

// Rotate a few short hero phrases as a subtle live terminal accent.
const typewriter = document.querySelector('.typewriter');
if (typewriter && !reduceMotion) {
  const phrases = typewriter.dataset.phrases.split('|');
  let phraseIndex = 0;
  let characterIndex = phrases[0].length;
  let deleting = true;

  const typeNext = () => {
    const phrase = phrases[phraseIndex];
    characterIndex += deleting ? -1 : 1;
    typewriter.textContent = phrase.slice(0, characterIndex);

    let delay = deleting ? 28 : 48;
    if (characterIndex <= 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 320;
    } else if (characterIndex >= phrases[phraseIndex].length) {
      deleting = true;
      delay = 1700;
    }
    window.setTimeout(typeNext, delay);
  };

  window.setTimeout(typeNext, 1900);
}

// Reveal each section as it enters the viewport.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -35px 0px' }
  );
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

// Keep the top progress bar in sync with scroll position.
const progressBar = document.querySelector('#progress-bar');
let scrollQueued = false;
window.addEventListener(
  'scroll',
  () => {
    if (scrollQueued || !progressBar) return;
    scrollQueued = true;
    window.requestAnimationFrame(() => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
      scrollQueued = false;
    });
  },
  { passive: true }
);

// Project filters with balanced grid layout for odd-count views.
const filterButtons = document.querySelectorAll('.filter-button');
const projectCards = Array.from(document.querySelectorAll('.project-card'));

function applyProjectFilter(filter) {
  const visible = [];
  projectCards.forEach((card) => {
    const matches = filter === 'all' || card.dataset.category === filter;
    card.classList.toggle('is-hidden', !matches);
    card.classList.remove('is-featured');
    if (matches) visible.push(card);
  });

  if (visible.length > 1 && visible.length % 2 === 1) {
    visible[0].classList.add('is-featured');
  }
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    applyProjectFilter(filter);
  });
});

// Subtle 3D card tilt on desktop pointers.
if (finePointer && !reduceMotion) {
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 3.5).toFixed(2)}deg) rotateY(${(x * 3.5).toFixed(2)}deg) translateY(-2px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

// Compact navigation for smaller screens.
const siteHeader = document.querySelector('.site-header');
const menuToggle = document.querySelector('#menu-toggle');
const primaryNav = document.querySelector('#primary-nav');

function closeMenu() {
  if (!menuToggle || !primaryNav) return;
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
  primaryNav.classList.remove('is-open');
}

if (menuToggle && primaryNav) {
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    primaryNav.classList.toggle('is-open', open);
  });

  primaryNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  document.addEventListener('click', (event) => {
    if (primaryNav.classList.contains('is-open') && siteHeader && !siteHeader.contains(event.target)) {
      closeMenu();
    }
  });
}

// Footer year.
const yearEl = document.querySelector('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// One-click email copy with visual feedback.
const copyButton = document.querySelector('#copy-email');
if (copyButton) {
  let resetTimer = null;
  copyButton.addEventListener('click', async () => {
    const email = copyButton.dataset.email;
    if (!email) return;

    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      const helper = document.createElement('textarea');
      helper.value = email;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      copied = document.execCommand('copy');
      helper.remove();
    }

    if (copied) {
      copyButton.textContent = 'Copied ✓';
      copyButton.classList.add('is-copied');
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        copyButton.textContent = 'Copy';
        copyButton.classList.remove('is-copied');
      }, 2000);
    }
  });
}
