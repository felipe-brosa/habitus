import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let lenis: Lenis | undefined;
let removeTicker: (() => void) | undefined;

function startSmoothScroll() {
  if (reducedMotion.matches) return;
  lenis = new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  removeTicker = () => gsap.ticker.remove(tick);
}

// Menu: visible links only, focus loop, Escape and focus restoration.
const menuButton = document.querySelector<HTMLButtonElement>('.menu-toggle');
const menu = document.querySelector<HTMLElement>('#mobile-menu');
let menuOpen = false;
function closeMenu(restoreFocus = false) {
  if (!menuButton || !menu) return;
  menuOpen = false;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Abrir menu');
  menu.classList.remove('is-open');
  menu.inert = true;
  document.body.classList.remove('menu-open');
  document.querySelector<HTMLElement>('main')!.inert = false;
  document.querySelector<HTMLElement>('footer')!.inert = false;
  lenis?.start();
  if (restoreFocus) menuButton.focus();
}
menuButton?.addEventListener('click', () => {
  if (menuOpen) return closeMenu(true);
  if (!menu) return;
  menuOpen = true;
  menuButton.setAttribute('aria-expanded', 'true');
  menuButton.setAttribute('aria-label', 'Fechar menu');
  menu.inert = false;
  menu.classList.add('is-open');
  document.body.classList.add('menu-open');
  document.querySelector<HTMLElement>('main')!.inert = true;
  document.querySelector<HTMLElement>('footer')!.inert = true;
  lenis?.stop();
});
document.addEventListener('keydown', event => {
  if (!menuOpen || !menu || !menuButton) return;
  if (event.key === 'Escape') closeMenu(true);
  if (event.key !== 'Tab') return;
  const links = [...menu.querySelectorAll<HTMLAnchorElement>('a')];
  const first = menuButton;
  const last = links[links.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
window.matchMedia('(min-width: 992px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector<HTMLElement>(hash);
    if (!target) return;
    event.preventDefault();
    closeMenu();
    const focusTarget = () => {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      history.replaceState(null, '', hash);
    };
    if (lenis) lenis.scrollTo(hash === '#inicio' ? 0 : target, { offset: hash === '#inicio' ? 0 : -20, onComplete: focusTarget });
    else { if (hash === '#inicio') window.scrollTo(0, 0); else target.scrollIntoView({ behavior: 'instant', block: 'start' }); focusTarget(); }
  });
});

// One open answer at a time. Inert prevents focus entering a closed answer.
document.querySelectorAll<HTMLButtonElement>('.faq-question').forEach(button => {
  button.addEventListener('click', () => {
    const current = button.closest<HTMLElement>('.faq-item');
    const wasOpen = current?.classList.contains('is-open');
    document.querySelectorAll<HTMLElement>('.faq-item').forEach(item => {
      item.classList.remove('is-open');
      item.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
      const answer = item.querySelector<HTMLElement>('.faq-answer');
      if (answer) answer.inert = true;
    });
    if (!wasOpen && current) {
      current.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      current.querySelector<HTMLElement>('.faq-answer')!.inert = false;
    }
    // Recalculate after the accordion's CSS transition, not on every frame.
  });
});
document.querySelectorAll('.faq-answer').forEach(answer => answer.addEventListener('transitionend', () => ScrollTrigger.refresh()));

// Videos load only near the viewport, pause off-screen, and respect manual pauses.
const manualPaused = new WeakSet<HTMLVideoElement>();
const videoObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const video = entry.target as HTMLVideoElement;
    if (entry.isIntersecting && !reducedMotion.matches && !manualPaused.has(video)) {
      video.preload = 'auto';
      void video.play().catch(() => { updateVideoButton(video, true); });
    } else video.pause();
  }
}, { rootMargin: '200px 0px', threshold: 0 });
function updateVideoButton(video: HTMLVideoElement, paused: boolean) {
  const button = video.parentElement?.querySelector('[data-video-toggle]');
  button?.setAttribute('aria-pressed', String(paused));
  button?.setAttribute('aria-label', paused ? 'Reproduzir vídeo' : 'Pausar vídeo');
}
document.querySelectorAll<HTMLVideoElement>('[data-video]').forEach(video => {
  // Disable autoplay for the below-fold media; the observer owns playback.
  video.autoplay = false;
  if (reducedMotion.matches) { video.pause(); manualPaused.add(video); updateVideoButton(video, true); }
  videoObserver.observe(video);
  video.parentElement?.querySelector('[data-video-toggle]')?.addEventListener('click', () => {
    if (video.paused) {
      manualPaused.delete(video);
      void video.play().then(() => updateVideoButton(video, false)).catch(() => updateVideoButton(video, true));
    } else {
      manualPaused.add(video);
      video.pause();
      updateVideoButton(video, true);
    }
  });
});
document.addEventListener('visibilitychange', () => {
  document.querySelectorAll<HTMLVideoElement>('[data-video]').forEach(video => {
    if (document.hidden) video.pause();
    else {
      const rect = video.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < innerHeight && !manualPaused.has(video) && !reducedMotion.matches) void video.play().catch(() => {});
    }
  });
});

const mm = gsap.matchMedia();
function initializeAnimations() {
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.hero-line > span', { yPercent: 110, duration: 1.15, stagger: .12, ease: 'power3.out', delay: .1 });
    gsap.from('.hero-enter', { opacity: 0, y: 20, duration: .9, stagger: .16, delay: .45, ease: 'power2.out' });
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(element => {
      gsap.from(element, { opacity: 0, y: 28, duration: .8, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 94%', once: true } });
    });
  });
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const timeline = gsap.timeline({ scrollTrigger: { trigger: '.immersive', start: 'top top', end: 'bottom bottom', scrub: .8, invalidateOnRefresh: true } });
    const phrases = gsap.utils.toArray<HTMLElement>('.immersive-phrase');
    timeline.to({}, { duration: .6 })
      .to(phrases[0], { opacity: 0, y: -35, duration: .45 })
      .fromTo(phrases[1], { opacity: 0, y: 35 }, { opacity: 1, y: 0, duration: .5 }, 1.05)
      .to({}, { duration: .75 });
  });
}

startSmoothScroll();
initializeAnimations();
void document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
reducedMotion.addEventListener('change', () => {
  removeTicker?.();
  lenis?.destroy();
  lenis = undefined;
  startSmoothScroll();
  if (reducedMotion.matches) document.querySelectorAll<HTMLVideoElement>('[data-video]').forEach(video => { video.pause(); updateVideoButton(video, true); });
  ScrollTrigger.refresh();
});

// Finite carousel; vertical wheel events continue to Lenis.
const structureViewport = document.querySelector<HTMLElement>('.structure-viewport');
if (structureViewport) {
  const group = structureViewport.querySelector<HTMLElement>('.structure-group')!;
  const toggle = document.querySelector<HTMLButtonElement>('[data-structure-toggle]')!;
  let visible = false;
  let hovered = false;
  let focused = false;
  let paused = false;
  let resumeAt = 0;
  let position = 0;
  let expected = 0;
  const previous = document.querySelector<HTMLButtonElement>('[data-structure-prev]')!;
  const next = document.querySelector<HTMLButtonElement>('[data-structure-next]')!;
  const limit = () => Math.max(0, structureViewport.scrollWidth - structureViewport.clientWidth);
  const updateControls = () => { previous.disabled = structureViewport.scrollLeft <= 1; next.disabled = structureViewport.scrollLeft >= limit() - 1; };
  updateControls();
  new ResizeObserver(updateControls).observe(structureViewport);
  const hold = () => { resumeAt = performance.now() + 5000; position = structureViewport.scrollLeft; };
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, { threshold: .05 }).observe(structureViewport);
  structureViewport.addEventListener('mouseenter', () => { hovered = true; });
  structureViewport.addEventListener('mouseleave', () => { hovered = false; });
  structureViewport.addEventListener('focusin', () => { focused = true; });
  structureViewport.addEventListener('focusout', () => { focused = false; });
  ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(type => structureViewport.addEventListener(type, hold, { passive: true }));
  structureViewport.addEventListener('scroll', () => {
    if (Math.abs(structureViewport.scrollLeft - expected) > 2) hold();
    updateControls();
  }, { passive: true });
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', paused ? 'Reproduzir carrossel' : 'Pausar carrossel');
  });
  const step = (direction: number) => {
    hold();
    const card = group.querySelector<HTMLElement>('.structure-slide')!;
    structureViewport.scrollBy({ left: direction * (card.offsetWidth + parseFloat(getComputedStyle(group).gap)), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  };
  document.querySelector('[data-structure-prev]')?.addEventListener('click', () => step(-1));
  document.querySelector('[data-structure-next]')?.addEventListener('click', () => step(1));
  gsap.ticker.add((_time, delta) => {
    if (!visible || hovered || focused || paused || reducedMotion.matches || document.hidden || performance.now() < resumeAt) {
      position = structureViewport.scrollLeft;
      expected = position;
      return;
    }
    position += Math.min(delta, 50) * .027;
    position = Math.min(position, limit());
    expected = position;
    structureViewport.scrollLeft = position;
  });
}

const testimonialTabs = [...document.querySelectorAll<HTMLButtonElement>('[data-testimonial-tab]')];
function selectTestimonial(index: number, focus = false) {
 testimonialTabs.forEach((tab, i) => {
  const active = i === index;
  tab.setAttribute('aria-selected', String(active));
  tab.tabIndex = active ? 0 : -1;
  const panel = document.getElementById(tab.getAttribute('aria-controls')!);
  if (panel) { gsap.killTweensOf(panel); panel.hidden = !active; if (active && !reducedMotion.matches) gsap.fromTo(panel, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4, clearProps: 'opacity,transform' }); }
  if (active && focus) tab.focus();
 });
 ScrollTrigger.refresh();
}
testimonialTabs.forEach((tab, index) => {
 tab.addEventListener('click', () => selectTestimonial(index));
 tab.addEventListener('keydown', event => {
  let next = index;
  if (event.key === 'ArrowRight') next = (index + 1) % testimonialTabs.length;
  else if (event.key === 'ArrowLeft') next = (index - 1 + testimonialTabs.length) % testimonialTabs.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = testimonialTabs.length - 1;
  else return;
  event.preventDefault(); selectTestimonial(next, true);
 });
});
const testimonialSection = document.querySelector<HTMLElement>('.testimonials');
if (testimonialSection) {
 let testimonialVisible = false;
 new IntersectionObserver(entries => { testimonialVisible = entries[0].isIntersecting; }, { threshold: .3 }).observe(testimonialSection);
 window.setInterval(() => {
  if (!testimonialVisible || document.hidden || reducedMotion.matches || testimonialSection.matches(':hover, :focus-within')) return;
  const active = testimonialTabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true');
  selectTestimonial((active + 1) % testimonialTabs.length);
 }, 8000);
}
