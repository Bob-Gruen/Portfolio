(function () {
  // Mobile sidebar toggle
  const toggleBtn = document.querySelector('[data-menu-toggle]');
  const sidebar = document.querySelector('[data-sidebar]');
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = sidebar.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('click', (e) => {
      if (
        sidebar.classList.contains('open') &&
        !sidebar.contains(e.target) &&
        !toggleBtn.contains(e.target)
      ) {
        sidebar.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Roster search filter
  const searchInput = document.querySelector('[data-roster-search]');
  const rosterCards = document.querySelectorAll('[data-roster-card]');
  const emptyNotice = document.querySelector('[data-roster-empty]');
  if (searchInput && rosterCards.length > 0) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      let visibleCount = 0;
      rosterCards.forEach((card) => {
        const text = card.textContent.toLowerCase();
        const match = !q || text.includes(q);
        card.style.display = match ? '' : 'none';
        if (match) visibleCount += 1;
      });
      if (emptyNotice) {
        emptyNotice.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    });
  }

  // Photo gallery & clip lightbox
  const lightbox = document.querySelector('[data-lightbox]');
  const lightboxImg = document.querySelector('[data-lightbox-img]');
  const lightboxCaption = document.querySelector('[data-lightbox-caption]');
  const lightboxCounter = document.querySelector('[data-lightbox-counter]');
  const prevBtn = document.querySelector('[data-lightbox-prev]');
  const nextBtn = document.querySelector('[data-lightbox-next]');
  const closeBtn = document.querySelector('[data-lightbox-close]');
  const triggers = Array.from(document.querySelectorAll('[data-gallery-item]'));

  if (lightbox && lightboxImg && triggers.length > 0) {
    let currentIndex = 0;

    function showItem(index) {
      currentIndex = (index + triggers.length) % triggers.length;
      const el = triggers[currentIndex];
      lightboxImg.src = el.getAttribute('data-full-src') || '';
      lightboxImg.alt = el.getAttribute('data-caption') || '';
      if (lightboxCaption) {
        lightboxCaption.textContent = el.getAttribute('data-caption') || '';
      }
      if (lightboxCounter) {
        lightboxCounter.textContent = `${currentIndex + 1} / ${triggers.length}`;
      }
      if (prevBtn && nextBtn) {
        const multi = triggers.length > 1;
        prevBtn.style.display = multi ? '' : 'none';
        nextBtn.style.display = multi ? '' : 'none';
      }
    }

    function openLightbox(index) {
      showItem(index);
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
    }

    triggers.forEach((el, idx) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openLightbox(idx);
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', () => showItem(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showItem(currentIndex + 1));
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft' && triggers.length > 1) showItem(currentIndex - 1);
      if (e.key === 'ArrowRight' && triggers.length > 1) showItem(currentIndex + 1);
    });
  }
})();
