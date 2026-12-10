export const SITE_CONFIG = {
  // Always canonicalize to https://bookwormlit.com/blog regardless of preview host
  siteOrigin: (process.env.NEXT_PUBLIC_SITE_ORIGIN || 'https://bookwormlit.com').replace(/\/+$/, ''),
  basePath: '/blog',
  blogName: '不細工ハーフ後輩のブログ',
  fullTitle: '不細工ハーフ後輩のブログ｜名著から解き明かす仕事とキャリアの視点',
  brandParent: 'BookWorm',
  tagline: '名著の一次情報と論文から、明日の仕事をすこし軽くする視点。',
  description:
    '意識高い系のキラキラ自己啓発はクソだと思うSEが、名著の公開一次情報と論文だけで「明日の仕事をすこし軽くする視点」を本音で書くブログ。',
  authorName: '不細工ハーフ後輩',
  authorRole: 'SE・読書メモ書き',
  authorBio:
    '意識高い系のキラキラ自己啓発はクソだと思うSE。名著の公開一次情報と論文だけで「明日の仕事をすこし軽くする視点」を本音で書いています。',
  adsenseClient:
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() || 'ca-pub-1171893137083541',
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || '',
  gscVerification: 'LaFFiqOipEDJF_JomVuuvyftcgOcQUkjGnFC7vRMNR0',
} as const;

export interface CategoryMeta {
  id: string;
  name: string;
  shortName: string;
  description: string;
  accent: string;
}

export const CATEGORIES: Record<string, CategoryMeta> = {
  'work-habits': {
    id: 'work-habits',
    name: '習慣化・先延ばし対策',
    shortName: '習慣・行動',
    description: '三日坊主・先延ばし・意志力頼みを卒業するための、行動科学ベースの実践記事。',
    accent: '#2F6B4F',
  },
  'decision-thinking': {
    id: 'decision-thinking',
    name: '思考整理・優先順位',
    shortName: '思考・仕事術',
    description: 'タスク過多・残業・モヤモヤを断ち切る、名著の判断フレームワークと整理術。',
    accent: '#1E3A5F',
  },
  communication: {
    id: 'communication',
    name: '人間関係・断り方・交渉',
    shortName: '人間関係',
    description: '頼まれごとを断れない・職場の人間関係がしんどいときの心理と線引き手順。',
    accent: '#9A3412',
  },
  'sleep-health': {
    id: 'sleep-health',
    name: '睡眠・回復・パフォーマンス',
    shortName: '睡眠・回復',
    description: '根性論ではなく睡眠学と一次研究から、翌日の集中力を取り戻す現実解。',
    accent: '#3F6212',
  },
  basketball: {
    id: 'basketball',
    name: 'バスケ・NBA',
    shortName: 'バスケ・NBA',
    description: 'NBA観戦環境・バッシュ・ミニバス育成ギア・ユニフォーム選びまで、バスケ関連をひとまとめ。',
    accent: '#C2410C',
  },
  zatsudan: {
    id: 'zatsudan',
    name: '雑談・SEの日常',
    shortName: '雑談',
    description: 'キラキラ自己啓発へのツッコミやSE現場のあるある、ゆるい雑記・コラム。',
    accent: '#9A6B42',
  },
  'reading-pillar': {
    id: 'reading-pillar',
    name: '名著まとめ・ガイド',
    shortName: 'まとめ',
    description: '悩み別に読むべき名著と実践ルートを一気見できる保存版ガイド。',
    accent: '#5B4B8A',
  },
};

export function canonicalBlogUrl(path = ''): string {
  const clean = path.startsWith('/') ? path : path ? `/${path}` : '';
  return `${SITE_CONFIG.siteOrigin}${SITE_CONFIG.basePath}${clean}`;
}
