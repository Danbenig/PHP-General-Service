/**
 * PHP General Services - Main Environment
 * Bibliotecas: jQuery, GSAP + ScrollTrigger, Lenis (Smooth Scroll), Swiper
 */

$(document).ready(function () {
  'use strict';

  // 0. Estado de carregamento para entrada suave do Hero
  requestAnimationFrame(() => {
    document.body.classList.add('is-loaded');
  });

  // 1. Animação de Digitação (Hero Typewriter)
  (function initHeroTypewriter() {
    const typewriterTargets = document.querySelectorAll('#typewriter-content, [data-phrases]');
    typewriterTargets.forEach((typewriterTarget) => {
      if (typewriterTarget.closest('[hidden]')) return;
      const rawPhrases = typewriterTarget.getAttribute('data-phrases');
      const phrases = rawPhrases
        ? rawPhrases.split('|').map((item) => item.trim()).filter(Boolean)
        : [
            'FACILITIES & MANUTENÇÃO.',
            'MONTAGEM TÉCNICA.',
            'LOGÍSTICA DEDICADA.',
            'OPERAÇÃO EM CAMPO.',
          ];

      let phraseIndex = 0;
      let charIndex = 0;
      let isDeleting = false;
      const typeSpeed = 85;
      const eraseSpeed = 42;
      const holdDelay = 2000;

      typewriterTarget.innerHTML = '';

      function renderTypedWords(visibleText) {
        if (!visibleText) {
          typewriterTarget.innerHTML = '';
          return;
        }

        const words = visibleText.split(' ');
        const existingSpans = typewriterTarget.querySelectorAll('.typewriter-word');

        if (existingSpans.length > words.length) {
          for (let i = existingSpans.length - 1; i >= words.length; i--) {
            const spanToRemove = existingSpans[i];
            if (spanToRemove.previousSibling && spanToRemove.previousSibling.nodeType === Node.TEXT_NODE) {
              spanToRemove.previousSibling.remove();
            }
            spanToRemove.remove();
          }
        }

        words.forEach((wordText, idx) => {
          let wordSpan = typewriterTarget.querySelectorAll('.typewriter-word')[idx];
          if (!wordSpan) {
            if (idx > 0) {
              typewriterTarget.appendChild(document.createTextNode(' '));
            }
            wordSpan = document.createElement('span');
            wordSpan.className = 'typewriter-word';
            wordSpan.style.setProperty('--word-idx', idx);
            typewriterTarget.appendChild(wordSpan);
          }
          if (wordSpan.textContent !== wordText) {
            wordSpan.textContent = wordText;
          }
          wordSpan.classList.toggle('is-typing', idx === words.length - 1 && !isDeleting);
        });
      }

      function stepTypewriter() {
        const currentPhrase = phrases[phraseIndex];

        if (isDeleting) {
          charIndex = Math.max(0, charIndex - 1);
        } else {
          charIndex = Math.min(currentPhrase.length, charIndex + 1);
        }

        renderTypedWords(currentPhrase.substring(0, charIndex));

        let nextDelay = isDeleting ? eraseSpeed : typeSpeed;

        if (!isDeleting && charIndex === currentPhrase.length) {
          nextDelay = holdDelay;
          isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          nextDelay = 380;
        }

        setTimeout(stepTypewriter, nextDelay);
      }

      setTimeout(stepTypewriter, 550);
    });
  })();

  // 1.1 Garantia de simetria para a faixa contínua (Ticker Strip)
  document.querySelectorAll('.ticker-strip__track').forEach((track) => {
    const children = Array.from(track.children);
    if (!children.length) return;
    const lastChild = children[children.length - 1];
    if (!lastChild.classList.contains('ticker-strip__sep')) {
      const sep = document.createElement('span');
      sep.className = 'ticker-strip__sep';
      sep.textContent = '•';
      track.appendChild(sep);
    }
  });

  // 2. Inicialização do Lenis (Smooth Scroll otimizado: nativo e leve no mobile)
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 1,
    infinite: false,
  });

  // 2.1 Integração do Lenis com GSAP ScrollTrigger
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
  } else {
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // 2.2 Animação de Entrada e Contagem das Estatísticas (GSAP + ScrollTrigger)
  (function initStatsSection() {
    const statsSection = document.getElementById('estatisticas');
    if (!statsSection || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = statsSection.querySelectorAll('.stat-card');
    const counters = statsSection.querySelectorAll('.stat-counter');

    if (prefersReducedMotion) return;

    gsap.from(statsSection.querySelector('.stats-header'), {
      scrollTrigger: {
        trigger: statsSection,
        start: 'top 84%',
        once: true,
      },
      opacity: 0,
      y: 28,
      duration: 0.8,
      ease: 'power3.out',
    });

    gsap.from(cards, {
      scrollTrigger: {
        trigger: '.stats-frame',
        start: 'top 86%',
        once: true,
      },
      opacity: 0,
      y: 28,
      scale: 0.94,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'opacity,transform',
    });

    const crossNode = statsSection.querySelector('.stats-grid__cross-node');
    if (crossNode) {
      gsap.from(crossNode, {
        scrollTrigger: {
          trigger: '.stats-frame',
          start: 'top 86%',
          once: true,
        },
        scale: 0,
        rotation: -45,
        duration: 0.7,
        delay: 0.25,
        ease: 'back.out(1.7)',
        clearProps: 'transform',
      });
    }

    counters.forEach((el) => {
      const target = Number.parseFloat(el.getAttribute('data-target') || '0');
      const prefix = el.getAttribute('data-prefix') || '';
      const suffix = el.getAttribute('data-suffix') || '';
      if (!Number.isFinite(target)) return;

      const startValue = target >= 1900 ? target - 30 : 0;
      const obj = { val: startValue };

      gsap.to(obj, {
        val: target,
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.stats-frame',
          start: 'top 82%',
          once: true,
        },
        onUpdate: () => {
          el.textContent = `${prefix}${Math.round(obj.val)}${suffix}`;
        },
      });
    });
  })();

  // 2.3 Animação da Seção Quem Somos + Linha Divisória (.about-section)
  (function initAboutSection() {
    const aboutSection = document.getElementById('quem-somos');
    if (!aboutSection || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    gsap.from(aboutSection.querySelectorAll('.about-side, .about-body'), {
      scrollTrigger: {
        trigger: aboutSection,
        start: 'top 84%',
        once: true,
      },
      opacity: 0,
      y: 28,
      duration: 0.85,
      stagger: 0.14,
      ease: 'power3.out',
    });

    document.querySelectorAll('.section-divider').forEach((divider) => {
      gsap.from(divider.querySelectorAll('.section-divider__line'), {
        scrollTrigger: {
          trigger: divider,
          start: 'top 92%',
          once: true,
        },
        scaleX: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    });
  })();

  // 2.4 Cards Real Estate & Construção de Valor (.re-card + Saiba mais expansível)
  (function initRealEstateCards() {
    const section = document.getElementById('real-estate');
    if (!section) return;

    // Botão expansível "Saiba mais" sempre ativo (independente de prefers-reduced-motion)
    section.querySelectorAll('.re-more').forEach((wrap) => {
      const btn = wrap.querySelector('.re-more__btn');
      const label = wrap.querySelector('.re-more__label');
      const drawer = wrap.querySelector('.re-more__drawer');
      if (!btn || !drawer) return;

      btn.addEventListener('click', () => {
        const nextOpen = !wrap.classList.contains('is-expanded');
        wrap.classList.toggle('is-expanded', nextOpen);
        btn.setAttribute('aria-expanded', String(nextOpen));
        drawer.setAttribute('aria-hidden', String(!nextOpen));
        if (label) {
          label.textContent = nextOpen ? 'Ver menos' : 'Saiba mais';
        }
        // Recalibra os triggers de scroll abaixo após a expansão
        if (typeof ScrollTrigger !== 'undefined') {
          setTimeout(() => ScrollTrigger.refresh(), 440);
        }
      });
    });

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const header = section.querySelector('.re-header');
    const cards = section.querySelectorAll('.re-card');

    if (header) {
      gsap.from(header, {
        scrollTrigger: {
          trigger: section,
          start: 'top 90%',
          once: true,
        },
        opacity: 0,
        y: 26,
        duration: 0.8,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });
    }

    if (cards.length) {
      gsap.from(cards, {
        scrollTrigger: {
          trigger: '.re-grid',
          start: 'top 90%',
          once: true,
        },
        opacity: 0,
        y: 36,
        duration: 0.85,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });
    }

    window.addEventListener('load', () => {
      ScrollTrigger.refresh();
    });
  })();

  // 2.5 Stages Operacionais — Animação de Empilhamento em Scroll (GSAP + ScrollTrigger)
  (function initStagesOperacionais() {
    const section = document.getElementById('stages-operacionais');
    const pinWrap = document.getElementById('stagesPin');
    if (!section || !pinWrap || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const intro = section.querySelector('.stages-intro');
    const panels = Array.from(pinWrap.querySelectorAll('.stage-panel'));
    const railBtns = Array.from(pinWrap.querySelectorAll('.stages-rail__btn'));
    const railFill = document.getElementById('stagesRailFill');
    const progressBar = document.getElementById('stagesProgressBar');
    const currentNumEl = document.getElementById('stagesCurrentNum');

    if (panels.length < 3) return;

    // Radial Spotlight Tracker apenas em dispositivos com mouse fino (mais leve no mobile)
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      $('.stage-card').on('mousemove', function (e) {
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        this.style.setProperty('--x', `${x}px`);
        this.style.setProperty('--y', `${y}px`);
      });
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion && intro) {
      gsap.from(intro, {
        scrollTrigger: {
          trigger: section,
          start: 'top 88%',
          once: true,
        },
        opacity: 0,
        y: 28,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
      const [p1, p2, p3] = panels;
      const p1Dim = p1.querySelector('.stage-panel__dim');
      const p2Dim = p2.querySelector('.stage-panel__dim');
      const p2Img = p2.querySelector('.stage-panel__bg-img');
      const p3Img = p3.querySelector('.stage-panel__bg-img');
      const p2Card = p2.querySelector('.stage-card');
      const p3Card = p3.querySelector('.stage-card');

      // Estado inicial: Stage 1 pronto, Stage 2 e 3 posicionados abaixo com recorte geométrico
      gsap.set([p2, p3], {
        yPercent: 100,
        clipPath: 'inset(7% 3.5% 0% 3.5%)',
      });
      gsap.set([p2Img, p3Img], {
        scale: 1.18,
        yPercent: -8,
      });
      gsap.set([p2Card, p3Card], {
        y: 52,
        opacity: 0.25,
      });

      const updateHud = (progress) => {
        if (railFill) railFill.style.transform = `scaleY(${progress})`;
        if (progressBar) progressBar.style.transform = `scaleX(${progress})`;

        let activeIdx = 0;
        if (progress >= 0.72) activeIdx = 2;
        else if (progress >= 0.28) activeIdx = 1;

        if (currentNumEl) {
          currentNumEl.textContent = `0${activeIdx + 1}`;
        }

        railBtns.forEach((btn, i) => {
          btn.classList.toggle('is-active', i === activeIdx);
        });
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinWrap,
          start: 'top top',
          end: '+=240%',
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => updateHud(self.progress),
        },
      });

      // Transição 01 -> 02: Stage 2 sobe por cima, expande do recorte geométrico, enquanto Stage 1 recua em profundidade
      tl.to(
        p1,
        {
          scale: 0.91,
          yPercent: -6,
          duration: 1,
          ease: 'none',
        },
        0
      )
        .to(
          p1Dim,
          {
            opacity: 0.58,
            duration: 1,
            ease: 'none',
          },
          0
        )
        .to(
          p2,
          {
            yPercent: 0,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1,
            ease: 'none',
          },
          0
        )
        .to(
          p2Img,
          {
            scale: 1,
            yPercent: 0,
            duration: 1,
            ease: 'none',
          },
          0
        )
        .to(
          p2Card,
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power2.out',
          },
          0.25
        )
        // Pequena pausa de leitura no Stage 2
        .to({}, { duration: 0.2 })
        // Transição 02 -> 03: Stage 3 sobe por cima de Stage 2
        .to(
          p1,
          {
            scale: 0.85,
            yPercent: -10,
            duration: 1,
            ease: 'none',
          },
          'stage3'
        )
        .to(
          p2,
          {
            scale: 0.91,
            yPercent: -6,
            duration: 1,
            ease: 'none',
          },
          'stage3'
        )
        .to(
          p2Dim,
          {
            opacity: 0.58,
            duration: 1,
            ease: 'none',
          },
          'stage3'
        )
        .to(
          p3,
          {
            yPercent: 0,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1,
            ease: 'none',
          },
          'stage3'
        )
        .to(
          p3Img,
          {
            scale: 1,
            yPercent: 0,
            duration: 1,
            ease: 'none',
          },
          'stage3'
        )
        .to(
          p3Card,
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power2.out',
          },
          'stage3+=0.25'
        );

      // Navegação clicável na barra lateral (01 / 02 / 03)
      const stageProgressStops = [0, 0.48, 1];
      const clickHandlers = [];

      railBtns.forEach((btn, idx) => {
        const onClick = () => {
          const st = tl.scrollTrigger;
          if (!st) return;
          const targetScroll = st.start + (st.end - st.start) * stageProgressStops[idx];
          if (typeof lenis !== 'undefined') {
            lenis.scrollTo(targetScroll, { duration: 1.1 });
          } else {
            window.scrollTo({ top: targetScroll, behavior: 'smooth' });
          }
        };
        btn.addEventListener('click', onClick);
        clickHandlers.push({ btn, onClick });
      });

      updateHud(0);

      return () => {
        clickHandlers.forEach(({ btn, onClick }) => btn.removeEventListener('click', onClick));
        gsap.set(panels, { clearProps: 'all' });
        gsap.set([p1Dim, p2Dim, p2Img, p3Img, p2Card, p3Card], { clearProps: 'all' });
      };
    });

    // Mobile (<= 768px): arraste horizontal nativo com o dedo + setas e pontos clicáveis
    mm.add('(max-width: 768px)', () => {
      const deck = pinWrap.querySelector('.stages-deck');
      const mobileCurrentEl = document.getElementById('stagesMobileCurrent');
      const mobilePrev = document.getElementById('stagesMobilePrev');
      const mobileNext = document.getElementById('stagesMobileNext');
      const mobileDots = Array.from(pinWrap.querySelectorAll('.stages-mobile-dot'));
      if (!deck) return;

      let activeMobileIdx = 0;
      let scrollRaf = null;

      function syncMobileStageUI(idx) {
        activeMobileIdx = Math.max(0, Math.min(panels.length - 1, idx));
        if (mobileCurrentEl) mobileCurrentEl.textContent = `0${activeMobileIdx + 1}`;
        mobileDots.forEach((dot, i) => dot.classList.toggle('is-active', i === activeMobileIdx));
        if (mobilePrev) mobilePrev.disabled = activeMobileIdx === 0;
        if (mobileNext) mobileNext.disabled = activeMobileIdx === panels.length - 1;
      }

      function scrollDeckTo(idx) {
        const clamped = Math.max(0, Math.min(panels.length - 1, idx));
        deck.scrollTo({
          left: clamped * deck.clientWidth,
          behavior: 'smooth',
        });
        syncMobileStageUI(clamped);
      }

      const onDeckScroll = () => {
        if (scrollRaf) return;
        scrollRaf = requestAnimationFrame(() => {
          scrollRaf = null;
          const width = deck.clientWidth || 1;
          const idx = Math.round(deck.scrollLeft / width);
          if (idx !== activeMobileIdx) {
            syncMobileStageUI(idx);
          }
        });
      };

      const onPrevClick = () => scrollDeckTo(activeMobileIdx - 1);
      const onNextClick = () => scrollDeckTo(activeMobileIdx + 1);
      const dotHandlers = [];

      deck.addEventListener('scroll', onDeckScroll, { passive: true });
      if (mobilePrev) mobilePrev.addEventListener('click', onPrevClick);
      if (mobileNext) mobileNext.addEventListener('click', onNextClick);

      mobileDots.forEach((dot, i) => {
        const onDotClick = () => scrollDeckTo(i);
        dot.addEventListener('click', onDotClick);
        dotHandlers.push({ dot, onDotClick });
      });

      syncMobileStageUI(0);

      return () => {
        deck.removeEventListener('scroll', onDeckScroll);
        if (mobilePrev) mobilePrev.removeEventListener('click', onPrevClick);
        if (mobileNext) mobileNext.removeEventListener('click', onNextClick);
        dotHandlers.forEach(({ dot, onDotClick }) => dot.removeEventListener('click', onDotClick));
        if (scrollRaf) cancelAnimationFrame(scrollRaf);
      };
    });
  })();

  // 2.6 Capacidades Operacionais — Carrossel 3D com Scroll Effect, Blur In/Out e Foco Central
  (function initCapabilities3DCarousel() {
    const section = document.getElementById('capacidades');
    const pinWrap = document.getElementById('cap3dPin');
    const stage = document.getElementById('cap3dStage');
    if (!section || !pinWrap || !stage || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const cards = Array.from(stage.querySelectorAll('.cap3d-card'));
    const dots = Array.from(section.querySelectorAll('.cap3d-dot'));
    const currentEl = document.getElementById('cap3dCurrent');
    const prevBtn = document.getElementById('cap3dPrev');
    const nextBtn = document.getElementById('cap3dNext');

    const total = cards.length;
    if (!total) return;

    const state = { pos: 0 };
    let activeRounded = 0;
    let scrollTriggerInstance = null;

    function getSpreadX() {
      const vw = window.innerWidth;
      if (vw <= 640) return Math.min(250, vw * 0.72);
      if (vw <= 1024) return Math.min(310, vw * 0.34);
      return Math.min(400, vw * 0.29);
    }

    function render3D(pos) {
      const spreadX = getSpreadX();
      const nearest = Math.round(pos);
      activeRounded = Math.max(0, Math.min(total - 1, nearest));

      cards.forEach((card, i) => {
        const d = i - pos;
        const absD = Math.abs(d);

        // Posicionamento em arco 3D com profundidade
        const x = d * spreadX;
        const z = -absD * 195;
        const rotateY = Math.max(-44, Math.min(44, -d * 24));
        const scale = Math.max(0.7, 1 - absD * 0.14);

        // Blur In / Blur Out: foco nítido e expansão automática ao se aproximar do centro
        const blurPx = absD <= 0.24 ? 0 : Math.min(12, (absD - 0.24) * 8);
        const opacity = absD >= 2.35 ? 0 : Math.max(0, 1 - absD * 0.42);
        const isCentered = absD <= 0.4;

        card.style.transform = `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        card.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(Math.round(50 - absD * 10));
        card.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';

        card.classList.toggle('is-centered', isCentered);
      });

      if (currentEl) {
        currentEl.textContent = `0${activeRounded + 1}`;
      }
      dots.forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === activeRounded);
      });
    }

    function goToIndex(targetIdx) {
      const clamped = Math.max(0, Math.min(total - 1, targetIdx));
      if (scrollTriggerInstance) {
        const progress = total > 1 ? clamped / (total - 1) : 0;
        const targetY =
          scrollTriggerInstance.start +
          (scrollTriggerInstance.end - scrollTriggerInstance.start) * progress;
        if (typeof lenis !== 'undefined') {
          lenis.scrollTo(targetY, { duration: 0.95 });
        } else {
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
      } else {
        gsap.to(state, {
          pos: clamped,
          duration: 0.7,
          ease: 'power3.out',
          onUpdate: () => render3D(state.pos),
        });
      }
    }

    let isDragging = false;
    let didDrag = false;
    let dragStartX = 0;
    let dragStartPos = 0;
    let dragStartScroll = 0;
    let lastDragX = 0;
    let lastDragTime = 0;
    let dragVelocity = 0;

    // Clique em card lateral centraliza imediatamente (ignora se acabou de arrastar)
    cards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        if (didDrag) return;
        if (!card.classList.contains('is-centered')) {
          goToIndex(idx);
        }
      });
    });

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => goToIndex(idx));
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => goToIndex(activeRounded - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => goToIndex(activeRounded + 1));
    }

    // Arrastar com mouse ou toque (Pointer Events) sincronizado com ScrollTrigger/Lenis
    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      isDragging = true;
      didDrag = false;
      dragStartX = e.clientX;
      lastDragX = e.clientX;
      lastDragTime = performance.now();
      dragVelocity = 0;
      dragStartPos = state.pos;

      if (scrollTriggerInstance) {
        dragStartScroll = window.scrollY || document.documentElement.scrollTop || 0;
      }

      stage.classList.add('is-dragging');
      if (stage.setPointerCapture) {
        try {
          stage.setPointerCapture(e.pointerId);
        } catch (_) {
          // Ignora se pointer capture não estiver disponível
        }
      }
    });

    stage.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) {
        didDrag = true;
      }

      const now = performance.now();
      const dt = Math.max(1, now - lastDragTime);
      dragVelocity = (e.clientX - lastDragX) / dt;
      lastDragX = e.clientX;
      lastDragTime = now;

      const spreadX = Math.max(220, getSpreadX());
      const deltaCards = -dx / (spreadX * 0.85);

      if (scrollTriggerInstance) {
        const st = scrollTriggerInstance;
        const range = st.end - st.start;
        const stepScroll = total > 1 ? range / (total - 1) : 0;
        const nextScroll = Math.max(st.start, Math.min(st.end, dragStartScroll + deltaCards * stepScroll));

        if (typeof lenis !== 'undefined') {
          lenis.scrollTo(nextScroll, { immediate: true });
        } else {
          window.scrollTo(0, nextScroll);
        }
      } else {
        gsap.killTweensOf(state);
        state.pos = Math.max(0, Math.min(total - 1, dragStartPos + deltaCards));
        render3D(state.pos);
      }
    });

    const finishDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      stage.classList.remove('is-dragging');

      if (stage.releasePointerCapture && e && e.pointerId !== undefined) {
        try {
          stage.releasePointerCapture(e.pointerId);
        } catch (_) {
          // Ignora caso não esteja capturado
        }
      }

      if (didDrag) {
        let targetIdx = Math.round(state.pos);
        // Pequeno impulso por velocidade de arraste (flick)
        if (Math.abs(dragVelocity) > 0.35) {
          targetIdx = dragVelocity < 0 ? Math.ceil(state.pos) : Math.floor(state.pos);
        }
        goToIndex(targetIdx);
        setTimeout(() => {
          didDrag = false;
        }, 60);
      }
    };

    stage.addEventListener('pointerup', finishDrag);
    stage.addEventListener('pointercancel', finishDrag);
    stage.addEventListener('dragstart', (e) => e.preventDefault());

    const mm = gsap.matchMedia();

    mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
      const tween = gsap.to(state, {
        pos: total - 1,
        ease: 'none',
        onUpdate: () => render3D(state.pos),
        scrollTrigger: {
          trigger: pinWrap,
          start: 'top top',
          end: '+=320%',
          pin: true,
          scrub: 0.65,
          snap: {
            snapTo: 1 / (total - 1),
            duration: { min: 0.22, max: 0.45 },
            delay: 0.06,
            ease: 'power2.out',
          },
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      scrollTriggerInstance = tween.scrollTrigger;
      render3D(state.pos);

      return () => {
        scrollTriggerInstance = null;
      };
    });

    mm.add('(max-width: 768px), (prefers-reduced-motion: reduce)', () => {
      scrollTriggerInstance = null;
      state.pos = 0;
      render3D(0);
    });

    window.addEventListener('resize', () => render3D(state.pos));
    render3D(0);
  })();

  // 2.7 Navbar Flutuante Expansível (.php-nav)
  (function initExpandableNavbar() {
    const navbar = document.getElementById('mainNavbar');
    const toggle = document.getElementById('navToggle');
    const toggleLabel = document.getElementById('navToggleLabel');
    const drawer = document.getElementById('navDrawer');
    const backdrop = document.getElementById('navBackdrop');
    if (!navbar || !toggle || !drawer) return;

    const links = Array.from(drawer.querySelectorAll('.php-nav__link'));
    const aside = drawer.querySelector('.php-nav__aside');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isOpen = false;

    function setOpen(nextState) {
      if (nextState === isOpen) return;
      isOpen = nextState;

      navbar.classList.toggle('is-expanded', isOpen);
      if (backdrop) backdrop.classList.toggle('is-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
      drawer.setAttribute('aria-hidden', String(!isOpen));
      if (toggleLabel) toggleLabel.textContent = isOpen ? 'Fechar' : 'Menu';

      if (typeof lenis !== 'undefined') {
        if (isOpen) lenis.stop();
        else lenis.start();
      }

      if (typeof gsap === 'undefined' || prefersReducedMotion) {
        drawer.style.height = isOpen ? 'auto' : '0px';
        drawer.style.opacity = isOpen ? '1' : '0';
        return;
      }

      gsap.killTweensOf([drawer, links, aside]);

      if (isOpen) {
        gsap.set(drawer, { height: 'auto', opacity: 1 });
        const targetHeight = drawer.offsetHeight;
        gsap.fromTo(
          drawer,
          { height: 0, opacity: 0 },
          {
            height: targetHeight,
            opacity: 1,
            duration: 0.5,
            ease: 'power3.out',
            onComplete: () => gsap.set(drawer, { height: 'auto' }),
          }
        );

        gsap.fromTo(
          links,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.04,
            delay: 0.08,
            ease: 'power3.out',
          }
        );

        if (aside) {
          gsap.fromTo(
            aside,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.45, delay: 0.16, ease: 'power3.out' }
          );
        }
      } else {
        gsap.to(drawer, {
          height: 0,
          opacity: 0,
          duration: 0.36,
          ease: 'power3.inOut',
        });
      }
    }

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!isOpen);
    });

    if (backdrop) {
      backdrop.addEventListener('click', () => setOpen(false));
    }

    links.forEach((link) => {
      link.addEventListener('click', () => {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        setOpen(false);
      }
    });

    // Comportamento no scroll: some ao descer, reaparece ao subir e fica transparente na Hero
    const heroSection = document.getElementById('hero');
    let lastScrollY = window.scrollY || document.documentElement.scrollTop || 0;

    function updateNavbarOnScroll(scrollPos) {
      const currentY = Math.max(0, typeof scrollPos === 'number' ? scrollPos : window.scrollY || 0);

      // Transparente enquanto estiver sobre a seção Hero
      if (heroSection) {
        const heroLimit = Math.max(120, heroSection.offsetHeight - 90);
        navbar.classList.toggle('is-over-hero', currentY < heroLimit);
      } else {
        navbar.classList.remove('is-over-hero');
      }

      // Se o menu estiver aberto ou próximo ao topo, mantém sempre visível
      if (isOpen || currentY <= 80) {
        navbar.classList.remove('is-hidden');
        lastScrollY = currentY;
        return;
      }

      const delta = currentY - lastScrollY;
      if (delta > 6) {
        navbar.classList.add('is-hidden');
        lastScrollY = currentY;
      } else if (delta < -6) {
        navbar.classList.remove('is-hidden');
        lastScrollY = currentY;
      }
    }

    if (typeof lenis !== 'undefined') {
      lenis.on('scroll', ({ scroll }) => updateNavbarOnScroll(scroll));
    }
    window.addEventListener('scroll', () => updateNavbarOnScroll(window.scrollY), { passive: true });
    window.addEventListener('resize', () => updateNavbarOnScroll(window.scrollY), { passive: true });
    updateNavbarOnScroll(lastScrollY);
  })();

  // 2.8 Diretório Interativo de Escritórios (#escritorios) — Desktop Split & Mobile Accordion
  (function initOfficesDirectory() {
    const dir = document.getElementById('officesDirectory');
    if (!dir) return;

    const items = Array.from(dir.querySelectorAll('.office-item'));
    const rows = Array.from(dir.querySelectorAll('.office-row'));
    const roleEl = document.getElementById('officeDetailRole');
    const coordsEl = document.getElementById('officeDetailCoords');
    const cityEl = document.getElementById('officeDetailCity');
    const addrEl = document.getElementById('officeDetailAddress');
    const mapEl = document.getElementById('officeDetailMap');
    const panelBody = dir.querySelector('.offices-panel__body');
    const isMobileAccordion = () => window.innerWidth <= 900;

    function activateOffice(row, { toggleOnMobile = false } = {}) {
      const parentItem = row.closest('.office-item');

      if (isMobileAccordion() && toggleOnMobile && parentItem) {
        const willExpand = !parentItem.classList.contains('is-expanded');

        items.forEach((item) => {
          const isTarget = item === parentItem && willExpand;
          item.classList.toggle('is-expanded', isTarget);
          const itemRow = item.querySelector('.office-row');
          const acc = item.querySelector('.office-accordion');
          if (itemRow) {
            itemRow.classList.toggle('is-active', isTarget);
            itemRow.setAttribute('aria-selected', String(isTarget));
            itemRow.setAttribute('aria-expanded', String(isTarget));
          }
          if (acc) {
            acc.setAttribute('aria-hidden', String(!isTarget));
          }
        });
        return;
      }

      rows.forEach((r) => {
        const active = r === row;
        r.classList.toggle('is-active', active);
        r.setAttribute('aria-selected', String(active));
        r.setAttribute('aria-expanded', String(active));
      });

      items.forEach((item) => {
        const active = item === parentItem;
        item.classList.toggle('is-expanded', active);
        const acc = item.querySelector('.office-accordion');
        if (acc) acc.setAttribute('aria-hidden', String(!active));
      });

      if (roleEl) roleEl.textContent = row.dataset.role || '';
      if (coordsEl) coordsEl.textContent = row.dataset.coords || '';
      if (cityEl) cityEl.textContent = row.dataset.city || '';
      if (addrEl) {
        const lines = (row.dataset.address || '').split('|');
        addrEl.innerHTML = lines.map((line) => line.trim()).join('<br>');
      }
      if (mapEl && row.dataset.map) {
        mapEl.href = row.dataset.map;
      }

      if (panelBody && typeof gsap !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo(
          panelBody,
          { opacity: 0.35, y: 10 },
          { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out' }
        );
      }
    }

    rows.forEach((row) => {
      row.addEventListener('click', () => activateOffice(row, { toggleOnMobile: true }));
      row.addEventListener('mouseenter', () => {
        if (!isMobileAccordion() && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          activateOffice(row);
        }
      });
    });
  })();

  // 2.9 Botão Voltar ao Topo no Footer
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      if (typeof lenis !== 'undefined') {
        lenis.scrollTo(0, { duration: 1.2 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // 2.10 Formulário de Contato (contact.html)
  const contactForm = document.getElementById('phpContactForm');
  const contactStatus = document.getElementById('contactFormStatus');
  if (contactForm && contactStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (contactForm.querySelector('#contactName')?.value || '').trim();
      const email = (contactForm.querySelector('#contactEmail')?.value || '').trim();
      const phone = (contactForm.querySelector('#contactPhone')?.value || '').trim();
      const serviceSelect = contactForm.querySelector('#contactService');
      const serviceText = serviceSelect ? serviceSelect.options[serviceSelect.selectedIndex].text : '';
      const message = (contactForm.querySelector('#contactMessage')?.value || '').trim();

      const subject = encodeURIComponent(`Contato Site PHP General Services — ${serviceText}`);
      const body = encodeURIComponent(
        `Nome: ${name}\nE-mail: ${email}\nTelefone/WhatsApp: ${phone || 'Não informado'}\nInteresse: ${serviceText}\n\nMensagem:\n${message}`
      );

      contactStatus.textContent = 'Abrindo seu aplicativo de e-mail com a mensagem preenchida...';
      window.location.href = `mailto:Comercial@vyvaoficial.com?subject=${subject}&body=${body}`;
    });
  }

  // 3. Suporte a rolagem suave com âncoras (Lenis)
  $('a[href^="#"]').on('click', function (e) {
    const target = $(this).attr('href');
    if (target && target.length > 1 && $(target).length) {
      e.preventDefault();
      lenis.start();
      lenis.scrollTo(target, {
        offset: -96,
        duration: 1.2,
        force: true,
      });
    }
  });

  // 4. Fundo Gradiente Radial Animado (#ambient-canvas) - Branco com tons suaves de laranja
  (function initBlobsGlow() {
    let canvas = document.getElementById('ambient-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'ambient-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.prepend(canvas);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width, height;
    let animId = null;

    const isMobileViewport = () => window.innerWidth <= 991;
    const isTouchOrCoarse = window.matchMedia('(pointer: coarse)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobileMode = () => isMobileViewport() || isTouchOrCoarse;

    // Blobs com tons de laranja bem leves sobre fundo branco
    const blobs = [
      {
        baseX: 0.2,
        baseY: 0.28,
        radiusRatio: 0.48,
        speedX: 0.00045,
        speedY: 0.00035,
        rangeX: 0.18,
        rangeY: 0.15,
        phase: 0,
        rgb: '255, 145, 65',
        alpha: 0.09,
      },
      {
        baseX: 0.8,
        baseY: 0.24,
        radiusRatio: 0.5,
        speedX: 0.00038,
        speedY: 0.00052,
        rangeX: 0.16,
        rangeY: 0.18,
        phase: 2.1,
        rgb: '253, 175, 105',
        alpha: 0.1,
      },
      {
        baseX: 0.5,
        baseY: 0.72,
        radiusRatio: 0.54,
        speedX: 0.00032,
        speedY: 0.00042,
        rangeX: 0.22,
        rangeY: 0.16,
        phase: 4.3,
        rgb: '249, 125, 45',
        alpha: 0.075,
      },
      {
        baseX: 0.15,
        baseY: 0.82,
        radiusRatio: 0.42,
        speedX: 0.00055,
        speedY: 0.00038,
        rangeX: 0.15,
        rangeY: 0.14,
        phase: 1.2,
        rgb: '255, 165, 95',
        alpha: 0.085,
      },
      {
        baseX: 0.85,
        baseY: 0.78,
        radiusRatio: 0.44,
        speedX: 0.00042,
        speedY: 0.00048,
        rangeX: 0.16,
        rangeY: 0.15,
        phase: 3.5,
        rgb: '255, 150, 75',
        alpha: 0.08,
      },
    ];

    const targetMouse = { x: -2000, y: -2000 };
    const smoothMouse = { x: -2000, y: -2000 };
    let hasMouseInteracted = false;

    let lastWidth = 0;

    function resize(force = false) {
      const mobile = isMobileMode();
      const nextW = window.innerWidth;

      // No mobile, ignora resize vertical da barra de endereço durante o scroll
      if (!force && mobile && Math.abs(nextW - lastWidth) < 2) {
        return;
      }
      lastWidth = nextW;

      const dpr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      width = nextW;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (mobile || prefersReducedMotion) {
        if (animId) {
          cancelAnimationFrame(animId);
          animId = null;
        }
        hasMouseInteracted = false;
        targetMouse.x = -2000;
        targetMouse.y = -2000;
        drawStaticBlobs();
      } else {
        if (!animId) {
          animId = requestAnimationFrame(animate);
        }
      }
    }

    function drawBlob(x, y, r, rgb = '255, 145, 65', alpha = 0.08) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
      g.addColorStop(0.55, `rgba(${rgb}, ${alpha * 0.4})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawStaticBlobs() {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';
      const baseDim = Math.min(width, height);
      const count = isMobileMode() ? 3 : blobs.length;

      for (let i = 0; i < count; i++) {
        const b = blobs[i];
        const x = b.baseX * width;
        const y = b.baseY * height;
        const r = b.radiusRatio * baseDim;
        drawBlob(x, y, r, b.rgb, b.alpha);
      }
    }

    if (!isTouchOrCoarse) {
      window.addEventListener(
        'mousemove',
        (e) => {
          if (isMobileMode()) return;
          hasMouseInteracted = true;
          targetMouse.x = e.clientX;
          targetMouse.y = e.clientY;
          if (smoothMouse.x < -1000) {
            smoothMouse.x = e.clientX;
            smoothMouse.y = e.clientY;
          }
        },
        { passive: true }
      );

      window.addEventListener('mouseleave', () => {
        targetMouse.x = -2000;
        targetMouse.y = -2000;
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && animId) {
        cancelAnimationFrame(animId);
        animId = null;
      } else if (!document.hidden && !isMobileMode() && !prefersReducedMotion && !animId) {
        animId = requestAnimationFrame(animate);
      }
    });

    function animate(time) {
      if (isMobileMode() || prefersReducedMotion) return;

      const t = time || 0;
      const baseDim = Math.min(width, height);

      // Interpolação suave do cursor (Lerp)
      smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.08;
      smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.08;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';

      // Desenha os blobs ambientais com deriva harmônica
      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        const curX = (b.baseX + Math.sin(t * b.speedX + b.phase) * b.rangeX) * width;
        const curY = (b.baseY + Math.cos(t * b.speedY + b.phase) * b.rangeY) * height;
        const curR = (b.radiusRatio + Math.sin(t * 0.0004 + b.phase) * 0.05) * baseDim;

        drawBlob(curX, curY, Math.max(100, curR), b.rgb, b.alpha);
      }

      // Brilho interativo suave acompanhando o cursor
      if (
        hasMouseInteracted &&
        smoothMouse.x > -500 &&
        smoothMouse.x < width + 500 &&
        smoothMouse.y > -500 &&
        smoothMouse.y < height + 500
      ) {
        const mouseR = Math.max(260, baseDim * 0.38);
        drawBlob(smoothMouse.x, smoothMouse.y, mouseR, '255, 145, 65', 0.075);
      }

      animId = requestAnimationFrame(animate);
    }

    window.addEventListener('resize', () => resize(false), { passive: true });
    resize(true);
  })();

  console.log('Ambiente preparado: Lenis, GSAP, Swiper e jQuery ativos.');
});
