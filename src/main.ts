import "./style.css";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis();
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

let runFab: () => void = () => {};

// Smooth-scroll all in-page anchor links through Lenis
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const href = a.getAttribute("href");
    if (!href || href === "#") return;
    e.preventDefault();
    lenis.scrollTo(href);
  });
});

// --- Intro animation ---
{
  const introTop = document.getElementById("intro-top") as HTMLElement | null;
  const introBottom = document.getElementById("intro-bottom") as HTMLElement | null;
  const introLogoWrapper = document.getElementById("intro-logo-wrapper") as HTMLElement | null;
  const iconGroup = document.querySelector<SVGGElement>("#intro-icon");
  const habitusLetters = Array.from(
    document.querySelectorAll<SVGPathElement>(".intro-habitus-letter"),
  );
  const taglineLetters = Array.from(
    document.querySelectorAll<SVGPathElement>(".intro-tagline-letter"),
  );

  const heroH1 = document.querySelector<HTMLElement>("#hero h1");
  const heroNavItems = Array.from(
    document.querySelectorAll<HTMLElement>("#hero nav li"),
  );
  const heroLogo = document.querySelector<HTMLElement>("#hero img");
  const heroVideo = document.querySelector<HTMLVideoElement>("#hero video");

  if (
    introTop &&
    introBottom &&
    introLogoWrapper &&
    iconGroup &&
    habitusLetters.length === 7 &&
    taglineLetters.length === 10
  ) {
    lenis.stop();

    if (heroH1) gsap.set(heroH1, { clipPath: "inset(100% 0 0 0)" });
    if (heroNavItems.length) gsap.set(heroNavItems, { opacity: 0, y: -10 });
    if (heroLogo) gsap.set(heroLogo, { opacity: 0 });

    gsap.set(iconGroup, { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
    gsap.set([...habitusLetters, ...taglineLetters], { y: 24, opacity: 0 });

    const logoTl = gsap.timeline();
    logoTl
      .to(iconGroup, { scale: 1, opacity: 1, duration: 0.7, ease: "back.out(1.4)" }, 0.2)
      .to(habitusLetters, { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, ease: "power2.out" }, 0.9)
      .to(taglineLetters, { y: 0, opacity: 1, duration: 0.4, stagger: 0.04, ease: "power2.out" }, 1.8);

    const videoReady = new Promise<void>((resolve) => {
      if (!heroVideo || heroVideo.readyState >= 4) {
        resolve();
        return;
      }
      const onReady = () => {
        heroVideo.removeEventListener("canplaythrough", onReady);
        resolve();
      };
      heroVideo.addEventListener("canplaythrough", onReady);
      setTimeout(resolve, 3000);
    });

    logoTl.eventCallback("onComplete", () => {
      videoReady.then(() => {
        gsap
          .timeline({
            onComplete: () => {
              introTop.remove();
              introBottom.remove();
              introLogoWrapper.remove();
              lenis.start();
              ScrollTrigger.refresh();
              runFab();
              const entranceTl = gsap.timeline();
              if (heroLogo)
                entranceTl.to(heroLogo, { opacity: 1, duration: 0.5, ease: "power1.out" }, 0);
              if (heroNavItems.length)
                entranceTl.to(
                  heroNavItems,
                  { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power1.out" },
                  0.1,
                );
              if (heroH1)
                entranceTl.to(
                  heroH1,
                  { clipPath: "inset(0% 0 0 0)", duration: 0.8, ease: "power2.out" },
                  0.2,
                );
            },
          })
          .to(introLogoWrapper, { opacity: 0, duration: 0.35, ease: "power1.out" })
          .to(introTop, { y: "-100%", duration: 0.7, ease: "power3.inOut" }, "-=0.05")
          .to(introBottom, { y: "100%", duration: 0.7, ease: "power3.inOut" }, "<");
      });
    });
  }
}

// --- #hero scroll scale ---
{
  const heroSection = document.getElementById("hero") as HTMLElement | null;
  if (heroSection) {
    const mm = gsap.matchMedia();

    mm.add("(max-width: 767px)", () => {
      gsap.fromTo(
        heroSection,
        { scale: 1, borderRadius: 0 },
        {
          scale: 0.96,
          borderRadius: 24,
          ease: "none",
          scrollTrigger: {
            trigger: heroSection,
            start: "top top",
            end: "+=300",
            scrub: true,
            pin: true,
            pinSpacing: true,
          },
        },
      );
      return () => gsap.set(heroSection, { clearProps: "scale,borderRadius" });
    });

    mm.add("(min-width: 768px)", () => {
      gsap.fromTo(
        heroSection,
        { scale: 1, borderRadius: 0 },
        {
          scale: 0.95,
          borderRadius: 48,
          ease: "none",
          scrollTrigger: {
            trigger: heroSection,
            start: "top top",
            end: "+=300",
            scrub: true,
            pin: true,
            pinSpacing: true,
          },
        },
      );
      return () => gsap.set(heroSection, { clearProps: "scale,borderRadius" });
    });
  }
}

// --- Sticky nav ---
{
  const stickyNav = document.getElementById("sticky-nav") as HTMLElement | null;
  const servicos = document.getElementById("servicos") as HTMLElement | null;

  if (stickyNav && servicos) {
    gsap.set(stickyNav, { y: -30, autoAlpha: 0 });

    let navShown = false;
    let threshold = servicos.offsetTop + servicos.offsetHeight / 2;

    ScrollTrigger.addEventListener("refresh", () => {
      threshold = servicos.offsetTop + servicos.offsetHeight / 2;
    });

    const showNav = () => {
      if (navShown) return;
      navShown = true;
      gsap.to(stickyNav, { y: 0, autoAlpha: 1, duration: 0.45, ease: "power2.out", overwrite: true });
    };

    const hideNav = () => {
      if (!navShown) return;
      navShown = false;
      gsap.to(stickyNav, { y: -30, autoAlpha: 0, duration: 0.3, ease: "power2.in", overwrite: true });
    };

    lenis.on("scroll", (e: unknown) => {
      const { scroll, direction } = e as { scroll: number; direction: number };
      if (scroll < threshold) {
        hideNav();
      } else if (direction === -1) {
        showNav();
      } else if (direction === 1) {
        hideNav();
      }
    });
  }
}

// --- Nav link hover animations ---
{
  document.querySelectorAll<HTMLAnchorElement>(".nav-link").forEach((link) => {
    const textEl = link.querySelector<HTMLElement>(".nav-link-text");
    const cloneEl = link.querySelector<HTMLElement>(".nav-link-clone");
    if (!textEl || !cloneEl) return;

    const h = link.offsetHeight;
    gsap.set(cloneEl, { y: h });

    link.addEventListener("mouseenter", () => {
      gsap.to(textEl, { y: -h, duration: 0.35, ease: "power2.out", overwrite: true });
      gsap.to(cloneEl, { y: 0, duration: 0.35, ease: "power2.out", overwrite: true });
    });

    link.addEventListener("mouseleave", () => {
      gsap.to(textEl, { y: 0, duration: 0.35, ease: "power2.out", overwrite: true });
      gsap.to(cloneEl, { y: h, duration: 0.35, ease: "power2.out", overwrite: true });
    });
  });
}

// --- #servicos scroll animation ---
{
  const servicosTitle = document.getElementById(
    "servicos-title",
  ) as HTMLElement | null;
  const servicosH2 = servicosTitle?.querySelector<HTMLElement>("h2") ?? null;
  const servicosP = servicosTitle?.querySelector<HTMLElement>("p") ?? null;
  const cardsWrapper = document.getElementById(
    "servicos-cards-wrapper",
  ) as HTMLElement | null;
  const cardL = document.getElementById(
    "card-enfermagem",
  ) as HTMLElement | null;
  const cardC = document.getElementById(
    "card-visita-medica",
  ) as HTMLElement | null;
  const cardR = document.getElementById(
    "card-nutricionista",
  ) as HTMLElement | null;

  if (
    servicosTitle &&
    servicosH2 &&
    servicosP &&
    cardsWrapper &&
    cardL &&
    cardC &&
    cardR
  ) {
    // Split h2 into word spans
    const h2Words = servicosH2.textContent!.trim().split(/\s+/);
    servicosH2.innerHTML = h2Words
      .map((w) => `<span class="sv-word">${w} </span>`)
      .join("");
    const h2Spans = Array.from(
      servicosH2.querySelectorAll<HTMLElement>(".sv-word"),
    );

    // Split p into word spans
    const pWords = servicosP.textContent!.trim().split(/\s+/);
    servicosP.innerHTML = pWords
      .map((w) => `<span class="sv-word">${w} </span>`)
      .join("");
    const pSpans = Array.from(
      servicosP.querySelectorAll<HTMLElement>(".sv-word"),
    );

    const mm = gsap.matchMedia();

    // ── DESKTOP ─────────────────────────────────────────────────────────────
    mm.add("(min-width: 1024px)", () => {
      // Measure natural grid positions before any transforms
      const rL = cardL.getBoundingClientRect();
      const rC = cardC.getBoundingClientRect();
      const rR = cardR.getBoundingClientRect();
      const xToL = rC.left + rC.width / 2 - (rL.left + rL.width / 2);
      const xToR = rC.left + rC.width / 2 - (rR.left + rR.width / 2);

      const LOWER_Y = 40; // how much side cards sit below center in final state

      // Initial stacked state (all at center, natural y position)
      gsap.set(h2Spans, { opacity: 0 });
      gsap.set(pSpans, { opacity: 0 });
      gsap.set(cardL, { x: xToL - 80, y: 40, rotation: -2, zIndex: 1 });
      gsap.set(cardC, { zIndex: 2 });
      gsap.set(cardR, { x: xToR + 80, y: 40, rotation: 2, zIndex: 1 });

      // Text: non-reversible, word by word
      gsap
        .timeline({
          scrollTrigger: {
            trigger: servicosTitle,
            start: "top 75%",
            toggleActions: "play none none none",
          },
        })
        .to(h2Spans, {
          opacity: 1,
          duration: 0.4,
          stagger: 0.04,
          ease: "power1.out",
        })
        .to(
          pSpans,
          {
            opacity: 1,
            duration: 0.35,
            stagger: 0.02,
            ease: "power1.out",
          },
          "-=0.25",
        );

      // Cards: reversible scrub — stacked → fanned, slow start accelerating
      gsap
        .timeline({
          scrollTrigger: {
            trigger: cardsWrapper,
            start: "top 80%",
            end: "top 60%",
            scrub: 0.8,
          },
        })
        .to(cardL, { x: 0, y: LOWER_Y, rotation: -5, ease: "power3.in" }, 0)
        .to(cardR, { x: 0, y: LOWER_Y, rotation: 5, ease: "power3.in" }, 0);

      return () => {
        ScrollTrigger.getAll()
          .filter(
            (st) =>
              st.vars.trigger === servicosTitle ||
              st.vars.trigger === cardsWrapper,
          )
          .forEach((st) => st.kill());
        gsap.set([...h2Spans, ...pSpans, cardL, cardC, cardR], {
          clearProps: "all",
        });
      };
    });

    // ── MOBILE ──────────────────────────────────────────────────────────────
    mm.add("(max-width: 1023px)", () => {
      gsap.set(h2Spans, { opacity: 0 });
      gsap.set(pSpans, { opacity: 0 });
      gsap.set([cardL, cardC, cardR], { opacity: 0, y: 24 });

      gsap
        .timeline({
          scrollTrigger: {
            trigger: servicosTitle,
            start: "top 75%",
            toggleActions: "play none none none",
          },
        })
        .to(h2Spans, {
          opacity: 1,
          duration: 0.4,
          stagger: 0.04,
          ease: "power1.out",
        })
        .to(
          pSpans,
          {
            opacity: 1,
            duration: 0.35,
            stagger: 0.02,
            ease: "power1.out",
          },
          "-=0.2",
        )
        .to(
          [cardL, cardC, cardR],
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.12,
            ease: "power1.out",
          },
          "-=0.1",
        );

      return () => {
        ScrollTrigger.getAll()
          .filter((st) => st.vars.trigger === servicosTitle)
          .forEach((st) => st.kill());
        gsap.set([...h2Spans, ...pSpans, cardL, cardC, cardR], {
          clearProps: "all",
        });
      };
    });
  }
}

// --- #rotating-cards orbit animation ---
{
  const rcSection = document.getElementById(
    "rotating-cards",
  ) as HTMLElement | null;
  const rcTitleDiv = document.getElementById(
    "rotating-cards-title",
  ) as HTMLElement | null;
  const rcCards = rcSection
    ? Array.from(rcSection.querySelectorAll<HTMLElement>("div.rounded-lg"))
    : [];

  const RX = 460;
  const RY = 340;
  const PERIOD = 60_000;

  if (rcSection && rcCards.length === 8) {
    let orbitArc = 0;
    let orbitTicker: ((t: number, dt: number) => void) | null = null;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      rcSection.style.position = "relative";
      rcSection.style.minHeight = "100vh";

      // Center the title statically — no animation, just layout
      if (rcTitleDiv) {
        rcTitleDiv.style.position = "absolute";
        rcTitleDiv.style.top = "50%";
        rcTitleDiv.style.left = "50%";
        rcTitleDiv.style.transform = "translate(-50%, -50%)";
        rcTitleDiv.style.zIndex = "1";
        rcTitleDiv.style.margin = "0";
      }

      rcCards.forEach((card) => {
        card.style.position = "absolute";
        card.style.width = "224px";
      });

      const rx = RX;
      const ry = RY;

      const LUT_STEPS = 10_000;
      const arcLens: number[] = [0];
      for (let i = 1; i <= LUT_STEPS; i++) {
        const a = (i / LUT_STEPS) * Math.PI * 2;
        const b = ((i - 1) / LUT_STEPS) * Math.PI * 2;
        const dx = rx * (Math.cos(a) - Math.cos(b));
        const dy = ry * (Math.sin(a) - Math.sin(b));
        arcLens.push(arcLens[i - 1] + Math.sqrt(dx * dx + dy * dy));
      }
      const totalArc = arcLens[LUT_STEPS];

      function arcToAngle(s: number): number {
        s = ((s % totalArc) + totalArc) % totalArc;
        let lo = 0,
          hi = LUT_STEPS;
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (arcLens[mid] <= s) lo = mid;
          else hi = mid;
        }
        const t = (s - arcLens[lo]) / (arcLens[hi] - arcLens[lo]);
        return ((lo + t) / LUT_STEPS) * Math.PI * 2;
      }

      const cardArcs = Array.from({ length: 8 }, (_, i) => (i * totalArc) / 8);

      function positionCards() {
        const cx = rcSection!.clientWidth / 2;
        const cy = rcSection!.offsetHeight / 2;
        rcCards.forEach((card, i) => {
          const angle = arcToAngle(cardArcs[i] + orbitArc);
          card.style.left = `${cx + rx * Math.cos(angle)}px`;
          card.style.top = `${cy + ry * Math.sin(angle)}px`;
          card.style.transform = "translate(-50%, -50%)";
        });
      }

      orbitTicker = (_t: number, dt: number) => {
        orbitArc = (orbitArc + (totalArc / PERIOD) * dt) % totalArc;
        positionCards();
      };
      gsap.ticker.add(orbitTicker);

      return () => {
        if (orbitTicker) {
          gsap.ticker.remove(orbitTicker);
          orbitTicker = null;
        }
        rcSection.style.cssText = "";
        if (rcTitleDiv) rcTitleDiv.style.cssText = "";
        rcCards.forEach((c) => (c.style.cssText = ""));
      };
    });
  }
}

// --- #estrutura scroll slider ---
{
  const estrutura = document.getElementById("estrutura") as HTMLElement | null;
  const h2El = estrutura?.querySelector<HTMLElement>("h2") ?? null;
  const progressEl = document.getElementById(
    "slider-estrutura-progress",
  ) as HTMLElement | null;
  const contentEl = document.getElementById(
    "slider-estrutura-content",
  ) as HTMLElement | null;
  const wrapperEl = document.getElementById(
    "slider-estrutura-wrapper",
  ) as HTMLElement | null;
  const ulEl = document.getElementById(
    "slider-area-items-wrapper",
  ) as HTMLElement | null;
  const titleEl = document.getElementById(
    "slider-estrutura-title",
  ) as HTMLElement | null;
  const textoEl = document.getElementById(
    "slider-estrutura-texto",
  ) as HTMLElement | null;
  const imageEl = document.getElementById(
    "slider-image-grow",
  ) as HTMLElement | null;
  const progressSpans = [
    document.getElementById("slider-estrutura-progress-1"),
    document.getElementById("slider-estrutura-progress-2"),
    document.getElementById("slider-estrutura-progress-3"),
  ] as (HTMLElement | null)[];

  if (
    estrutura &&
    h2El &&
    progressEl &&
    contentEl &&
    wrapperEl &&
    ulEl &&
    titleEl &&
    textoEl &&
    imageEl &&
    progressSpans.every(Boolean)
  ) {
    const spans = progressSpans as HTMLElement[];

    // Create inner fill bars — scaleX 0→1, driven by the scrub timeline below
    const fills = spans.map((span) => {
      const fill = document.createElement("span");
      fill.style.cssText =
        "display:block;position:absolute;inset:0;background:var(--color-brand-500);transform:scaleX(0);transform-origin:left center;";
      span.style.position = "relative";
      span.appendChild(fill);
      return fill;
    });

    // Slide content from data attributes (set in HTML)
    const slides = spans.map((span) => ({
      title: span.dataset.slideTitle ?? "",
      text: span.dataset.slideText ?? "",
    }));

    let currentSlide = -1;
    let contentTl: gsap.core.Timeline | null = null;

    // --- Area tabs ---
    const prevBtn = document.getElementById(
      "slider-area-prev",
    ) as HTMLElement | null;
    const nextBtn = document.getElementById(
      "slider-area-next",
    ) as HTMLElement | null;
    const tabEls = Array.from(ulEl.querySelectorAll<HTMLElement>("li"));

    // UL and nav arrows are hidden during the slide phase; appear in the 4th-unit transition
    gsap.set(ulEl, { opacity: 0, y: 40 });
    gsap.set([prevBtn, nextBtn].filter(Boolean) as HTMLElement[], {
      opacity: 0,
    });
    const AREA_GAP = 24; // gap-6 = 24px — minimum distance from visible edge
    let currentArea = 0;
    let areaAutoTimer: ReturnType<typeof setInterval> | null = null;
    let areaAutoplayActive = false;
    let isDragging = false;
    let hasDragged = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let scrollAnim: gsap.core.Tween | null = null;

    // Compute the scrollLeft that keeps `index` at least AREA_GAP from both edges.
    // Only scrolls if needed — stays put when the tab is already comfortably visible.
    function scrollTargetFor(index: number): number {
      const tab = tabEls[index];
      const tabL = tab.offsetLeft;
      const tabR = tabL + tab.offsetWidth;
      const ulW = ulEl!.clientWidth;
      const maxScroll = ulEl!.scrollWidth - ulW;
      let s = ulEl!.scrollLeft;
      if (tabL - s < AREA_GAP)
        s = tabL - AREA_GAP; // hugging left
      else if (tabR - s > ulW - AREA_GAP) s = tabR + AREA_GAP - ulW; // hugging right
      return Math.max(0, Math.min(s, maxScroll));
    }

    function goToArea(index: number) {
      currentArea = index;
      tabEls.forEach((tab, i) => {
        const a = i === index;
        tab.classList.toggle("bg-brand-500", a);
        tab.classList.toggle("text-brand-300", !a);
        tab.classList.toggle("hover:bg-brand-700", !a);
        tab.classList.toggle("hover:text-brand-100", !a);
      });
      const img = tabEls[index].dataset.image;
      if (img) imageEl!.style.backgroundImage = `url('${img}')`;
      scrollAnim?.kill();
      scrollAnim = gsap.to(ulEl, {
        scrollLeft: scrollTargetFor(index),
        duration: 0.4,
        ease: "power2.out",
      });
    }

    function startAreaAutoplay() {
      if (areaAutoplayActive) return;
      areaAutoplayActive = true;
      areaAutoTimer = setInterval(
        () => goToArea((currentArea + 1) % tabEls.length),
        4000,
      );
    }

    function stopAreaAutoplay() {
      if (!areaAutoplayActive) return;
      areaAutoplayActive = false;
      if (areaAutoTimer) {
        clearInterval(areaAutoTimer);
        areaAutoTimer = null;
      }
    }

    // Drag
    ulEl!.addEventListener("mousedown", (e: MouseEvent) => {
      isDragging = true;
      hasDragged = false;
      dragStartX = e.clientX;
      dragStartScroll = ulEl!.scrollLeft;
      scrollAnim?.kill();
      scrollAnim = null;
      document.body.style.cursor = "grabbing";
      e.preventDefault();
    });
    document.addEventListener("mousemove", (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 4) hasDragged = true;
      ulEl!.scrollLeft = dragStartScroll - dx;
    });
    document.addEventListener("mouseup", () => {
      if (!isDragging) return;
      isDragging = false;
      document.body.style.cursor = "";
      if (!hasDragged) return;
      // Snap to whichever tab's center is closest to the visible center
      const mid = ulEl!.scrollLeft + ulEl!.clientWidth / 2;
      let closest = 0;
      let closestDist = Infinity;
      tabEls.forEach((tab, i) => {
        const dist = Math.abs(tab.offsetLeft + tab.offsetWidth / 2 - mid);
        if (dist < closestDist) {
          closestDist = dist;
          closest = i;
        }
      });
      goToArea(closest);
    });

    function goToSlide(index: number, dir: 1 | -1) {
      if (index === currentSlide) return;
      const prevSlide = currentSlide;
      currentSlide = index;
      if (prevSlide < 0) return; // first activation — HTML already shows slide 0

      contentTl?.kill();
      const outY = dir > 0 ? -12 : 12;
      const inY = dir > 0 ? 12 : -12;
      contentTl = gsap
        .timeline()
        .to([titleEl, textoEl], {
          opacity: 0,
          y: outY,
          duration: 0.22,
          ease: "power1.in",
        })
        .call(() => {
          titleEl!.textContent = slides[index].title;
          textoEl!.textContent = slides[index].text;
        })
        .fromTo(
          [titleEl, textoEl],
          { opacity: 0, y: inY },
          {
            opacity: 1,
            y: 0,
            duration: 0.3,
            ease: "power1.out",
            stagger: 0.06,
          },
        );
    }

    // Total scroll = 4.3 × vh:  3 fills + ~1 transition + 0.3 hold
    // Each fill = duration:1 → 1 vh of scroll. Thresholds are fractions of 4.3.
    const TOTAL_UNITS = 4.3;
    const SLIDE_END = 3 / TOTAL_UNITS; // ≈ 0.698 — where slides end

    const estruturaTl = gsap
      .timeline({
        scrollTrigger: {
          trigger: estrutura,
          start: "top top",
          end: () => `+=${TOTAL_UNITS * window.innerHeight}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate(self) {
            const p = self.progress;
            if (p < SLIDE_END) {
              const sp = p / SLIDE_END; // 0–1 within slide phase
              goToSlide(
                sp < 1 / 3 ? 0 : sp < 2 / 3 ? 1 : 2,
                self.direction as 1 | -1,
              );
              stopAreaAutoplay();
            } else {
              contentTl?.kill();
              contentTl = null;
              startAreaAutoplay();
            }
          },
        },
      })
      // Slides 1–3: each fill = 1 unit = 1 vh of pinned scroll
      .fromTo(fills[0], { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 })
      .fromTo(fills[1], { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 })
      .fromTo(fills[2], { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 })
      // 4th scroll unit: content fades, collapses, image fills, UL appears
      // Step 1 — opacity-only fade (no movement = no layout shift before collapse)
      .fromTo(
        [h2El, progressEl, titleEl, textoEl],
        { opacity: 1 },
        {
          opacity: 0,
          duration: 0.25,
          ease: "power1.in",
          stagger: 0.04,
          overwrite: true,
        },
      )
      // Step 2 — collapse content:
      //   mobile (grid): maxHeight:0 collapses auto row → image grows via 1fr
      //   desktop (flex-row): flexGrow:0 releases horizontal space → image fills row
      //   fromTo with maxHeight instead of height: avoids GSAP setting an explicit
      //   pixel height as the FROM value, which would lock the grid auto row at that
      //   size and leave only a sliver for the 1fr image row.
      .fromTo(
        contentEl,
        { maxHeight: "100vh" },
        {
          maxHeight: 0,
          flexGrow: 0,
          minWidth: 0,
          overflow: "hidden",
          duration: 0.6,
          ease: "power1.inOut",
        },
      )
      .to(wrapperEl, { gap: 0, duration: 0.6, ease: "power1.inOut" }, "<")
      // Step 3 — UL slides in near the end of the collapse; arrows fade in with it
      .fromTo(
        ulEl,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.25, ease: "power1.out" },
        "<+=0.4",
      )
      .fromTo(
        [prevBtn, nextBtn].filter(Boolean) as HTMLElement[],
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: "power1.out" },
        "<",
      )
      // 0.3 vh hold: pin stays active so user can interact with tabs without scrolling past
      .to({}, { duration: 0.3 });

    // Click a progress span → jump to that slide's scroll position.
    // Use st.start instead of offsetTop — offsetTop is unreliable once the
    // element is pinned (position: fixed resets it to 0).
    spans.forEach((span, i) => {
      span.addEventListener("click", () => {
        const st = estruturaTl.scrollTrigger;
        if (st) {
          lenis.scrollTo(st.start + i * window.innerHeight, { duration: 0.8 });
        }
      });
    });

    prevBtn?.addEventListener("click", () => {
      stopAreaAutoplay();
      goToArea((currentArea - 1 + tabEls.length) % tabEls.length);
      startAreaAutoplay();
    });

    nextBtn?.addEventListener("click", () => {
      stopAreaAutoplay();
      goToArea((currentArea + 1) % tabEls.length);
      startAreaAutoplay();
    });

    tabEls.forEach((tab, i) => {
      tab.addEventListener("click", (e) => {
        if (hasDragged) {
          e.preventDefault();
          return;
        }
        if (areaAutoTimer) {
          clearInterval(areaAutoTimer);
          areaAutoTimer = null;
        }
        areaAutoplayActive = false;
        goToArea(i);
        startAreaAutoplay();
      });
    });

    // --- Decorative quarter-circle arcs ---
    const lightEl = document.getElementById("circle-light-el") as SVGPathElement | null;
    const darkEl = document.getElementById("circle-dark-el") as SVGPathElement | null;
    const lightSvgEl = document.getElementById("circle-light-svg") as SVGElement | null;

    if (lightEl && darkEl) {
      // Section needs a stacking context so z-index:-1 on the light SVG
      // places it behind the section's image content.
      estrutura.style.zIndex = "0";
      if (lightSvgEl) lightSvgEl.style.zIndex = "-1";

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const sectionLeft = estrutura.getBoundingClientRect().left;
      const vpRight = window.innerWidth - sectionLeft;

      // ── Lighter arc (brand-300, counter-clockwise) ──────────────────────────
      // Center: top-right corner (vpRight, 0). Radius: 15vw.
      // User 270° → SVG 180° → start point (vpRight - R_L, 0)  [top edge]
      // User 180° → SVG  90° → end point   (vpRight, R_L)      [right edge]
      // SVG sweep=0 (CCW), large-arc-flag=0 (90° short arc)
      const R_L = vw * 0.15;
      const ARC_L = (R_L * Math.PI) / 2;
      lightEl.setAttribute("d", `M ${vpRight - R_L} 0 A ${R_L} ${R_L} 0 0 0 ${vpRight} ${R_L}`);
      lightEl.setAttribute("stroke-width", String(vw * 0.06));
      // dasharray: ARC ARC — double pattern enables erase-from-start by going to -ARC
      gsap.set(lightEl, { strokeDasharray: `${ARC_L} ${ARC_L}`, strokeDashoffset: ARC_L, opacity: 0 });

      // ── Darker arc (brand-700, clockwise) ───────────────────────────────────
      // Center: bottom-right corner (vpRight, vh). Radius: 25vw.
      // User 270° → SVG 180° → start point (vpRight - R_D, vh)    [bottom edge]
      // User 360° → SVG 270° → end point   (vpRight, vh - R_D)    [right edge]
      // SVG sweep=1 (CW), large-arc-flag=0 (90° short arc)
      const R_D = vw * 0.25;
      const ARC_D = (R_D * Math.PI) / 2;
      darkEl.setAttribute("d", `M ${vpRight - R_D} ${vh} A ${R_D} ${R_D} 0 0 1 ${vpRight} ${vh - R_D}`);
      darkEl.setAttribute("stroke-width", String(vw * 0.05));
      gsap.set(darkEl, { strokeDasharray: `${ARC_D} ${ARC_D}`, strokeDashoffset: ARC_D, opacity: 0 });

      // Plug into the scrub timeline at absolute positions.
      // Each slide = 1 unit of GSAP time. "Slide N (X%)" = (N-1) + X/100.
      // Erase offset goes to -ARC (not +ARC) so the gap grows from the M-point
      // end, matching the direction the stroke drew in (same visual direction).
      // Opacity snaps on/off at the exact start/end of each stroke to prevent
      // sub-pixel rendering artifacts when the element is fully hidden.
      estruturaTl
        // Lighter in  — Slide 1(30%) → Slide 2(10%)   t=0.3 → 1.1
        .fromTo(lightEl, { opacity: 0 }, { opacity: 1, duration: 0.001, ease: "none" }, 0.3)
        .fromTo(lightEl, { strokeDashoffset: ARC_L }, { strokeDashoffset: 0, ease: "none", duration: 0.8 }, 0.3)
        // Lighter out — Slide 2(100%) → Slide 3(80%)  t=2.0 → 2.8
        .fromTo(lightEl, { strokeDashoffset: 0 }, { strokeDashoffset: -ARC_L, ease: "none", duration: 0.8 }, 2.0)
        .fromTo(lightEl, { opacity: 1 }, { opacity: 0, duration: 0.001, ease: "none" }, 2.8)
        // Darker in   — Slide 1(70%) → Slide 2(30%)   t=0.7 → 1.3
        .fromTo(darkEl, { opacity: 0 }, { opacity: 1, duration: 0.001, ease: "none" }, 0.7)
        .fromTo(darkEl, { strokeDashoffset: ARC_D }, { strokeDashoffset: 0, ease: "none", duration: 0.6 }, 0.7)
        // Darker out  — Slide 3(30%) → Slide 3(90%)   t=2.3 → 2.9
        .fromTo(darkEl, { strokeDashoffset: 0 }, { strokeDashoffset: -ARC_D, ease: "none", duration: 0.6 }, 2.3)
        .fromTo(darkEl, { opacity: 1 }, { opacity: 0, duration: 0.001, ease: "none" }, 2.9);
    }
  }
}

// --- Text slider ---
const sliderSection = document.getElementById(
  "text-slider",
) as HTMLElement | null;
const originalP = sliderSection?.querySelector("p") as HTMLElement | null;

if (sliderSection && originalP) {
  sliderSection.style.overflow = "hidden";

  const marquee = document.createElement("div");
  marquee.style.cssText =
    "display: flex; width: max-content; will-change: transform;";

  const clone = originalP.cloneNode(true) as HTMLElement;
  originalP.style.paddingRight = "6rem";
  clone.style.paddingRight = "6rem";

  originalP.parentElement!.insertBefore(marquee, originalP);
  marquee.appendChild(originalP);
  marquee.appendChild(clone);

  const BASE_SPEED = 0.5;
  let raw = 0;
  let scrollBoost = 0;
  let pWidth = originalP.offsetWidth;

  window.addEventListener("resize", () => {
    pWidth = originalP.offsetWidth;
  });

  window.addEventListener(
    "wheel",
    (e: WheelEvent) => {
      scrollBoost += e.deltaY * 0.07;
      scrollBoost = Math.max(-12, Math.min(12, scrollBoost));
    },
    { passive: true },
  );

  function mod(n: number, m: number): number {
    return ((n % m) + m) % m;
  }

  function animateSlider() {
    scrollBoost *= 0.91;
    if (Math.abs(scrollBoost) < 0.01) scrollBoost = 0;
    raw -= BASE_SPEED + scrollBoost;
    marquee.style.transform = `translateX(${-mod(-raw, pWidth)}px)`;
    requestAnimationFrame(animateSlider);
  }

  requestAnimationFrame(animateSlider);
}

// --- #sobre entrance animation ---
{
  const sobreSection = document.getElementById("sobre") as HTMLElement | null;
  const sobreH2 = sobreSection?.querySelector<HTMLElement>("h2") ?? null;
  const sobreP = sobreSection?.querySelector<HTMLElement>("p") ?? null;
  const sobreSymbol = document.getElementById(
    "rotating-symbol",
  ) as HTMLElement | null;
  const sobreCards = sobreSection
    ? Array.from(sobreSection.querySelectorAll<HTMLElement>("div.rounded-lg"))
    : [];

  if (sobreH2 && sobreP && sobreCards.length === 3) {
    const words = sobreH2.textContent!.trim().split(/\s+/);
    sobreH2.innerHTML = words
      .map((w) => `<span class="sobre-word">${w} </span>`)
      .join("");
    const wordSpans = Array.from(
      sobreH2.querySelectorAll<HTMLElement>(".sobre-word"),
    );

    gsap.set(wordSpans, { opacity: 0 });
    gsap.set(sobreP, { opacity: 0 });
    if (sobreSymbol) gsap.set(sobreSymbol, { opacity: 0 });
    gsap.set(sobreCards, { opacity: 0, y: 24 });

    gsap
      .timeline({
        scrollTrigger: {
          trigger: sobreH2,
          start: "top 75%",
          toggleActions: "play none none none",
        },
      })
      .to(
        sobreSymbol ?? [],
        { opacity: 1, duration: 0.5, ease: "power1.out" },
        0,
      )
      .to(
        wordSpans,
        { opacity: 1, duration: 0.4, stagger: 0.04, ease: "power1.out" },
        0,
      )
      .to(sobreP, { opacity: 1, duration: 0.4, ease: "power1.out" }, "-=0.2")
      .to(
        sobreCards,
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.12,
          ease: "power1.out",
        },
        "-=0.1",
      );
  }
}

// --- Testimonials carousel ---
interface Testimonial {
  name: string;
  since: string;
  quote: string;
  photoUrl: string;
  familyAvatarUrl: string;
  familyName: string;
  familyDesc: string;
}

const testimonials: Testimonial[] = [
  {
    name: "Helena Mercedes, 84",
    since: "Residente Habitus desde 2022",
    quote:
      "Antes de conhecer a Habitus, estávamos inseguros sobre qual seria a melhor decisão. Hoje, temos tranquilidade em saber que minha mãe recebe acompanhamento constante, com uma equipe presente e atenta no dia a dia. A diferença está na organização e no cuidado profissional que realmente conseguimos perceber na prática.",
    photoUrl:
      "https://www.figma.com/api/mcp/asset/b9dc9970-a6b8-47d5-bffe-2d97273b715c",
    familyAvatarUrl:
      "https://www.figma.com/api/mcp/asset/2d6ca850-e3c3-4633-88a1-3990e48d8b37",
    familyName: "Família Mercedes",
    familyDesc:
      "Filhos, netos e bisnetos da querida dona Helena, que a visitam regularmente na Habitus.",
  },
  {
    name: "Carlos Andrade, 78",
    since: "Residente Habitus desde 2021",
    quote:
      "Vim para a Habitus com muita resistência, confesso. Mas depois de três meses, já não consigo imaginar outra rotina. O café da manhã, as atividades da tarde, os profissionais que me conhecem pelo nome — tudo isso faz diferença no dia a dia.",
    photoUrl:
      "https://www.figma.com/api/mcp/asset/b9dc9970-a6b8-47d5-bffe-2d97273b715c",
    familyAvatarUrl:
      "https://www.figma.com/api/mcp/asset/066a772f-7e7c-457c-96ae-2d87dbbf8f05",
    familyName: "Família Andrade",
    familyDesc:
      "Os filhos de Seu Carlos visitam toda semana e participam das confraternizações mensais da Habitus.",
  },
  {
    name: "Maria de Lourdes, 91",
    since: "Residente Habitus desde 2019",
    quote:
      "Com 91 anos, já passei por muitas coisas. Mas encontrar um lugar onde me sinto acolhida e respeitada, isso não é simples. Aqui na Habitus me tratam com dignidade e carinho. Só tenho gratidão.",
    photoUrl:
      "https://www.figma.com/api/mcp/asset/b9dc9970-a6b8-47d5-bffe-2d97273b715c",
    familyAvatarUrl:
      "https://www.figma.com/api/mcp/asset/02c03425-f103-4586-9dfc-30df93b933a2",
    familyName: "Família Costa",
    familyDesc:
      "A família de Dona Maria a visita semanalmente e se diz tranquila com os cuidados que ela recebe.",
  },
  {
    name: "José Aparecido, 82",
    since: "Residente Habitus desde 2023",
    quote:
      "O que me surpreendeu foi a transparência da equipe. Desde o início, me explicaram tudo com clareza — os cuidados, a rotina, os procedimentos. Isso me deu confiança para ficar, e hoje estou muito bem aqui.",
    photoUrl:
      "https://www.figma.com/api/mcp/asset/b9dc9970-a6b8-47d5-bffe-2d97273b715c",
    familyAvatarUrl:
      "https://www.figma.com/api/mcp/asset/22162d3a-ecd2-44ad-a3c2-d2bb17b8ee36",
    familyName: "Família Aparecido",
    familyDesc:
      "Os filhos de Seu José viajaram de longe para conhecer a Habitus antes de decidir. Hoje não têm dúvidas.",
  },
];

const nameEl = document.getElementById("testimonial-name") as HTMLElement;
const sinceEl = document.getElementById("testimonial-since") as HTMLElement;
const quoteEl = document.getElementById("testimonial-quote") as HTMLElement;
const cardEl = document.getElementById("testimonials-card") as HTMLElement;
const avatarBtns = document.querySelectorAll<HTMLElement>(
  ".testimonial-avatar",
);

let currentIndex = 0;
let autoTimer = 0;
let switchTimer = 0;

function buildWordSpans(text: string) {
  quoteEl.innerHTML = text
    .split(" ")
    .map(
      (word, i) =>
        `<span class="testimonial-word" style="animation-delay:${i * 22}ms">${word} </span>`,
    )
    .join("");
}

function setActiveAvatar(index: number) {
  avatarBtns.forEach((btn, i) => {
    btn.classList.toggle("opacity-40", i !== index);
  });
}

function enterContent(t: Testimonial) {
  // Set name and since to starting position without triggering the transition
  nameEl.style.transition = "none";
  sinceEl.style.transition = "none";
  nameEl.style.opacity = "0";
  nameEl.style.transform = "translateY(6px)";
  sinceEl.style.opacity = "0";
  sinceEl.style.transform = "translateY(6px)";
  nameEl.textContent = t.name;
  sinceEl.textContent = t.since;

  // Update card content while it is still invisible
  const setSrc = (id: string, src: string) => {
    const el = document.getElementById(id) as HTMLImageElement | null;
    if (el) el.src = src;
  };
  const setText = (id: string, value: string) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };
  setSrc("testimonial-photo", t.photoUrl);
  setSrc("testimonial-family-avatar-mobile", t.familyAvatarUrl);
  setSrc("testimonial-family-avatar-desktop", t.familyAvatarUrl);
  setText("testimonial-family-name", t.familyName);
  setText("testimonial-family-desc", t.familyDesc);

  // Force layout so the transition-none state is committed before restoring
  void nameEl.offsetHeight;
  nameEl.style.transition = "";
  sinceEl.style.transition = "";

  // Step 1: name + card fade in together
  requestAnimationFrame(() => {
    nameEl.style.opacity = "1";
    nameEl.style.transform = "translateY(0)";
    cardEl.style.opacity = "1";

    // Step 2: since text
    setTimeout(() => {
      sinceEl.style.opacity = "1";
      sinceEl.style.transform = "translateY(0)";
    }, 350);

    // Step 3: quote word by word
    setTimeout(() => {
      buildWordSpans(t.quote);
    }, 550);
  });
}

function switchTestimonial(index: number) {
  if (index === currentIndex) return;
  clearTimeout(switchTimer);

  // Exit: name + since drift upward and fade, card fades (no position), quote clears instantly
  nameEl.style.opacity = "0";
  nameEl.style.transform = "translateY(0px)";
  sinceEl.style.opacity = "0";
  sinceEl.style.transform = "translateY(0px)";
  cardEl.style.opacity = "0";
  quoteEl.innerHTML = "";

  switchTimer = window.setTimeout(() => {
    currentIndex = index;
    setActiveAvatar(index);
    enterContent(testimonials[index]);
  }, 460); // slightly after the 0.45s transition

  resetAutoAdvance();
}

function resetAutoAdvance() {
  clearInterval(autoTimer);
  autoTimer = window.setInterval(() => {
    switchTestimonial((currentIndex + 1) % testimonials.length);
  }, 8000);
}

avatarBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.classList.remove("avatar-bounce");
    void btn.offsetWidth;
    btn.classList.add("avatar-bounce");
    btn.addEventListener(
      "animationend",
      () => btn.classList.remove("avatar-bounce"),
      { once: true },
    );
    switchTestimonial(parseInt(btn.dataset.index ?? "0", 10));
  });
});

// --- FAQ accordion ---
const faqItems = document.querySelectorAll<HTMLElement>(".faq-item");
faqItems.forEach((item) => {
  item.querySelector(".faq-header")?.addEventListener("click", () => {
    const isOpen = item.classList.contains("faq-open");
    faqItems.forEach((i) => i.classList.remove("faq-open"));
    if (!isOpen) item.classList.add("faq-open");
  });
});

// --- FAQ entrance animation ---
const faqH2 = document.querySelector<HTMLElement>("#faq h2");

if (faqH2) {
  const words = faqH2.textContent!.trim().split(/\s+/);
  faqH2.innerHTML = words
    .map((word) => `<span class="faq-title-word">${word} </span>`)
    .join("");

  const wordSpans = Array.from(
    faqH2.querySelectorAll<HTMLElement>(".faq-title-word"),
  );
  const itemEls = Array.from(faqItems);

  gsap.set(wordSpans, { opacity: 0 });
  gsap.set(itemEls, { opacity: 0, y: 16 });

  gsap
    .timeline({
      scrollTrigger: {
        trigger: faqH2,
        start: "top 90%",
      },
    })
    .to(wordSpans, {
      opacity: 1,
      duration: 0.4,
      stagger: 0.04,
      ease: "power1.out",
    })
    .to(
      itemEls,
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power1.out" },
      "-=0.3",
    );
}

resetAutoAdvance();

// --- #cta image zoom entrance ---
{
  const ctaImg = document.querySelector<HTMLElement>("#cta img");
  if (ctaImg) {
    gsap.fromTo(
      ctaImg,
      { scale: 1.1 },
      {
        scale: 1,
        duration: 1.2,
        ease: "power2.out",
        scrollTrigger: { trigger: ctaImg, start: "top 85%" },
      },
    );
  }
}

// --- WhatsApp FAB entrance ---
{
  const fab = document.getElementById("whatsapp-fab") as HTMLElement | null;
  if (fab) {
    gsap.set(fab, { opacity: 0, scale: 0 });
    runFab = () => {
      gsap.to(fab, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.7)", delay: 0.5 });
    };

    fab.addEventListener("mouseenter", () =>
      gsap.to(fab, { scale: 1.1, duration: 0.2, ease: "power1.out", overwrite: true }),
    );
    fab.addEventListener("mouseleave", () =>
      gsap.to(fab, { scale: 1, duration: 0.2, ease: "power1.out", overwrite: true }),
    );
  }
}
