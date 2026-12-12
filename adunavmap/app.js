/**
 * AduNavMap Application Controller
 * Handles SPA hash navigation, Mappedin iframe lifecycle & fullscreen toggle,
 * campus building directory filtering, user guide search, and safe image fallbacks.
 */
document.addEventListener("DOMContentLoaded", () => {
  const MAPPEDIN_BASE_URL =
    "https://app.mappedin.com/map/671b493160bdf0000b4edfd8?floor=m_1c5a25a6cbbe76a9";

  // Campus landmarks
  const CAMPUS_BUILDINGS = [
    {
      code: "SV",
      name: "SV Building",
      fullName: "St. Vincent Building",
      category: "Academic & Administrative"
    },
    {
      code: "ST",
      name: "ST Building",
      fullName: "St. Theresa Building",
      category: "Academic Classrooms & Labs"
    },
    {
      code: "OZ",
      name: "OZ Building",
      fullName: "Ozanam Building",
      category: "Academic & Student Services"
    },
    {
      code: "CT",
      name: "CT Building",
      fullName: "Cardinal Santos / CT Building",
      category: "Academic & Laboratories"
    },
    {
      code: "CS",
      name: "CS Building",
      fullName: "Carlos P. Romulo / CS Building",
      category: "Academic & Computing"
    },
    {
      code: "FRC",
      name: "FRC Building",
      fullName: "Father Rosenberger / FRC Building",
      category: "Academic & Offices"
    },
    {
      code: "JP",
      name: "JP Grounds",
      fullName: "John Paul Grounds",
      category: "Open Campus Grounds & Events"
    },
    {
      code: "THEATER",
      name: "AdU Theater",
      fullName: "Adamson University Theater",
      category: "Performing Arts & Events Venue"
    }
  ];

  // DOM References
  const views = document.querySelectorAll(".app-view");
  const navLinks = document.querySelectorAll("[data-route]");
  const navbarCollapse = document.getElementById("mainNav");
  const mapIframe = document.getElementById("mappedin-iframe");
  const mapOverlay = document.getElementById("map-loading-overlay");
  const mapStatusDot = document.getElementById("map-status-dot");
  const mapStatusText = document.getElementById("map-status-text");
  const mapCardContainer = document.getElementById("map-card-container");
  const btnToggleFullscreen = document.getElementById("btn-toggle-fullscreen");
  const btnExitFullscreen = document.getElementById("btn-exit-fullscreen");
  const btnReloadMap = document.getElementById("btn-reload-map");

  // Set dynamic copyright year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ========================================================================
     1. Safe Image Fallbacks (If local Photos/* assets are missing)
     ======================================================================== */
  document.querySelectorAll("img[data-fallback]").forEach((img) => {
    img.addEventListener("error", () => {
      const type = img.getAttribute("data-fallback");
      if (type === "logo") {
        const wrapper = img.parentElement;
        if (wrapper) {
          wrapper.innerHTML = `
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2L4 5.5V11.5C4 16.8 7.4 21.6 12 23C16.6 21.6 20 16.8 20 11.5V5.5L12 2Z" fill="#04387d" stroke="#f2b705" stroke-width="1.8"/>
              <text x="12" y="15" text-anchor="middle" fill="#ffffff" font-size="8" font-weight="bold" font-family="sans-serif">AdU</text>
            </svg>`;
        }
      } else if (type === "guide") {
        const label = img.getAttribute("data-fallback-label") || "Map Feature Preview";
        const placeholder = document.createElement("div");
        placeholder.className = "text-center text-adu-navy p-3";
        placeholder.innerHTML = `
          <i class="bi bi-map fs-2 text-adu-gold d-block mb-1" aria-hidden="true"></i>
          <span class="small fw-semibold d-block">${label}</span>
          <span class="text-muted" style="font-size: 0.75rem;">Available inside Mappedin viewer</span>
        `;
        img.replaceWith(placeholder);
      }
    });
  });

  /* ========================================================================
     2. Single-Page Route Navigation
     ======================================================================== */
  function navigateTo(routeName) {
    const validRoutes = ["home", "map", "about", "guide"];
    const targetRoute = validRoutes.includes(routeName) ? routeName : "home";

    views.forEach((section) => {
      section.classList.toggle("active", section.id === `view-${targetRoute}`);
    });

    // Update active state on main navbar links
    document.querySelectorAll(".adu-navbar .nav-link[data-route]").forEach((link) => {
      link.classList.toggle("active", link.getAttribute("data-route") === targetRoute);
    });

    // Collapse mobile menu if open
    if (navbarCollapse && navbarCollapse.classList.contains("show") && window.bootstrap) {
      const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navbarCollapse);
      bsCollapse.hide();
    }

    // Update URL hash without jumping scroll position
    if (window.location.hash !== `#${targetRoute}`) {
      history.replaceState(null, "", `#${targetRoute}`);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navLinks.forEach((el) => {
    el.addEventListener("click", (e) => {
      const route = el.getAttribute("data-route");
      if (route) {
        e.preventDefault();
        navigateTo(route);
      }
    });
  });

  window.addEventListener("hashchange", () => {
    const hashRoute = window.location.hash.replace("#", "").trim();
    if (hashRoute) {
      navigateTo(hashRoute);
    }
  });

  // Initial route check
  const initialHash = window.location.hash.replace("#", "").trim();
  if (initialHash) {
    navigateTo(initialHash);
  }

  /* ========================================================================
     3. Interactive Map Lifecycle & Full-Screen Mode
     ======================================================================== */
  if (mapIframe && mapOverlay) {
    mapIframe.addEventListener("load", () => {
      mapOverlay.classList.add("hidden");
      if (mapStatusDot) mapStatusDot.classList.add("ready");
      if (mapStatusText) mapStatusText.textContent = "Mappedin 2.5D Campus Map Active";
    });

    // Fallback timeout in case iframe load event is delayed
    setTimeout(() => {
      mapOverlay.classList.add("hidden");
      if (mapStatusDot) mapStatusDot.classList.add("ready");
    }, 3500);
  }

  if (btnReloadMap && mapIframe) {
    btnReloadMap.addEventListener("click", () => {
      if (mapOverlay) mapOverlay.classList.remove("hidden");
      if (mapStatusDot) mapStatusDot.classList.remove("ready");
      if (mapStatusText) mapStatusText.textContent = "Reloading Mappedin 2.5D Map...";
      mapIframe.src = MAPPEDIN_BASE_URL;
    });
  }

  function setExpandedMap(expand) {
    if (!mapCardContainer) return;
    mapCardContainer.classList.toggle("is-expanded", expand);
    document.body.style.overflow = expand ? "hidden" : "";

    if (btnToggleFullscreen) {
      btnToggleFullscreen.setAttribute("aria-pressed", String(expand));
      btnToggleFullscreen.innerHTML = expand
        ? '<i class="bi bi-fullscreen-exit me-1" aria-hidden="true"></i><span>Exit Full Map</span>'
        : '<i class="bi bi-arrows-fullscreen me-1" aria-hidden="true"></i><span>Expand Full Map</span>';
    }

    if (btnExitFullscreen) {
      btnExitFullscreen.classList.toggle("d-none", !expand);
    }
  }

  if (btnToggleFullscreen) {
    btnToggleFullscreen.addEventListener("click", () => {
      const isCurrentlyExpanded = mapCardContainer.classList.contains("is-expanded");
      setExpandedMap(!isCurrentlyExpanded);
    });
  }

  if (btnExitFullscreen) {
    btnExitFullscreen.addEventListener("click", () => setExpandedMap(false));
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mapCardContainer && mapCardContainer.classList.contains("is-expanded")) {
      setExpandedMap(false);
    }
  });

  /* ========================================================================
     4. Populate & Filter Campus Buildings Directory
     ======================================================================== */
  const homeQuickContainer = document.getElementById("home-quick-buildings");
  const directoryList = document.getElementById("building-directory-list");
  const buildingFilterInput = document.getElementById("building-filter-input");
  const buildingEmptyState = document.getElementById("building-empty-state");

  if (homeQuickContainer) {
    homeQuickContainer.innerHTML = CAMPUS_BUILDINGS.map(
      (b) => `
      <div class="col-6">
        <button type="button" class="btn quick-building-btn w-100 d-flex align-items-center justify-content-between" data-select-building="${b.name}">
          <span><i class="bi bi-geo-alt text-adu-gold me-1" aria-hidden="true"></i>${b.name}</span>
          <i class="bi bi-arrow-up-right small opacity-75" aria-hidden="true"></i>
        </button>
      </div>`
    ).join("");

    homeQuickContainer.querySelectorAll("[data-select-building]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bName = btn.getAttribute("data-select-building");
        navigateTo("map");
        highlightDirectoryItem(bName);
      });
    });
  }

  function renderDirectory(filterText = "") {
    if (!directoryList) return;
    const query = filterText.trim().toLowerCase();
    const filtered = CAMPUS_BUILDINGS.filter(
      (b) =>
        b.name.toLowerCase().includes(query) ||
        b.fullName.toLowerCase().includes(query) ||
        b.category.toLowerCase().includes(query)
    );

    directoryList.innerHTML = filtered
      .map(
        (b) => `
        <li class="list-group-item directory-item d-flex justify-content-between align-items-start py-2 px-3" data-building-name="${b.name}">
          <div class="ms-2 me-auto">
            <div class="fw-bold text-adu-navy">${b.name}</div>
            <div class="small text-muted">${b.fullName} &bull; ${b.category}</div>
          </div>
          <span class="badge bg-adu-gold-soft text-adu-navy rounded-pill align-self-center">${b.code}</span>
        </li>`
      )
      .join("");

    if (buildingEmptyState) {
      buildingEmptyState.classList.toggle("d-none", filtered.length > 0);
    }

    directoryList.querySelectorAll(".directory-item").forEach((item) => {
      item.addEventListener("click", () => {
        const name = item.getAttribute("data-building-name");
        highlightDirectoryItem(name);
      });
    });
  }

  function highlightDirectoryItem(buildingName) {
    if (!directoryList) return;
    directoryList.querySelectorAll(".directory-item").forEach((el) => {
      const isMatch = el.getAttribute("data-building-name") === buildingName;
      el.classList.toggle("selected", isMatch);
      if (isMatch) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
    if (mapStatusText) {
      mapStatusText.textContent = `Selected Landmark: ${buildingName} — Use the map search bar to route`;
    }
  }

  renderDirectory();

  if (buildingFilterInput) {
    buildingFilterInput.addEventListener("input", (e) => {
      renderDirectory(e.target.value);
    });
  }

  /* ========================================================================
     5. User Guide Search Filter & Copy-to-Clipboard Helper
     ======================================================================== */
  const guideSearchInput = document.getElementById("guide-search-input");
  const guideStepItems = document.querySelectorAll(".guide-step-item");
  const guideEmptyState = document.getElementById("guide-empty-state");

  if (guideSearchInput) {
    guideSearchInput.addEventListener("input", (e) => {
      const term = e.target.value.trim().toLowerCase();
      let visibleCount = 0;

      // Ensure Guide tab is visible while searching
      const howToTabBtn = document.getElementById("tab-howto");
      if (howToTabBtn && window.bootstrap) {
        bootstrap.Tab.getOrCreateInstance(howToTabBtn).show();
      }

      guideStepItems.forEach((card) => {
        const text = (card.textContent + " " + (card.getAttribute("data-keywords") || "")).toLowerCase();
        const match = text.includes(term);
        card.classList.toggle("d-none", !match);
        if (match) visibleCount++;
      });

      if (guideEmptyState) {
        guideEmptyState.classList.toggle("d-none", visibleCount > 0);
      }
    });
  }

  // Copy Admin Email Buttons
  const copyToastEl = document.getElementById("copyToast");
  const copyToastMsg = document.getElementById("copyToastMessage");

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const textToCopy = btn.getAttribute("data-copy");
      if (!textToCopy) return;

      try {
        await navigator.clipboard.writeText(textToCopy);
        if (copyToastEl && copyToastMsg && window.bootstrap) {
          copyToastMsg.textContent = `Copied: ${textToCopy}`;
          bootstrap.Toast.getOrCreateInstance(copyToastEl).show();
        }
      } catch {
        // Fallback if clipboard permission is restricted
        window.prompt("Copy administrator email:", textToCopy);
      }
    });
  });
});