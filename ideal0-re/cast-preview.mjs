import { characters, sessions } from './show-data.mjs';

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

// READINGの人数と出演回を確認するための仮表示。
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
  return { ...role, reading };
});
