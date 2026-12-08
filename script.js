(() => {
  const mediaMap = window.PORTFOLIO_MEDIA || {};
  const repoMap = window.PORTFOLIO_REPOS || {};
  const contactCfg = window.PORTFOLIO_CONTACT || {};

  function getYouTubeId(url) {
    if (!url) return "";
    const match = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return match ? match[1] : "";
  }

  function makePlayable(slot, title, activate) {
    slot.classList.add("is-playable");
    slot.setAttribute("role", "button");
    slot.setAttribute("tabindex", "0");
    slot.setAttribute("aria-label", `Play ${title}`);

    const trigger = () => {
      slot.removeAttribute("role");
      slot.removeAttribute("tabindex");
      slot.removeAttribute("aria-label");
      slot.classList.remove("is-playable");
      activate();
    };

    slot.addEventListener("click", trigger, { once: true });
    slot.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        trigger();
      }
    }, { once: true });
  }

  document.querySelectorAll(".media-slot").forEach((slot) => {
    const key = slot.dataset.mediaKey;
    const title = slot.dataset.title || "Preview";
    const kind = slot.dataset.kind || "video";
    const src = (mediaMap[key] || "").trim();
    if (!src) return;

    const ytId = getYouTubeId(src);

    if (ytId) {
      const img = document.createElement("img");
      img.src = `https://img.youtube.com/vi/${ytId}/sddefault.jpg`;
      img.alt = title;
      img.loading = "lazy";
      slot.appendChild(img);

      const circle = document.createElement("span");
      circle.className = "play-circle overlay";
      circle.setAttribute("aria-hidden", "true");
      circle.textContent = "▶";
      slot.appendChild(circle);

      makePlayable(slot, title, () => {
        slot.innerHTML = "";
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`;
        iframe.title = title;
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
        iframe.allowFullscreen = true;
        slot.appendChild(iframe);
      });
      return;
    }

    const isVideo = /\.(mp4|webm|mov)(\?|$)/i.test(src) || (kind === "video" && !/\.(gif|png|jpg|jpeg|webp)(\?|$)/i.test(src));

    if (isVideo) {
      const video = document.createElement("video");
      video.src = src;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "metadata";
      slot.appendChild(video);

      const circle = document.createElement("span");
      circle.className = "play-circle overlay";
      circle.setAttribute("aria-hidden", "true");
      circle.textContent = "▶";
      slot.appendChild(circle);

      makePlayable(slot, title, () => {
        circle.remove();
        video.controls = true;
        video.muted = false;
        video.play();
      });
    } else {
      const img = document.createElement("img");
      img.src = src;
      img.alt = title;
      img.loading = "lazy";
      slot.appendChild(img);
    }
  });

  document.querySelectorAll(".repo-link[data-repo-key]").forEach((link) => {
    const url = (repoMap[link.dataset.repoKey] || "").trim();
    if (url) {
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  });

  const userId = (contactCfg.discordUserId || "").trim();
  if (/^\d{15,22}$/.test(userId)) {
    document.querySelectorAll(".discord-dm-link").forEach((link) => {
      link.href = `https://discord.com/users/${userId}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
  }

  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  const codeCard = document.getElementById("hero-code-card");
  if (codeCard && window.matchMedia("(pointer: fine)").matches) {
    codeCard.addEventListener("pointermove", (e) => {
      const rect = codeCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      codeCard.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-3px)`;
    });
    codeCard.addEventListener("pointerleave", () => {
      codeCard.style.transform = "";
    });
  }

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced) {
    document.querySelectorAll("[data-count-to]").forEach((el) => {
      const target = Number(el.dataset.countTo || 0);
      const suffix = el.dataset.suffix || "";
      const duration = 900;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(target * eased);
        el.textContent = `${value}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  const progressBar = document.getElementById("scroll-progress");
  const backToTop = document.getElementById("back-to-top");
  const navTargets = document.querySelectorAll("header [data-section]");
  const trackedSections = Array.from(navTargets)
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  function onScroll() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
    if (progressBar) progressBar.style.width = `${ratio * 100}%`;
    if (backToTop) backToTop.classList.toggle("show", window.scrollY > 420);

    let currentId = "";
    if (docHeight > 0 && window.scrollY >= docHeight - 40) {
      currentId = "contact";
    } else {
      trackedSections.forEach((sec) => {
        if (window.scrollY >= sec.offsetTop - 160) currentId = sec.id;
      });
    }

    navTargets.forEach((link) => {
      link.classList.toggle("active", link.dataset.section === currentId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
