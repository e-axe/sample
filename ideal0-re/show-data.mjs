export const castNumberLabel = (number) => String(number).padStart(2, '0');
export const sessionId = (number) => `session-${castNumberLabel(number)}`;
export const comingSoon = 'Coming Soon';

// Existing public IDs and portrait numbers are permanent. The arrays define billing order.
const reading = (id, number, name, rounds, { photo = true, affiliation } = {}) => ({
  id, number, name, photo, affiliation, sessions: rounds.map(sessionId),
});

export const readingGroups = [
  { roles: [
    { name: "城咲華恋", idealRole: "プレミアム・プリンセス", note: "プリンセスに憧れる大学生",
      reading: [reading("reading-02", 1, "モモコグミカンパニー", [1,7,8]), reading("reading-01", 2, "小田柚葉", [2,3,4,5,6], { affiliation: "Girls²" })] },
    { name: "蒼井沙良", idealRole: "ブレイブ・ガール", note: "アイディール・同好会",
      reading: [reading("reading-11", 3, "岡田奈々", [1,2,3,4]), reading("reading-12", 4, "小山百代", [5,6,7,8])] },
  ] },
  { label: "アイディール・サークル", roles: [
    { name: "小園ゆめか", idealRole: "マジカル・ドリーム",
      reading: [reading("reading-04", 5, "鈴原希実", [5,6]), reading("reading-03", 6, "七瀬つむぎ", [1,2,3,4,7,8])] },
    { name: "川田希美", idealRole: "パーフェクト・ティーチング",
      reading: [reading("reading-07", 7, "山崎エリイ", [1,2,7,8]), reading("reading-08", 8, "Hanon", [3,4,5,6])] },
    { name: "成田ゆき", idealRole: "オリーブ・ローザ",
      reading: [reading("reading-06", 9, "秋本帆華", [3,4,7,8]), reading("reading-05", 10, "宮沢小春", [1,2,5,6])] },
    { name: "霧谷あさひ", idealRole: "セバス・チュン",
      reading: [reading("reading-10", 11, "百瀬帆南", [2,7,8]), reading("reading-09", 12, "鳴海まい", [1,3,4,5,6])] },
  ] },
  { label: "アイディール・同好会", roles: [
    { name: "新川未央", idealRole: "パワー・ディレクション",
      reading: [reading("reading-14", 13, "吉武千颯", [2,3,4]), reading("reading-13", 14, "阿部寿世", [1,5,6,7,8])] },
    { name: "田上梨乃", idealRole: "スティール・ボディ",
      reading: [reading("reading-16", 15, "堺萌香", [3,4,5,6,7,8]), reading("reading-15", 16, "日向しおん", [1,2], { affiliation: "点染テンセイ少女。" })] },
    { name: "森野真礼",
      reading: [reading("reading-17", 17, "門林有羽", [3,4,5,6], { affiliation: "SUPER☆GiRLS" }), reading("reading-33", 55, "髙橋美空", [1,2,7,8])] },
  ] },
  { label: "アイディール・友の会", roles: [
    { name: "葛城久代", idealRole: "てんや鶴姫",
      reading: [reading("reading-18", 18, "小森結梨", [1,7,8]), reading("reading-34", 56, "益田珠希", [2,3,4,5,6], { affiliation: "マジカル・パンチライン" })] },
    { name: "佐竹夜酔", idealRole: "お京の卵殻",
      reading: [reading("reading-19", 19, "日高里緒", [1,3,5], { affiliation: "まねきケチャ" }), reading("reading-20", 20, "夏目綾", [2,4,6,7,8])] },
  ] },
  { label: "アイディール・ジェネレーションズ", roles: [
    { name: "小暮愛", idealRole: "ランドリー・スコッチ",
      reading: [reading("reading-21", 21, "関口理咲", [1,2,3,4]), reading("reading-22", 22, "相良茉優", [5,6,7,8])] },
    { name: "下坂咲子", idealRole: "グロップ・グライダー",
      reading: [reading("reading-24", 23, "三木谷奈々", [3,4,5,6,7,8]), reading("reading-23", 24, "那華喜シイナ", [1,2], { affiliation: "点染テンセイ少女。" })] },
    { name: "郡花奏", idealRole: "ポッピング・ツアー",
      reading: [reading("reading-35", 57, "原田彩楓", [2,5,6,7,8]), reading("reading-25", 25, "坂野愛羽", [1,3,4])] },
    { name: "但馬小夏", idealRole: "バーニング・スプーン",
      reading: [reading("reading-27", 26, "長澤茉里奈", [1,2,7,8]), reading("reading-36", 58, "田中咲帆", [3,4,5,6])] },
    { name: "太田梨香子", idealRole: "フレミング・ビバレッジ",
      reading: [reading("reading-28", 27, "高畑結希", [1,2,7,8]), reading("reading-29", 28, "今村美月", [3,4,5,6])] },
  ] },
  { roles: [
    { name: "吉澤隆司", note: "「アイディール・セミナー」創始者",
      reading: [reading("reading-32", 29, "堂島颯人", [7,8]), reading("reading-31", 30, "濱健人", [2,5,6]), reading("reading-30", 31, "森田桐矢", [1,3,4])] },
  ] },
];

// ACTORは全セッションに出演する。キャスト未発表の場合は name を省略する。
export const actors = [
  { number: 32, name: "石原美沙紀", role: "プレミアム・プリンセス", affiliation: "おとな小学生" },
  { number: 33, name: "石井萌々果", role: "ブレイブ・ガール" },
  { number: 34, name: "山岸理子", role: "マジカル・ドリーム" },
  { number: 35, name: "神志那結衣", role: "てんや鶴姫" },
  { number: 36, name: "三田美吹", role: "パーフェクト・ティーチング" },
  { number: 37, name: "篠原望", role: "オリーブ・ローザ" },
  { number: 38, name: "小山内花凜", role: "グロップ・グライダー" },
  { number: 39, name: "城崎桃華", role: "バーニング・スプーン" },
  { number: 40, name: "古仲可奈", role: "ポッピング・ツアー" },
  { number: 41, name: "村星りじゅ", role: "フレミング・ビバレッジ" },
  { number: 42, name: "結城りな", role: "スティール・ボディ" },
  { number: 43, name: "高田舟", role: "セバス・チュン" },
  { number: 44, name: "大橋篤", role: "ランドリー・スコッチ" },
  { number: 45, name: "加藤光大", role: "お京の卵殻" },
  { number: 46, name: "花塚廉太郎", role: "パワー・ディレクション", affiliation: "おとな小学生" },
];

export const sessions = [
  { id: 'session-01', date: '2027-01-27', time: '18:30' },
  { id: 'session-02', date: '2027-01-28', time: '18:30' },
  { id: 'session-03', date: '2027-01-29', time: '13:30' },
  { id: 'session-04', date: '2027-01-29', time: '18:30' },
  { id: 'session-05', date: '2027-01-30', time: '13:30' },
  { id: 'session-06', date: '2027-01-30', time: '18:30' },
  { id: 'session-07', date: '2027-01-31', time: '12:00' },
  { id: 'session-08', date: '2027-01-31', time: '16:30' },
];

export const sales = {
  url: 'https://www.confetti-web.com/@/otonapro-74',
  releases: [
    { seats: 'VIPシート', date: '2026-12-13', time: '22:00' },
    { seats: 'S席／特典付A席／A席', date: '2026-12-15', time: '22:00' },
  ],
};

const allSessions = sessions.map(({ id }) => id);
export const ensemble = [
  { number: 47, name: "橋爪亮磨" },
  { number: 48, name: "吉岡臣" },
  { number: 49, name: "鈴木南" },
  { number: 50, name: "泉田佑大" },
  { number: 51, name: "星野美夢", affiliation: "おとな小学生" },
  { number: 52, name: "桃原華恋" },
  { number: 53, name: "森山真衣" },
  { number: 54, name: "溝渕智都" },
].map(person => ({ sessions: allSessions, ...person }));

const photo = '非売品キャスト別2L版ブロマイド1枚。公演回ごとに絵柄が異なり、各キャストの出演回数分をご用意します。';
const ensemblePhoto = 'ENSEMBLEを応援キャストに選んだ場合は、選択キャストのシングルショットチェキ（全8種）となります。';

export const fares = [
  { name: 'A席', price: 8800, highlights: ['指定席'], details: ['全席指定。'] },
  { name: '特典付A席', price: 9800, highlights: ['2L版ブロマイド1枚'], details: [
    photo, 'ブロマイドの種類はS席特典と同じです。', ensemblePhoto,
  ] },
  { name: 'S席', price: 12500, highlights: ['前方列保証', '特別ライセンスPASS', '2L版ブロマイド1枚'], details: [
    '前方列保証。', '「アイディール・サークル」特別ライセンスPASS。', photo, ensemblePhoto,
  ] },
  { name: 'VIP', price: 37777, fullName: 'スペシャルセッションアイディールプラクティックVIPシート', highlights: ['最前中央席・各回8席限定', '開演前舞台ツアー・集合写真撮影'], details: [
    '最前中央席。各公演8席限定。',
    '「アイディール・サークル」特別ライセンスPASS。',
    photo + ' ブロマイドの種類はS席特典と同じです。',
    '公演パンフレット。',
    '開演前舞台ツアー。',
    '美容整体VIENESSギフトカード。',
  ] },
];
