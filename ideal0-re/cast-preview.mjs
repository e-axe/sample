import { actorNamesByRole, characters, idealRoles, sessions } from './show-data.mjs';

const allSessions = sessions.map(({ id }) => id);
const alternatingSessions = [
  allSessions.filter((_, index) => index % 2 === 0),
  allSessions.filter((_, index) => index % 2 === 1),
];
const staggeredSessions = [
  allSessions.filter((_, index) => index % 3 === 0),
  allSessions.filter((_, index) => index % 3 === 1),
  allSessions.filter((_, index) => index % 3 === 2),
];
const tripleRoles = new Set(['霧谷あさひ', '小暮愛']);
const pad = (number) => String(number).padStart(2, '0');
let readingNumber = 0;
let idealNumber = 0;

// 城咲華恋とプレミアム・プリンセスの対応は初演の資料で確認済み。
// 登場人物とアイディール役の配置は確認用。アイディール役の出演者名は確定配役を参照する。
export const castPreview = characters.map((role, index) => {
  const appearances = index === 0 ? [allSessions]
    : tripleRoles.has(role.name) ? staggeredSessions : alternatingSessions;
  const reading = appearances.map((ids) => {
    const number = pad(++readingNumber);
    return {
      id: `reading-preview-${number}`,
      name: `仮キャスト ${number}`,
      sessions: ids,
    };
  });
  const idealName = role.hasIdeal === false ? undefined : idealRoles[idealNumber++];
  const actorRole = idealName ? {
    name: idealName,
    performer: actorNamesByRole.get(idealName),
  } : undefined;
  return { ...role, reading, actorRole };
});
