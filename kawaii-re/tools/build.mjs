import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const data=JSON.parse(await readFile(path.join(root,'content.json'),'utf8'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
const date=s=>`12/${s.day}（${s.weekday}）${s.time}`;
const days=c=>c.shows.length===9?'全9公演':[...new Set(c.shows.map(id=>data.shows.find(s=>s.id===id).day))].map((v,i)=>i===0?`12/${v}`:v).join('・');
const imageName=c=>`kawaii-re-cast-${String(c.imageNumber).padStart(2,'0')}.${c.source?'webp':'svg'}`;
const card=c=>`<article class="cast-card" id="cast-${c.id}" data-image-number="${c.imageNumber}"><a class="cast-photo-link" href="#cast-finder" data-cast="${c.id}" aria-label="${esc(c.name)}の出演回を見る"><img src="assets/cast/${imageName(c)}" width="480" height="480" loading="lazy" decoding="async" alt="${esc(c.name)}${c.source?'':'（写真準備中）'}"></a><h3>${esc(c.name)}</h3><p class="affiliation">${esc(c.affiliation||'')}</p><p class="cast-days">${days(c)}</p><p class="role">${esc(c.role)} 役${c.source?'':' / 写真準備中'}</p><a class="text-link" href="#cast-finder" data-cast="${c.id}" aria-label="${esc(c.name)}の出演回を見る">出演回を見る${arrow}</a><p class="no-js-dates">${c.shows.map(id=>date(data.shows.find(s=>s.id===id))).join(' / ')}</p></article>`;
const calendar=[16,17,18,19,20].map(day=>{const shows=data.shows.filter(s=>s.day===day);return `<tr><th scope="row"><span>12.${day}</span><small>（${shows[0].weekday}）</small></th><td>${shows.map(s=>`<span class="show-slot"><button type="button" class="show-button" data-show="${s.id}" aria-controls="show-results" aria-pressed="false" aria-label="12月${s.day}日 ${s.time}の出演者を見る"><span>${s.time}</span><small class="show-selected" hidden>選択中 ✓</small></button><span class="show-unavailable" hidden>出演なし</span></span>`).join('<span class="time-divider" aria-hidden="true">/</span>')}</td></tr>`;}).join('');
const template=await readFile(path.join(root,'template.html'),'utf8');
// Keep billing units together; units may share a visual row within their block.
const castGroups=data.billingGroups.map((group,index)=>`<div class="cast-block${index===0?' cast-block-lead':''}" data-billing-block="${index+1}">${group.map(row=>`<div class="cast-row cast-row-${row.length}" data-billing-row="${row.join(' ')}">${row.map(id=>card(data.cast.find(c=>c.id===id))).join('\n')}</div>`).join('\n')}</div>`).join('\n');
const castSchedule=data.castSchedule?`<section id="cast-schedule" class="cast-schedule-section wrap"><div class="section-head"><h2>CAST SCHEDULE <span>キャストスケジュール</span></h2></div><p class="caption">※画像をタップすると拡大表示します。</p><div class="cast-schedule-frame"><button type="button" class="cast-schedule-trigger" id="cast-schedule-open" aria-haspopup="dialog" aria-controls="cast-schedule-dialog" aria-label="キャストスケジュール表を拡大表示する"><img src="${esc(data.castSchedule.image)}" width="${data.castSchedule.width}" height="${data.castSchedule.height}" alt="${esc(data.castSchedule.alt)}" loading="lazy" decoding="async"></button></div><dialog id="cast-schedule-dialog" class="lightbox-dialog" role="dialog" aria-modal="true" aria-label="キャストスケジュール拡大表示" closedby="any"><button type="button" class="lightbox-close" id="cast-schedule-close" aria-label="閉じる"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button><div class="lightbox-shell"><div class="lightbox-body"><img class="lightbox-image" src="${esc(data.castSchedule.image)}" width="${data.castSchedule.width}" height="${data.castSchedule.height}" alt="${esc(data.castSchedule.alt)}"></div></div></dialog></section>`:'';
const publicData = { ...data, cast: data.cast.map(({ source, crop, ...cast }) => ({ ...cast, source: Boolean(source) })) };
const advanceSaleOpen = data.advanceSale.openMessage
  .map(phrase => `<span class="sale-phrase">${esc(phrase)}</span>`)
  .join('<wbr>');
const html=template.replace('{{CAST}}',castGroups).replace('{{CALENDAR}}',calendar).replace('{{CAST_OPTIONS}}',data.cast.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')).replace('{{CAST_SCHEDULE}}',castSchedule).replace('{{DATA}}',JSON.stringify(publicData).replace(/</g,'\\u003c'))
  .replace('{{TICKET_URL}}', esc(data.ticketUrl))
  .replaceAll('{{ADVANCE_SALE_OPEN}}', advanceSaleOpen)
  .replace('{{OFFICIAL_BLOG_URL}}', esc(data.advanceSale.blogUrl))
  .replace('{{OFFICIAL_X_URL}}', esc(data.advanceSale.xUrl));
await writeFile(path.join(root,'index.html'),html);
const rows=data.cast.map(c=>`| ${String(c.imageNumber).padStart(2,'0')} | \`${imageName(c)}\` | ${c.name} | ${c.role} | ${c.source?`\`${c.source}\``:'未提供・仮画像'} |`).join('\n');
await writeFile(path.join(root,'docs/cast-image-map.md'),`# キャストと画像番号の対応表\n\n番号は固定IDです。並びを変更しても振り直さず、差し替える人物の番号を維持してください。初期割当は正式詳細の掲載順です。\n\n## 差し替え手順\n\n1. 下表で出演者と番号を照合する。\n2. 同じファイル名の画像を更新する。人物の変更がなければ番号は維持する。\n3. 原本や切り抜き位置が変わる場合は、\`content.json\` の \`source\`・\`crop\` を更新する。\n4. ビルド・整合性チェック後、丸枠で顔が切れないことを目視確認する。\n\n公開用画像は \`assets/cast/\`。本衣装の公式ビジュアルを35名に使用。34番（西尾桃子さん）は従来の宣材を掲載。\n\n| 固定番号 | 公開ファイル名 | 出演者 | 役名 | 支給原本名 |\n| --- | --- | --- | --- | --- |\n${rows}\n`);
console.log(`Built ${data.cast.length} cast / ${data.shows.length} shows`);
