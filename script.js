document.addEventListener("DOMContentLoaded", () => {
  const I18N = window.DAR_YASMINE_I18N || {};
  let currentLang = localStorage.getItem("dar_yasmine_lang") || "en";
  if (!I18N[currentLang]) currentLang = "en";
  let currentSuiteId = "ambre";

  const masthead = document.getElementById("masthead");
  const menuBtn = document.getElementById("menu-toggle-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileClose = document.getElementById("mobile-close");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  // Masthead scroll state
  const syncMasthead = () => {
    masthead.classList.toggle("is-scrolled", window.scrollY > 48);
  };
  window.addEventListener("scroll", syncMasthead, { passive: true });
  syncMasthead();

  // Mobile Menu
  const toggleMobileMenu = (open) => {
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.setAttribute("aria-hidden", String(!open));
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };

  if (menuBtn) menuBtn.addEventListener("click", () => toggleMobileMenu(true));
  if (mobileClose) mobileClose.addEventListener("click", () => toggleMobileMenu(false));
  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => toggleMobileMenu(false));
  });

  // Suite Index & Stage Rendering
  const suiteTabs = document.querySelectorAll(".suite-tab");
  const stageImg = document.getElementById("stage-img");
  const stageMeta = document.getElementById("stage-meta");
  const stageTitle = document.getElementById("stage-title");
  const stagePrice = document.getElementById("stage-price");
  const stageDesc = document.getElementById("stage-desc");
  const stageFeatures = document.getElementById("stage-features");
  const stageReserveBtn = document.getElementById("stage-reserve-btn");

  const renderSuiteStage = (id, animate = true) => {
    const dict = I18N[currentLang];
    const data = dict?.suitesData?.[id];
    if (!data) return;

    currentSuiteId = id;
    suiteTabs.forEach((t) => {
      const active = t.dataset.suiteId === id;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });

    const applyStageContent = () => {
      stageImg.src = data.img;
      stageImg.alt = data.title;
      stageMeta.textContent = data.meta;
      stageTitle.textContent = data.title;
      stagePrice.textContent = data.price;
      stageDesc.textContent = data.desc;
      stageFeatures.innerHTML = data.features.map((item) => `<li>${item}</li>`).join("");
      stageReserveBtn.textContent = `${dict["suites.requestPrefix"]} ${data.title}`;
      stageReserveBtn.dataset.suiteId = id;
    };

    if (animate) {
      stageImg.style.opacity = "0.4";
      setTimeout(() => {
        applyStageContent();
        stageImg.style.opacity = "1";
      }, 120);
    } else {
      applyStageContent();
    }
  };

  suiteTabs.forEach((tab) => {
    tab.addEventListener("click", () => renderSuiteStage(tab.dataset.suiteId, true));
  });

  // Slide-over Reservation Drawer
  const backdrop = document.getElementById("drawer-backdrop");
  const drawerClose = document.getElementById("drawer-close");
  const drawerDone = document.getElementById("drawer-done");
  const formView = document.getElementById("drawer-form-view");
  const successView = document.getElementById("drawer-success-view");
  const successMsg = document.getElementById("drawer-success-msg");
  const form = document.getElementById("reservation-form");

  const checkinInput = document.getElementById("res-checkin");
  const checkoutInput = document.getElementById("res-checkout");
  const suiteSelect = document.getElementById("res-suite");
  const estNights = document.getElementById("est-nights");
  const estTotal = document.getElementById("est-total");

  const formatDate = (d) => d.toISOString().split("T")[0];
  const today = new Date();
  const arrival = new Date(today);
  arrival.setDate(today.getDate() + 14);
  const departure = new Date(arrival);
  departure.setDate(arrival.getDate() + 3);

  checkinInput.min = formatDate(today);
  checkinInput.value = formatDate(arrival);
  checkoutInput.min = formatDate(arrival);
  checkoutInput.value = formatDate(departure);

  const updateEstimate = () => {
    const start = new Date(checkinInput.value);
    const end = new Date(checkoutInput.value);
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    const nights = diff > 0 ? diff : 1;

    const selectedOption = suiteSelect.options[suiteSelect.selectedIndex];
    const rate = Number(selectedOption.dataset.rate || 3100);
    const total = nights * rate;
    const currencyLabel = currentLang === "ar" ? "درهم" : "DH";

    estNights.textContent = String(nights);
    estTotal.textContent = `${total.toLocaleString("en-US")} ${currencyLabel}`;
  };

  checkinInput.addEventListener("change", () => {
    const start = new Date(checkinInput.value);
    if (!Number.isNaN(start.getTime())) {
      const next = new Date(start);
      next.setDate(start.getDate() + 1);
      checkoutInput.min = formatDate(next);
      if (checkoutInput.value <= checkinInput.value) {
        checkoutInput.value = formatDate(next);
      }
    }
    updateEstimate();
  });

  checkoutInput.addEventListener("change", updateEstimate);
  suiteSelect.addEventListener("change", updateEstimate);

  // Language Switcher
  const langButtons = document.querySelectorAll(".lang-btn");

  const applyLanguage = (lang) => {
    const dict = I18N[lang];
    if (!dict) return;

    currentLang = lang;
    localStorage.setItem("dar_yasmine_lang", lang);

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = dict.metaTitle;

    langButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === lang);
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key] !== undefined) el.textContent = dict[key];
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.dataset.i18nHtml;
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      if (dict[key] !== undefined) el.placeholder = dict[key];
    });

    // Update suite select options in drawer
    const suiteIds = ["ambre", "oranger", "atlas", "buyout"];
    Array.from(suiteSelect.options).forEach((opt, idx) => {
      const sData = dict.suitesData[suiteIds[idx]];
      if (sData) {
        opt.value = sData.title;
        opt.textContent = `${sData.title} (${sData.price})`;
      }
    });

    // Update tab prices for Arabic vs EN/FR
    suiteTabs.forEach((tab) => {
      const sData = dict.suitesData[tab.dataset.suiteId];
      const priceEl = tab.querySelector(".tab-price");
      if (sData && priceEl) priceEl.textContent = sData.price;
    });

    renderSuiteStage(currentSuiteId, false);
    updateEstimate();
  };

  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  applyLanguage(currentLang);

  const openDrawer = (suiteId) => {
    toggleMobileMenu(false);
    formView.hidden = false;
    successView.hidden = true;
    if (suiteId) {
      const sData = I18N[currentLang]?.suitesData?.[suiteId];
      if (sData) {
        suiteSelect.value = sData.title;
        updateEstimate();
      }
    }
    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeDrawer = () => {
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-open-drawer]").forEach((btn) => {
    btn.addEventListener("click", () => openDrawer());
  });

  stageReserveBtn.addEventListener("click", () => {
    openDrawer(stageReserveBtn.dataset.suiteId || currentSuiteId);
  });

  drawerClose.addEventListener("click", closeDrawer);
  drawerDone.addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeDrawer();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
      closeDrawer();
    }
  });

  // Replace with your real WhatsApp number in international format (no + or spaces)
  const WHATSAPP_NUMBER = "212524389104";
  const waFallbackLink = document.getElementById("wa-fallback-link");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const dict = I18N[currentLang];
    const name = document.getElementById("res-name").value.trim() || "Guest";
    const email = document.getElementById("res-email").value.trim();
    const guestsSelect = document.getElementById("res-guests");
    const guests = guestsSelect.options[guestsSelect.selectedIndex].textContent;
    const notes = document.getElementById("res-notes").value.trim();
    const suite = suiteSelect.value;
    const nights = estNights.textContent;
    const total = estTotal.textContent;

    const lines = [
      dict.waGreeting,
      "",
      `• ${dict["drawer.suite"]}: ${suite}`,
      `• ${dict["drawer.checkin"]} → ${dict["drawer.checkout"]}: ${checkinInput.value} → ${checkoutInput.value} (${nights} ${dict["drawer.nights"]})`,
      `• ${dict["drawer.guests"]}: ${guests}`,
      `• ${dict["drawer.estimate"]}: ${total}`,
      `• ${dict["drawer.name"]}: ${name}`,
      `• ${dict["drawer.email"]}: ${email}`,
    ];
    if (notes) {
      lines.push(`• ${dict["drawer.notes"]}: ${notes}`);
    }

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    if (waFallbackLink) {
      waFallbackLink.href = waUrl;
    }

    window.open(waUrl, "_blank", "noopener,noreferrer");

    successMsg.textContent = dict.waSuccess(suite, nights, total);
    formView.hidden = true;
    successView.hidden = false;
  });

  // Scroll-Triggered Reveals (wait one frame so initial opacity:0 paints)
  const revealNodes = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    requestAnimationFrame(() => {
      revealNodes.forEach((node) => revealObserver.observe(node));
    });
  } else {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  }

  // Scroll-Linked Progress Bar & Parallax
  const scrollProgress = document.getElementById("scroll-progress");
  const heroParallax = document.querySelector("[data-hero-parallax]");
  const parallaxItems = document.querySelectorAll("[data-parallax]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let ticking = false;
  const updateScrollEffects = () => {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && maxScroll > 0) {
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
      scrollProgress.style.transform = `scaleX(${progress})`;
    }

    if (!prefersReducedMotion) {
      if (heroParallax && scrollY < window.innerHeight * 1.2) {
        heroParallax.style.transform = `translate3d(0, ${scrollY * 0.28}px, 0)`;
      }

      const viewMid = window.innerHeight / 2;
      parallaxItems.forEach((el) => {
        const speed = Number(el.dataset.parallax || 0);
        const rect = el.getBoundingClientRect();
        if (rect.bottom > -100 && rect.top < window.innerHeight + 100) {
          const offset = (rect.top + rect.height / 2 - viewMid) * speed;
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
      });
    }
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollEffects);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateScrollEffects();
});
