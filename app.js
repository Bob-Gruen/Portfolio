(function () {
  const PAGE_SIZE = 10;
  const movies = Array.isArray(window.MOVIES_DATA) ? window.MOVIES_DATA : [];

  const state = {
    search: "",
    watchedFilter: "all",
    sortBy: "default",
    currentPage: 1,
  };

  const els = {
    grid: document.getElementById("movieGrid"),
    paginationTop: document.getElementById("paginationTop"),
    paginationBottom: document.getElementById("paginationBottom"),
    resultsSummary: document.getElementById("resultsSummary"),
    searchInput: document.getElementById("searchInput"),
    watchedFilter: document.getElementById("watchedFilter"),
    sortSelect: document.getElementById("sortSelect"),
    totalCount: document.getElementById("statTotal"),
    watchedCount: document.getElementById("statWatched"),
    avgRating: document.getElementById("statAvg"),
  };

  function computeStats() {
    const total = movies.length;
    const watched = movies.filter((m) => m.watched === "Yes").length;
    const numericRatings = movies
      .map((m) => parseFloat(m.rating))
      .filter((n) => !Number.isNaN(n));
    const avg =
      numericRatings.length > 0
        ? (numericRatings.reduce((a, b) => a + b, 0) / numericRatings.length).toFixed(2)
        : "—";

    if (els.totalCount) els.totalCount.textContent = total;
    if (els.watchedCount) els.watchedCount.textContent = watched;
    if (els.avgRating) els.avgRating.textContent = `${avg} / 5`;
  }

  function getFilteredMovies() {
    const q = state.search.trim().toLowerCase();
    let list = movies.filter((m) => {
      if (state.watchedFilter === "yes" && m.watched !== "Yes") return false;
      if (state.watchedFilter === "no" && m.watched === "Yes") return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        (m.actors || "").toLowerCase().includes(q) ||
        (m.description || "").toLowerCase().includes(q) ||
        String(m.year).includes(q)
      );
    });

    if (state.sortBy === "rating-desc") {
      list = [...list].sort((a, b) => {
        const ra = parseFloat(a.rating) || 0;
        const rb = parseFloat(b.rating) || 0;
        return rb - ra || b.year - a.year;
      });
    } else if (state.sortBy === "year-asc") {
      list = [...list].sort((a, b) => a.year - b.year);
    } else if (state.sortBy === "title-asc") {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }

    return list;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderRatingBadge(rating) {
    if (!rating) {
      return `<span class="badge badge-rating">Unrated</span>`;
    }
    if (String(rating).toLowerCase() === "forgot") {
      return `<span class="badge badge-rating">★ Forgot Rating</span>`;
    }
    return `<span class="badge badge-rating">★ ${escapeHtml(rating)} / 5</span>`;
  }

  function renderWatchedBadge(watched) {
    if (watched === "Yes") {
      return `<span class="badge badge-watched-yes">✓ Watched</span>`;
    }
    if (watched === "No") {
      return `<span class="badge badge-watched-no">Watchlist</span>`;
    }
    return `<span class="badge badge-watched-other">${escapeHtml(watched)}</span>`;
  }

  function createFallbackSvg(title) {
    return `
      <div class="movie-cover-fallback">
        <svg width="42" height="42" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" stroke="#d4af37" stroke-width="2" stroke-opacity="0.7"/>
          <path d="M18 46L46 18M24 18L46 40" stroke="#c81e2b" stroke-width="3" stroke-linecap="round"/>
          <circle cx="32" cy="32" r="6" fill="#d4af37" fill-opacity="0.85"/>
        </svg>
        <span>${escapeHtml(title)}</span>
      </div>
    `;
  }

  function renderMovies() {
    const filtered = getFilteredMovies();
    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
    if (state.currentPage > totalPages) state.currentPage = totalPages;

    const startIdx = (state.currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    if (totalItems === 0) {
      els.resultsSummary.innerHTML = `No movies matched your filter.`;
      els.grid.innerHTML = `
        <div class="empty-state">
          <h3>No samurai titles found</h3>
          <p>Try clearing your search or changing the watched filter.</p>
        </div>
      `;
    } else {
      const endIdx = Math.min(startIdx + PAGE_SIZE, totalItems);
      els.resultsSummary.innerHTML = `Showing <strong>${startIdx + 1}–${endIdx}</strong> of <strong>${totalItems}</strong> titles &middot; Page <strong>${state.currentPage}</strong> of <strong>${totalPages}</strong>`;

      els.grid.innerHTML = pageItems
        .map((m, idx) => {
          const rank = startIdx + idx + 1;
          const coverHtml = m.image
            ? `<img class="movie-cover" src="${escapeHtml(m.image)}" alt="${escapeHtml(m.title)} cover" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
               <div class="movie-cover-fallback" style="display:none;">${createFallbackSvg(m.title).replace('<div class="movie-cover-fallback">', '').replace(/<\/div>\s*$/, '')}</div>`
            : createFallbackSvg(m.title);

          return `
            <article class="movie-card">
              <div class="movie-cover-wrap">
                ${coverHtml}
                <span class="movie-rank">#${rank}</span>
              </div>
              <div class="movie-body">
                <div class="movie-header">
                  <h3 class="movie-title">${escapeHtml(m.title)}</h3>
                  <span class="movie-year">${escapeHtml(m.year)}</span>
                </div>
                <div class="movie-badges">
                  ${renderRatingBadge(m.rating)}
                  ${renderWatchedBadge(m.watched)}
                </div>
                <p class="movie-desc">${escapeHtml(m.description)}</p>
                <div class="movie-actors">
                  <strong>Starring:</strong> ${escapeHtml(m.actors)}
                </div>
              </div>
            </article>
          `;
        })
        .join("");
    }

    renderPagination(els.paginationTop, totalPages);
    renderPagination(els.paginationBottom, totalPages);
  }

  function buildPageNumbers(current, total) {
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages = [1];
    if (current > 3) pages.push("...");
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    for (let p = start; p <= end; p++) pages.push(p);
    if (current < total - 2) pages.push("...");
    pages.push(total);
    return pages;
  }

  function renderPagination(container, totalPages) {
    if (!container) return;
    if (totalPages <= 1) {
      container.innerHTML = "";
      return;
    }

    const pages = buildPageNumbers(state.currentPage, totalPages);
    let html = `<button class="page-btn" data-page="${state.currentPage - 1}" ${state.currentPage === 1 ? "disabled" : ""}>← Prev</button>`;

    pages.forEach((p) => {
      if (p === "...") {
        html += `<span class="page-ellipsis">…</span>`;
      } else {
        html += `<button class="page-btn ${p === state.currentPage ? "active" : ""}" data-page="${p}">${p}</button>`;
      }
    });

    html += `<button class="page-btn" data-page="${state.currentPage + 1}" ${state.currentPage === totalPages ? "disabled" : ""}>Next →</button>`;
    container.innerHTML = html;

    container.querySelectorAll("button[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = parseInt(btn.getAttribute("data-page"), 10);
        if (!Number.isNaN(next) && next >= 1 && next <= totalPages && next !== state.currentPage) {
          state.currentPage = next;
          renderMovies();
          const controls = document.querySelector(".controls-bar");
          if (controls) controls.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  function bindEvents() {
    if (els.searchInput) {
      els.searchInput.addEventListener("input", (e) => {
        state.search = e.target.value;
        state.currentPage = 1;
        renderMovies();
      });
    }
    if (els.watchedFilter) {
      els.watchedFilter.addEventListener("change", (e) => {
        state.watchedFilter = e.target.value;
        state.currentPage = 1;
        renderMovies();
      });
    }
    if (els.sortSelect) {
      els.sortSelect.addEventListener("change", (e) => {
        state.sortBy = e.target.value;
        state.currentPage = 1;
        renderMovies();
      });
    }
  }

  computeStats();
  bindEvents();
  renderMovies();
})();
