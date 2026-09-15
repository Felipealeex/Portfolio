const progressBar = document.querySelector(".scroll-progress");
const reveals = document.querySelectorAll(".reveal");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelectorAll(".nav-links a");
const year = document.querySelector("#year");
const canvas = document.querySelector(".particle-canvas");
const ctx = canvas.getContext("2d");

year.textContent = new Date().getFullYear();

const setProgress = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${progress}%`;
};

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

reveals.forEach((element) => revealObserver.observe(element));

menuToggle.addEventListener("click", () => {
  const isOpen = document.body.classList.toggle("menu-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const particles = [];
const particleCount = 62;

const resizeCanvas = () => {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
};

const createParticles = () => {
  particles.length = 0;
  for (let index = 0; index < particleCount; index += 1) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 1.8 + 0.6,
      speedX: (Math.random() - 0.5) * 0.35,
      speedY: (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.45 + 0.12,
    });
  }
};

const drawParticles = () => {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles.forEach((particle) => {
    particle.x += particle.speedX;
    particle.y += particle.speedY;

    if (particle.x < 0 || particle.x > window.innerWidth) particle.speedX *= -1;
    if (particle.y < 0 || particle.y > window.innerHeight) particle.speedY *= -1;

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0, 240, 255, ${particle.alpha})`;
    ctx.fill();
  });

  requestAnimationFrame(drawParticles);
};

window.addEventListener("scroll", setProgress, { passive: true });
window.addEventListener("resize", () => {
  resizeCanvas();
  createParticles();
});

setProgress();
resizeCanvas();
createParticles();
drawParticles();

// Project Card Stack carousel
const projectStack = document.querySelector("#projectCardStack");

if (projectStack) {
  const cards = [...projectStack.querySelectorAll(".stack-card")];
  const stage = projectStack.querySelector(".card-stack-stage");
  const dotsWrap = projectStack.querySelector(".stack-dots");
  const prevButton = projectStack.querySelector(".stack-prev");
  const nextButton = projectStack.querySelector(".stack-next");
  const openLink = projectStack.querySelector(".stack-open-link");

  let activeIndex = 0;
  let hoveringStack = false;
  let autoAdvanceId = null;
  let pointerId = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragDeltaX = 0;
  let isDragging = false;
  let horizontalIntent = false;

  const AUTO_ADVANCE_MS = 3500;
  const SWIPE_MIN_PX = 42;
  const SWIPE_VELOCITY_PX_MS = 0.42;
  let dragStartedAt = 0;

  const projectLinks = [
    "https://clinicaalexsander.wuaze.com/",
    "https://getbus.wuaze.com/?i=1",
    "https://github.com/Felipealeex/netwatch",
    "https://lojasarasemijoias.com.br/",
    ""
  ];

  cards.forEach((card, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "stack-dot";
    dot.setAttribute("aria-label", `Ir para projeto ${index + 1}`);
    dot.addEventListener("click", () => setActive(index, { restartTimer: true }));
    dotsWrap.appendChild(dot);

    card.addEventListener("click", (event) => {
      if (event.target.closest("a") || isDragging) return;
      if (index !== activeIndex) setActive(index, { restartTimer: true });
    });
  });

  const dots = [...dotsWrap.querySelectorAll(".stack-dot")];

  const signedOffset = (index) => {
    const len = cards.length;
    const raw = index - activeIndex;
    const alt = raw > 0 ? raw - len : raw + len;
    return Math.abs(alt) < Math.abs(raw) ? alt : raw;
  };

  function renderStack({ dragging = false } = {}) {
    const mobile = window.innerWidth <= 620;
    const tablet = window.innerWidth <= 900;
    const spacing = mobile ? 72 : tablet ? 125 : 160;
    const spread = mobile ? 7 : 13;
    const depth = mobile ? 38 : 65;

    cards.forEach((card, index) => {
      const offset = signedOffset(index);
      const abs = Math.abs(offset);
      const visible = abs <= 2;
      const isActive = offset === 0;
      const baseX = offset * spacing;
      const dragX = isActive && dragging ? dragDeltaX : 0;
      const x = baseX + dragX;
      const y = abs * (mobile ? 9 : 12);
      const rotate = offset * spread + (isActive && dragging ? dragDeltaX * 0.018 : 0);
      const dragScale = isActive && dragging ? 0.995 : 1;
      const scale = (isActive ? 1 : 0.92) * dragScale;
      const lift = isActive ? -18 : 0;

      card.classList.toggle("is-active", isActive);
      card.classList.toggle("is-hidden", !visible);
      card.classList.toggle("is-dragging", isActive && dragging);
      card.style.zIndex = String(100 - abs);
      card.style.opacity = visible ? "1" : "0";
      card.style.pointerEvents = visible ? "auto" : "none";
      card.style.transform = `translateX(calc(-50% + ${x}px)) translateY(${y + lift}px) translateZ(${isActive ? 0 : -abs * depth}px) rotateZ(${rotate}deg) rotateX(${isActive ? 0 : 8}deg) scale(${scale})`;
      card.setAttribute("aria-hidden", String(!visible));
    });

    dots.forEach((dot, index) => {
      const active = index === activeIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-current", active ? "true" : "false");
    });

    const currentLink = projectLinks[activeIndex];
    if (currentLink) {
      openLink.href = currentLink;
      openLink.hidden = false;
    } else {
      openLink.hidden = true;
    }
  }

  function setActive(index, { restartTimer = false } = {}) {
    const nextIndex = (index + cards.length) % cards.length;
    if (nextIndex === activeIndex) {
      if (restartTimer) startAutoAdvance();
      return;
    }

    activeIndex = nextIndex;
    dragDeltaX = 0;
    renderStack();
    if (restartTimer) startAutoAdvance();
  }

  const prev = (manual = false) => setActive(activeIndex - 1, { restartTimer: manual });
  const next = (manual = false) => setActive(activeIndex + 1, { restartTimer: manual });

  prevButton.addEventListener("click", () => prev(true));
  nextButton.addEventListener("click", () => next(true));

  projectStack.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev(true);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      next(true);
    }
  });

  projectStack.addEventListener("mouseenter", () => {
    hoveringStack = true;
  });

  projectStack.addEventListener("mouseleave", () => {
    hoveringStack = false;
  });

  // Swipe/drag funciona com mouse, touch e caneta.
  // touch-action: pan-y no CSS mantém o scroll vertical e entrega o gesto horizontal ao carousel.
  stage.addEventListener("pointerdown", (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    if (event.target.closest("a, button")) return;

    pointerId = event.pointerId;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    dragDeltaX = 0;
    dragStartedAt = performance.now();
    isDragging = false;
    horizontalIntent = false;

    stage.setPointerCapture?.(pointerId);
  });

  stage.addEventListener("pointermove", (event) => {
    if (pointerId === null || event.pointerId !== pointerId) return;

    const dx = event.clientX - dragStartX;
    const dy = event.clientY - dragStartY;

    if (!horizontalIntent && Math.abs(dx) > 8) {
      horizontalIntent = Math.abs(dx) > Math.abs(dy) * 1.05;
    }

    if (!horizontalIntent) return;

    if (event.cancelable) event.preventDefault();
    isDragging = Math.abs(dx) > 6;

    // Resistência leve para não deixar o card escapar demais da pilha.
    const maxDrag = Math.min(window.innerWidth * 0.42, 260);
    dragDeltaX = Math.max(-maxDrag, Math.min(maxDrag, dx));
    renderStack({ dragging: true });
  }, { passive: false });

  const finishDrag = (event, cancelled = false) => {
    if (pointerId === null || event.pointerId !== pointerId) return;

    const elapsed = Math.max(1, performance.now() - dragStartedAt);
    const velocity = dragDeltaX / elapsed;
    const travel = dragDeltaX;

    try {
      if (stage.hasPointerCapture?.(pointerId)) stage.releasePointerCapture(pointerId);
    } catch (_) {}

    pointerId = null;
    horizontalIntent = false;

    if (!cancelled && isDragging && (Math.abs(travel) >= SWIPE_MIN_PX || Math.abs(velocity) >= SWIPE_VELOCITY_PX_MS)) {
      isDragging = false;
      dragDeltaX = 0;
      if (travel > 0) prev(true);
      else next(true);
      return;
    }

    isDragging = false;
    dragDeltaX = 0;
    renderStack();
    startAutoAdvance();
  };

  stage.addEventListener("pointerup", (event) => finishDrag(event));
  stage.addEventListener("pointercancel", (event) => finishDrag(event, true));
  stage.addEventListener("lostpointercapture", () => {
    if (pointerId === null) return;
    pointerId = null;
    isDragging = false;
    horizontalIntent = false;
    dragDeltaX = 0;
    renderStack();
  });

  const startAutoAdvance = () => {
    window.clearInterval(autoAdvanceId);
    autoAdvanceId = window.setInterval(() => {
      if (!hoveringStack && !document.hidden && pointerId === null) next(false);
    }, AUTO_ADVANCE_MS);
  };

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) startAutoAdvance();
  });

  window.addEventListener("resize", () => {
    dragDeltaX = 0;
    renderStack();
  });

  renderStack();
  startAutoAdvance();
}
