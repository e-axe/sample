// node ideal0-re/render.mjs regenerates the matching sections of index.html.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { actors, castNumberLabel, ensemble, fares, readingGroups, sales, sessions } from './show-data.mjs';

const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));
const schedule = new Map(sessions.map((session) => [session.id, session]));
const portraitPath = (number) => `cast/ideal0-re-cast-${castNumberLabel(number)}.webp?v=20261201-2`;
const characters = readingGroups.flatMap(({ roles }) => roles);
const readingSlots = characters.flatMap(({ name: role, reading }) =>
  reading.map((person) => ({ ...person, role })));
const readingCast = readingSlots.filter(({ id }) => id);
const rosterKey = (group, name) => `${group}:${name}`;
const allAppearances = sessions.map(({ id }) => id);
const actorCast = actors.map((person) => ({ ...person, id: rosterKey('actor', person.name), sessions: allAppearances }));
const ensembleCast = ensemble.map((person) => ({ ...person, id: rosterKey('ensemble', person.name) }));
const actorsByRole = new Map(actorCast.map((actor) => [actor.role, actor]));
const dateFormat = new Intl.DateTimeFormat('ja-JP', { weekday: 'short', timeZone: 'Asia/Tokyo' });
const number = new Intl.NumberFormat('ja-JP');

assert.equal(schedule.size, sessions.length, 'セッションIDが重複しています');
const cast = [...readingCast, ...actorCast, ...ensembleCast];
assert.deepEqual(cast.map(({ number }) => number), cast.map((_, index) => index + 1), '掲載順とキャスト番号が一致しません');
assert.equal(new Set(cast.map(({ id }) => id)).size, cast.length, 'キャストIDが重複しています');
assert.equal(actorsByRole.size, actors.length, 'ACTORの配役が重複しています');
const dateTimes = sessions.map(({ date, time }) => date + 'T' + time);
assert.deepEqual(dateTimes, [...dateTimes].sort(), '開演時刻は昇順で登録してください');
for (const { name, sessions: appearances = [], number, photo } of [...readingSlots, ...actorCast, ...ensembleCast]) {
  assert.equal(new Set(appearances).size, appearances.length, `出演回が重複しています: ${name}`);
  for (const id of appearances) assert.ok(schedule.has(id), `未登録のセッション: ${id}`);
  if (photo || actorCast.some((actor) => actor.number === number)) {
    assert.ok(existsSync(new URL('./assets/' + portraitPath(number), import.meta.url)), `宣材が見つかりません: ${name}`);
  }
}
for (const { name, reading, previewIdeal } of characters) {
  const appearances = reading.flatMap(({ sessions }) => sessions);
  assert.equal(new Set(appearances).size, appearances.length, `同じ回に複数の出演者が割り当てられています: ${name}`);
  if (previewIdeal) assert.ok(actorsByRole.has(previewIdeal), `確認用のアイディール役が見つかりません: ${previewIdeal}`);
}
assert.ok(sales.status !== 'open' || sales.url, '販売中はチケットURLが必要です');

function dateParts(date) {
  const [, month, day] = date.split('-').map(Number);
  return { month, day, weekday: dateFormat.format(new Date(date + 'T12:00:00+09:00')) };
}

function label({ date, time }) {
  const { month, day, weekday } = dateParts(date);
  return `${month}/${day}（${weekday}） ${time}`;
}

function renderPortrait(image) {
  const file = image ?? 'cast-avatar.svg';
  return `<img class="cast-portrait${image ? '' : ' cast-portrait-placeholder'}" src="./assets/${escape(file)}" width="200" height="200" loading="lazy" decoding="async" alt="">`;
}

function renderCastName({ name, affiliation }) {
  return `<strong class="performer-name">${escape(name)}</strong>${affiliation ? `<small class="cast-affiliation">${escape(affiliation)}</small>` : ''}`;
}

function renderAppearanceLabel(person, group) {
  if (group === 'ACTOR') return '<span class="cast-appearances">全8セッション出演</span>';
  if (group === 'ENSEMBLE' && !person.sessions?.length) return '';
  if (!person.sessions.length) return '<span class="cast-appearances">出演回 Coming soon</span>';

  const byDate = new Map();
  for (const id of person.sessions) {
    const { date, time } = schedule.get(id);
    const times = byDate.get(date) ?? [];
    times.push(`<time datetime="${date}T${time}:00+09:00">${time}</time>`);
    byDate.set(date, times);
  }
  return `<span class="cast-appearances">${[...byDate].map(([date, times]) => {
    const { month, day, weekday } = dateParts(date);
    return `<span>${month}/${day}（${weekday}） ${times.join('・')}</span>`;
  }).join('')}</span>`;
}

function renderPerformer(person, group) {
  const { id, number, photo, role } = person;
  const image = photo || group === 'ACTOR' ? portraitPath(number) : undefined;
  const portrait = group === 'ENSEMBLE' ? '' : renderPortrait(image);
  const actorRole = group === 'ACTOR' ? `<small class="cast-credit">${escape(role)}</small>` : '';
  const content = `${portrait}${renderCastName(person)}${actorRole}${renderAppearanceLabel(person, group)}`;
  const card = id
    ? `<a class="cast-performer-link" href="?performer=${encodeURIComponent(id)}#schedule" aria-label="${escape(person.name)}の出演回を見る">${content}</a>`
    : `<div class="cast-performer-pending">${content}</div>`;
  return `<li class="performer"${id ? ` id="${escape(id)}" tabindex="-1"` : ''}>${card}</li>`;
}

function renderCharacter(role, heading) {
  const actor = actorsByRole.get(role.previewIdeal);
  const relation = actor
    ? `<a class="character-ideal" href="#${encodeURIComponent(actor.id)}"><small>アイディール役（確認用）</small> ${escape(actor.role)} <span aria-hidden="true">›</span></a>`
    : '';
  return `            <article class="character">
              <header class="character-head"><div><${heading}>${escape(role.name)}</${heading}>${role.note ? `<p>${escape(role.note)}</p>` : ''}</div>${relation}</header>
              <ul class="performer-list plain-list" role="list">${role.reading.map((person) => renderPerformer(person, 'READING')).join('')}</ul>
            </article>`;
}

function renderReading() {
  return readingGroups.map(({ label, roles }) => label
    ? `          <section class="reading-group"><h4>${escape(label)}</h4><div class="character-list">
${roles.map((role) => renderCharacter(role, 'h5')).join('\n')}
          </div></section>`
    : `          <div class="character-list">
${roles.map((role) => renderCharacter(role, 'h4')).join('\n')}
          </div>`).join('\n');
}

function renderRoster(people, group) {
  return `          <ul class="performer-list roster-list plain-list" role="list">
${people.map((person) => '            ' + renderPerformer(person, group)).join('\n')}
          </ul>`;
}

function renderScheduleFilter() {
  const groups = [
    { label: 'READING', people: readingCast },
    { label: 'ACTOR', people: actorCast },
    { label: 'ENSEMBLE', people: ensembleCast },
  ];
  const options = groups.map(({ label, people }) => `              <optgroup label="${label}">
${people.map((person) => `                <option value="${escape(person.id)}" data-name="${escape(person.name)}" data-sessions="${person.sessions?.join(' ') ?? ''}">${escape(person.name)}${person.affiliation ? `（${escape(person.affiliation)}）` : ''}${person.role ? ` ／ ${escape(person.role)}` : ''}</option>`).join('\n')}
              </optgroup>`).join('\n');
  return `          <div class="schedule-filter" hidden>
            <label for="schedule-search">出演者名・役名で探す</label>
            <input type="search" id="schedule-search" placeholder="例：モモコ、城咲華恋" autocomplete="off" aria-controls="performer-matches">
            <p class="search-feedback" role="status"></p>
            <ul class="performer-matches plain-list" id="performer-matches" aria-label="検索で見つかった出演者" hidden></ul>
            <label for="schedule-performer">キャスト一覧から選ぶ</label>
            <select id="schedule-performer" aria-controls="schedule-list">
              <option value="">全日程を表示</option>
${options}
            </select>
            <div class="schedule-filter-status">
              <p class="schedule-results" role="status"></p>
              <button class="schedule-reset" type="button" hidden>全日程に戻す</button>
            </div>
          </div>`;
}

function renderSchedule() {
  const days = new Map();
  for (const session of sessions) {
    const day = days.get(session.date) ?? [];
    day.push(session);
    days.set(session.date, day);
  }
  return [...days].map(([date, times]) => {
    const { month, day, weekday } = dateParts(date);
    const dates = times.map((session) => {
      const { id, time } = session;
      const index = sessions.indexOf(session) + 1;
      const lineup = readingSlots.filter(({ sessions: appearances }) => appearances.includes(id));
      const cast = lineup.length ? `<ul class="plain-list schedule-cast">${lineup.map((person) => {
        const content = `<strong>${escape(person.name)}</strong><small>${escape(person.role)}</small>`;
        return `<li>${person.id ? `<a href="#${person.id}">${content}</a>` : `<span class="schedule-pending">${content}</span>`}</li>`;
      }).join('')}</ul>` : '<p>この回のREADING出演者は後日発表します。</p>';
      return `                <div class="session-row">
                  <details class="session" id="${id}" data-label="${label(session)}">
                    <summary aria-label="${label(session)} 第${index}セッションの出演者"><time datetime="${date}T${time}:00+09:00">${time}</time><span>第${index}回の出演者</span></summary>
                    <div class="session-detail">
                      <h3>第${index}セッション <span>${label(session)}</span></h3>
                      <p class="schedule-lineup-label">READING出演者</p>
                      ${cast}
                    </div>
                  </details>
                  <a class="session-ticket-link" href="#ticket" data-session="${id}" aria-label="${label(session)}のチケット情報">この回のチケット情報 <span aria-hidden="true">›</span></a>
                </div>`;
    }).join('\n');
    return `            <div class="day-row">
              <div class="day-label"><time datetime="${date}">${month}/${day}</time><span class="${weekday === '土' || weekday === '日' ? 'weekend' : 'weekday'}">${weekday}</span></div>
              <div class="day-sessions">
${dates}
              </div>
            </div>`;
  }).join('\n');
}

const vipExtras = `<div class="vip-extras">
              <h4>開演前舞台ツアー</h4>
              <p>開演50分前に開催。出演するおとな小学生メンバーが衣装姿で、実際の舞台上や裏袖などの舞台動線をご案内します。最後に案内メンバーと集合写真を撮影します。</p>
              <p>所要時間は約10分。購入した公演回のみ対象です。指定時間外の開催はできません。</p>
              <p>ツアーガイド：石原美沙紀・花塚廉太郎・星野美夢</p>
              <h4>美容整体VIENESSギフトカード</h4>
              <p>美容整体VIENESS池袋店の【全身美容整体＋小顔・骨盤矯正】60分コースチケットです。有効期限があります。</p>
              <a href="https://beauty.hotpepper.jp/kr/slnH000557005/" target="_blank" rel="noopener">美容整体VIENESS池袋店の店舗情報 ↗</a>
            </div>`;

function renderFares() {
  return fares.map(({ name, price, highlights, details, fullName }) => `            <details class="fare">
              <summary class="fare-summary">
                <span class="fare-name">${escape(name)}</span>
                <strong class="fare-price">¥${number.format(price)}</strong><span class="fare-plus" aria-hidden="true">+</span>
                <small class="fare-highlights">${highlights.map((highlight) => `<span>${escape(highlight)}</span>`).join(' ')}</small>
              </summary>
              <div class="fare-details">
                ${fullName ? `<h3>${escape(fullName)}</h3>` : ''}
                <ul>${details.map((line) => `<li>${escape(line)}</li>`).join('')}</ul>
                ${name === 'VIP' ? vipExtras : ''}
              </div>
            </details>`).join('\n');
}

function renderSale() {
  const url = escape(sales.url ?? '');
  const status = {
    pending: 'Coming soon',
    announced: escape(sales.label ?? 'Coming soon'),
    open: '販売中',
    closed: '販売終了',
  }[sales.status];
  const buying = sales.status === 'open'
    ? `<a class="button ribbon button-pink purchase" href="${url}" target="_blank" rel="noopener">カンフェティでチケットを購入 <span aria-hidden="true">↗</span></a>`
    : '';
  const availability = sales.status !== 'open' && sales.status !== 'closed'
    ? (url ? `<p class="seller"><a href="${url}" target="_blank" rel="noopener">カンフェティで販売情報を見る ↗</a></p>` : '<p class="seller">販売ページ Coming soon</p>')
    : buying;
  return `          <div class="ticket-status"><i class="sign-icon ticket-icon" aria-hidden="true"></i><span>チケット発売日</span><strong>${status}</strong></div>
          ${availability}`;
}

const parts = {
  characters: renderReading(),
  actors: renderRoster(actorCast, 'ACTOR'),
  ensemble: renderRoster(ensembleCast, 'ENSEMBLE'),
  'schedule-filter': renderScheduleFilter(),
  schedule: renderSchedule(),
  fares: renderFares(),
  sale: renderSale(),
};

const file = new URL('./index.html', import.meta.url);
let html = readFileSync(file, 'utf8');
for (const [name, value] of Object.entries(parts)) {
  const pattern = new RegExp(`<!-- START:${name} -->[\\s\\S]*?<!-- END:${name} -->`);
  assert.ok(pattern.test(html), 'HTML内の描画位置が見つかりません: ' + name);
  html = html.replace(pattern, () => `<!-- START:${name} -->\n${value}\n<!-- END:${name} -->`);
}
writeFileSync(file, html.replace(/[ \t]+$/gm, ''));
