import type { SeedOpportunity } from './opportunities';

export type StoredOpportunity = SeedOpportunity & {
  compensation: string;
  stage: string;
  appliedAt: string | null;
  nextActionAt: string | null;
  notes: string;
  favorite: boolean;
  archived: boolean;
  isCustom: boolean;
  createdAt?: string;
  updatedAt?: string;
};

const progressFields = [
  'stage', 'appliedAt', 'nextActionAt', 'notes', 'favorite', 'archived',
] as const;

export function normalizeCompanyName(company: string) {
  // This city is part of a subsidiary's legal name, not an optional card annotation.
  if (/^中资环电子循环利用[（(]深圳[）)](?:有限公司)?$/.test(company.normalize('NFKC').trim())) {
    return '中资环电子循环利用深圳';
  }
  if (/^(?:联通[（(]?广东[）)]?产业互联网(?:有限公司)?|广东联通产互)$/.test(company.normalize('NFKC').trim())) {
    return '联通广东产业互联网';
  }
  const normalized = company
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/(?:集团股份有限公司|股份有限公司|有限责任公司|有限公司|控股集团|科技集团|集团)$/g, '')
    .replace(/[^a-z0-9\u3400-\u9fff]/g, '');
  // 已确认的同一招聘品牌/经营主体别名，避免用户手动记录与新种子重复；不按集团名称泛合并子公司。
  const aliases: Record<string, string> = {
    丰益信息技术: '丰益信息',
    丰益上海信息技术: '丰益信息',
    益海嘉里丰益信息: '丰益信息',
    平安科技ai医健部: '平安科技',
    广东电信规划设计院: '广东省电信规划设计院',
    hitachienergychongqingtransformercompanyltd: '重庆日立能源变压器',
    hitachienergychongqingtransformercoltd: '重庆日立能源变压器',
    日立能源重庆变压器: '重庆日立能源变压器',
    毕马威: '毕马威中国',
    kpmg: '毕马威中国',
    kpmgchina: '毕马威中国',
    博世: '博世中国',
    博世投资: '博世中国',
    bosch: '博世中国',
    成都超有爱科技: '百词斩',
    云筑: '中建电子商务',
    云筑信息科技: '中建电子商务',
    北京思特奇信息技术: '思特奇',
    中远海科: '中远海运科技',
    中国东信: '中国东信',
    东盟信息港: '中国东信',
    中国东盟信息港: '中国东信',
    caih: '中国东信',
    afari: '千里科技',
    千里智驾: '千里科技',
    千里智驾科技: '千里科技',
    重庆千里智驾科技: '千里科技',
    重庆千里科技: '千里科技',
    aiadigital: '友邦资讯科技',
    友邦资讯科技广州: '友邦资讯科技',
    友邦保险数字科技中心: '友邦资讯科技',
    惠州市德赛西威汽车电子: '德赛西威',
    desaysv: '德赛西威',
    银联: '中国银联',
    unionpay: '中国银联',
    虾皮: 'shopee',
    深圳虾皮信息科技: 'shopee',
    施耐德: '施耐德电气',
    schneiderelectric: '施耐德电气',
    双鹿电池: '宁波金山双鹿电池',
    sonluk: '宁波金山双鹿电池',
    中宏人寿: '中宏保险',
    中宏人寿保险: '中宏保险',
    manulifesinochem: '中宏保险',
    obsbot: 'obsbot寻影',
    寻影: 'obsbot寻影',
    睿魔智能科技: 'obsbot寻影',
    睿魔智能: 'obsbot寻影',
    浙江古茗科技: '古茗',
    古茗科技集团: '古茗',
    古茗科技: '古茗',
    古茗茶饮: '古茗',
    北京水滴科技集团: '水滴',
    水滴公司: '水滴',
    三花控股集团: '三花控股',
    四川差旅壹号国际旅行社: '差旅壹号',
    四川我要去哪科技: '差旅壹号',
    '517la': '差旅壹号',
    成都海艺互娱科技: '海艺科技',
    成都海艺智创科技: '海艺科技',
    成都海集科技: '海艺科技',
    海艺互娱: '海艺科技',
    海艺ai: '海艺科技',
    seaart: '海艺科技',
    华润万家生活超市: '华润万家',
    深圳市韶音科技: '韶音科技',
    韶音: '韶音科技',
    shokz: '韶音科技',
    同程网络科技: '同程旅行',
    同程: '同程旅行',
    tongcheng: '同程旅行',
    杭州海康威视数字技术: '海康威视',
    海康: '海康威视',
    hikvision: '海康威视',
    boevaritronix: '京东方精电',
    广州发展新能源: '广州发展新能源集团',
    广发新能源: '广州发展新能源集团',
    外运长江: '中国外运长江',
    宝时得: '宝时得科技',
    宝时得机械: '宝时得科技',
    宝时得机械中国: '宝时得科技',
    positec: '宝时得科技',
    上海商米科技: '商米',
    商米科技: '商米',
    sunmi: '商米',
    上海声网科技: '声网',
    上海兆言网络科技: '声网',
    agora: '声网',
    深城交科技: '深城交',
    深圳市城市交通规划设计研究中心: '深城交',
    国数集团: '国家数据',
    国数: '国家数据',
    tcl格创东智: '格创东智',
    格创东智深圳科技: '格创东智',
    格创东智科技: '格创东智',
    中电长城: '中电长城科技',
    wps: '金山办公',
    wps金山办公: '金山办公',
    珠海金山办公软件: '金山办公',
    北京金山办公软件: '金山办公',
    浙农集团股份: '浙农股份',
    浙农: '浙农股份',
    广州广汽商贸物流: '广汽商贸物流',
    微派: '微派网络',
    武汉微派网络科技: '微派网络',
    厦门亿联网络技术: '亿联网络',
    国投智能信息: '国投智能',
    美亚柏科: '国投智能',
    厦门市美亚柏科信息: '国投智能',
    中通服软件科技: '中通服软件',
    帆软软件: '帆软',
    得物app: '得物',
    上海得物信息集团: '得物',
    上海识装信息科技: '得物',
    浙江核新同花顺网络信息: '同花顺',
    卓望数码: '卓望',
    卓望数码技术: '卓望',
    卓望数码技术深圳: '卓望',
    上海耳序: '信也科技',
    上海耳序信息技术: '信也科技',
  };
  return aliases[normalized] || normalized;
}

function hasUserDecision(item: StoredOpportunity | undefined) {
  if (!item) return false;
  return item.isCustom
    || item.stage !== '待投递'
    || Boolean(item.appliedAt || item.nextActionAt || item.notes || item.favorite || item.archived);
}

export function mergeOpportunities(
  seeds: SeedOpportunity[],
  stored: StoredOpportunity[],
  now = new Date().toISOString(),
): StoredOpportunity[] {
  const previousById = new Map(stored.map((item) => [item.id, item]));
  const storedByCompany = new Map<string, StoredOpportunity[]>();
  for (const item of previousById.values()) {
    const key = normalizeCompanyName(item.company);
    if (!key) continue;
    storedByCompany.set(key, [...(storedByCompany.get(key) || []), item]);
  }

  const seedIds = new Set(seeds.map((item) => item.id));
  const preferredSeedByCompany = new Map<string, SeedOpportunity>();
  for (const item of seeds) {
    const key = normalizeCompanyName(item.company);
    const preferred = preferredSeedByCompany.get(key);
    if (!preferred || item.recommendation > preferred.recommendation) {
      preferredSeedByCompany.set(key, item);
    }
  }

  const skippedSeedIds = new Set<string>();
  const dedupedSeeds = seeds.filter((item) => {
    const previous = previousById.get(item.id);
    if (hasUserDecision(previous)) return true;
    const key = normalizeCompanyName(item.company);
    if (preferredSeedByCompany.get(key)?.id !== item.id) {
      skippedSeedIds.add(item.id);
      return false;
    }
    const sameCompany = storedByCompany.get(key) || [];
    const duplicate = sameCompany.some((storedItem) =>
      storedItem.id !== item.id &&
      (!seedIds.has(storedItem.id) || hasUserDecision(storedItem)),
    );
    if (duplicate) skippedSeedIds.add(item.id);
    return !duplicate;
  });

  const current = dedupedSeeds.map((item): StoredOpportunity => {
    const next: StoredOpportunity = {
      ...item, compensation: item.compensation || '未公开',
      stage: item.initialStage || '待投递', appliedAt: item.initialAppliedAt || null,
      nextActionAt: null, notes: '',
      favorite: false, archived: false, isCustom: false,
      createdAt: now, updatedAt: now,
    };
    const previous = previousById.get(item.id);
    if (previous) {
      for (const field of progressFields) {
        if (previous[field] !== undefined) {
          (next[field] as unknown) = previous[field];
        }
      }
      next.createdAt = previous.createdAt || now;
      next.updatedAt = previous.updatedAt || now;
    }
    return next;
  });
  // 已导入的种子按ID去重。移出推荐的历史记录仍保存，不能变成自定义记录重新出现。
  // 同公司已有用户决策时，新种子不会再生成第二张卡；被跳过的新种子历史也一并丢弃。
  const historyAndCustom = [...previousById.values()].filter((item) =>
    !seedIds.has(item.id) && !skippedSeedIds.has(item.id),
  );
  return [...current, ...historyAndCustom];
}
