const nav = document.getElementById('site-nav');
const menu = document.querySelector('.menu-toggle');
const mobileCta = document.querySelector('.mobile-cta');
const heroButton = document.querySelector('.hero-cta');
const booking = document.getElementById('booking');
const closingCta = document.querySelector('.invitation-cta');
const header = document.querySelector('.site-header');
const compact = window.matchMedia('(max-width: 1000px)');
const sessions = [...document.querySelectorAll('.session')];
const scheduleDays = [...document.querySelectorAll('.day-row')];
const scheduleList = document.getElementById('schedule-list');
const performerFilter = document.getElementById('schedule-performer');
const filterResult = document.querySelector('.schedule-results');
const flyer = document.getElementById('flyer');
const flyerDialog = document.querySelector('.flyer-dialog');

if (typeof flyerDialog?.showModal === 'function') {
  const links = [...flyer.querySelectorAll('[data-flyer-open]')];
  const sides = [...flyerDialog.querySelectorAll('[data-flyer-side]')];
  const image = flyerDialog.querySelector('img');
  const imageFile = flyerDialog.querySelector('a');

  function showFlyerSide(link) {
    const preview = link.querySelector('img');
    image.alt = preview.alt;
    image.setAttribute('width', preview.getAttribute('width'));
    image.setAttribute('height', preview.getAttribute('height'));
    image.src = preview.src;
    imageFile.href = link.href;
    for (const side of sides) {
      side.setAttribute('aria-pressed', String(side.dataset.flyerSide === link.dataset.flyerOpen));
    }
  }

  for (const link of links) {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showFlyerSide(link);
      flyerDialog.showModal();
    });
  }
  for (const side of sides) {
    side.addEventListener('click', () => {
      showFlyerSide(links.find((link) => link.dataset.flyerOpen === side.dataset.flyerSide));
    });
  }
  flyerDialog.addEventListener('click', (event) => {
    if (event.target === flyerDialog) flyerDialog.close();
  });
}

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
}

menu.parentElement.classList.add('has-menu');
menu.hidden = false;
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
function closeMenuOutside(event) {
  if (menu.getAttribute('aria-expanded') === 'true' &&
      !menu.contains(event.target) && !nav.contains(event.target)) {
    toggleMenu(false);
  }
}
document.addEventListener('click', closeMenuOutside);
document.addEventListener('focusin', closeMenuOutside);
compact.addEventListener('change', () => toggleMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});

function focusSection(section) {
  const heading = section.matches('#booking') ? section : section.querySelector('h2') ?? section;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

nav.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || menu.getAttribute('aria-expanded') !== 'true') return;
  toggleMenu(false);
  const section = document.getElementById(link.hash.slice(1));
  if (section) focusSection(section);
});

function selectedPerformerCard({ name, role, portrait }) {
  const card = document.createElement('div');
  card.className = 'session-selection';
  if (portrait) {
    const image = new Image(42, 42);
    image.alt = '';
    image.src = portrait;
    card.append(image);
  }
  const caption = document.createElement('div');
  const label = document.createElement('small');
  label.textContent = '選択中の出演者';
  const performer = document.createElement('strong');
  performer.textContent = name;
  const part = document.createElement('span');
  part.textContent = role;
  caption.append(label, performer, part);
  card.append(caption);
  return card;
}

function updateScheduleFilter() {
  const selected = performerFilter.selectedOptions[0];
  const matching = selected?.value ? selected.dataset.sessions.split(' ').filter(Boolean) : null;
  const card = matching?.length ? selectedPerformerCard(selected.dataset) : null;
  for (const session of sessions) {
    session.hidden = Boolean(matching && !matching.includes(session.id));
    if (session.hidden) session.open = false;
    session.querySelector('.session-selection')?.remove();
    session.querySelector('.schedule-cast [aria-current]')?.removeAttribute('aria-current');
    if (!card || session.hidden) continue;
    session.querySelector('.session-detail h3').after(card.cloneNode(true));
    // Only READING performers have individual rows in the session list.
    const link = session.querySelector(`.schedule-cast a[href="#${CSS.escape(selected.value)}"]`);
    link?.setAttribute('aria-current', 'true');
  }
  for (const day of scheduleDays) day.hidden = day.querySelector('.session:not([hidden])') === null;
  scheduleList.hidden = matching?.length === 0;
  filterResult.textContent = !matching ? '' : matching.length
    ? `${matching.length}ステージを表示中`
    : '出演回は後日発表します。';
}

function readScheduleSelection() {
  if (!performerFilter) return;
  performerFilter.value = new URLSearchParams(location.search).get('performer') ?? '';
  if (performerFilter.selectedIndex === -1) performerFilter.value = '';
  updateScheduleFilter();
}

function writeScheduleSelection(performer, hash, replace = false) {
  const url = new URL(location.href);
  if (performer) url.searchParams.set('performer', performer);
  else url.searchParams.delete('performer');
  url.hash = hash;
  if (url.href !== location.href) {
    if (replace) history.replaceState(null, '', url);
    else history.pushState(null, '', url);
  }
}

if (performerFilter) {
  performerFilter.closest('.schedule-filter').hidden = false;
  performerFilter.addEventListener('change', () => {
    updateScheduleFilter();
    const openSession = sessions.find((session) => session.open);
    writeScheduleSelection(performerFilter.value, openSession ? '#' + openSession.id : '#schedule', true);
  });
  readScheduleSelection();
}

function showOnlySession(activeSession) {
  for (const session of sessions) session.open = session === activeSession;
}

function goToCastOrSession(id, focus) {
  const target = document.getElementById(id);
  let destination = target;
  if (target?.matches('details.session')) {
    if (target.hidden && performerFilter) {
      performerFilter.value = '';
      writeScheduleSelection('', location.hash, true);
      updateScheduleFilter();
    }
    showOnlySession(target);
    destination = target.querySelector('summary');
  } else if (!target?.matches('.performer')) {
    return;
  }
  if (focus) destination.focus({ preventScroll: true });
  destination.scrollIntoView({ block: 'start' });
}

function syncHash() {
  const id = location.hash.slice(1);
  if (!sessions.some((session) => session.id === id)) showOnlySession();
  goToCastOrSession(id, false);
}

window.addEventListener('hashchange', syncHash);
window.addEventListener('popstate', () => {
  readScheduleSelection();
  syncHash();
});
if (location.hash) requestAnimationFrame(syncHash);

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const materialize = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.parentElement.classList.add('ideal-materializing');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '-72px 0px -78px', threshold: .5 });
  for (const connection of document.querySelectorAll('.ideal-connection')) materialize.observe(connection);
}

document.addEventListener('click', (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a.cast-portrait-link, a[href^="#"]');
  const target = link && document.getElementById(link.hash.slice(1));
  if (!target) return;
  if (link.matches('.cast-portrait-link') && performerFilter) {
    event.preventDefault();
    const performer = new URL(link.href).searchParams.get('performer');
    writeScheduleSelection(performer, link.hash);
    readScheduleSelection();
    showOnlySession();
    focusSection(target);
    target.scrollIntoView({ block: 'start' });
    return;
  }
  if (link.matches('.hero-cta, .header-cta, .invitation-cta, .cast-schedule-link, .booking-shortcuts a, .mobile-cta a')) {
    requestAnimationFrame(() => focusSection(target));
    return;
  }
  if (!target.matches('details.session, .performer')) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  goToCastOrSession(link.hash.slice(1), true);
});

for (const session of sessions) {
  session.querySelector('summary').addEventListener('click', () => {
    const hash = session.open ? '#schedule' : '#' + session.id;
    if (!session.open) {
      for (const other of sessions) if (other !== session) other.open = false;
    }
    if (location.hash !== hash) history.pushState(null, '', hash);
  });
}

let framePending = false;
function updateMobileCta() {
  framePending = false;
  if (!compact.matches) return;
  const headerBottom = header.getBoundingClientRect().bottom;
  const bookingBounds = booking.getBoundingClientRect();
  const flyerBounds = flyer.getBoundingClientRect();
  const closingBounds = closingCta.getBoundingClientRect();
  const readingBooking = bookingBounds.top <= headerBottom + 20 && bookingBounds.bottom > headerBottom + 110;
  const viewingFlyer = flyerBounds.top < window.innerHeight && flyerBounds.bottom > headerBottom;
  const closingVisible = closingBounds.top < window.innerHeight - 60 && closingBounds.bottom > headerBottom;
  mobileCta.hidden = heroButton.getBoundingClientRect().bottom > headerBottom
    || readingBooking
    || viewingFlyer
    || closingVisible;
}

function queueMobileCta() {
  if (!compact.matches || framePending) return;
  framePending = true;
  requestAnimationFrame(updateMobileCta);
}

window.addEventListener('scroll', queueMobileCta, { passive: true });
window.addEventListener('resize', () => {
  if (compact.matches) queueMobileCta();
  else mobileCta.hidden = true;
});
document.addEventListener('toggle', queueMobileCta, true);
queueMobileCta();
