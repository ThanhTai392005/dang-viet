// ============================================================================
// DÁNG VIỆT — Lưu Trữ Việt Phục (Archive of Attire)
// Interactive Exhibition Controller:
// - Default Vietnamese ('vi') with instant VI/EN toggle
// - 1.8s Silk Curtain Preloader with Self-Drawing Lotus SVG & Skip button
// - 2px Bronze Gold Scroll Progress Bar & Sticky Header Active Spy
// - Mouse-Move Parallax on Hero Motifs & Subtle 3D Card Tilt
// - Quick Filter on Section 08 Selected Collection + Interactive Dossier Modal
// ============================================================================

(function () {
  "use strict";

  const DATA = window.DANG_VIET_DATA;
  let currentLang = "vi"; // Default language: Vietnamese
  let currentObjectId = null;
  let currentBentoFilter = "all";
  let currentCatalogFilter = "all";
  let preloaderDismissed = false;

  // Build unified index of all inspectable objects across sections
  function getAllObjects() {
    const items = [];

    // 1. Selected Collection (5 Bento objects)
    DATA.selectedCollection.forEach((item) => {
      items.push({
        id: item.id,
        image: item.image,
        filterTags: item.filterTags || ["court"],
        vi: item.vi,
        en: item.en
      });
    });

    // 2. Gallery I Dynastic Objects (4 objects)
    DATA.galleryDynasties.forEach((item) => {
      items.push({
        id: item.id,
        image: item.image,
        filterTags: item.filterTags || ["court"],
        vi: {
          tag: `${item.vi.dynasty.toUpperCase()} · THẾ KỶ ${item.centuryPill}`,
          title: `${item.vi.dynasty} — ${item.vi.title}`,
          period: item.vi.period,
          origin: item.vi.origin,
          materials: item.vi.materials,
          dimensions: item.vi.dimensions,
          specs: item.vi.specs,
          curatorNote: item.vi.curatorNote
        },
        en: {
          tag: `${item.en.dynasty.toUpperCase()} · ${item.centuryPill} C.`,
          title: `${item.en.dynasty} — ${item.en.title}`,
          period: item.en.period,
          origin: item.en.origin,
          materials: item.en.materials,
          dimensions: item.en.dimensions,
          specs: item.en.specs,
          curatorNote: item.en.curatorNote
        }
      });
    });

    // 3. Regional Spotlights (3 objects)
    ["north", "central", "south"].forEach((regionKey) => {
      const spot = DATA.regionalSpotlights[regionKey];
      items.push({
        id: spot.id,
        image: spot.image,
        filterTags: spot.filterTags || [regionKey],
        vi: spot.vi,
        en: spot.en
      });
    });

    // 4. Anatomy of Dress (3 textile/craft objects)
    const viCards = DATA.ui.vi.anatomy.cards;
    const enCards = DATA.ui.en.anatomy.cards;
    viCards.forEach((viCard, idx) => {
      const enCard = enCards[idx];
      items.push({
        id: viCard.id,
        image: viCard.image,
        filterTags: idx === 0 ? ["north"] : ["court", "central"],
        vi: {
          tag: viCard.tag,
          title: viCard.title,
          period: viCard.period,
          origin: viCard.origin,
          materials: viCard.materials,
          dimensions: viCard.dimensions,
          specs: viCard.specs,
          curatorNote: viCard.curatorNote
        },
        en: {
          tag: enCard.tag,
          title: enCard.title,
          period: enCard.period,
          origin: enCard.origin,
          materials: enCard.materials,
          dimensions: enCard.dimensions,
          specs: enCard.specs,
          curatorNote: enCard.curatorNote
        }
      });
    });

    return items;
  }

  const ALL_OBJECTS = getAllObjects();

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el && typeof text === "string") {
      el.textContent = text;
    }
  }

  // ==========================================================================
  // 1. SEAMLESS ZOOM-REVEAL PRELOADER (2.2s Choreography — 3 Beats)
  //    Beat 1 (0s - 1.0s): Counter 00 -> 100%, Lotus self-draw, Tagline
  //    Beat 2 (1.0s - 1.8s): 3:4 Portrait clip-path expands from center
  //    Beat 3 (1.8s - 2.2s): Portrait zooms & blends into Hero Arch + Masked Title
  // ==========================================================================
  function dismissPreloader() {
    if (preloaderDismissed) return;
    preloaderDismissed = true;

    const stage = document.getElementById("preloader-stage");
    document.body.classList.add("hero-ready");

    if (!stage) return;
    stage.classList.add("beat-2", "beat-3", "is-complete");
  }

  function initPreloader() {
    const stage = document.getElementById("preloader-stage");
    const counterEl = document.getElementById("preloader-counter");
    const skipBtn = document.getElementById("btn-skip-preloader");

    if (skipBtn) {
      skipBtn.addEventListener("click", dismissPreloader);
    }

    if (!stage) {
      dismissPreloader();
      return;
    }

    // Beat 1: Animate counter 00 -> 100 over 1000ms using requestAnimationFrame
    const startTime = performance.now();
    const counterDuration = 1000;

    function tickCounter(now) {
      if (preloaderDismissed) return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / counterDuration);
      // Ease-out cubic curve for smooth counter deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = Math.round(eased * 100);

      if (counterEl) {
        counterEl.textContent = val < 10 ? `0${val}` : `${val}`;
      }

      if (progress < 1) {
        requestAnimationFrame(tickCounter);
      }
    }
    requestAnimationFrame(tickCounter);

    // Beat 2 (at 1.0s): 3:4 Portrait clip-path expands from 0% to 100%
    setTimeout(() => {
      if (preloaderDismissed) return;
      stage.classList.add("beat-2");
    }, 1000);

    // Beat 3 (at 1.8s): Portrait scales & morphs into Hero Center Arch + Navbar & Title reveal
    setTimeout(() => {
      if (preloaderDismissed) return;
      stage.classList.add("beat-3");
      document.body.classList.add("hero-ready");
    }, 1800);

    // Complete (at 2.2s): Dissolve preloader overlay cleanly
    setTimeout(() => {
      dismissPreloader();
    }, 2200);
  }

  // ==========================================================================
  // 2. SCROLL PROGRESS BAR, LIQUID GLASS NAVBAR SPY & HERO SCROLL PARALLAX
  // ==========================================================================
  function initScrollAndHeaderSpy() {
    const progressBar = document.getElementById("scroll-progress-bar");
    const stickyHeader = document.getElementById("sticky-header");
    const navWrapper = document.querySelector(".liquid-glass-nav-wrapper");
    const heroStage = document.getElementById("hero-scroll-stage");
    const navLinks = document.querySelectorAll("[data-nav-section]");

    let lastScrollTop = window.scrollY || document.documentElement.scrollTop;
    let scrollStopTimer = null;

    const trackedSections = [
      { id: "history", navKey: "history" },
      { id: "gallery-i", navKey: "history" },
      { id: "three-regions", navKey: "three-regions" },
      { id: "central-vietnam", navKey: "three-regions" },
      { id: "southern-vietnam", navKey: "three-regions" },
      { id: "anatomy", navKey: "anatomy" },
      { id: "collection", navKey: "collection" },
      { id: "visit", navKey: "visit" }
    ];

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const winH = window.innerHeight || 800;
      const docHeight = document.documentElement.scrollHeight - winH;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

      if (progressBar) {
        progressBar.style.width = `${pct.toFixed(2)}%`;
        progressBar.setAttribute("aria-valuenow", Math.round(pct));
      }

      if (stickyHeader) {
        if (scrollTop > 36) {
          stickyHeader.classList.add("is-scrolled");
        } else {
          stickyHeader.classList.remove("is-scrolled");
        }
      }

      // Hide navbar while actively scrolling; reveal smoothly when scrolling stops
      if (navWrapper) {
        const delta = Math.abs(scrollTop - lastScrollTop);
        if (scrollTop > 24 && delta > 3) {
          navWrapper.classList.add("is-scrolling-hidden");
        }

        if (scrollStopTimer) {
          clearTimeout(scrollStopTimer);
        }
        scrollStopTimer = setTimeout(() => {
          navWrapper.classList.remove("is-scrolling-hidden");
        }, 180);
      }
      lastScrollTop = scrollTop;

      // Scroll-linked Hero recession as Section 01 (Kem giấy dó) rises
      if (heroStage && scrollTop <= winH * 1.1) {
        const ratio = Math.min(1, Math.max(0, scrollTop / (winH * 0.85)));
        const scaleVal = (1 - ratio * 0.085).toFixed(4);
        const opacityVal = (1 - ratio * 0.72).toFixed(3);
        const translateYVal = (scrollTop * 0.22).toFixed(1);
        heroStage.style.transform = `translate3d(0, ${translateYVal}px, 0) scale(${scaleVal})`;
        heroStage.style.opacity = opacityVal;
      }

      // Determine active section
      let currentKey = "";
      const viewportTrigger = scrollTop + winH * 0.34;

      trackedSections.forEach((sec) => {
        const el = document.getElementById(sec.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (viewportTrigger >= top && viewportTrigger < top + height) {
            currentKey = sec.navKey;
          }
        }
      });

      navLinks.forEach((link) => {
        const key = link.getAttribute("data-nav-section");
        if (key === currentKey) {
          link.classList.add("is-active");
        } else {
          link.classList.remove("is-active");
        }
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ==========================================================================
  // 3. HERO MOUSE-MOVE PARALLAX, MAGNETIC CTA & SUBTLE 3D CARD TILT
  // ==========================================================================
  function initHeroParallax() {
    const heroSection = document.getElementById("top");
    const motifs = document.querySelectorAll("[data-parallax-depth]");
    const magneticBtn = document.getElementById("hero-magnetic-cta");

    if (heroSection && motifs.length) {
      heroSection.addEventListener("mousemove", (e) => {
        if (window.innerWidth < 768) return;
        const rect = heroSection.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;

        motifs.forEach((el) => {
          const depth = parseFloat(el.getAttribute("data-parallax-depth")) || 20;
          const moveX = (relX * depth).toFixed(2);
          const moveY = (relY * depth).toFixed(2);
          el.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
        });
      });

      heroSection.addEventListener("mouseleave", () => {
        motifs.forEach((el) => {
          el.style.transform = "translate3d(0px, 0px, 0)";
        });
      });
    }

    // Magnetic hover pull on Primary Hero CTA Button
    if (magneticBtn) {
      magneticBtn.addEventListener("mousemove", (e) => {
        if (window.innerWidth < 768) return;
        const rect = magneticBtn.getBoundingClientRect();
        const offsetX = e.clientX - (rect.left + rect.width / 2);
        const offsetY = e.clientY - (rect.top + rect.height / 2);
        magneticBtn.style.transform = `translate3d(${(offsetX * 0.24).toFixed(1)}px, ${(offsetY * 0.28).toFixed(1)}px, 0)`;
      });

      magneticBtn.addEventListener("mouseleave", () => {
        magneticBtn.style.transform = "translate3d(0px, 0px, 0)";
      });
    }
  }

  function initSubtle3DTilt() {
    document.addEventListener("mousemove", (e) => {
      if (window.innerWidth < 1024) return;
      const card = e.target.closest(".tilt-card");
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotateX = (-y * 4.5).toFixed(2);
      const rotateY = (x * 4.5).toFixed(2);

      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
    });

    document.addEventListener(
      "mouseout",
      (e) => {
        const card = e.target.closest(".tilt-card");
        if (card && !card.contains(e.relatedTarget)) {
          card.style.transform = "";
        }
      },
      true
    );
  }

  // ==========================================================================
  // 4. SECTION RENDERERS
  // ==========================================================================

  // Render 3-Column Specs (Chất liệu, Phom dáng, Điểm nhấn)
  function renderSpecs(containerId, specs, isDarkSection) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(specs)) return;

    const labelColor = isDarkSection ? "text-gold-400" : "text-gold-600";
    const valueColor = isDarkSection ? "text-cream-100" : "text-burgundy-800";

    container.innerHTML = specs
      .map(
        (spec) => `
        <div>
          <dt class="micro-label text-[10px] ${labelColor}">${spec.label}</dt>
          <dd class="mt-1.5 font-display text-sm sm:text-[15px] font-medium ${valueColor} leading-snug">
            ${spec.value}
          </dd>
        </div>
      `
      )
      .join("");
  }

  // Render Section 02 — History 4-Column Dynasty Grid
  function renderHistoryGrid(lang) {
    const container = document.getElementById("history-dynasty-grid");
    if (!container) return;

    const dynasties = DATA.ui[lang].history.dynasties;
    const inspectHint = DATA.ui[lang].history.inspectHint;
    const galleryItems = DATA.galleryDynasties;
    const labels = DATA.ui[lang].modal;

    container.innerHTML = dynasties
      .map((d, idx) => {
        const linkedGalleryObj = galleryItems[idx];
        const objId = linkedGalleryObj ? linkedGalleryObj.id : "";
        return `
          <div
            class="dynasty-col-card group py-8 sm:py-10 px-5 sm:px-7 flex flex-col justify-between min-h-[280px] cursor-pointer focus:outline-none"
            data-open-object="${objId}"
            role="button"
            tabindex="0"
            aria-label="${d.name} (${d.period})"
          >
            <div>
              <div class="flex items-start justify-between gap-2">
                <h3 class="font-display text-3xl sm:text-4xl font-medium text-cream-100 group-hover:text-gold-300 transition-colors">
                  ${d.name}
                </h3>
                <span class="text-xs font-mono text-gold-400 font-semibold">${d.num}</span>
              </div>
              <p class="mt-2 text-xs font-semibold tracking-[0.16em] text-gold-400 uppercase">${d.period}</p>
              <p class="mt-2.5 text-sm text-cream-200/90 font-normal leading-relaxed">
                ${d.summary}
              </p>
            </div>

            <!-- 3 Mini Specs inside Dynasty Column -->
            <dl class="mt-6 pt-4 border-t border-gold-500/25 space-y-2 text-xs">
              <div>
                <dt class="text-[9px] tracking-[0.18em] text-gold-400/80 uppercase font-semibold">${labels.specMaterial}</dt>
                <dd class="text-cream-100/90">${d.specs.material}</dd>
              </div>
              <div>
                <dt class="text-[9px] tracking-[0.18em] text-gold-400/80 uppercase font-semibold">${labels.specSilhouette}</dt>
                <dd class="text-cream-100/90">${d.specs.silhouette}</dd>
              </div>
              <div>
                <dt class="text-[9px] tracking-[0.18em] text-gold-400/80 uppercase font-semibold">${labels.specHighlight}</dt>
                <dd class="text-cream-100/90">${d.specs.highlight}</dd>
              </div>
            </dl>

            <div class="mt-5 pt-2 flex items-center justify-between text-[11px] tracking-[0.15em] text-gold-400 group-hover:text-gold-300 uppercase font-medium">
              <span>${inspectHint}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // Render Section 03 — Gallery I (4 Dynasty Cards with Century Pill & 1-sentence summary)
  function renderGalleryI(lang) {
    const container = document.getElementById("gallery1-grid");
    if (!container) return;

    const viewBtn = DATA.ui[lang].gallery1.viewBtn;

    container.innerHTML = DATA.galleryDynasties
      .map((item) => {
        const copy = item[lang];
        const pillClasses = item.pillFilled
          ? "bg-burgundy-700 text-cream-100 border-gold-400"
          : "bg-black/45 text-cream-100 border-gold-400/75 backdrop-blur-sm";

        return `
          <article
            class="editorial-card tilt-card group cursor-pointer flex flex-col"
            data-open-object="${item.id}"
            role="button"
            tabindex="0"
            aria-label="${copy.dynasty} — ${copy.title}"
          >
            <div class="editorial-card-frame relative overflow-hidden rounded-lg bg-burgundy-900 aspect-[3/4.1] shadow-md">
              <img
                src="${item.image}"
                alt="${copy.dynasty} — ${copy.title}"
                loading="lazy"
                class="editorial-card-img w-full h-full object-cover object-center"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/15"></div>

              <!-- Top-left Century Pill -->
              <div class="absolute top-4 left-4">
                <span class="inline-block px-3 py-1 rounded-full border text-[10px] tracking-[0.16em] uppercase font-semibold ${pillClasses}">
                  ${item.centuryPill}
                </span>
              </div>

              <!-- Bottom Overlay: Dynasty Name & Number -->
              <div class="absolute inset-x-4 bottom-3.5 flex items-baseline justify-between">
                <span class="font-serif text-2xl text-cream-100 tracking-wide">
                  ${copy.dynasty}
                </span>
                <span class="text-xs font-mono text-gold-400 font-semibold">
                  ${item.num}
                </span>
              </div>
            </div>

            <!-- Below Card Caption -->
            <h3 class="mt-4 font-display text-lg font-semibold text-burgundy-800 group-hover:text-burgundy-600 transition-colors">
              ${copy.title}
            </h3>
            <p class="mt-1.5 text-sm text-burgundy-800/80 leading-relaxed">
              ${copy.summary}
            </p>
            <span class="mt-2.5 inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] font-semibold text-gold-600 group-hover:text-burgundy-700 uppercase">
              <span>${viewBtn}</span>
              <span>↗</span>
            </span>
          </article>
        `;
      })
      .join("");
  }

  // Render Section 07 — Anatomy of Dress (3 Horizontal Cards; 02 highlighted in Burgundy)
  function renderAnatomyCards(lang) {
    const container = document.getElementById("anatomy-grid");
    if (!container) return;

    const cards = DATA.ui[lang].anatomy.cards;
    const viewBtn = DATA.ui[lang].collection.viewObjectBtn;

    container.innerHTML = cards
      .map((card) => {
        const specsHTML = card.specs
          .map(
            (s) => `
            <div class="pt-2 border-t ${card.featured ? "border-gold-500/30" : "border-gold-500/35"}">
              <dt class="text-[9px] tracking-[0.18em] uppercase font-semibold ${card.featured ? "text-gold-300" : "text-gold-600"}">${s.label}</dt>
              <dd class="mt-0.5 text-xs ${card.featured ? "text-cream-100" : "text-burgundy-800"} font-medium">${s.value}</dd>
            </div>
          `
          )
          .join("");

        if (card.featured) {
          // Card 02: Highlighted in Deep Burgundy #5B1212
          return `
            <article
              class="editorial-card editorial-card-frame tilt-card group cursor-pointer bg-burgundy-800 text-cream-100 p-4 sm:p-5 rounded-lg flex flex-col justify-between shadow-xl"
              data-open-object="${card.id}"
              role="button"
              tabindex="0"
              aria-label="${card.title}"
            >
              <div>
                <div class="overflow-hidden rounded-lg aspect-[16/10.5] bg-burgundy-900">
                  <img
                    src="${card.image}"
                    alt="${card.title}"
                    loading="lazy"
                    class="editorial-card-img w-full h-full object-cover object-center"
                  />
                </div>
                <div class="pt-5 px-1">
                  <span class="micro-label text-[10px] text-gold-400 tracking-[0.2em]">${card.tag}</span>
                  <h3 class="mt-2 font-display text-xl sm:text-2xl font-medium text-cream-100">
                    ${card.title}
                  </h3>
                  <p class="mt-2 text-sm text-cream-200/85 font-light leading-relaxed">
                    ${card.description}
                  </p>
                </div>
              </div>

              <div class="mt-5 px-1">
                <dl class="grid grid-cols-1 gap-2">
                  ${specsHTML}
                </dl>
                <div class="mt-4 pt-3 border-t border-gold-500/30 flex items-center justify-between text-[10px] tracking-[0.2em] font-semibold text-gold-300 uppercase">
                  <span>${viewBtn}</span>
                  <span>↗</span>
                </div>
              </div>
            </article>
          `;
        }

        // Card 01 & Card 03: Warm Cream background with fine Bronze Gold border
        return `
          <article
            class="editorial-card editorial-card-frame tilt-card group cursor-pointer bg-cream-100 text-burgundy-800 p-4 sm:p-5 rounded-lg flex flex-col justify-between shadow-md"
            data-open-object="${card.id}"
            role="button"
            tabindex="0"
            aria-label="${card.title}"
          >
            <div>
              <div class="overflow-hidden rounded-lg aspect-[16/10.5] bg-burgundy-900">
                <img
                  src="${card.image}"
                  alt="${card.title}"
                  loading="lazy"
                  class="editorial-card-img w-full h-full object-cover object-center"
                />
              </div>
              <div class="pt-5 px-1">
                <span class="micro-label text-[10px] text-gold-600 tracking-[0.2em]">${card.tag}</span>
                <h3 class="mt-2 font-display text-xl sm:text-2xl font-medium text-burgundy-800 group-hover:text-burgundy-600 transition-colors">
                  ${card.title}
                </h3>
                <p class="mt-2 text-sm text-burgundy-800/80 leading-relaxed">
                  ${card.description}
                </p>
              </div>
            </div>

            <div class="mt-5 px-1">
              <dl class="grid grid-cols-1 gap-2">
                ${specsHTML}
              </dl>
              <div class="mt-4 pt-3 border-t border-gold-500/35 flex items-center justify-between text-[10px] tracking-[0.2em] font-semibold text-gold-600 uppercase">
                <span>${viewBtn}</span>
                <span>↗</span>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Render Section 08 — Selected Collection Bento Grid with Quick Filter Support
  function renderCollectionBento(lang, filterKey) {
    if (filterKey) {
      currentBentoFilter = filterKey;
    }
    const container = document.getElementById("collection-bento-grid");
    if (!container) return;

    // Update active state on quick filter buttons
    document.querySelectorAll("[data-bento-filter]").forEach((btn) => {
      const f = btn.getAttribute("data-bento-filter");
      if (f === currentBentoFilter) {
        btn.className =
          "px-4 py-2 rounded-lg text-xs sm:text-[13px] font-semibold tracking-wide bg-gold-500 text-burgundy-950 shadow-md transition-all";
      } else {
        btn.className =
          "px-4 py-2 rounded-lg text-xs sm:text-[13px] font-medium tracking-wide border border-gold-500/45 text-cream-200/85 hover:border-gold-400 hover:text-cream-100 transition-all";
      }
    });

    const viewBtnLabel = DATA.ui[lang].collection.viewObjectBtn;

    // Filter items
    const matchingItems =
      currentBentoFilter === "all"
        ? DATA.selectedCollection
        : DATA.selectedCollection.filter((item) => item.filterTags.includes(currentBentoFilter));

    // If 'all' is selected, render classic 5-item Bento Grid (1 Large Left + 2x2 Right)
    if (currentBentoFilter === "all" && matchingItems.length === 5) {
      const largeItem = matchingItems[0];
      const smallItems = matchingItems.slice(1);
      const largeCopy = largeItem[lang];

      const largeCardHTML = `
        <div class="lg:col-span-6 bento-filter-item">
          <article
            class="editorial-card editorial-card-frame tilt-card group relative overflow-hidden rounded-lg bg-burgundy-900 h-full min-h-[460px] sm:min-h-[580px] cursor-pointer shadow-xl"
            data-open-object="${largeItem.id}"
            role="button"
            tabindex="0"
            aria-label="${largeCopy.title}"
          >
            <img
              src="${largeItem.image}"
              alt="${largeCopy.title}"
              loading="lazy"
              class="editorial-card-img w-full h-full object-cover object-center"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25"></div>

            <div class="absolute top-5 left-5">
              <span class="inline-block px-3 py-1 rounded-full bg-black/45 backdrop-blur-sm border border-gold-400/60 text-[10px] tracking-[0.18em] text-cream-100 uppercase font-medium">
                ${largeCopy.tag}
              </span>
            </div>

            <div class="absolute inset-x-5 bottom-5 bg-cream-200/95 backdrop-blur-md px-6 py-5 rounded-lg shadow-lg border-l-2 border-gold-500 transition-transform duration-300 group-hover:-translate-y-0.5">
              <h3 class="font-display text-xl sm:text-2xl font-medium text-burgundy-800">
                ${largeCopy.title}
              </h3>
              <p class="mt-1 text-xs text-burgundy-800/75 line-clamp-1">${largeCopy.materials}</p>
              <div class="mt-2.5 inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] font-semibold text-gold-600 uppercase">
                <span>${viewBtnLabel}</span>
                <span class="inline-flex items-center justify-center w-4 h-4 rounded-sm bg-burgundy-600/15 text-burgundy-700 text-[10px]">↗</span>
              </div>
            </div>
          </article>
        </div>
      `;

      const smallGridHTML = `
        <div class="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6 bento-filter-item">
          ${smallItems
            .map((item) => {
              const copy = item[lang];
              return `
                <article
                  class="editorial-card editorial-card-frame tilt-card group relative overflow-hidden rounded-lg bg-burgundy-900 min-h-[265px] sm:min-h-[278px] cursor-pointer shadow-lg"
                  data-open-object="${item.id}"
                  role="button"
                  tabindex="0"
                  aria-label="${copy.title}"
                >
                  <img
                    src="${item.image}"
                    alt="${copy.title}"
                    loading="lazy"
                    class="editorial-card-img w-full h-full object-cover object-center"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25"></div>

                  <div class="absolute top-4 left-4">
                    <span class="inline-block px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-sm border border-gold-400/50 text-[9px] tracking-[0.16em] text-cream-100 uppercase font-medium">
                      ${copy.tag}
                    </span>
                  </div>

                  <div class="absolute inset-x-3.5 bottom-3.5 bg-cream-200/95 backdrop-blur-md px-4 py-3.5 rounded-lg shadow-md border-l-2 border-gold-500 transition-transform duration-300 group-hover:-translate-y-0.5">
                    <h3 class="font-display text-base sm:text-[17px] font-medium text-burgundy-800 leading-snug">
                      ${copy.title}
                    </h3>
                    <div class="mt-1.5 inline-flex items-center gap-1.5 text-[9px] tracking-[0.2em] font-semibold text-gold-600 uppercase">
                      <span>${viewBtnLabel}</span>
                      <span class="inline-flex items-center justify-center w-3.5 h-3.5 rounded-sm bg-burgundy-600/15 text-burgundy-700 text-[9px]">↗</span>
                    </div>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
      `;

      container.innerHTML = largeCardHTML + smallGridHTML;
      return;
    }

    // Filtered view: include matching items from across the archive so every filter shows rich results
    const extendedMatches = ALL_OBJECTS.filter((obj) => obj.filterTags.includes(currentBentoFilter));

    container.innerHTML = extendedMatches
      .map((item) => {
        const copy = item[lang];
        return `
          <div class="lg:col-span-4 sm:col-span-6 bento-filter-item">
            <article
              class="editorial-card editorial-card-frame tilt-card group relative overflow-hidden rounded-lg bg-burgundy-900 min-h-[340px] cursor-pointer shadow-xl"
              data-open-object="${item.id}"
              role="button"
              tabindex="0"
              aria-label="${copy.title}"
            >
              <img
                src="${item.image}"
                alt="${copy.title}"
                loading="lazy"
                class="editorial-card-img w-full h-full object-cover object-center absolute inset-0"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/25"></div>

              <div class="absolute top-4 left-4">
                <span class="inline-block px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm border border-gold-400/60 text-[9px] tracking-[0.18em] text-cream-100 uppercase font-medium">
                  ${copy.tag}
                </span>
              </div>

              <div class="absolute inset-x-4 bottom-4 bg-cream-200/95 backdrop-blur-md px-5 py-4 rounded-lg shadow-lg border-l-2 border-gold-500 transition-transform duration-300 group-hover:-translate-y-0.5">
                <h3 class="font-display text-lg font-medium text-burgundy-800 leading-snug">
                  ${copy.title}
                </h3>
                <p class="mt-1 text-xs text-burgundy-800/75 line-clamp-1">${copy.materials}</p>
                <div class="mt-2 inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] font-semibold text-gold-600 uppercase">
                  <span>${viewBtnLabel}</span>
                  <span>↗</span>
                </div>
              </div>
            </article>
          </div>
        `;
      })
      .join("");
  }

  // ==========================================================================
  // 5. LANGUAGE SWITCHER (VI Default / EN Manual Switch)
  // ==========================================================================
  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;

    const t = DATA.ui[lang];

    // Toggle active styling on VI / EN buttons
    const btnVi = document.getElementById("lang-btn-vi");
    const btnEn = document.getElementById("lang-btn-en");
    if (btnVi && btnEn) {
      if (lang === "vi") {
        btnVi.className = "text-[11px] tracking-[0.18em] font-semibold px-1.5 py-0.5 rounded-[8px] transition-colors text-gold-400";
        btnEn.className = "text-[11px] tracking-[0.18em] font-semibold px-1.5 py-0.5 rounded-[8px] transition-colors text-cream-200/60 hover:text-cream-100";
      } else {
        btnEn.className = "text-[11px] tracking-[0.18em] font-semibold px-1.5 py-0.5 rounded-[8px] transition-colors text-gold-400";
        btnVi.className = "text-[11px] tracking-[0.18em] font-semibold px-1.5 py-0.5 rounded-[8px] transition-colors text-cream-200/60 hover:text-cream-100";
      }
    }

    // Preloader
    setText("preloader-tagline", t.preloader.tagline);
    setText("preloader-sub", t.preloader.sub);
    setText("btn-skip-preloader", t.preloader.skip);

    // Header & Hero
    setText("ui-brand-title", t.brandTitle);
    setText("ui-brand-subtitle", t.brandSubtitle);
    setText("nav-history", t.nav.history);
    setText("nav-regions", t.nav.regions);
    setText("nav-structure", t.nav.structure);
    setText("nav-collection", t.nav.collection);
    const navVisitSpan = document.querySelector("#nav-visit span");
    if (navVisitSpan) {
      navVisitSpan.textContent = t.nav.visit;
    }

    setText("hero-eyebrow", t.hero.eyebrow);
    setText("hero-title", t.hero.title);
    setText("hero-description", t.hero.description);
    setText("hero-cta-text", t.hero.cta);
    setText("hero-dock-badge", t.hero.dockBadge);
    setText("hero-scroll-hint", t.hero.scrollHint);

    // Section 01 — Introduction
    setText("intro-num", t.intro.num);
    setText("intro-label", t.intro.label);
    setText("intro-title", t.intro.title);
    setText("intro-paragraph", t.intro.paragraph);
    setText("intro-font-tag", t.intro.fontTag);
    setText("intro-quote", t.intro.quote);
    setText("intro-folio", t.intro.folio);
    renderSpecs("intro-specs", t.intro.specs, false);

    // Section 02 — History
    setText("history-num", t.history.num);
    setText("history-label", t.history.label);
    setText("history-title", t.history.title);
    setText("history-subtitle", t.history.subtitle);
    setText("history-footnote", t.history.footnote);
    renderHistoryGrid(lang);

    // Section 03 — Gallery I
    setText("gallery1-num", t.gallery1.num);
    setText("gallery1-label", t.gallery1.label);
    setText("gallery1-title", t.gallery1.title);
    setText("gallery1-count", t.gallery1.countLabel);
    renderGalleryI(lang);

    // Section 04 — The North
    setText("north-num", t.north.num);
    setText("north-label", t.north.label);
    setText("north-tag", t.north.tag);
    setText("north-caption-title", t.north.captionTitle);
    setText("north-caption-sub", t.north.captionSub);
    setText("north-title", t.north.title);
    setText("north-description", t.north.description);
    setText("north-inspect-btn", t.north.inspectBtn);
    renderSpecs("north-specs", t.north.specs, false);

    // Section 05 — Central Vietnam
    setText("central-num", t.central.num);
    setText("central-label", t.central.label);
    setText("central-tag", t.central.tag);
    setText("central-caption-title", t.central.captionTitle);
    setText("central-caption-sub", t.central.captionSub);
    setText("central-title", t.central.title);
    setText("central-description", t.central.description);
    setText("central-inspect-btn", t.central.inspectBtn);
    renderSpecs("central-specs", t.central.specs, true);

    // Section 06 — The South
    setText("south-num", t.south.num);
    setText("south-label", t.south.label);
    setText("south-tag", t.south.tag);
    setText("south-image-index", t.south.imageIndex);
    setText("south-title", t.south.title);
    setText("south-description", t.south.description);
    setText("south-inspect-btn", t.south.inspectBtn);
    renderSpecs("south-specs", t.south.specs, false);

    // Section 07 — Anatomy of Dress
    setText("anatomy-num", t.anatomy.num);
    setText("anatomy-label", t.anatomy.label);
    setText("anatomy-title", t.anatomy.title);
    setText("anatomy-subtitle", t.anatomy.subtitle);
    renderAnatomyCards(lang);

    // Section 08 — Selected Collection
    setText("collection-num", t.collection.num);
    setText("collection-label", t.collection.label);
    setText("collection-title", t.collection.title);
    setText("collection-subtitle", t.collection.subtitle);
    setText("collection-view-all-text", t.collection.viewAllBtn);
    setText("bento-filter-all", t.collection.filters.all);
    setText("bento-filter-court", t.collection.filters.court);
    setText("bento-filter-north", t.collection.filters.north);
    setText("bento-filter-central", t.collection.filters.central);
    setText("bento-filter-south", t.collection.filters.south);
    renderCollectionBento(lang, currentBentoFilter);

    // Section 10 — CTA & Footer
    setText("footer-eyebrow", t.footer.eyebrow);
    setText("footer-title", t.footer.title);
    setText("footer-description", t.footer.description);
    setText("footer-btn-primary", t.footer.btnPrimary);
    setText("footer-btn-secondary", t.footer.btnSecondary);
    setText("footer-col1-text", t.footer.col1Text);
    setText("footer-explore-label", t.footer.exploreLabel);
    t.footer.exploreLinks.forEach((linkText, i) => {
      setText(`footer-link-${i}`, linkText);
    });
    setText("footer-visit-label", t.footer.visitLabel);
    setText("footer-address-1", t.footer.addressLine1);
    setText("footer-address-2", t.footer.addressLine2);
    setText("footer-hours-1", t.footer.hoursLine1);
    setText("footer-hours-2", t.footer.hoursLine2);
    setText("footer-newsletter-label", t.footer.newsletterLabel);
    setText("footer-newsletter-title", t.footer.newsletterTitle);
    const emailInput = document.getElementById("newsletter-email");
    if (emailInput) {
      emailInput.placeholder = t.footer.emailPlaceholder;
    }

    // Modal labels
    setText("modal-close-label", t.modal.close);
    setText("modal-label-period", t.modal.period);
    setText("modal-label-origin", t.modal.origin);
    setText("modal-label-materials", t.modal.materials);
    setText("modal-label-dimensions", t.modal.dimensions);
    setText("modal-label-curator", t.modal.curatorNote);
    setText("modal-prev-label", t.modal.prevBtn);
    setText("modal-next-label", t.modal.nextBtn);
    setText("catalog-modal-title", t.modal.catalogTitle);
    setText("catalog-modal-subtitle", t.modal.catalogSubtitle);
    setText("filter-btn-all", t.modal.filterAll);
    setText("filter-btn-court", t.modal.filterCourt);
    setText("filter-btn-north", t.modal.filterNorth);
    setText("filter-btn-central", t.modal.filterCentral);
    setText("filter-btn-south", t.modal.filterSouth);

    if (currentObjectId) {
      populateObjectModal(currentObjectId);
    }
    renderCatalogGrid(currentCatalogFilter);
  }

  // ==========================================================================
  // 6. INTERACTIVE OBJECT MODAL & FULL ARCHIVE CATALOG MODAL
  // ==========================================================================
  function populateObjectModal(objectId) {
    const found = ALL_OBJECTS.find((item) => item.id === objectId);
    if (!found) return;

    currentObjectId = found.id;
    const copy = found[currentLang];

    const imgEl = document.getElementById("modal-object-image");
    if (imgEl) {
      imgEl.src = found.image;
      imgEl.alt = copy.title;
    }
    setText("modal-object-tag", copy.tag);
    setText("modal-object-title", copy.title);
    setText("modal-object-period", copy.period);
    setText("modal-object-origin", copy.origin);
    setText("modal-object-materials", copy.materials);
    setText("modal-object-dimensions", copy.dimensions);
    setText("modal-object-note", copy.curatorNote);

    const specsContainer = document.getElementById("modal-object-specs");
    if (specsContainer) {
      if (Array.isArray(copy.specs) && copy.specs.length) {
        specsContainer.innerHTML = copy.specs
          .map(
            (s) => `
            <div>
              <div class="text-[9px] tracking-[0.18em] text-gold-600 uppercase font-semibold">${s.label}</div>
              <div class="mt-0.5 text-xs font-medium text-burgundy-900 leading-snug">${s.value}</div>
            </div>
          `
          )
          .join("");
        specsContainer.classList.remove("hidden");
      } else {
        specsContainer.classList.add("hidden");
      }
    }
  }

  function openObjectModal(objectId) {
    populateObjectModal(objectId);
    const dialog = document.getElementById("object-detail-dialog");
    if (dialog && typeof dialog.showModal === "function") {
      if (!dialog.open) {
        dialog.showModal();
      }
    }
  }

  function renderCatalogGrid(filter) {
    currentCatalogFilter = filter;
    const grid = document.getElementById("catalog-modal-grid");
    if (!grid) return;

    document.querySelectorAll("[data-catalog-filter]").forEach((btn) => {
      const f = btn.getAttribute("data-catalog-filter");
      if (f === filter) {
        btn.className = "px-4 py-1.5 text-xs font-semibold rounded-lg bg-burgundy-800 text-cream-200 transition-colors";
      } else {
        btn.className = "px-4 py-1.5 text-xs font-semibold rounded-lg border border-burgundy-600/35 text-burgundy-800 hover:bg-cream-300 transition-colors";
      }
    });

    const filtered =
      filter === "all"
        ? ALL_OBJECTS
        : ALL_OBJECTS.filter((obj) => obj.filterTags.includes(filter));

    const viewBtnLabel = DATA.ui[currentLang].collection.viewObjectBtn;

    grid.innerHTML = filtered
      .map((obj) => {
        const copy = obj[currentLang];
        return `
          <article
            class="editorial-card editorial-card-frame group cursor-pointer bg-cream-100 rounded-lg overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-all"
            data-catalog-select="${obj.id}"
            role="button"
            tabindex="0"
          >
            <div class="relative overflow-hidden aspect-[4/3] bg-burgundy-900">
              <img
                src="${obj.image}"
                alt="${copy.title}"
                loading="lazy"
                class="editorial-card-img w-full h-full object-cover object-center"
              />
              <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur-sm border border-gold-400/50 text-cream-100 text-[9px] tracking-[0.16em] uppercase">
                ${copy.tag}
              </span>
            </div>
            <div class="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h4 class="font-display text-base font-semibold text-burgundy-800 group-hover:text-burgundy-600">
                  ${copy.title}
                </h4>
                <p class="mt-1 text-xs text-burgundy-800/75 line-clamp-2">
                  ${copy.materials}
                </p>
              </div>
              <div class="mt-3 pt-2.5 border-t border-gold-500/30 flex items-center justify-between text-[10px] tracking-[0.18em] font-semibold text-gold-600 uppercase">
                <span>${viewBtnLabel}</span>
                <span>↗</span>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function openCatalogModal() {
    renderCatalogGrid("all");
    const dialog = document.getElementById("catalog-dialog");
    if (dialog && typeof dialog.showModal === "function" && !dialog.open) {
      dialog.showModal();
    }
  }

  // ==========================================================================
  // 7. SCROLL REVEAL & GLOBAL EVENT LISTENERS
  // ==========================================================================
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal-item");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  function initEvents() {
    // Language Switcher Buttons
    document.querySelectorAll("[data-lang-switch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetLang = btn.getAttribute("data-lang-switch");
        if (targetLang && targetLang !== currentLang) {
          applyLanguage(targetLang);
        }
      });
    });

    // Global Click Delegation
    document.addEventListener("click", (e) => {
      // 1. Section 08 Bento Quick Filter Buttons
      const bentoFilterBtn = e.target.closest("[data-bento-filter]");
      if (bentoFilterBtn) {
        const filterVal = bentoFilterBtn.getAttribute("data-bento-filter");
        renderCollectionBento(currentLang, filterVal);
        return;
      }

      // 2. Direct Object Card click
      const objTrigger = e.target.closest("[data-open-object]");
      if (objTrigger) {
        const objId = objTrigger.getAttribute("data-open-object");
        if (objId) {
          openObjectModal(objId);
          return;
        }
      }

      // 3. Regional Spotlight Image or Button click
      const spotTrigger = e.target.closest("[data-spotlight]");
      if (spotTrigger) {
        const regionKey = spotTrigger.getAttribute("data-spotlight");
        const spot = DATA.regionalSpotlights[regionKey];
        if (spot) {
          openObjectModal(spot.id);
          return;
        }
      }

      // 4. Catalog Item Selection inside Catalog Modal
      const catalogSelect = e.target.closest("[data-catalog-select]");
      if (catalogSelect) {
        const objId = catalogSelect.getAttribute("data-catalog-select");
        const catalogDialog = document.getElementById("catalog-dialog");
        if (catalogDialog && catalogDialog.open) {
          catalogDialog.close();
        }
        if (objId) {
          openObjectModal(objId);
          return;
        }
      }

      // 5. Catalog Filter Buttons
      const filterBtn = e.target.closest("[data-catalog-filter]");
      if (filterBtn) {
        const filterVal = filterBtn.getAttribute("data-catalog-filter");
        renderCatalogGrid(filterVal);
        return;
      }

      // 6. Close Dialog Button
      const closeBtn = e.target.closest("[data-close-dialog]");
      if (closeBtn) {
        const dialogId = closeBtn.getAttribute("data-close-dialog");
        const dialog = document.getElementById(dialogId);
        if (dialog && dialog.open) {
          dialog.close();
        }
      }
    });

    // Keyboard Enter/Space support on interactive cards
    document.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const objTrigger = e.target.closest("[data-open-object]");
        if (objTrigger) {
          e.preventDefault();
          openObjectModal(objTrigger.getAttribute("data-open-object"));
          return;
        }
        const spotTrigger = e.target.closest("[data-spotlight]");
        if (spotTrigger) {
          e.preventDefault();
          const regionKey = spotTrigger.getAttribute("data-spotlight");
          const spot = DATA.regionalSpotlights[regionKey];
          if (spot) openObjectModal(spot.id);
        }
      }
    });

    // Light dismiss on native <dialog> backdrop click
    document.querySelectorAll("dialog.archive-dialog").forEach((dialog) => {
      dialog.addEventListener("click", (e) => {
        const rect = dialog.getBoundingClientRect();
        const clickedInDialog =
          rect.top <= e.clientY &&
          e.clientY <= rect.top + rect.height &&
          rect.left <= e.clientX &&
          e.clientX <= rect.left + rect.width;
        if (!clickedInDialog) {
          dialog.close();
        }
      });
    });

    // Previous / Next Object navigation inside Object Detail Modal
    const prevBtn = document.getElementById("modal-prev-object");
    const nextBtn = document.getElementById("modal-next-object");

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        const idx = ALL_OBJECTS.findIndex((o) => o.id === currentObjectId);
        const prevIdx = (idx - 1 + ALL_OBJECTS.length) % ALL_OBJECTS.length;
        populateObjectModal(ALL_OBJECTS[prevIdx].id);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        const idx = ALL_OBJECTS.findIndex((o) => o.id === currentObjectId);
        const nextIdx = (idx + 1) % ALL_OBJECTS.length;
        populateObjectModal(ALL_OBJECTS[nextIdx].id);
      });
    }

    // "View All Objects" & "Explore the Digital Archive" buttons
    const viewAllBtn = document.getElementById("btn-view-all-objects");
    const exploreArchiveBtn = document.getElementById("btn-explore-archive");
    const planVisitBtn = document.getElementById("btn-plan-visit");

    if (viewAllBtn) {
      viewAllBtn.addEventListener("click", openCatalogModal);
    }
    if (exploreArchiveBtn) {
      exploreArchiveBtn.addEventListener("click", openCatalogModal);
    }
    if (planVisitBtn) {
      planVisitBtn.addEventListener("click", () => {
        const visitSection = document.getElementById("footer-visit-label");
        if (visitSection) {
          visitSection.scrollIntoView({ behavior: "smooth" });
        }
      });
    }

    // Newsletter Subscription Form
    const form = document.getElementById("newsletter-form");
    const feedback = document.getElementById("newsletter-feedback");
    if (form && feedback) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        feedback.textContent = DATA.ui[currentLang].footer.subscribedMsg;
        feedback.classList.remove("hidden");
        form.reset();
      });
    }
  }

  // Initialize on DOMContentLoaded
  document.addEventListener("DOMContentLoaded", () => {
    applyLanguage("vi"); // Vietnamese as default
    initPreloader();
    initScrollAndHeaderSpy();
    initHeroParallax();
    initSubtle3DTilt();
    initEvents();
    initScrollReveal();
  });
})();
