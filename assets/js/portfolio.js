(() => {
  const bar = document.querySelector('.mast');
  const menu = bar.querySelector('.toggle');
  const links = [...bar.querySelectorAll('nav a')];
  const sections = links.map(link => document.querySelector(link.hash));

  function setMenu(open) {
    bar.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '목차 닫기' : '목차 열기');
  }

  menu.addEventListener('click', () => setMenu(!bar.classList.contains('is-open')));
  document.addEventListener('click', event => {
    if (!bar.contains(event.target) || event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!bar.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && bar.classList.contains('is-open')) {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(max-width: 1040px)').addEventListener('change', () => setMenu(false));

  let current = -1;
  function markSection() {
    const cutoff = bar.offsetHeight + 55;
    let index = sections.length - 1;
    if (innerHeight + scrollY < document.documentElement.scrollHeight - 3) {
      while (index >= 0 && sections[index].getBoundingClientRect().top > cutoff) index--;
    }
    if (index === current) return;
    links[current]?.removeAttribute('aria-current');
    links[index]?.setAttribute('aria-current', 'location');
    current = index;
  }

  window.addEventListener('scroll', markSection, { passive: true });
  window.addEventListener('resize', markSection);
  markSection();

  const chips = document.querySelectorAll('[data-vendor-filter]');
  const groups = document.querySelectorAll('[data-vuln-group]');
  const cards = document.querySelectorAll('[data-vendor]');
  function filter(vendor) {
    chips.forEach(chip => chip.setAttribute('aria-pressed', String(chip.dataset.vendorFilter === vendor)));
    cards.forEach(card => {
      card.hidden = vendor !== 'all' && card.dataset.vendor !== vendor;
    });
    groups.forEach(group => {
      const count = group.querySelectorAll('[data-vendor]:not([hidden])').length;
      group.hidden = !count;
      group.querySelector('.vuln-group-title span').textContent = count;
    });
    markSection();
  }

  chips.forEach(chip => chip.addEventListener('click', () => filter(chip.dataset.vendorFilter)));

  // Reveal both groups before the browser resolves a filtered-out anchor.
  const targets = Array.from(groups, group => '#' + group.id);
  document.querySelectorAll('.metrics a').forEach(link => {
    if (targets.includes(link.hash)) link.addEventListener('click', () => filter('all'));
  });
  window.addEventListener('hashchange', () => {
    if (!targets.includes(location.hash)) return;
    const target = document.querySelector(location.hash);
    if (target.hidden) {
      filter('all');
      target.scrollIntoView();
    }
  });

  // Print the entire resume and restore the reader's exact view on return.
  let saved;
  window.addEventListener('beforeprint', () => {
    if (saved) return;
    saved = {
      closed: document.querySelectorAll('details:not([open])'),
      vendor: document.querySelector('.vendor-chip[aria-pressed="true"]').dataset.vendorFilter
    };
    filter('all');
    saved.closed.forEach(item => { item.open = true; });
  });
  window.addEventListener('afterprint', () => {
    if (!saved) return;
    saved.closed.forEach(item => { item.open = false; });
    filter(saved.vendor);
    saved = null;
  });
  document.querySelector('.pdf').addEventListener('click', () => {
    setMenu(false);
    window.print();
  });
})();
