type ReviewEntry = {
  title: string;
  note: string;
  link?: string;
  label?: string;
  companyId?: string;
  endDate?: string;
};

export const highlighted: ReviewEntry[] = [
  {
    title: '云筑 · AI 产品经理管培生',
    note: '优先看。成都武侯，2027 届本科。企业需求、提示词和质量评估都匹配。年薪参考 18–23 万，校招宝标注 2027 年 6 月 1 日截止，时刻待核。',
    companyId: 'yzw-procurement-product-trainee-2027',
    endDate: '2027-06-01',
    link: 'https://www.iguopin.com/job/detail?id=218787457573847360',
    label: '国聘申请',
  },
  {
    title: '成都易信 · 产品经理-运营',
    note: '思特奇成都校招有同名岗 00157166，接受物联网工程本科。侧重客户访谈、需求分析和原型确认。薪资、签约主体待核。',
    companyId: 'sitech-ai-product-2027',
    link: 'https://xyzp.myyule.com#/recruit/recruitDetail?dynamicId=2091793743233187840',
    label: '思特奇申请',
  },
  {
    title: '四川川能智网 · 产品经理 / 总监',
    note: '汇总表列 25–35 万/年，但职责栏缺失。另查到的 AI 智能体产品经理要求 2–4 年经验，不能据此认定本岗接受应届生。可按官网公布的渠道核验。',
    link: 'https://www.sccnzw.com/company/527.html',
    label: '官方核验渠道',
  },
  {
    title: '兴蜀人力代招 · 低空智能产品经理',
    note: 'B 端经验优先，涉及智能体、需求文档和适航合规。表列 20.4–24 万/年。实际雇主、工作区县和应届名额待核，不能按代招方认定为国企岗。',
  },
  {
    title: '云筑 · 数智化感知硬件解决方案工程师',
    note: '表列 20–25 万/年，物联网背景相关。实际侧重定位设备选型、组网与现场集成，未核到接受应届生的单岗入口。',
    companyId: 'yzw-procurement-product-trainee-2027',
  },
  {
    title: '长虹虹微 · 整机产品经理（外企德科代招）',
    note: '主导具身硬件开发、试产到量产，软件产品职责有限。未确认应届生可报，代招方不代表外企用工。',
  },
  {
    title: '英格玛代招 · AI 产品经理',
    note: '用户洞察、提示词和 AI 运营方向相关，但明确要求 3–5 年互联网产品或运营经验。',
  },
  {
    title: '宁德时代成都 · 高级生产主管',
    note: '核心是制造现场、生产成本和班组管理，偏离软件产品与需求分析方向。',
  },
];

export const followUps: ReviewEntry[] = [
  {
    title: '安永 · 重庆 SAP 业务顾问培养计划',
    note: '接受 2027 届本科，春节后需到岗实习至少 3 个月并接受短期出差。含配置、测试和上线支持。就业平台列 2K/月，未说明对应阶段，正式待遇待核。',
    link: 'https://app.mokahr.com/campus-recruitment/ey/147388#/job/4e477d5f-fe25-4bd8-b5fd-3ac1d7f16f5c',
    label: '安永校招',
  },
  {
    title: 'Veeva · 上海 Associate Consultant (R&D)',
    note: '医药企业软件的业务流程和方案设计。接受在读计算机本科，申请表写明现场实习，包含数据迁移和测试，薪资及转正待核。',
    link: 'https://careers.veeva.com/job/e7540220-4364-4ca1-9ce1-f1c68b7c50ff/associate-consultant-rd-shanghai-china/',
    label: 'Veeva 职位',
  },
  {
    title: '亚信科技 · 成都 AI 应用产品经理',
    note: 'BOSS 列在校或应届本科。做用户场景调研与 AI 功能设计，单岗面议。先问成都固定月薪能否超过 10K。',
    link: 'https://www.zhipin.com/job_detail/0bf004d118d6aa620nN90t-5FFtW.html',
    label: 'BOSS 直聘',
  },
  {
    title: '药易购 · 成都 AI 产品 / 算法策略管培生',
    note: '金牛区，计算机或 AI 相关本科。职责是需求拆解、产品设计与迭代。锦鲤求职标注 12 月 31 日截止，待确认届别、岗位余量和成都底薪。',
    endDate: '2026-12-31',
    link: 'https://www.iguopin.com/job/detail?id=223279052549524142',
    label: '国聘核对',
  },
  {
    title: '瑞方人力 · 成都 AI 产品经理',
    note: '表列 20–25 万/年，涉及企业智能问答和数据看板。专业写人工智能相关，未确认物联网本科、应届生资格与在招入口。',
  },
];
