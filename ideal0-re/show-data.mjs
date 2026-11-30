export const castNumberLabel = (number) => String(number).padStart(2, '0');

const reading = (number, name, { photo = true, sessions = [] } = {}) => ({ number, name, photo, sessions });

export const characters = [
  { name: '城咲華恋', note: 'プリンセスに憧れる大学生', ideal: 'プレミアム・プリンセス',
    reading: [reading(1, '小田柚葉'), reading(2, 'モモコグミカンパニー')] },
  { name: '小園ゆめか', ideal: 'マジカル・ドリーム',
    reading: [reading(3, '七瀬つむぎ'), reading(4, '鈴原希実')] },
  { name: '成田ゆき', ideal: 'オリーブ・ローザ',
    reading: [reading(5, '宮沢小春'), reading(6, '秋本帆華')] },
  { name: '川田希美', ideal: 'セバス・チュン',
    reading: [reading(7, '山崎エリイ'), reading(8, 'Hanon')] },
  { name: '霧谷あさひ', ideal: 'パーフェクト・ティーチング',
    reading: [reading(9, '鳴海まい'), reading(10, '百瀬帆南')] },
  { name: '蒼井沙良', ideal: 'プレイブ・ガール',
    reading: [reading(11, '岡田奈々'), reading(12, '小山百代')] },
  { name: '新川未央', ideal: 'パワー・ディレクション',
    reading: [reading(13, '阿部寿世'), reading(14, '吉武千颯')] },
  { name: '田上梨乃', ideal: 'スティール・ボディ',
    reading: [reading(15, '日向しおん'), reading(16, '堺萌香')] },
  { name: '森野真礼', ideal: 'てんや鶴姫',
    reading: [reading(17, '門林有羽')] },
  { name: '葛城久代', ideal: 'お京の卵殻',
    reading: [reading(18, '小森結梨')] },
  { name: '佐竹夜酔', ideal: 'ランドリー・スコッチ',
    reading: [reading(19, '日高里緒', { photo: false }), reading(20, '夏目綾')] },
  { name: '小暮愛', ideal: 'グロップ・グライダー',
    reading: [reading(21, '関口理咲'), reading(22, '相良茉優')] },
  { name: '下坂咲子', ideal: 'ポッピングツアー',
    reading: [reading(23, '那華喜シイナ'), reading(24, '三木谷奈々')] },
  { name: '郡花奏', ideal: 'バーニング・スプーン',
    reading: [reading(25, '坂野愛羽'), reading(26, '原田彩楓')] },
  { name: '但馬小夏', ideal: 'フレミング・ビバレッジ',
    reading: [reading(27, '長澤茉里奈')] },
  { name: '太田梨香子',
    reading: [reading(28, '高畑結希'), reading(29, '今村美月')] },
  { name: '吉澤隆司', note: '「アイディール・セミナー」創始者',
    reading: [reading(30, '森田桐矢'), reading(31, '濱健人'), reading(32, '堂島颯人')] },
];

// ACTORは全セッションに出演する。
export const actors = [
  { number: 33, name: '石原美沙紀', role: 'プレミアム・プリンセス', affiliation: 'おとな小学生' },
  { number: 34, name: '山岸理子', role: 'マジカル・ドリーム' },
  { number: 35, name: '篠原望', role: 'オリーブ・ローザ' },
  { number: 36, name: '高田舟', role: 'セバス・チュン' },
  { number: 37, name: '三田美吹', role: 'パーフェクト・ティーチング' },
  { number: 38, name: '石井萌々果', role: 'プレイブ・ガール' },
  { number: 39, name: '花塚廉太郎', role: 'パワー・ディレクション', affiliation: 'おとな小学生' },
  { number: 40, name: '結城りな', role: 'スティール・ボディ' },
  { number: 41, name: '神志那結衣', role: 'てんや鶴姫' },
  { number: 42, name: '加藤光大', role: 'お京の卵殻' },
  { number: 43, name: '大橋篤', role: 'ランドリー・スコッチ' },
  { number: 44, name: '小山内花凜', role: 'グロップ・グライダー' },
  { number: 45, name: '古仲可奈', role: 'ポッピングツアー' },
  { number: 46, name: '城崎桃華', role: 'バーニング・スプーン' },
  { number: 47, name: '村星りじゅ', role: 'フレミング・ビバレッジ' },
];

export const ensemble = [
  { number: 48, name: '橋爪亮磨' },
  { number: 49, name: '吉岡臣' },
  { number: 50, name: '鈴木南' },
  { number: 51, name: '泉田佑大' },
  { number: 52, name: '桃原華恋' },
  { number: 53, name: '森山真衣' },
  { number: 54, name: '溝渕智都' },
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

export const sales = { status: 'pending', url: 'https://www.confetti-web.com/@/otonapro-74' };

const photo = '非売品キャスト別2L版ブロマイド1枚。公演回ごとに絵柄が異なり、各キャストの出演回数分をご用意します。';
const ensemblePhoto = 'ENSEMBLEを応援キャストに選んだ場合は、選択キャストのシングルショットチェキ（全8種）となります。';

export const fares = [
  { name: 'A席', price: 8800, highlights: ['指定席'], details: ['全席指定。'] },
  { name: '特典付A席', price: 9800, highlights: ['2L版ブロマイド1枚'], details: [
    photo, 'ブロマイドの種類はS席特典と同じです。', ensemblePhoto,
  ] },
  { name: 'S席', price: 12500, highlights: ['前方列保証', '特別ライセンスPASS', '2L版ブロマイド1枚'], details: [
    '前方列保証。', '「アイディール・セミナー」特別ライセンスPASS。', photo, ensemblePhoto,
  ] },
  { name: 'VIP', price: 37777, fullName: 'スペシャルセッションアイディールプラクティックVIPシート', highlights: ['最前中央席・各回8席限定', '開演前舞台ツアー・集合写真撮影'], details: [
    '最前中央席。各公演8席限定。',
    '「アイディール・セミナー」特別ライセンスPASS。',
    photo + ' ブロマイドの種類はS席特典と同じです。',
    '公演パンフレット。',
    '開演前舞台ツアー。',
    '美容整体VIENESSギフトカード。',
  ] },
];
