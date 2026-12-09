export const SITE_CONFIG = {
  // Always canonicalize to https://bookwormlit.com/blog regardless of preview host
  siteOrigin: (process.env.NEXT_PUBLIC_SITE_ORIGIN || 'https://bookwormlit.com').replace(/\/+$/, ''),
  basePath: '/blog',
  blogName: '不細工ハーフ後輩のブログ',
  fullTitle: '不細工ハーフ後輩のブログ｜名著から解き明かす仕事とキャリアの視点',
  brandParent: 'BookWorm',
  tagline: '名著の核心と一次研究を、気取らない後輩目線で明日の仕事に落とし込む実践ブログ。',
  description:
    '名著・ビジネス書の核心と一次研究を「不細工ハーフ後輩」が忖度なしで噛み砕く、BookWorm公式の読書＆仕事術ブログ。',
  authorName: '不細工ハーフ後輩',
  authorRole: 'BookWorm 編集部の毒舌＆堅実なリサーチ担当',
  authorBio:
    '意識高い系のキラキラ自己啓発にアレルギーがある、現場派の後輩キャラ。名著の公開一次情報・国立国会図書館書誌・査読論文だけを武器に「で、明日の職場で何を削って何をやるの？」を本音で整理しています。未購入本は未購入と正直に書き、買わなくていい人はハッキリ止めるのが信条。',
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
    accent: '#2563EB',
  },
  'decision-thinking': {
    id: 'decision-thinking',
    name: '思考整理・優先順位',
    shortName: '思考・仕事術',
    description: 'タスク過多・残業・モヤモヤを断ち切る、名著の判断フレームワークと整理術。',
    accent: '#1E3A8A',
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
    accent: '#0F766E',
  },
  'reading-pillar': {
    id: 'reading-pillar',
    name: '名著まとめ・ガイド',
    shortName: 'まとめ・入門',
    description: '悩み別に読むべき名著と実践ルートを一気見できる保存版ガイド。',
    accent: '#6D28D9',
  },
};

export function canonicalBlogUrl(path = ''): string {
  const clean = path.startsWith('/') ? path : path ? `/${path}` : '';
  return `${SITE_CONFIG.siteOrigin}${SITE_CONFIG.basePath}${clean}`;
}
