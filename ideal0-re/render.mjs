// node ideal0-re/render.mjs regenerates the matching sections of index.html.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { actors, castNumberLabel, comingSoon, ensemble, fares, readingGroups, sales, sessions } from './show-data.mjs';

const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));
const sessionNumbers = new Map(sessions.map(({ id }, index) => [id, index + 1]));
const allAppearances = [...sessionNumbers.keys()];
const portraitPath = (number) => `cast/ideal0-re-cast-${castNumberLabel(number)}.webp?v=20261217-1`;
const placeholderPortraits = {
  reading: 'cast/ideal0-re-coming-soon-a.webp',
  actor: 'cast/ideal0-re-coming-soon-b.webp',
};
const rosterKey = (group, name) => `${group}:${name}`;
const characters = readingGroups.flatMap(({ label: group, roles }) => roles.map((role) => ({ ...role, group })));
const readingSlots = characters.flatMap(({ name: role, reading }) =>
  reading.map((person) => ({ ...person, role })));
const readingCast = readingSlots.filter(({ id }) => id);
const actorCast = actors.map((actor) => {
  const name = actor.name ?? comingSoon;
  const announced = name !== comingSoon;
  return {
    ...actor, name, sessions: allAppearances,
    id: announced ? rosterKey('actor', name) : undefined,
    photo: announced && actor.photo !== false,
  };
});
const actorsByRole = new Map(actorCast.map((actor) => [actor.role, actor]));
const dateFormat = new Intl.DateTimeFormat('ja-JP', { weekday: 'short', timeZone: 'Asia/Tokyo' });
const number = new Intl.NumberFormat('ja-JP');

assert.equal(sessionNumbers.size, sessions.length, 'セッションIDが重複しています');
const castNumbers = [...readingCast, ...actors, ...ensemble].map(({ number }) => number);
assert.deepEqual(castNumbers.toSorted((a, b) => a - b), castNumbers.map((_, index) => index + 1), 'キャスト番号に欠番または重複があります');
assert.equal(new Set(readingCast.map(({ id }) => id)).size, readingCast.length, 'READINGのIDが重複しています');
const assignedIdeals = characters.map(({ idealRole }) => idealRole).filter(Boolean);
assert.equal(actorsByRole.size, actors.length, 'ACTORの配役が重複しています');
assert.equal(assignedIdeals.length, actors.length, 'アイディール役の対応件数が一致しません');
assert.deepEqual(new Set(assignedIdeals), new Set(actorsByRole.keys()), 'アイディール役とACTOR名簿が一致しません');
const dateTimes = sessions.map(({ date, time }) => date + 'T' + time);
assert.deepEqual(dateTimes, [...dateTimes].sort(), '開演時刻は昇順で登録してください');
for (const person of readingSlots) {
  assert.equal(new Set(person.sessions).size, person.sessions.length, "出演回が重複しています");
  for (const id of person.sessions) assert.ok(sessionNumbers.has(id), '未登録のセッション: ' + id);
}
for (const { name, sessions: appearances = [] } of ensemble) {
  assert.equal(new Set(appearances).size, appearances.length, `出演回が重複しています: ${name}`);
  for (const id of appearances) assert.ok(sessionNumbers.has(id), `未登録のセッション: ${id}`);
}

function dateParts(date) {
  const [, month, day] = date.split('-').map(Number);
  return { month, day, weekday: dateFormat.format(new Date(date + 'T12:00:00+09:00')) };
}

function label({ date, time }) {
  const { month, day, weekday } = dateParts(date);
  return `${month}/${day}（${weekday}） ${time}`;
}

function appearanceLabel(appearances) {
  if (appearances.length === allAppearances.length) return '全セッション出演';

  const dates = new Set(sessions.filter(({ id }) => appearances.includes(id)).map(({ date }) => date));
  const months = new Map();
  for (const date of dates) {
    const month = date.slice(0, 7);
    if (!months.has(month)) months.set(month, []);
    months.get(month).push(Number(date.slice(8)));
  }
  return [...months].map(([month, days]) => {
    const runs = [];
    for (const day of days) {
      const run = runs.at(-1);
      if (run && run.at(-1) === day - 1) run.push(day);
      else runs.push([day]);
    }
    const list = runs.map(run => days.length > 3 && run.length >= 3
      ? `${run[0]}〜${run.at(-1)}` : run.join('・')).join('・');
    return `${Number(month.slice(5))}月${list}日`;
  }).join('・');
}

function renderPortrait({ id, number, name, photo }, castType) {
  const file = photo ? portraitPath(number) : placeholderPortraits[castType];
  const image = `<img class="cast-portrait${photo ? '' : ' cast-portrait-placeholder'}" src="./assets/${escape(file)}" width="200" height="200" loading="lazy" decoding="async" alt="">`;
  return id
    ? `<a class="cast-portrait-link" href="?performer=${encodeURIComponent(id)}#schedule" aria-label="${escape(name)}の出演日を見る">${image}</a>`
    : image;
}

const credit = ({ name, affiliation }) => affiliation ? `${name}（${affiliation}）` : name;

function renderCastCaption({ name, affiliation, sessions: appearances = [] }, showAppearances = true) {
  const nameLabel = `<strong class="performer-name">${escape(name)}</strong>`;
  const affiliationLabel = affiliation ? `<small class="performer-affiliation">${escape(affiliation)}</small>` : '';
  const appearance = appearances.length
    ? `<small class="performer-appearance">${appearanceLabel(appearances)}</small>`
    : `<small class="performer-appearance performer-appearance-pending" lang="en">${comingSoon}</small>`;
  return `<div class="cast-card-caption">${nameLabel}${affiliationLabel}${showAppearances ? appearance : ''}</div>`;
}

function renderPerformer(person) {
  const { id } = person;
  return `<li class="performer"${id ? ` id="${escape(id)}" tabindex="-1"` : ''}>${renderPortrait(person, 'reading')}${renderCastCaption(person)}</li>`;
}

function renderCharacter(role) {
  const reading = `<ul class="performer-list plain-list" role="list">${role.reading.map(renderPerformer).join('')}</ul>`;
  const actor = actorsByRole.get(role.idealRole);
  const actorSide = actor
    ? `\n                <div class="actor-side"><div class="actor-heading"><h5 class="cast-role-title"><span lang="en">ACTOR</span> <span class="ideal-label">アイディール</span></h5><p class="ideal-role"><strong class="ideal-role-name">${escape(actor.role).replaceAll('・', '・<wbr>')}</strong></p></div><div class="paired-actor">${renderPortrait(actor, 'actor')}${renderCastCaption(actor)}</div></div>`
    : '';
  const connection = actor
    ? '\n                <span class="ideal-connection" aria-hidden="true"><span class="ideal-spark"></span></span>'
    : '';
  const layout = !actor ? ' reading-only' : role.reading.length > 1 ? ' shared-ideal' : '';
  return `            <article class="character">
              <header class="character-head"><h4>${escape(role.name)}</h4>${role.note || role.group ? `<p>${escape(role.note ?? role.group)}</p>` : ''}</header>
              <div class="character-body${layout}">
                <div class="reading-side"><h5 class="cast-role-title" lang="en">READING</h5>${reading}</div>${connection}${actorSide}
              </div>
            </article>`;
}

function renderEnsemble() {
  return `          <ul class="cast-grid plain-list" role="list">
${ensemble.map((person) => `            <li class="cast-card">${renderCastCaption(person, false)}</li>`).join('\n')}
          </ul>`;
}

function renderPerformerOption(person) {
  const role = person.role ? person.role + ' 役' : 'アンサンブル';
  const portrait = person.photo ? ` data-portrait="./assets/${escape(portraitPath(person.number))}"` : '';
  const label = credit(person) + (person.role ? ' ／ ' + person.role : '');
  return `                <option value="${escape(person.id)}" data-sessions="${person.sessions.join(' ')}" data-name="${escape(person.name)}" data-role="${escape(role)}"${portrait}>${escape(label)}</option>`;
}

function renderScheduleFilter() {
  const groups = [
    { label: 'READING', people: readingCast },
    { label: 'アイディール', people: actorCast.filter(({ id }) => id) },
    { label: 'アンサンブル', people: ensemble.map((person) => ({ ...person, id: rosterKey('ensemble', person.name), sessions: person.sessions ?? [] })) },
  ];
  const options = groups.map(({ label: groupLabel, people }) => {
    if (!people.length) return '';
    return `              <optgroup label="${groupLabel}">
${people.map(renderPerformerOption).join('\n')}
              </optgroup>`;
  }).filter(Boolean).join('\n');
  return `          <div class="schedule-filter" hidden>
            <label for="schedule-performer">出演者から出演回を探す</label>
            <select id="schedule-performer" aria-controls="schedule-list">
              <option value="">全日程を表示</option>
${options}
            </select>
            <p class="schedule-results" role="status"></p>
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
      const index = sessionNumbers.get(id);
      const lineup = readingSlots.filter(({ sessions: appearances }) => appearances.includes(id));
      const cast = lineup.length ? `<ul class="plain-list schedule-cast">${lineup.map((person) => {
        const label = `<strong>${escape(person.name)}</strong><small>${escape(person.role)}</small>`;
        return `<li>${person.id ? `<a href="#${person.id}">${label}</a>` : label}</li>`;
      }).join('')}</ul>`
        : '<p>この回のREADING出演者は後日発表します。</p>';
      return `                <details class="session" id="${id}">
                  <summary aria-label="${label(session)} 第${index}セッションの出演者"><time datetime="${date}T${time}:00+09:00">${time}</time></summary>
                  <div class="session-detail">
                    <h3>第${index}セッション <span>${label(session)}</span></h3>
                    ${cast}
                  </div>
                </details>`;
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
  const releases = sales.releases.map(({ seats, date, time }) => {
    const { month, day, weekday } = dateParts(date);
    return `              <div><dt>${escape(seats)}</dt><dd><time datetime="${date}T${time}:00+09:00">${month}月${day}日（${weekday}）${time}〜</time></dd></div>`;
  }).join('\n');
  return `          <div class="ticket-status">
            <h3><i class="sign-icon ticket-icon" aria-hidden="true"></i>チケット発売日</h3>
            <dl class="ticket-releases">
${releases}
            </dl>
          </div>
          <div class="ticket-sales">
            <a class="button ribbon button-pink purchase" href="${escape(sales.url)}" target="_blank" rel="noopener">カンフェティ販売ページ <span aria-hidden="true">↗</span></a>
            <p>先着順。カンフェティの無料会員登録が必要です。</p>
          </div>`;
}

const parts = {
  characters: `            <div class="character-list">\n${characters.map(renderCharacter).join('\n')}\n            </div>`,
  ensemble: renderEnsemble(),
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
