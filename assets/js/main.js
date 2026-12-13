(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- navigation ---------- */
  const nav = $("#siteNav");
  const navToggle = $(".nav-toggle");
  const navLinks = $("#navLinks");

  function onScroll() {
    if (nav) nav.classList.toggle("is-solid", window.scrollY > 24);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const page = document.body.dataset.page;
  $$(".nav-links a[data-nav]").forEach((link) => {
    if (link.dataset.nav === page) link.classList.add("is-active");
  });

  if (navToggle && navLinks) {
    const setOpen = (open) => {
      document.body.classList.toggle("nav-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };

    navToggle.addEventListener("click", () => {
      setOpen(!document.body.classList.contains("nav-open"));
    });

    $$("a", navLinks).forEach((a) => a.addEventListener("click", () => setOpen(false)));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* ---------- scroll reveal ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- counters ---------- */
  const counters = $$("[data-count]");
  if (counters.length) {
    const finalValue = (el) => {
      const target = parseFloat(el.dataset.count);
      const decimals = Number(el.dataset.decimals || 0);
      el.textContent = decimals
        ? target.toFixed(decimals)
        : Math.round(target).toLocaleString("en-US");
    };

    const run = (el) => {
      const target = parseFloat(el.dataset.count);
      const decimals = Number(el.dataset.decimals || 0);
      const duration = 1600;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const value = target * eased;
        el.textContent = decimals
          ? value.toFixed(decimals)
          : Math.round(value).toLocaleString("en-US");
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if (reduceMotion) {
      counters.forEach(finalValue);
    } else if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              run(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach((el) => io.observe(el));
    } else {
      counters.forEach(finalValue);
    }
  }

  /* ---------- hero parallax ---------- */
  const heroArt = $(".hero-art");
  if (heroArt && !reduceMotion && window.matchMedia("(min-width: 900px)").matches) {
    let raf = null;
    window.addEventListener(
      "pointermove",
      (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          const x = (e.clientX / window.innerWidth - 0.5) * 14;
          const y = (e.clientY / window.innerHeight - 0.5) * 10;
          heroArt.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.02)`;
          raf = null;
        });
      },
      { passive: true }
    );
  }

  /* ---------- places filter ---------- */
  const filterButtons = $$(".filter-btn");
  const placeCards = $$(".place-card");
  const filterCount = $("[data-filter-count]");

  function updateCount() {
    const visible = placeCards.filter((c) => !c.classList.contains("is-hidden")).length;
    if (filterCount) {
      filterCount.textContent = String(visible).padStart(2, "0") + " PLACES";
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const filter = btn.dataset.filter;
      placeCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !show);
      });
      updateCount();
    });
  });
  updateCount();

  /* ---------- place modal ---------- */
  const modal = $("#placeModal");
  if (modal) {
    const modalImg = $(".modal-media img", modal);
    const modalCat = $(".modal-cat", modal);
    const modalTitle = $(".modal-title", modal);
    const modalDesc = $(".modal-desc", modal);
    const modalTime = $(".fact-time", modal);
    const modalAccess = $(".fact-access", modal);
    const modalTip = $(".fact-tip", modal);
    let lastFocus = null;

    const openModal = (card) => {
      lastFocus = card;
      const d = card.dataset;
      modalImg.src = d.img;
      modalImg.alt = d.title;
      modalCat.textContent = d.catLabel;
      modalTitle.textContent = d.title;
      modalDesc.textContent = d.desc;
      modalTime.textContent = d.time;
      modalAccess.textContent = d.access;
      modalTip.textContent = d.tip;
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      $(".modal-close", modal).focus();
    };

    const closeModal = () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      if (!document.body.classList.contains("nav-open")) {
        document.body.classList.remove("is-locked");
      }
      if (lastFocus) lastFocus.focus();
    };

    placeCards.forEach((card) => {
      card.addEventListener("click", () => openModal(card));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal(card);
        }
      });
    });
    $$("[data-close-modal]", modal).forEach((el) => el.addEventListener("click", closeModal));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
    });
  }

  /* ---------- gallery lightbox ---------- */
  const lightbox = $("#lightbox");
  if (lightbox) {
    const items = $$(".gallery-item");
    const img = $(".lightbox-img", lightbox);
    const title = $(".lightbox-title", lightbox);
    const meta = $(".lightbox-meta", lightbox);
    let index = 0;
    let lastFocus = null;

    const show = (i) => {
      index = (i + items.length) % items.length;
      const item = items[index];
      img.src = $("img", item).src;
      img.alt = item.dataset.title || "";
      title.textContent = item.dataset.title || "";
      meta.textContent = `${String(index + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")} · ${item.dataset.meta || "ISLAND ARCHIVE"}`;
    };

    const open = (i) => {
      lastFocus = items[i];
      show(i);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      $(".lightbox-close", lightbox).focus();
    };

    const close = () => {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      if (!document.body.classList.contains("nav-open")) {
        document.body.classList.remove("is-locked");
      }
      if (lastFocus) lastFocus.focus();
    };

    items.forEach((item, i) => item.addEventListener("click", () => open(i)));
    $(".lightbox-prev", lightbox).addEventListener("click", () => show(index - 1));
    $(".lightbox-next", lightbox).addEventListener("click", () => show(index + 1));
    $(".lightbox-close", lightbox).addEventListener("click", close);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) close();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
  }

  /* ---------- faq ---------- */
  $$(".faq-item").forEach((item) => {
    const q = $(".faq-q", item);
    const a = $(".faq-a", item);
    if (!q || !a) return;
    q.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");
      $$(".faq-item.is-open").forEach((other) => {
        other.classList.remove("is-open");
        $(".faq-q", other).setAttribute("aria-expanded", "false");
        $(".faq-a", other).style.maxHeight = "0px";
      });
      if (!isOpen) {
        item.classList.add("is-open");
        q.setAttribute("aria-expanded", "true");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });

  /* ---------- contact form ---------- */
  const form = $("#contactForm");
  if (form) {
    const card = form.closest(".form-card");
    const fields = {
      name: { el: $("#name"), test: (v) => v.trim().length >= 2, msg: "请填写至少 2 个字的称呼" },
      email: { el: $("#email"), test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), msg: "请填写有效的邮箱地址" },
      message: { el: $("#message"), test: (v) => v.trim().length >= 8, msg: "请多写几句，至少 8 个字" },
    };

    Object.values(fields).forEach((f) => {
      if (!f.el) return;
      f.el.addEventListener("input", () => {
        const wrap = f.el.closest(".field");
        if (f.test(f.el.value)) wrap.classList.remove("has-error");
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      Object.values(fields).forEach((f) => {
        if (!f.el) return;
        const wrap = f.el.closest(".field");
        const ok = f.test(f.el.value);
        wrap.classList.toggle("has-error", !ok);
        const err = $(".err", wrap);
        if (err && !ok) err.textContent = f.msg;
        if (!ok) valid = false;
      });

      if (!valid) {
        const firstError = $(".field.has-error input, .field.has-error textarea");
        if (firstError) firstError.focus();
        return;
      }
      card.classList.add("is-sent");
      card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    });

    const resetBtn = $("[data-reset-form]", form);
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        card.classList.remove("is-sent");
        Object.values(fields).forEach((f) => f.el && f.el.closest(".field").classList.remove("has-error"));
      });
    }
  }

  /* ---------- year ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
