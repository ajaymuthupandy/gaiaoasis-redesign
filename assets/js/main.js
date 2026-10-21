(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: hairline once the page has scrolled */
  const header = document.querySelector('[data-header]');
  if (header) {
    // Hairline once scrolled; slide out of the way while reading down, back on any scroll up
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 8);
      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;
      if (document.body.classList.contains('menu-open') || y < 160) header.classList.remove('is-hidden');
      else if (goingDown) header.classList.add('is-hidden');
      else if (goingUp) header.classList.remove('is-hidden');
      if (goingDown || goingUp) lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    // Keyboard users always see the header when focus moves into it
    header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  }

  /* End of page: the last section + footer fill the viewport exactly, so no
     sliver of the previous section shows above them when scrolled to the bottom */
  const footer = document.querySelector('.site-footer');
  const lastSection = document.querySelector('main > :last-child');
  if (footer && lastSection) {
    const fit = () => {
      document.documentElement.style.setProperty('--footer-h', `${footer.offsetHeight}px`);
    };
    fit();
    lastSection.classList.add('fills-end');
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(footer);
    window.addEventListener('resize', fit, { passive: true });
  }

  /* Full-site menu */
  const menu = document.getElementById('site-menu');
  const openBtn = document.querySelector('[data-menu-open]');
  if (menu && openBtn) {
    const closeBtn = menu.querySelector('[data-menu-close]');
    const focusables = () => [...menu.querySelectorAll('a[href], button:not([disabled])')];

    // The panel stays rendered; CSS animates opacity/visibility on .is-open,
    // and inert keeps it out of the tab order and accessibility tree while closed.
    const open = () => {
      menu.inert = false;
      menu.classList.add('is-open');
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
      menu.scrollTop = 0;
      closeBtn.focus({ preventScroll: true });
    };
    const close = () => {
      menu.classList.remove('is-open');
      menu.inert = true;
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
      openBtn.focus({ preventScroll: true });
    };

    openBtn.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    // A click on the dimmed page below the panel closes it
    document.addEventListener('click', (e) => {
      if (menu.classList.contains('is-open') && !menu.contains(e.target) && !openBtn.contains(e.target)) close();
    });
    // In-page anchors inside the menu should close it
    menu.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="#"]');
      if (a && a.pathname === location.pathname) close();
    });
  }

  /* Scroll reveal: opacity/transform only, so document flow never changes */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length && 'IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    revealEls.forEach((el) => io.observe(el));
    // Never leave content invisible: at the end of the page, show everything
    const atBottom = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        revealEls.forEach((el) => el.classList.add('is-in'));
        window.removeEventListener('scroll', atBottom);
      }
    };
    window.addEventListener('scroll', atBottom, { passive: true });
    atBottom();
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* Activities index: preview image follows the hovered / focused item */
  document.querySelectorAll('[data-activity-index]').forEach((index) => {
    const imgs = index.querySelectorAll('[data-preview]');
    const links = index.querySelectorAll('[data-preview-key]');
    const show = (key) => {
      imgs.forEach((img) => img.classList.toggle('is-active', img.dataset.preview === key));
      links.forEach((a) => a.classList.toggle('is-active', a.dataset.previewKey === key));
    };
    links.forEach((a) => {
      a.addEventListener('mouseenter', () => show(a.dataset.previewKey));
      a.addEventListener('focus', () => show(a.dataset.previewKey));
    });
  });

  /* Photo tour lightbox */
  const box = document.querySelector('[data-lightbox]');
  if (box && typeof box.showModal === 'function') {
    const boxImg = box.querySelector('[data-lightbox-img]');
    const count = box.querySelector('[data-lightbox-count]');
    let items = [];
    let i = 0;

    const render = () => {
      const a = items[i];
      const thumb = a.querySelector('img');
      boxImg.src = a.href;
      boxImg.alt = thumb ? thumb.alt : '';
      count.textContent = `${i + 1} / ${items.length}`;
    };
    const step = (d) => { i = (i + d + items.length) % items.length; render(); };

    document.querySelectorAll('[data-gallery]').forEach((gallery) => {
      const links = [...gallery.querySelectorAll('a')];
      links.forEach((a, n) => a.addEventListener('click', (e) => {
        e.preventDefault();
        items = links;
        i = n;
        render();
        box.showModal();
      }));
    });

    box.querySelector('[data-lightbox-close]').addEventListener('click', () => box.close());
    box.querySelector('[data-lightbox-prev]').addEventListener('click', () => step(-1));
    box.querySelector('[data-lightbox-next]').addEventListener('click', () => step(1));
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  }
})();
