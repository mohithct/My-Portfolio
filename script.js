document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // =========================================================================
  // 1. 3D Wireframe Wave Mesh + Glowing Cyan Particles (HTML5 Canvas)
  // =========================================================================
  const canvas = document.getElementById("wireframeCanvas");
  let mouseX = 0;
  let mouseY = 0;

  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let time = 0;

    const cols = 26;
    const rows = 14;
    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.00035,
      vy: (Math.random() - 0.5) * 0.00035,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Perspective 3D wireframe wave grid
      const fov = 420;
      const spacingX = Math.max(58, width / 16);
      const spacingZ = 46;
      const baseY = height * 0.62;
      const parallaxX = mouseX * 28;
      const parallaxY = mouseY * 18;

      const points = [];
      for (let r = 0; r < rows; r += 1) {
        const rowPts = [];
        const z = 140 + r * spacingZ;
        const scale = fov / (fov + z);

        for (let c = 0; c < cols; c += 1) {
          const x3d = (c - (cols - 1) / 2) * spacingX + parallaxX * (1 - r / rows);
          const wave =
            Math.sin(c * 0.42 + time * 1.35 + r * 0.28) * 26 +
            Math.cos(r * 0.55 - time * 0.95 + c * 0.2) * 16;
          const y3d = 110 + wave + parallaxY;

          const x2d = width / 2 + x3d * scale;
          const y2d = baseY + y3d * scale;
          rowPts.push({ x: x2d, y: y2d, depth: 1 - r / rows });
        }
        points.push(rowPts);
      }

      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const p = points[r][c];
          const alpha = 0.04 + p.depth * 0.14;
          ctx.strokeStyle = `rgba(0, 240, 255, ${alpha.toFixed(3)})`;

          if (c < cols - 1) {
            const right = points[r][c + 1];
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(right.x, right.y);
            ctx.stroke();
          }

          if (r < rows - 1) {
            const down = points[r + 1][c];
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(down.x, down.y);
            ctx.stroke();
          }
        }
      }

      // Glowing cyan particles
      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i];
        if (!prefersReducedMotion) {
          pt.x += pt.vx;
          pt.y += pt.vy;
          if (pt.x < 0) pt.x = 1;
          if (pt.x > 1) pt.x = 0;
          if (pt.y < 0) pt.y = 1;
          if (pt.y > 1) pt.y = 0;
        }

        const px = pt.x * width + mouseX * 14;
        const py = pt.y * height + mouseY * 14;

        ctx.beginPath();
        ctx.arc(px, py, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 240, 255, ${pt.alpha})`;
        ctx.shadowColor = "#00f0ff";
        ctx.shadowBlur = 10;
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      if (!prefersReducedMotion) {
        time += 0.016;
        requestAnimationFrame(drawFrame);
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    drawFrame();
  }

  // =========================================================================
  // 2. Desktop Mouse-Following Background Effect
  // =========================================================================
  const cursorGlow = document.getElementById("cursorGlow");
  if (isFinePointer && !prefersReducedMotion && cursorGlow) {
    window.addEventListener(
      "mousemove",
      (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        cursorGlow.style.opacity = "1";
        cursorGlow.style.transform = `translate3d(${e.clientX - 230}px, ${e.clientY - 230}px, 0)`;
      },
      { passive: true }
    );
  }

  // =========================================================================
  // 3. Scroll Progress Bar
  // =========================================================================
  const scrollProgress = document.getElementById("scrollProgress");
  const updateScrollProgress = () => {
    if (!scrollProgress) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = `${progress}%`;
  };
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // =========================================================================
  // 4. Mobile Sidebar Drawer Toggle
  // =========================================================================
  const navToggle = document.getElementById("navToggle");
  const sidebar = document.getElementById("sidebar");
  const navLinks = document.querySelectorAll(".nav-link");

  if (navToggle && sidebar) {
    navToggle.addEventListener("click", () => {
      const isOpen = sidebar.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        sidebar.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // =========================================================================
  // 5. Continuous Typing & Deleting Roles Animation
  // =========================================================================
  const typingTarget = document.getElementById("typingText");
  const roles = [
    "ECE Student",
    "Electronics Enthusiast",
    "Developer",
    "Innovator",
    "Creator",
  ];

  if (typingTarget) {
    if (prefersReducedMotion) {
      typingTarget.textContent = roles.join(" • ");
    } else {
      let roleIndex = 0;
      let charIndex = roles[0].length;
      let isDeleting = true;

      const tickRole = () => {
        const currentRole = roles[roleIndex];

        if (isDeleting) {
          charIndex -= 1;
          typingTarget.textContent = currentRole.slice(0, charIndex);
          if (charIndex <= 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            setTimeout(tickRole, 320);
            return;
          }
          setTimeout(tickRole, 45);
        } else {
          charIndex += 1;
          typingTarget.textContent = currentRole.slice(0, charIndex);
          if (charIndex >= currentRole.length) {
            isDeleting = true;
            setTimeout(tickRole, 1500);
            return;
          }
          setTimeout(tickRole, 80);
        }
      };

      setTimeout(tickRole, 1400);
    }
  }

  // =========================================================================
  // 6. Scroll-Based Section Reveal, Staggered Skills & Active Sidebar Link
  // =========================================================================
  const revealSections = document.querySelectorAll(".reveal");
  const skillTags = document.querySelectorAll(".skill-tag");
  const allSections = document.querySelectorAll("main section[id]");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealSections.forEach((el) => el.classList.add("is-visible"));
    skillTags.forEach((tag) => tag.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");

          if (entry.target.id === "skills") {
            skillTags.forEach((tag, index) => {
              setTimeout(() => {
                tag.classList.add("is-visible");
              }, index * 80);
            });
          }

          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealSections.forEach((section) => revealObserver.observe(section));
  }

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.dataset.section === id);
          });
        });
      },
      { threshold: 0.4 }
    );

    allSections.forEach((sec) => navObserver.observe(sec));
  }
});
