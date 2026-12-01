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
const search = document.getElementById('schedule-search');
const matches = document.getElementById('performer-matches');
const searchFeedback = document.querySelector('.search-feedback');
const reset = document.querySelector('.schedule-reset');
const performers = [...performerFilter.options].slice(1);
const ticketSelection = document.querySelector('.ticket-selection');
const ticketSession = document.getElementById('ticket-session');
const ticketPerformer = document.getElementById('ticket-performer');
const ticketBack = document.getElementById('ticket-back');
const flyer = document.getElementById('flyer');
const flyerDialog = document.querySelector('.flyer-dialog');

if (typeof flyerDialog?.showModal === 'function') {
  for (const link of document.querySelectorAll('[data-flyer-open]')) {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      flyerDialog.showModal();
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

function currentSelection() {
  const selected = performerFilter.selectedOptions[0];
  return selected?.value ? selected : null;
}

function appearancesFor(performer) {
  return performer.dataset.sessions.split(' ').filter(Boolean);
}

function normalizeSearch(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (kana) =>
    String.fromCharCode(kana.charCodeAt(0) - 0x60)).replace(/\s/g, '');
}

function renderSearchMatches() {
  const query = normalizeSearch(search.value);
  const matching = query ? performers.filter((option) => normalizeSearch(option.textContent).includes(query)) : [];
  matches.replaceChildren(...matching.map((option) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.performer = option.value;
    button.textContent = option.textContent;
    item.append(button);
    return item;
  }));
  matches.hidden = !matching.length;
  searchFeedback.textContent = query && !matching.length ? '該当するキャストが見つかりません。' : '';
}

function updateSchedule() {
  const selected = currentSelection();
  const appearances = selected ? appearancesFor(selected) : null;
  for (const session of sessions) {
    const row = session.closest('.session-row');
    row.hidden = Boolean(appearances && !appearances.includes(session.id));
    if (row.hidden) session.open = false;
  }
  for (const day of scheduleDays) day.hidden = !day.querySelector('.session-row:not([hidden])');
  scheduleList.hidden = appearances?.length === 0;
  reset.hidden = !selected;
  if (!selected) {
    filterResult.textContent = '';
  } else if (!appearances.length) {
    const pending = selected.value.startsWith('ensemble:') ? '個別の出演回は案内されていません。' : '出演回 Coming soon';
    filterResult.textContent = `${selected.dataset.name}　${pending}`;
  } else {
    filterResult.textContent = `${selected.dataset.name}　${appearances.length === sessions.length ? '全8セッション出演' : `${appearances.length}回の出演を表示`}`;
  }
}

function updateTicket() {
  const id = new URLSearchParams(location.search).get('session');
  const session = sessions.find((entry) => entry.id === id);
  const selected = currentSelection();
  ticketSelection.hidden = !session;
  if (!session) return;
  ticketSession.textContent = session.dataset.label;
  ticketBack.hash = session.id;
  const confirmed = selected && appearancesFor(selected).includes(id);
  ticketPerformer.hidden = !confirmed;
  ticketPerformer.textContent = confirmed ? `出演キャスト　${selected.dataset.name}` : '';
}

function writeSelection({ performer, session, hash }, replace = false) {
  const url = new URL(location.href);
  if (performer !== undefined) {
    if (performer) url.searchParams.set('performer', performer);
    else url.searchParams.delete('performer');
  }
  if (session !== undefined) {
    if (session) url.searchParams.set('session', session);
    else url.searchParams.delete('session');
  }
  if (hash !== undefined) url.hash = hash;
  if (url.href !== location.href) {
    if (replace) history.replaceState(null, '', url);
    else history.pushState(null, '', url);
  }
}

function applyPerformer(id) {
  performerFilter.value = id;
  if (performerFilter.selectedIndex === -1) performerFilter.value = '';
  search.value = '';
  renderSearchMatches();
  updateSchedule();
  updateTicket();
}

function choosePerformer(id) {
  writeSelection({ performer: id, session: '', hash: '#schedule' });
  applyPerformer(id);
}

performerFilter.closest('.schedule-filter').hidden = false;
performerFilter.addEventListener('change', () => choosePerformer(performerFilter.value));
reset.addEventListener('click', () => {
  choosePerformer('');
  search.focus({ preventScroll: true });
});
search.addEventListener('input', renderSearchMatches);
search.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.isComposing && matches.children.length === 1) {
    matches.querySelector('button').click();
  }
});
matches.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-performer]');
  if (!button) return;
  choosePerformer(button.dataset.performer);
  performerFilter.focus({ preventScroll: true });
});

function goToCastOrSession(id, focus) {
  const target = document.getElementById(id);
  let destination = target;
  if (target?.matches('details.session')) {
    if (target.closest('.session-row').hidden) {
      writeSelection({ performer: '' }, true);
      applyPerformer('');
    }
    for (const session of sessions) if (session !== target) session.open = false;
    target.open = true;
    destination = target.querySelector('summary');
  } else if (!target?.matches('.performer')) {
    return;
  }
  if (focus) destination.focus({ preventScroll: true });
  destination.scrollIntoView({ block: 'start' });
}

function anchorId(hash) {
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return '';
  }
}

function syncHash() {
  goToCastOrSession(anchorId(location.hash), false);
}

function restoreSelection() {
  applyPerformer(new URLSearchParams(location.search).get('performer') ?? '');
}

window.addEventListener('hashchange', syncHash);
window.addEventListener('popstate', () => {
  restoreSelection();
  syncHash();
});
restoreSelection();
if (location.hash) requestAnimationFrame(syncHash);

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a.cast-performer-link, a[href^="#"]');
  const id = link && anchorId(link.hash);
  const target = id && document.getElementById(id);
  if (!target) return;
  if (link.matches('.cast-performer-link')) {
    event.preventDefault();
    choosePerformer(new URL(link.href).searchParams.get('performer'));
    focusSection(target);
    target.scrollIntoView({ block: 'start' });
    return;
  }
  if (link.matches('.session-ticket-link')) {
    event.preventDefault();
    writeSelection({ session: link.dataset.session, hash: link.hash });
    updateTicket();
    focusSection(target);
    target.scrollIntoView({ block: 'start' });
    return;
  }
  if (link.matches('.hero-cta, .hero-ticket-link, .header-cta, .invitation-cta, .cast-schedule-link, .booking-shortcuts a, .mobile-cta a')) {
    requestAnimationFrame(() => focusSection(target));
    return;
  }
  if (!target.matches('details.session, .performer')) return;
  event.preventDefault();
  writeSelection({ hash: link.hash });
  goToCastOrSession(id, true);
});

for (const session of sessions) {
  session.querySelector('summary').addEventListener('click', () => {
    if (!session.open) {
      for (const other of sessions) if (other !== session) other.open = false;
    }
    writeSelection({ hash: session.open ? '#schedule' : '#' + session.id });
  });
}

let framePending = false;
function updateMobileCta() {
  framePending = false;
  const headerBottom = header.getBoundingClientRect().bottom;
  const bookingBounds = booking.getBoundingClientRect();
  const flyerBounds = flyer.getBoundingClientRect();
  const closingBounds = closingCta.getBoundingClientRect();
  const readingBooking = bookingBounds.top <= headerBottom + 20 && bookingBounds.bottom > headerBottom + 110;
  const viewingFlyer = flyerBounds.top < window.innerHeight && flyerBounds.bottom > headerBottom;
  const closingVisible = closingBounds.top < window.innerHeight - 60 && closingBounds.bottom > headerBottom;
  mobileCta.hidden = !compact.matches
    || heroButton.getBoundingClientRect().bottom > headerBottom
    || readingBooking
    || viewingFlyer
    || closingVisible;
}

function queueMobileCta() {
  if (!framePending) {
    framePending = true;
    requestAnimationFrame(updateMobileCta);
  }
}

window.addEventListener('scroll', queueMobileCta, { passive: true });
window.addEventListener('resize', queueMobileCta);
document.addEventListener('toggle', queueMobileCta, true);
queueMobileCta();
