export type ScreeningReview = {
  eligible: boolean;
  reason: string;
  salaryKind?: '本届公开' | '招聘转载参考' | '往届参考' | '未公开';
  monthlyMin?: number;
  salarySourceUrl?: string;
  salarySourceLabel?: string;
  exceptionReason?: string;
  stoppedAsOf?: string;
  // Also track a different opening on the same employer card.
  relatedRoles?: { title: string; applyUrl: string; note: string; endDate?: string; compensation?: string }[];
};

// 城市边界独立于岗位质量：不去北京、西安；其他小城市若没有明确的目标城市工作地，先不占待投递列表。
export const locationExclusions: Record<string, string> = {
  'cnnc-huahui-ai-product-2027': '该AI产品经理目前仅列北京，与你明确不去北京的选择冲突。',
  'huaneng-beijing-digital-2027': '工作地仅北京。',
  'bankofbeijing-ai-tech-2027': '工作地仅北京及顺义研发中心。',
  'huice-b2b-product-2027': '具体产品经理岗位仅北京。',
  'autohome-b2b-product-2027': '具体B端产品经理岗位仅北京。',
  'ninebot-navimow-product-2027': '未岚大陆这条软件产品经理岗位仅北京。',
  'bankcomm-fintech-2027': '仅交通银行大连分行；你已明确不考虑这条岗位，且分行储备生未保证长期从事产品/需求分析。',
  'sinopec-shengli-ai-application-2027': '工作地以山东东营为主，不在你优先的一线、新一线或南方沿海高科技城市范围。',
  'cmcc-qinghai-solution-2027': '岗位主要在青海各地，与你的目标城市不符。',
  'wisdom-power-solution-marketing-2027': '岗位基于烟台并要求驻外，尚不能锁定你愿意常驻的目标城市。',
};

const preferredCityNames = [
  '上海', '深圳', '广州', '杭州', '成都', '武汉', '南京', '苏州', '合肥', '长沙',
  '东莞', '无锡', '宁波', '青岛', '厦门', '福州', '珠海', '惠州', '常州', '天津',
];

export function getPreferredCityNote(city: string) {
  if (!/北京|西安/.test(city)) return null;
  const preferred = preferredCityNames.filter((name) => city.includes(name));
  if (preferred.length === 0) {
    return '北京/西安不投；只有在网申页确认这条具体岗位可选你接受的城市后才继续。';
  }
  return `只考虑${preferred.join('、')}等可接受城市；北京/西安不投。多城市公告不等于该具体岗位每个城市都有名额，请在网申页逐岗核对。`;
}

// 2026-09-14：按具体岗位审核；“大厂”仅指互联网超大厂，产业科技企业不因规模自动排除。
const exclusions: [string, string[]][] = [
  ['同公司已有更早的主记录；重复岗位默认隐藏，但已有准备/投递进度仍保留', [
    'cloudview-browser-ai-product-2027', 'autohome-ai-agent-product-2027',
  ]],
  ['互联网超大厂不再新增推荐；已有准备或投递进度继续保留', [
    'baidu-ai-pm-2027', 'alibaba-cloud-product-2027', 'alibaba-group-product-2027',
    'pdd-campus-2027',
  ]],
  ['规模不作为排除理由，但这些旧集团入口或泛岗位尚未通过本科具体产品岗与薪资证据复核', [
    'dji-digital-2027', 'oppo-internet-pm-2027',
    'dji-campus-2027',
    'lenovo-product-2027', 'xiaopeng-ai-product-2027', 'li-auto-product-2027',
    'chinatelecom-campus-2027', 'catl-campus-2027',
    'ke-product-2027', 'yonyou-b2b-product-2027',
    'byd-energy-digital-2027',
    'chnenergy-xinjiang-digital-2027', 'sany-digital-energy-2027',
    'star-net-product-2027', 'inspur-datacenter-product-2027',
  ]],
  ['偏项目管理、实施交付、工程服务或非产品工作，不再主动推荐', [
    'metax-product-2027', 'hand-ai-consultant-2027', 'transwarp-ai-delivery-2027',
    'foxess-solution-2027',
    'cetc-digital-project-client-2027', 'dongfang-electric-solution-2027',
    'neusoft-consulting-2027',
  ]],
  ['私企公开月薪下限不足1万元；不以区间上限判断符合要求', [
    'sifang-power-solution-2027', 'luoshu-ai-energy-2027',
  ]],
  ['尚缺同城市应届产品岗的可靠月薪参考，暂不计入高薪推荐', [
    'duxiaoman-ai-pm-2027', 'insta360-ai-pm-2027',
    'sigenergy-sales-service-2027', 'hoymiles-product-engineer-2027',
  ]],
  ['未核实到计算机本科匹配的具体产品岗，不用专业大类或集团入口代替岗位', [
    'voyah-product-digital-2027',
    'fiberhome-solution-product-2027',
    'hei-digital-energy-2027', 'huadian-zhejiang-digital-2027',
  ]],
];

export const screeningReviews: Record<string, ScreeningReview> = {
  'wilmar-it-agent-016006': {
    eligible: true, salaryKind: '未公开',
    reason: '上海丰益信息的校招智能体应用方向，计算机相关本科可报。重点是需求拆解、方案评审与原型验证，另有 AI 辅助数据分析要求。',
    exceptionReason: '含方案落地和排期，面试前确认技术工作占比、薪资和加班安排。未确认高福利。',
  },
  'pingan-tech-health-agent-2027': {
    eligible: true, salaryKind: '未公开',
    reason: '官网明确招收 2027 届本科，工作地包括成都。知识库、工具调用、交互和评测与 AI 产品经历匹配。',
    exceptionReason: '同城同届同类岗位参考超过 10K，仅供筛选。平安科技成都单岗未披露薪资，不计为已确认过线。',
    salarySourceUrl: 'https://jy.scu.edu.cn/index/index/employjobdetail.html?data=MDAwMDAwMDAwMJG6n3_Ed6imi4qQtLh4Y9-Kz7bOs4bddricp9CWi5qikaeWacSdqLqGfaK2w4iil5C4zNbGiL-E',
    salarySourceLabel: '川大就业网 · 彩讯同届 AI 产品经理，工作地含成都，仅作市场参考',
  },
  'gptdi-chengdu-data-consulting-2027': {
    eligible: true, salaryKind: '未公开',
    reason: '中国通服广东公司招聘，数据要素方向明确接受计算机本科、列成都。核心工作含需求分析与业务建模，需接受驻点。',
  },
  'hitachi-energy-chongqing-r0140801': {
    eligible: true, salaryKind: '未公开',
    reason: '能源行业经营分析和看板方向。官网接受 0 年经验的计算机本科，需核对毕业到岗时间与 BI 工具要求。',
  },
  'kpmg-technology-chengdu-2027': {
    eligible: true, salaryKind: '未公开',
    reason: '成都 26/27 校招有数智化咨询方向，需确认能否定向及唯一志愿的使用规则。',
  },
  'bosch-ewm-suzhou-graduate': {
    eligible: true, salaryKind: '未公开',
    reason: '博世明确接受计算机应届本科，含业务需求和流程分析。',
    exceptionReason: '外企全职顾问备选，含实施与上线支持。年薪、工作强度及 2027 届入职时间未确认。',
  },
  'baicizhan-consumer-chengdu-2027': {
    eligible: true, salaryKind: '本届公开', monthlyMin: 12000,
    reason: '成都 27 届本科产品岗，侧重需求分析和产品设计，C 端方向放在备选。',
    salarySourceUrl: 'https://www.zhipin.com/zhaopin/60f1557113b5d0d91Hd_3d-9EA~~/',
    salarySourceLabel: 'BOSS 直聘列明 12–20K/月 × 15 薪',
  },
  'coscoshipping-tech-ai-product-2027': {
    eligible: true,
    reason: '央企子公司新发本科产品校招，航运 AI 场景需要行业需求拆解、原型与数据分析，重庆是单岗公开工作地。',
    salaryKind: '未公开',
  },
  'caih-product-trainee-2027': {
    eligible: true,
    reason: '国有控股企业独立产品方向，计算机本科可报，负责 AI 业务需求和产品迭代，深圳名额及英语六级需确认。',
    salaryKind: '本届公开',
    salarySourceUrl: 'https://scc.hnu.edu.cn/detail/job?id=3232229&online_id=3592366',
    salarySourceLabel: '湖南大学就业网雇主同届南宁校招综合区间 10–15K/月，深圳产品单岗待核',
  },
  'qianli-robotaxi-agent-product-chengdu-2027': {
    eligible: true,
    reason: '成都单岗主要做车队场站软件产品定义与设备联动，本科不限专业，Agent 及真实硬件实践有明示要求。',
    salaryKind: '未公开',
    salarySourceUrl: 'https://www.scfai.edu.cn/xsc/info/1015/21052.htm',
    salarySourceLabel: '四川美院刊登的千里智驾本届雇主简章与福利，未列成都单岗薪资',
  },
  'aia-digital-ai-product-2027': {
    eligible: true,
    reason: '外企 2027 届本科校招，设有 AI 产品设计与需求管理方向。成都在本批招聘城市内，具体名额待网申确认。',
    salaryKind: '未公开',
  },
  'desay-sv-product-chengdu-2027': {
    eligible: true,
    reason: '成都正式校招，AI 产品方向做智能体产品需求和迭代，接受计算机本科，英语六级是硬条件。',
    salaryKind: '本届公开',
    salarySourceUrl: 'https://gdjy.hfut.edu.cn/detail/online?id=3575857',
    salarySourceLabel: '德赛西威同届惠州产品项目类 10–15K/月及福利，成都单岗未公开',
  },
  'unionpay-shanghai-business-product-2027': {
    eligible: true,
    reason: '上海总公司招 13 人，计算机本科可报，包含支付产品策划与业务分析。公告正文写明 12月16日24:00 截止。',
    salaryKind: '未公开',
  },
  'shopee-insurance-core-product-2027': {
    eligible: false, stoppedAsOf: '2026-12-27',
    reason: '锦鲤求职标注保险核心系统产品经理已停招，保留已投进度。',
    salaryKind: '招聘转载参考',
    salarySourceUrl: 'https://www.zhipin.com/zhaopin/3d6367c51f01c3d31HN-09u7EQ~~/',
    salarySourceLabel: '深圳同名社招 15–25K/月 × 15 薪参考，2027 校招单岗未公开',
  },
  'schneider-industrial-ai-consultant-2027': {
    eligible: true,
    reason: '上海 2027 星熠单岗，工业软件需求、AI 智能体集成与生态协作和现有经历贴合。',
    salaryKind: '未公开',
    exceptionReason: '能源科技外企岗位，匹配工业软件与 AI 应用两段经历，职责含技术售前和集成，正式薪资及出差待确认。',
  },
  'sonluk-ai-digital-trainee-2027': {
    eligible: true,
    reason: '宁波 2027 本科 AI 数字管理方向，做制造企业 AI 工具业务应用，可直接走企业招聘邮箱。',
    salaryKind: '未公开',
    exceptionReason: '港资控股制造企业的 AI 数字化方向，校招公告列住宿、餐食和班车，单岗薪资与培养后的职责待确认。',
  },
  'manulife-next-ai-data-2027': {
    eligible: true,
    reason: '上海总部业务需求与 AI 应用管培岗，计算机本科优先，建模要求较高，列为备选。',
    salaryKind: '未公开',
  },
  'obsbot-software-product-chengdu-2027': {
    eligible: true,
    reason: '成都本科软件产品岗，负责智能影像软件规划、用户需求和迭代。正式 Offer 后需提前实习至少两个月，薪资仅有往届相近方向参考。',
    salaryKind: '往届参考', monthlyMin: 12000,
    salarySourceUrl: 'https://www.shushuqiuzhi.com/article/207784',
    salarySourceLabel: '2026 届寻影软件产品经理商业化方向 12–15K/月，本届单岗未公布',
  },
  'guming-it-product-2027': {
    eligible: true,
    reason: '杭州普通 IT 产品管培岗，计算机本科适配，岗位包含供销仓配、IoT 需求和 AI 产品验证。',
    salaryKind: '本届公开', monthlyMin: 20000,
    salarySourceUrl: 'https://cn.linkedin.com/jobs/view/it%E4%BA%A7%E5%93%81%E7%AE%A1%E5%9F%B9%E7%94%9F-mj002998-at-%E6%B5%99%E6%B1%9F%E5%8F%A4%E8%8C%97%E7%A7%91%E6%8A%80%E6%9C%89%E9%99%90%E5%85%AC%E5%8F%B8-4489315056',
    salarySourceLabel: '古茗 MJ002998 同岗猎聘报价，领英同步 20–28K/月',
  },
  'waterdrop-ai-product-shenzhen-2027': {
    eligible: true,
    reason: '深圳 2027 届本科 AI 产品岗，做垂直 AI 助手，RAG 和 Agent 经历直接适配。',
    salaryKind: '本届公开', monthlyMin: 20000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/462506',
    salarySourceLabel: '水滴 HR 牛客原帖 20–25K/月 × 12薪',
  },
  'sanhua-product-management-2027': {
    eligible: true,
    reason: '杭州本科可投的产品管理管培方向，职责含需求、路线图与版本迭代；注意轮岗后定岗。',
    salaryKind: '本届公开', monthlyMin: 13000,
    salarySourceUrl: 'https://cn.linkedin.com/jobs/view/2027%E5%B1%8A%E5%85%A8%E7%90%83%E7%AE%A1%E5%9F%B9%E7%94%9F%EF%BC%88%E4%BA%A7%E5%93%81%E7%AE%A1%E7%90%86%EF%BC%89-at-%E4%B8%89%E8%8A%B1%E6%8E%A7%E8%82%A1%E9%9B%86%E5%9B%A2%E6%9C%89%E9%99%90%E5%85%AC%E5%8F%B8-4487872542',
    salarySourceLabel: '三花杭州产品管理同岗猎聘报价，领英同步 13–22K/月',
  },
  '517la-b2b-product-chengdu-2027': {
    eligible: true,
    reason: '成都金牛区2027届B端产品经理，计算机本科优先。雇主同届两份单岗均为12K起，总简章另列10K起，正式月薪待确认。',
    salaryKind: '本届公开', monthlyMin: 12000,
    salarySourceUrl: 'https://www.zhipin.com/job_detail/b8ba4fe18218babb0nJ53t26F1dU.html',
    salarySourceLabel: '差旅壹号 BOSS 直聘成都校招单岗 12–14K × 13薪',
  },
  'seaart-ai-product-chengdu-2027': {
    eligible: true,
    reason: '成都在招批次的正式本科 AI 产品岗。单岗月薪下限12K，职责覆盖PRD、原型及AI功能效果分析。',
    salaryKind: '本届公开', monthlyMin: 12000,
    salarySourceUrl: 'https://jy.scu.edu.cn/index/index/employjobdetail.html?data=MDAwMDAwMDAwMJG6n3_Ed6imi4qQtLh4Y96KubbSsmHddricp9CWi5qikaeWacSdqLqGfaK2w4iil5C4zNbGiL-E',
    salarySourceLabel: '成都海艺互娱在四川大学就业网发布的本届成都 AI 产品经理单岗为12–20K/月。',
  },
  'cr-vanguard-ai-product-shenzhen-2027': {
    eligible: true,
    reason: '央企旗下深圳总部 AI 产品岗，计算机相关本科可投，岗位明确要求 AI 产品实习和大模型项目经历。',
    salaryKind: '未公开',
  },
  'shokz-it-product-trainee-shenzhen-2027': {
    eligible: true,
    reason: '深圳正式批明确接受计算机相关本科。内部 IT 产品管培生含 AI 产品方向，往届深圳同岗公开月薪下限超过 12K。',
    salaryKind: '往届参考', monthlyMin: 18000,
    salarySourceUrl: 'https://m.zhipin.com/zhaopin/bbfa12b57e07207f0HF83tm7/',
    salarySourceLabel: '韶音科技 BOSS 直聘公开列表：深圳 IT 产品经理管培生（26 届校招）18–25K/月×14 薪。',
  },
  'tongcheng-b2b-commercial-product-suzhou-2027': {
    eligible: true,
    relatedRoles: [{
      title: '成都 · 技术产品经理（中后台与 AI 知识工程，2027 届）',
      applyUrl: 'https://mhr.ly.com/recruit/schoolPortal/',
      note: '11月30日补招公告再次列出成都正式岗。做国际机票中后台的流程规则、PRD、AI 问答与知识检索，理工本科优先，要求 SQL 和 Python 基础。成都薪资和正式截止待核。官网搜「中后台与AI知识工程」，选正式岗。',
    }],
    reason: '苏州本科中后台岗，覆盖商户工具和 AI 应用。苏州同届相近产品岗公开月薪下限超过 10K，此岗实际薪资待确认。',
    salaryKind: '招聘转载参考', monthlyMin: 14000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/470611',
    salarySourceLabel: '同程校招经理在牛客发布的苏州前端产品经理（27 届）14–20K/月×14 薪，属于同届同城相近岗位。',
  },
  'hikvision-product-management-hangzhou-2027': {
    eligible: true,
    reason: '杭州在招的2027届本科产品岗，计算机相关专业优先。职责涉及需求、定义、原型和迭代。',
    salaryKind: '未公开',
  },
  'unicom-guangdong-industrial-internet-product-2027': {
    eligible: true,
    reason: '央企下属公司广州在招本科岗，计算机相关优先，职责是企业客户需求调研和平台产品运营。尾号87505的正文未列专业成绩排名门槛。',
    salaryKind: '未公开',
    salarySourceUrl: 'https://xiaoyuan.zhaopin.com/job/CC145093010J40890487505',
    salarySourceLabel: '招聘系统面议，结构化薪资区间口径待确认。',
  },
  'boe-varitronix-vehicle-product-planning-chengdu-2027': {
    eligible: true,
    reason: '国有控股产业公司成都校招产品企划岗，接受本科，偏好理工科。职位适配度取决于是否看重物联网背景以及实际产品企划职责占比。',
    salaryKind: '未公开',
  },
  'gdg-renewables-power-trading-chengdu-2027': {
    eligible: true,
    reason: '市属国企子公司成都电力交易岗，雇主简章明确接受计算机科学等相关本科。电力交易业务与实习直接相关。',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://job.ncepu.edu.cn/zpgg/dc5df0b48bc64f838a465596658a29ec.htm',
    salarySourceLabel: '华北电大雇主本届电力交易岗列10–18K/月，公告列六险二金。成都实际定薪待确认。',
  },
  'sinotrans-yangtze-requirements-product-nanjing-2027': {
    eligible: true,
    reason: '央企子公司南京全职校招单岗开放。需求分析、知识库和AI产品职责匹配。官网未明确学历，优先核资格。',
    salaryKind: '未公开',
    salarySourceUrl: 'https://sinotrans.zhiye.com/campus/detail?jobAdId=b24e92ea-6f00-430a-89e2-27b76f5026b5',
    salarySourceLabel: '官方 J34280 面议，未公布福利金额。',
  },
  'positec-overseas-product-suzhou-2027': {
    eligible: true,
    reason: '苏州本科工科产品岗，新发布且有投递入口。岗位做功能定义、产品规划和迭代，薪资有本届同城同类岗位参考。',
    salaryKind: '招聘转载参考', monthlyMin: 12000,
    salarySourceUrl: 'https://51uns.bysjy.com.cn/Announce/Details/3618012?schoolCode=10710',
    salarySourceLabel: '长安大学就业网投递表：宝时得本届苏州产品专员12–20K/月，海外市场单岗未报价。',
  },
  'sunmi-dmp-product-shanghai-2027': {
    eligible: true,
    reason: '上海企业设备管理SaaS的2027产品岗，物联网经验明确加分，雇主单岗公开薪资与投递窗口。',
    salaryKind: '本届公开', monthlyMin: 15000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/474283',
    salarySourceLabel: '商米HR发布的DMP单岗为15–20K/月 × 14薪',
  },
  'agora-b2b-product-shanghai-2027': {
    eligible: true,
    reason: '官网在招的2027届B端产品岗位，计算机本科可报。牛客上海校招岗位的职责与官网一致，明确平台规划与迭代。',
    salaryKind: '本届公开', monthlyMin: 15000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/396475',
    salarySourceLabel: '声网HR发布的上海同职责校招岗为15–25K/月 × 15薪',
  },
  'sutpc-international-product-shenzhen-2027': {
    eligible: true,
    reason: '深圳市属国企子公司的智慧交通平台产品岗位，接受计算机类本科，做海外行业产品定义、规划和迭代。',
    salaryKind: '本届公开', monthlyMin: 10500,
    salarySourceUrl: 'https://job.xidian.edu.cn/teachin/view/id/126950',
    salarySourceLabel: '西电就业网雇主本届具体岗位薪资档为10500–14999元/月',
  },
  'cndg-data-product-2027': {
    eligible: true,
    reason: '新央企明确的2027数据产品岗，计算机本科可报，做产品规划、需求及数据服务设计。雄安按点名企业单独考虑。',
    salaryKind: '未公开',
    salarySourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/120331.html',
    salarySourceLabel: '雇主本届整批招聘页列10–15K，具体岗工资未披露',
    exceptionReason: '雄安为城市备选，接受该工作地再申请。官方截止11月30日17:00，每人限报1岗。',
  },
  'getech-tcl-ai-product-shenzhen-2027': {
    eligible: true,
    reason: 'TCL官网工业智能体及语义平台产品岗位，明确计算机本科可报，深圳。RAG与知识图谱产品高度相关，薪资先核。',
    salaryKind: '招聘转载参考',
    salarySourceUrl: 'https://www.jobstore.com/cn/job/l32171611/ai-job',
    salarySourceLabel: '同名同职责深圳岗位，Jobstore标注月薪10–15K为平台估算',
    exceptionReason: 'TCL指定企业下的高匹配岗位。平台估算供参考，尚未证实固定月薪达到1万元。',
  },
  'cec-greatwall-hardware-product-shenzhen-2027': {
    eligible: true,
    reason: '央企下属深圳工控产品岗位，转载单岗注明计算机本科和真实产品职责。官网入口内需核对具体岗位状态。',
    salaryKind: '未公开',
    exceptionReason: '物联网硬件产品备选。需了解计算机架构并确认硬件故障支持占比。',
  },
  'wps-ai-product-zhuhai-2027': {
    eligible: true,
    reason: '官方珠海具体岗开放，2027本科计算机可报、职责是AI应用产品；雇主本届同岗三城合并公告15–20K，不把名额及薪资说成珠海单岗保证',
    salaryKind: '本届公开', monthlyMin: 15000,
    salarySourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/118435.html',
    salarySourceLabel: '南开雇主本届AI应用产品同岗三城合并公告；官网珠海具体岗未单独公布工资',
  },
  'zjamp-trade-hangzhou-2027': {
    eligible: true,
    reason: '浙江供销系统公有控股企业经营备选；本科薪资有同届同岗证据，但计算机专业及重点高校口径待确认，不属于确定可报的产品岗位',
    salaryKind: '本届公开', monthlyMin: 10500,
    salarySourceUrl: 'https://hzau.91wllm.cn/job/view/id/2160018/from_type/4/from_id/1008361',
    salarySourceLabel: '华中农大雇主2027贸易业务单岗，10.5–14.999K/月；4人',
    exceptionReason: '供销系统经营贸易低推荐备选：先核实专业和学校口径；含销售/物流/结算和出差，不能当产品经理或已获准报名',
  },
  'gac-logistics-business-systems-2027': {
    eligible: true,
    reason: '本届具体业务系统分析岗接受计算机本科，广州番禺，雇主公开12–13万年包；核心为需求、流程、业务数据分析，非开发',
    salaryKind: '本届公开',
    salarySourceUrl: 'https://jy.gzhu.edu.cn/web/Index/jobs-brief-detail?id=18505',
    salarySourceLabel: '广州大学雇主2027同岗年薪12–13万；固定月薪未披露',
    exceptionReason: '国企约12万年包且需求/业务分析直接匹配；接受部分一线需求调研和落地跟进，不是研发或现场调试备选',
  },
  'sinotrans-east-trainee-shanghai-2027': {
    eligible: true,
    reason: '官网开放的2027上海本科不限专业管培岗；经营备选，不等于产品定岗，研究生优先不是硕士硬限',
    salaryKind: '未公开',
    exceptionReason: '央企经营培养低推荐备选：薪酬与福利未核实，未达到已证实约12万放宽线；先核待遇、轮岗和定岗后再投入准备',
  },
  'crrg-shenzhen-base-operations-2027': {
    eligible: true,
    reason: '官网2027深圳具体经营运营岗接受计算机本科；低推荐备选，非产品或研发，不把新央企背景当高薪或低竞争证据',
    salaryKind: '本届公开', monthlyMin: 6000,
    salarySourceUrl: 'https://xyz.51job.com/external/apply.aspx?jobid=173844515&ctmid=9545724',
    salarySourceLabel: '资环官方校招所链接的173844515具体岗：6千–1.2万/月，非集团年薪30万承诺',
    exceptionReason: '央企经营分析备选：本科计算机可报、深圳；待遇可能低于12万，仅在接受公开薪资和运营方向时考虑，排在产品岗位之后',
  },
  'wepie-backoffice-product-2027': {
    eligible: true,
    reason: '官方27届本科正式中后台产品岗、武汉、后台/SaaS经验优先；雇主高校本届同岗公开工资档10.5–14.999K',
    salaryKind: '本届公开', monthlyMin: 10500,
    salarySourceUrl: 'https://ccnu.91wllm.cn/campus/view/id/1001585',
    salarySourceLabel: '华中师大雇主本届中后台产品经理职位表；不是用公司其他岗位工资或15–20K传闻代替',
  },
  'yealink-product-manager-2027': {
    eligible: true,
    reason: '官网厦门本科计算机/软件产品正式校招，CET6契合；按用户允许估薪，用26届同城同类产品转载10–15K参考，本届面议、非保证达标',
    salaryKind: '往届参考', monthlyMin: 10000,
    salarySourceUrl: 'https://www.shushuqiuzhi.com/article/180460',
    salarySourceLabel: '26届厦门信息化产品经理10–15K第三方转录；原BOSS正文未亲读，非本届J12321报价，先核工资再投入',
  },
  'sdic-intelligence-agent-xiamen-2027': {
    eligible: true,
    reason: '国投智能官方具体本科全职Agent岗，完整字段确认厦门，需求/知识库/RAG与实习相关；偏Python研发、薪资未知，低推荐技术备选',
    salaryKind: '未公开',
    salarySourceUrl: 'https://hr.300188.cn/campus/detail?jobAdId=1e6f5b07-30e1-4c97-97a1-53f7a9c174fe',
    salarySourceLabel: '官网单岗面议，没有12万年包或具体福利金额证据',
    exceptionReason: '本科央企AI技术相邻备选，知识库和需求设计相关但须有Python/API实操；不因央企身份假定待遇或已满足开发能力',
  },
  'ccssoft-agent-chengdu-2027': {
    eligible: true,
    reason: '中国电信官网中通服软件10月26日新发成都本科Agent岗，计算机/软工可投，RAG与知识产品相关但Java生产开发门槛高，推荐2/5',
    salaryKind: '未公开',
    salarySourceUrl: 'https://job.chinatelecom.com.cn/wt/TELE/web/index/webPosition210!getOnePosition?postIdEnc=00e4fa8f2ced0631&recruitType=1&columnId=1&brandCode=1&importPost=0',
    salarySourceLabel: '官方单岗未公开工资与福利，不套其他通服单位报价或10月30日截止',
    exceptionReason: '央企AI应用研发备选，明确区别纯产品；须补Java/Spring及Agent生产案例，未知待遇不认定达12万或轻松',
  },
  'ths-aime-agent-product-2027': {
    eligible: true,
    reason: '官网2251为2027本科杭州AI产品岗，RAG/Agent问答与实习直接对应；工资用历史同城本科产品校招参考，明确非本届保证',
    salaryKind: '往届参考', monthlyMin: 10000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/57915',
    salarySourceLabel: '同花顺杭州本科产品经理历史校招10–20K×15，已结束、届别未标，不是本次投递入口',
  },
  'dewu-supplychain-ai-platform-2027': {
    eligible: true,
    reason: '官方2027本科明确含物联网，上海供应链AI平台的设备/数据/问答与履历契合；同品牌同城同届产品薪资参考下限14K',
    salaryKind: '招聘转载参考', monthlyMin: 14000,
    salarySourceUrl: 'https://www.shixiseng.com/intern/inn_yd8ybuxyyg1p?pcm=pc_SearchList',
    salarySourceLabel: '得物App认证雇主2027上海本科正式校招用户产品经理14–28K，非供应链子岗报价；不套其11月8日截止',
  },
  'coli-commercial-saas-product-2027': {
    eligible: true,
    reason: '官网海之子科技公司具体岗确认2027本科深圳，B端/中后台PRD与SQL实习匹配；雇主高校同岗公开15–19.999K',
    salaryKind: '本届公开', monthlyMin: 15000,
    salarySourceUrl: 'https://career.cuhk.edu.cn/job/view/id/469585',
    salarySourceLabel: '港中深雇主发布的本届商业产品经理薪资档，官网面议、非Offer保证',
  },
  'aspire-ai-application-guangzhou-2027': {
    eligible: true,
    reason: '中国移动控股企业广州本科AI应用校招，官方15–25K及双休七险二金；RAG/Agent场景相关但偏后端研发，列转岗备选',
    salaryKind: '本届公开', monthlyMin: 15000,
    salarySourceUrl: 'https://aspire.zhiye.com/Campus/detail?jobAdId=2921d413-bf24-4796-bee9-c75592724bfb',
    salarySourceLabel: '官网J10788具体岗直接披露15–25K及福利，补贴是否额外须确认',
    exceptionReason: '高福利央企AI研发相邻岗：官方工资与双休/七险二金有依据，但必须具备后端编码能力，不冒充纯产品岗位',
  },
  'csg-ecosystem-ict-guangzhou-2027': {
    eligible: true,
    reason: '官方本部单岗明确广州本科计算机相关、12人、11月2日24时截止；岗位职责详情需个人登录，低推荐先核职能',
    salaryKind: '未公开',
    salarySourceUrl: 'https://zhaopin.csg.cn/#/post-list-detail?postId=FC365DA0FF554DF6A90B0E781C75E524',
    salarySourceLabel: '官方具体信息通信岗位未披露薪资，不能用南网其他单位待遇替代',
    exceptionReason: '仅作为计算机本科能源央企备选，尚未确认产品/开发/运维分工；不认定年包达12万，也不把登录可见的未知职责包装成高匹配',
  },
  'finvolution-product-ph-2027': {
    eligible: true,
    reason: '信也关联经营主体HR具体2027本科上海产品岗15–25K×15薪；普通金融产品备选，未证实AI/B端方向，不混进核心AI标签',
    salaryKind: '招聘转载参考', monthlyMin: 15000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/465410',
    salarySourceLabel: '上海耳序HR刊载的信也2027具体岗位参考；关联主体由信也官方协议及SEC集团清单交叉核对，非官网ATS已亲读',
  },
  'cmft-enterprise-ai-product-2027': {
    eligible: true,
    reason: '官方具体2027本科深圳产品岗，企业知识库问答、RAG/Agent、PRD和业务流程与两段实习直接匹配；薪资面议，无已核实近期截止',
    salaryKind: '未公开',
    salarySourceUrl: 'https://cmhk.zhiye.com/campus/detail?jobAdId=8829ab9d-7e53-446d-bb3d-1732bc3a3cdc',
    salarySourceLabel: '招商局官方具体校园岗位面议；不套其他招商体系公司的薪资',
  },
  'sinopec-zhejiang-ai-2027': {
    eligible: true,
    reason: '官方具体普通AI岗7人，明确物联网本科、杭州/宁波等地，10月28日17:00截止；不把三地岗的其他城市混入',
    salaryKind: '未公开',
    salarySourceUrl: 'https://job.sinopec.com/api/upgrade/homepage/selectPositionDetail?postId=B97F63DC-4B8C-47F8-8469-43D61051BD92',
    salarySourceLabel: '官方具体岗未给薪资，不以其他省分公司或集团均值代替',
    exceptionReason: '央企能源AI技术相邻岗：专业与能源/AI实习相关，但产品职责未细分，含一线锻炼/分配调剂；年包未知，不按高福利已验证岗位推荐，城市须确认',
  },
  'sinopec-jiangsu-ai-2027': {
    eligible: true,
    reason: '官方AI岗9人，明确物联网本科和南京/苏州/常州等地，10月28日17:00截止；含县公司与一线锻炼风险',
    salaryKind: '未公开',
    salarySourceUrl: 'https://job.sinopec.com/api/upgrade/homepage/selectPositionDetail?postId=C868AEC4-A92A-4313-8B20-58C806676B21',
    salarySourceLabel: '官方具体岗未公开月薪或年包，未证实12万元',
    exceptionReason: '央企能源AI技术相邻岗：非电气限定或纯项目岗，但实际职责、城市、基层期限须确认；不以9个名额推断低竞争',
  },
  'cofco-dongguan-ai-engineer-trainee-2027': {
    eligible: true,
    reason: '中粮官方具体本科AI数智岗，东莞、10月28日截止；计算机相关专业可尝试，物联网未点名，低推荐备选而非纯产品高匹配',
    salaryKind: '未公开',
    salarySourceUrl: 'https://campus.51job.com/cofco/campus.html',
    salarySourceLabel: '具体岗位薪资未公开，不用集团或其他岗位报价推定；集团简章福利需向东莞单位确认',
    exceptionReason: '央企AI技术相邻备选：有实习相关性和六险二金线索，但包含产线现场、项目实施；未证实12万元年包，推荐2/5，待遇不满足预期时不建议投入',
  },
  ...Object.fromEntries(exclusions.flatMap(([reason, ids]) =>
    ids.map((id) => [id, { eligible: false, reason }]),
  )),
  'hptpd-ai-product-assistant-2027': {
    eligible: true,
    reason: '电信官网武汉助理AI产品单岗明确2027本科，AI知识库、RAG、原型与现有经历直接对应；不是按设计院专业大类推断',
    salaryKind: '未公开',
    salarySourceUrl: 'https://job.chinatelecom.com.cn/wt/TELE/web/index/webPosition210!getOnePosition?postIdEnc=da33c0fdf70912be&recruitType=1&columnId=1&brandCode=1&importPost=0',
    salarySourceLabel: '官网具体岗位不披露薪资；不以设计院或集团平均年包替代',
  },
  'chinacomsrv-guangzhou-product-2027': {
    eligible: true,
    reason: '中数通广州产品经理官网具体岗接受计算机本科，PRD/原型/需求/LLM/RAG与两段实习匹配；普通校招不等于重点高校优才计划',
    salaryKind: '未公开',
    salarySourceUrl: 'https://job.chinatelecom.com.cn/wt/TELE/web/index/webPosition210!getOnePosition?postIdEnc=fc8d07cb898e6e6d&recruitType=1&columnId=1&brandCode=1&importPost=0',
    salarySourceLabel: '官方具体产品岗薪资未公开；广东通服本届简章仅列福利，不用AI实习岗或实施岗工资冒充',
  },
  'shccs-training-ai-product-2027': {
    eligible: true,
    reason: '上海信产培训中心官网校园AI产品经理明确计算机/数据科学本科，做AI Agent、RAG与业务场景规划，非传统行政培训或社招',
    salaryKind: '未公开',
    salarySourceUrl: 'https://job.chinatelecom.com.cn/wt/TELE/web/index/webPosition210!getOnePosition?postIdEnc=f6f3a01180b866ce&recruitType=1&columnId=1&brandCode=1&importPost=0',
    salarySourceLabel: '官网具体岗未披露工资、薪数及福利细则，不假定年包达到12万元',
  },
  'yzw-procurement-product-trainee-2027': {
    eligible: true,
    reason: '成都云筑的供采、智慧用工和 AI 产品岗均为企业软件方向。新增两个独立运营岗，共用公司进度。',
    relatedRoles: [
      {
        title: '成都 · 产品经理管培生（智慧用工，2027 届） · 4 星',
        applyUrl: 'https://www.iguopin.com/job/detail?id=217167393393214449',
        note: '12月15日复核。成都武侯，接受本科，建筑和互联网类专业优先。负责客户调研、业务流程梳理和 AI 产品设计，可用企业端流程与 AI 应用经历对应。岗位资料标注 2027年6月15日截止，时刻以国聘单岗为准。浙大就业网雇主同届简章综合登记为 12K/月以上。',
      },
      {
        title: '成都 · AI 产品经理管培生（2027 届） · 5 星',
        applyUrl: 'https://www.iguopin.com/job/detail?id=218787457573847360',
        note: '12月27日国聘可申请。计算机、软件工程、信息管理等本科优先。重点讲多角色业务需求、知识库问答、提示词优化与采纳率评估。岗位汇总表列 18–23 万/年，校招宝参考 13–16K × 14 薪，标注 2027年6月1日截止。具体时刻及定薪以国聘和招聘方为准。',
      },
      {
        title: '成都 · AI 产品运营管培生 · 4 星',
        applyUrl: 'https://www.iguopin.com/job/detail?id=218787046783713579',
        endDate: '2027-06-01', compensation: '13–16K/月 × 14 薪',
        note: '武侯区，应届本科，计算机类优先，偏好企业软件或 AI 实习。跟踪模型调用量、功能使用率和服务成功率，分析用户卡点并推动迭代。可用知识库检索异常讲如何区分产品问题与模型问题。也要跟进线上故障。',
      },
      {
        title: '成都 · 体验运营管培生（2027 届） · 4 星',
        applyUrl: 'https://www.iguopin.com/job/detail?id=228657554564058819',
        endDate: '2027-06-30', compensation: '11–14K/月 × 14 薪',
        note: '武侯区，2027 届本科，计算机类优先。调研企业用户、设计体验指标、评估上线风险并分析客户反馈。可用交易数据缺失追踪举例，说明如何从用户反馈提炼问题并验证改进。兼顾自助服务平台运营。',
      },
    ],
    salaryKind: '未公开',
    salarySourceUrl: 'https://www.career.zju.edu.cn/jyxt/sczp/zpztgl/ckZpgwXq.zf?zpxxbh=5B6E7424BB1218A4E0653A68DD0E9B18',
    salarySourceLabel: '浙大就业网雇主同届简章综合登记 12K/月以上，各单岗定薪待核',
  },
  'crdigital-data-ai-product-2027': {
    eligible: true,
    reason: '华润数科2027数据/AI方向明确接受计算机本科，深圳有具体名额，智能制造方向另明确接受物联网本科；避开同公司硕士限定方向',
    salaryKind: '本届公开', monthlyMin: 7000,
    salarySourceUrl: 'https://career.gdut.edu.cn/job/view/id/2575295',
    salarySourceLabel: '广东工业大学本届助理产品经理合并条目7–12K/月，非数据/AI细分岗保证薪资',
  },
  'eshore-requirements-analysis-2027': {
    eligible: true,
    reason: '中国电信全资子公司官网在招广州需求分析，计算机本科可投，需求/流程/原型/评审职责与现有B端经历高度吻合',
    salaryKind: '本届公开', monthlyMin: 9000,
    salarySourceUrl: 'https://eshore.zhiye.com/zpdetail/151242745',
    salarySourceLabel: '广东亿迅官网具体校招岗位9–13K/月，无统一截止',
  },
  'sinomach-digital-product-nanjing-2027': {
    eligible: true,
    reason: '国机集团全资二级科技企业，南京产品经理单岗明确2027计算机本科；B端、AI原型和工业数字化与经历相接',
    salaryKind: '未公开',
    salarySourceUrl: 'https://yyxy.fafu.edu.cn/b0/e4/c1016a438500/page.htm',
    salarySourceLabel: '福建农林大学发布本届具体岗位，未给单岗薪资；不采集团宣传薪酬',
  },
  'poly-harmony-ai-product-guangzhou-2027': {
    eligible: true,
    reason: '保利和润广州总部AI产品经理具体岗位接受计算机本科，5人，官方就业平台公布本届月薪10.5–约15K',
    salaryKind: '本届公开', monthlyMin: 10500,
    salarySourceUrl: 'https://www.91wllm.cn/job/view/id/2394934/from_type/4/from_id/1006254',
    salarySourceLabel: '湖北省高校就业平台的广州总部具体AI产品岗；大连海事大学同名岗位亦刊10–15K但发布者为分公司',
  },
  'chinatower-tianjin-aiot-2027': {
    eligible: true,
    reason: '天津铁塔2027数智物联方向明确涉及AIoT行业应用产品，本科计算机可投，集团10月27日截止',
    salaryKind: '未公开',
    salarySourceUrl: 'https://career.nankai.edu.cn/recruitment/content/type/2/id/6246.html',
    salarySourceLabel: '天津铁塔2027企业校招公告，未披露岗位薪资',
    exceptionReason: '央企数字基础设施与能源相邻方向：岗位偏研发攻关，投前核实产品/需求职责的占比',
  },
  'cicdi-data-elements-2027': {
    eligible: true,
    reason: '中通服设计院南京数据要素工程师单岗明确接受计算机本科，职责包括政企需求梳理和数据方案',
    salaryKind: '未公开',
    salarySourceUrl: 'https://job.xidian.edu.cn/campus/view/id/757710',
    salarySourceLabel: '西安电子科技大学刊登的2027具体岗位公告，未披露单岗薪资',
    exceptionReason: '央企子公司B端数据治理岗位：带咨询与项目属性，投前确认常驻南京、驻场比例和年包',
  },
  'irootech-energy-ba-2027': {
    eligible: true,
    reason: '2027广州能源管理BA明确接受计算机本科，需求、原型和AI工具与现有经历高度对应',
    salaryKind: '本届公开', monthlyMin: 15000,
    salarySourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/119816.html',
    salarySourceLabel: '南开就业网本届具体岗位15–20K/月；中南大学同岗15–17.5K/月',
    exceptionReason: '私企项目交付破格：公开月薪下限15K，即12个月基础月薪已达18万元；但须接受项目制出差和可能驻场，先核实常驻城市及出差比例',
  },
  'shixi-data-security-product-2027': {
    eligible: true,
    reason: '2027深圳B端数据治理产品经理单岗明确接受计算机本科，薪资下限12.5K',
    salaryKind: '本届公开', monthlyMin: 12500,
    salarySourceUrl: 'https://career.csu.edu.cn/job/view/id/1193025',
    salarySourceLabel: '中南大学本届具体产品经理岗位12.5–15K/月',
  },
  'greatwall-power-data-2027': {
    eligible: true,
    reason: '央企子公司深圳数据工程师明确接受计算机本科；按能源产业链的数据相邻岗位低优先级收录',
    salaryKind: '未公开',
    salarySourceUrl: 'https://job.hdu.edu.cn/campus/view?id=9610',
    salarySourceLabel: '杭州电子科技大学2027岗位与福利表，未披露数据岗薪资',
    exceptionReason: '央企电源行业与福利例外：岗位偏数据工程非产品，单岗薪资未知；需确认工作内容和待遇后决定是否投递',
  },
  'chaitin-ai-security-product-2027': {
    eligible: true,
    reason: '2027校招有杭州AI+安全产品经理，本科开放且本届公开月薪下限20K；按非能源行业降低优先级',
    salaryKind: '本届公开', monthlyMin: 20000,
    salarySourceUrl: 'https://51uns.bysjy.com.cn/Announce/Details/3614306?schoolCode=10710',
    salarySourceLabel: '长安大学本届产品经理岗位20–40K/月，实际Offer待核',
  },
  'invt-it-development-2027': {
    eligible: true,
    reason: '英威腾2027深圳开发工程师明确接受计算机本科；按福利较好但非产品岗的低优先级候选收录',
    salaryKind: '未公开',
    salarySourceUrl: 'https://51uns.bysjy.com.cn/Lecture/Details/717013?schoolCode=10700',
    salarySourceLabel: '英威腾2027校招简章（仅列福利，未披露该岗位薪资）',
    exceptionReason: '福利破格而非“年薪≥15万”的交付岗破格：校招简章列双休、八小时、五险一金与培养机制；实际岗位偏Java开发，与你的产品经历并非直接对应，推荐度2/5，先核岗位与待遇再决定投递',
  },
  'uniview-ai-software-energy-product-2027': {
    eligible: true,
    reason: '2027校招明确列出AI软件开发与储能产品经理，本科开放；储能产品单岗专业待核，按中等优先级保留一次核验机会',
    salaryKind: '未公开',
    salarySourceUrl: 'https://career.hebut.edu.cn/home/correcruit/content/id/81293.html',
    salarySourceLabel: '河北工大就业网本届企业招聘页10K+标注，非这两个具体岗位承诺',
    exceptionReason: 'AIoT与储能产品方向高度相关，暂作核验候选而非达标薪资推荐；具体专业、单岗月薪和工作内容均需先在官网确认，低于10K则放弃',
  },
  'cm-terminal-product-2027': {
    eligible: true,
    reason: '已核实普通校招于10月14日23:59截止；未开始的记录按截止日自动退出推荐，已有准备或投递进度保留',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.hebut.edu.cn/correcruit/content/id/80298.html',
    salarySourceLabel: '河北工业大学就业网刊登企业本届校招项目10K+/月，非具体产品岗承诺',
    exceptionReason: '央企产品例外：省公司产品归市场类，须先确认是否偏零售渠道/KPI；AI硬件需核实硬件经验要求',
  },
  'cnpc-zhejiang-digital-2027': {
    eligible: true,
    reason: '已核实于10月15日23:59:59截止；具体数智化岗接受计算机/软件/AI本科，但未开始的记录不再占推荐位置',
    salaryKind: '未公开',
    exceptionReason: '央企能源数字化例外：无具体产品职责描述，优先核查是否负责需求和信息系统建设，而非站点运维',
  },
  'wasu-product-trainee-2027': {
    eligible: true,
    reason: '10月20日截止；具体产品管培生覆盖需求、规划、AI新场景、研发协同，本科计算机可投',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/117198.html',
    salarySourceLabel: '南开就业网刊登本届校招项目10–15K/月，非单个产品岗保证',
    exceptionReason: '国企产品高匹配项，但管培需多岗轮岗和基层实践；面试确认轮岗后能否留产品团队',
  },
  'sinopec-hubei-ai-management-2027': {
    eligible: true,
    reason: '10月28日17:00截止；湖北石油AI管理具体岗位，本科和计算机类明确可投，7.5–8.5K/月为本届高校公开区间',
    salaryKind: '本届公开', monthlyMin: 7500,
    salarySourceUrl: 'https://hbue.91wllm.cn/campus/view/id/1005788',
    salarySourceLabel: '湖北经济学院就业网本届人工智能管理岗7.5–8.5K/月',
    exceptionReason: '央企能源AI例外：不以私企10K门槛删除，但需确认AI职责而不是长期基层轮岗',
  },
  'sinopec-shengli-ai-application-2027': {
    eligible: true,
    reason: '10月28日17:00截止；AI研发应用岗招10人，明确接受计算机本科，能源垂直技术应用',
    salaryKind: '未公开',
    exceptionReason: '央企AI能源技术例外：偏研发而非产品，须核实部门、井场/出差要求；待遇未公开不按私企下限筛除',
  },
  'xiangyu-digital-operations-2027': {
    eligible: true,
    reason: '市属国企的供应链数字产品岗，本科开放，职责覆盖需求到上线、迭代、体验优化与产品运营，与你的B端经历直接相关',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/117501.html',
    salarySourceLabel: '象屿股份2027秋招项目公开10–15K/月区间，非单一子岗Offer承诺',
    exceptionReason: '国企B端产品高匹配项：只选数字化运营，避开贸易、物流销售和泛运营岗；面试确认产品工作与推广运营占比',
  },
  'huali-ai-system-2027': {
    eligible: true,
    reason: '华虹集团下属国企的本科计算机岗位，AI岗明确覆盖RAG知识库与AI工作流，系统岗覆盖需求、方案与知识工程',
    salaryKind: '本届公开', monthlyMin: 8000,
    salarySourceUrl: 'https://job.hdu.edu.cn/teachin/view?id=137128',
    salarySourceLabel: '上海华力2027系统开发与运维工程师8–12K/月高校岗位页',
    exceptionReason: '国企AI/知识工程例外：不按私企10K下限删除，但上海性价比一般，且系统岗含较多基础设施运维，排在纯产品岗之后',
  },
  'scc-software-digital-2027': {
    eligible: true,
    reason: '央企制造数字化岗位，计算机本科明确可投，职责含需求分析、数据梳理、方案设计及智能化项目',
    salaryKind: '本届公开',
    salarySourceUrl: 'https://career.nankai.edu.cn/recruitment/content/type/2/id/6075.html',
    salarySourceLabel: '深南电路2027本科年收入9–17.5万元，包含基本年薪、补贴与盈利分享',
    exceptionReason: '央企制造数字化例外：年收入不能直接折算月基本工资；岗位偏开发并可能含实施运维，只作为B端产品相邻路线',
  },
  'hundsun-requirements-ai-2027': {
    eligible: true,
    reason: '2027需求分析师明确接受计算机本科，职责与B端需求和产品协同直接相关，具体岗位12–25K×14薪',
    salaryKind: '本届公开', monthlyMin: 12000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/459402',
    salarySourceLabel: '恒生电子2027需求分析师J10368具体岗位',
    exceptionReason: '金融IT产品相邻岗：优先需求分析或AI应用，面试确认版本维护、客户项目与产品需求工作的占比',
  },
  'pylontech-cloud-product-2027': {
    eligible: true,
    reason: '储能云平台具体产品工程师，本科信息技术/AI可投，覆盖需求、原型、路标和APP/WEB产品，12–23K/月',
    salaryKind: '招聘转载参考', monthlyMin: 12000,
    salarySourceUrl: 'https://bebee.com/cn/jobs/2027j11749-shanghai--fj-2387379377',
    salarySourceLabel: '派能科技2027产品工程师J11749招聘转载',
    exceptionReason: 'AI+能源高匹配项：英语和能源云平台经历为偏好，不是电力专业硬门槛；岗位临近10月13日截止',
  },
  'techen-ai-energy-application-2027': {
    eligible: true,
    reason: '2027数字能源校招单列AI应用、AI数据和全球产品工程岗位，本科计算机/软件/AI明确可投，项目口径10K起',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.hebut.edu.cn/home/correcruit/content/id/80511.html',
    salarySourceLabel: '青岛乾程科技2027全球校园招聘简章',
    exceptionReason: 'AI+能源高匹配项：只投AI应用/数据/软件产品，明确避开电气、硬件、交付和客户服务岗位',
  },
  'iwhalecloud-product-trainee-2027': {
    eligible: true,
    reason: '2027产品经理管培生明确接受计算机本科，职责覆盖调研、PRD、原型、研发测试上线和数据复盘',
    salaryKind: '招聘转载参考', monthlyMin: 15000,
    salarySourceUrl: 'https://www.jobui.com/company/15458519/salary/j/chanpinjingli/',
    salarySourceLabel: '浩鲸科技当前产品经理15–25K招聘平台参考，非本届Offer承诺',
    exceptionReason: '高匹配通信/政企B端产品：只选产品经理管培，避开海外交付、运营咨询和驻场实施方向',
  },
  'pudurobotics-product-manager-2027': {
    eligible: false,
    reason: '11月25日复核，牛客单岗已结束，成都官网招聘状态待确认，暂不列为可投',
    salaryKind: '本届公开', monthlyMin: 15000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/460236',
    salarySourceLabel: '普渡机器人2027产品经理具体岗位',
    exceptionReason: '高薪智能硬件产品岗：包含客户支持和定制方案，但核心职责仍是产品规划与需求，需确认现场占比',
  },
  'cnnc-huahui-ai-product-2027': {
    eligible: true,
    reason: '中核体系具体AI产品经理，本科计算机/软件/AI可投，大模型、RAG和AI产品项目直接相关',
    salaryKind: '未公开',
    salarySourceUrl: 'https://cnnc.zhiye.com/campus/detail?jobAdId=0d9141c3-c6c5-48eb-a7cd-a548ed7ad4e9',
    salarySourceLabel: '中核人才官方2027 AI产品经理岗位',
    exceptionReason: '央企具体AI产品岗：不以私企薪资门槛筛除，投前核对劳动关系主体、涉密要求和部门业务',
  },
  'sundray-enterprise-ai-development-2027': {
    eligible: true,
    reason: '企业级AI产品应用开发，本科可投，岗位明确面向AI能力在B端产品中的工程落地，20–35K/月',
    salaryKind: '本届公开', monthlyMin: 20000,
    salarySourceUrl: 'https://neau.bysjy.com.cn/detail/job?career_id=709303&id=3226133',
    salarySourceLabel: '信锐技术2027 AI应用开发工程师具体岗位',
    exceptionReason: '高薪B端AI技术路线：不是产品经理，适合用计算机专业和AI项目投递，排在产品/需求岗位之后',
  },
  'rigol-it-ai-application-2027': {
    eligible: true,
    reason: '2027 IT开发工程师明确接受计算机本科，负责业务需求、企业AI应用和智能助手落地，公开转载15–25K/月',
    salaryKind: '招聘转载参考', monthlyMin: 15000,
    salarySourceUrl: 'https://www.recruit.net/job/it--jobs/F0725863D0F6B00E',
    salarySourceLabel: '普源精电2027 IT开发工程师15–25K招聘转载',
    exceptionReason: '企业AI应用相邻岗：包含内部IT运维，投前确认AI应用开发、需求分析与日常运维的比例',
  },
  'streamax-platform-product-2027': {
    eligible: true,
    reason: '2027商用车AI产品工程师，计算机本科明确可投，职责含需求、PRD、原型和新品验证，14–20K/月',
    salaryKind: '本届公开', monthlyMin: 14000,
    salarySourceUrl: 'https://scc.hnu.edu.cn/detail/job?career_id=708727&id=3228523',
    salarySourceLabel: '锐明技术2027产品工程师具体岗位',
    exceptionReason: '高薪B端产品工程岗：比纯PM更强调验证测试和软硬件协同，优先国内平台方向并确认测试占比',
  },
  'chinsoft-requirements-analysis-2027': {
    eligible: true,
    reason: '中国电子旗下央企的2027需求分析师，本科起，信创与行业信息化B端场景，11月19日截止',
    salaryKind: '未公开',
    salarySourceUrl: 'https://mp.weixin.qq.com/s/fLnb3K95tmtNq1FhbNEt9g',
    salarySourceLabel: '中国软件2027届校园招聘官方公告',
    exceptionReason: '央企具体需求分析岗：不以私企薪资门槛筛除，需确认子公司、驻场频率及与实施交付的边界',
  },
  'ztccloud-b2b-product-2027': {
    eligible: true,
    reason: '官网确认成都可选，接受本科；做财务云需求、原型和 AI 辅助应用构建，12月31日截止。',
    salaryKind: '招聘转载参考', monthlyMin: 10000,
    salarySourceUrl: 'https://cn.linkedin.com/jobs/view/%E6%95%99%E8%82%B2%E4%BA%A7%E5%93%81%E7%BB%8F%E7%90%86-at-%E4%B8%AD%E5%85%B4%E6%96%B0%E4%BA%91-4417989844',
    salarySourceLabel: '中兴新云当前初级产品经理10–14K参考，非本届校招承诺',
    exceptionReason: '成都 B 端 AI 产品，单岗薪资未公开，需确认成都正式定薪与 AI 辅助编码的实际工作占比。',
  },
  'seichitech-product-information-2027': {
    eligible: true,
    reason: '本届半导体B端产品信息工程师，本科开放，覆盖UAT、知识库和AI知识管理，10–20K×13薪',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/467167',
    salarySourceLabel: '精智达校招HR发布的2027产品信息工程师岗位',
    exceptionReason: '产品工程相邻岗位：不是项目管理或驻场交付，但技术文档与培训占比较高，并要求英语六级',
  },
  'kingdee-ai-product-2027': {
    eligible: true,
    reason: '金蝶2027校招明确开放AI产品经理、产品经理管培和AI产品体验设计，本科计算机可投',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.cup.edu.cn/job/view/id/622243',
    salarySourceLabel: '金蝶2027校招项目10–15K公开区间，非单一AI产品子岗报价',
    exceptionReason: '企业管理AI大平台：岗位分流较多，只投AI产品/产品管培，不把实施顾问当作产品岗位',
  },
  'goldwind-product-rd-2027': {
    eligible: true,
    reason: '2027产品研发大类明确接受计算机本科，风电/储能/零碳垂直，项目公开薪资10K起',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.hebut.edu.cn/home/correcruit/content/id/81511.html',
    salarySourceLabel: '金风科技2027届校园招聘简章（项目口径）',
    exceptionReason: '能源垂直产品研发：逐岗核对本科要求，避开硕士算法岗和不愿接受的新疆现场岗位',
  },
  'nsfocus-security-product-2027': {
    eligible: false,
    reason: '国聘单岗是企业安全软件产品，本科可投。成都可选但北京优先，成都名额及实际薪资待核',
    salaryKind: '未公开',
    salarySourceUrl: 'https://www.iguopin.com/job/detail?id=215584477206808140',
    salarySourceLabel: '绿盟科技国聘单岗，未公布薪资',
  },
  'ygsoft-ai-requirements-2027': {
    eligible: true,
    reason: '仅保留武汉需求分析师，不推荐珠海开发岗；本科可投，本轮提前批10月30日已截止，已有进度保留',
    salaryKind: '本届公开', monthlyMin: 9500,
    salarySourceUrl: 'https://yjsjob.91wllm.cn/campus/view/id/1005888',
    salarySourceLabel: '远光软件2027提前批具体岗位薪资表',
    exceptionReason: '央企电力企业软件需求分析项：低于私企10K门槛不影响收录；仅限已核本科的武汉需求岗，不扩展到研发岗位',
  },
  'sgdt-ai-energy-digital-2027': {
    eligible: false,
    reason: '10月27日复核：母公司主要在雄安、天津少量；原多城市来自远光。未核到目标城市本科具体岗，先撤泛入口推荐，已有准备/投递进度保留',
    salaryKind: '未公开',
    salarySourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/119501.html',
    salarySourceLabel: '官方本届公告列母公司雄安/天津；合并项目15–20K不作为单岗报价',
  },
  'czbank-ai-application-2027': {
    eligible: true,
    reason: '浙商银行总行AI应用研发和智能数据本科开放，官方10月25日截止',
    salaryKind: '未公开',
    salarySourceUrl: 'https://zp.czbank.com.cn/zpweb/zpPostController/planDetailPage.mvc?planId=8a8340e9a033d10501a06502133f0014',
    salarySourceLabel: '浙商银行官方2027校园招聘计划',
    exceptionReason: '国企银行科技岗：偏研发/数据而非纯产品，优先AI应用和智能数据，不把智能运维放在首选',
  },
  'cmbc-tech-ai-development-2027': {
    eligible: false,
    reason: '本科虽然可投，但具体职责以编码、性能优化和上线后运维为主，和现有B端产品/需求分析简历不匹配，且薪资未公开',
    salaryKind: '未公开',
    salarySourceUrl: 'https://www.yinhangzhaopin.com/msyhzp/2026-09-04/224962.htm',
    salarySourceLabel: '中国民生银行2027民生科技岗位转载（附官方校招原文入口）',
    exceptionReason: '已于2026-10-12复核退役；如果以后决定转纯开发路线再单独恢复',
  },
  'huaneng-beijing-digital-2027': {
    eligible: true,
    reason: '华能北京热电2027本科计算机/电子信息岗位，官方10月31日18:00截止',
    salaryKind: '未公开',
    salarySourceUrl: 'https://zhaopin.chng.com.cn/InternRecruit?aId=2000235',
    salarySourceLabel: '中国华能官方2027校园招聘公告',
    exceptionReason: '央企电力垂直与福利例外：公告按专业大类，投前确认信息化/数字化职责和具体部门',
  },
  'boc-digital-tech-2027': {
    eligible: false,
    reason: '本科可投，但网申已于2026年10月9日截止；当前不再占用候选位置',
    salaryKind: '未公开',
    salarySourceUrl: 'https://www.boc.cn/aboutboc/bi4/202609/t20260903_25689311.html',
    salarySourceLabel: '中国银行官方2027全球校园招聘公告',
    exceptionReason: '央企银行保底项：岗位按机构差异很大，需逐岗确认信息科技/数字金融，不把柜面或营销岗当作产品岗位',
  },
  'cmb-chengdu-digital-finance-2027': {
    eligible: false,
    reason: '本科可投，但网申已于2026年10月10日截止；且分行轮岗与营销属性未排除',
    salaryKind: '未公开',
    salarySourceUrl: 'https://cmb-recruitment-mobile.paas.cmbchina.com/positionList/school?orgId=102518&recruitmentTypeId=96574F8D-C7ED-4772-AE7C-BAC896D190C',
    salarySourceLabel: '招商银行官方校园招聘岗位列表',
    exceptionReason: '银行数字化岗位破格项：可能有分行轮岗和业务培养，投前确认是否进入数字金融产品/数据团队，排在垂直能源和中厂产品之后',
  },
  'hzbank-ai-tech-2027': {
    eligible: true,
    reason: '杭州银行总行信息技术部培训生本科开放，人工智能/软件研发/数据研发方向，公告标注月薪1万元以上，10月25日截止',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.hebut.edu.cn/correcruit/content/id/80614.html',
    salarySourceLabel: '杭州银行2027秋季校园招聘公告（标注10000元以上）',
    exceptionReason: '国企银行科技岗：培训生可能轮岗，投递时优先人工智能/数据研发，确认是否能接触需求分析和平台产品',
  },
  'nbcb-fintech-product-2027': {
    eligible: true,
    reason: '本科计算机可报总行金融科技定向生，产品方向职责匹配，但只作笔面试参考、不保证实际产品定岗，推荐下调；完整招聘信息转载标10月31日截止',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.cup.edu.cn/campus/view/id/460150',
    salarySourceLabel: '宁波银行总行金融科技部2027招聘简章（职位档10000–14999）',
    exceptionReason: '金融科技产品方向可作为备选，但最终岗位分配不保证；先确认是否接受研发/测试/运维等安排，不把选择产品方向等同于产品Offer',
  },
  'suzhou-bank-ai-tech-2027': {
    eligible: false,
    reason: '招聘总览写本科，但信息科技类具体任职资格要求研究生及以上；本科不符合，已于2026-10-12退役',
    salaryKind: '未公开',
    salarySourceUrl: 'https://jy.tust.edu.cn/correcruit/content/id/46770.html',
    salarySourceLabel: '苏州银行2027秋季校园招聘公告',
    exceptionReason: '不以总览学历代替具体岗位学历，避免再次误加',
  },
  'citic-card-product-ai-2027': {
    eligible: true,
    reason: '仅保留本科产品及渠道方向，不推荐AI应用开发；原暂定10月18日截止，已有进度保留',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://jobs.tiangong.edu.cn/correcruit/content/id/55652.html',
    salarySourceLabel: '中信银行信用卡中心2027秋季校园招聘公告（标注10000元以上）',
    exceptionReason: '仅限产品及渠道方向，回避开发、运维和纯营销客服；确认具体职责及英语四级要求',
  },
  'sf-tech-product-data-2027': {
    eligible: true,
    reason: '同届AI应用产品经理单岗列成都、本科、计算机优先，工作覆盖PRD与RAG效果评测。雇主简章综合标注20K/月以上，单岗待核。',
    salaryKind: '本届公开', monthlyMin: 20000,
    salarySourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/119482.html',
    salarySourceLabel: '顺丰科技2027届秋招简章综合登记20K以上，成都单岗待核',
    exceptionReason: '先在官网确认成都名额和固定月薪，集团综评与单岗笔试以雇主通知为准。',
  },
  'bankcomm-fintech-2027': {
    eligible: false,
    reason: '仅大连分行，与你确认的目标城市不符；公告只列“金融科技储备生”，未承诺长期从事产品/需求分析，本届薪资也未公开。待投递推荐撤下，已有准备/投递进度仍按原规则保留',
    salaryKind: '往届参考', monthlyMin: 10500,
    salarySourceUrl: 'https://myjob.dlmu.edu.cn/teachin/view/id/149419',
    salarySourceLabel: '往届同分行同名金融科技储备生10.5–15K；本届薪资未公开',
    exceptionReason: '不再以往届薪资和金融科技类别替代本届具体岗位职责、城市匹配及待遇证据',
  },
  'cgb-fintech-product-2027': {
    eligible: false,
    reason: '公开职位档仅8–11K，且总入口岗位泛、产品职责不够具体；不符合当前时间投入和薪资要求',
    salaryKind: '招聘转载参考', monthlyMin: 8000,
    salarySourceUrl: 'https://career.hebut.edu.cn/home/correcruit/content/id/80750.html',
    salarySourceLabel: '广发银行2027年度校园招聘公告；转载岗位信息标注8–11K，仅作参考',
    exceptionReason: '已于2026-10-12复核退役；不再用“银行例外”覆盖明确偏低的薪资证据',
  },
  'bankofbeijing-ai-tech-2027': {
    eligible: true,
    reason: '北银金科2027 AI产品经理直接覆盖大模型、RAG、Agent、PRD和需求拆解，未设研究生硬门槛，官方岗位页仍开放',
    salaryKind: '招聘转载参考',
    salarySourceUrl: 'https://www.zhipin.com/zhaopin/f66b3de1bbe2ff821nF42Nu9Ew~~/',
    salarySourceLabel: '同公司当前产品经理社招20–35K；校招薪资未公开，不作为承诺',
    exceptionReason: '银行中与AI产品简历高度匹配的具体岗位；不解决北京户口，且需先核实校招固定月薪',
  },
  'mingyang-smart-energy-ai-2027': {
    eligible: true,
    reason: '明阳智慧能源官方27届岗位含本科数据分析工程师、BI算法和智慧能源平台方向，直接覆盖AI+风电数据',
    salaryKind: '往届参考',
    salarySourceUrl: 'https://www.zhipin.com/zhaopin/e99417d2a7c694cb03Fz3NW1GA~~/',
    salarySourceLabel: '同公司26校招智慧能源系统算法岗15–25K；27届BI岗未公开，旧届同类数据岗曾低于10K/月',
    exceptionReason: 'AI+能源最高优先项：学历和场景非常匹配，但27届具体薪资未公开且往届BI岗存在低于10K情况；只投明确本科的数据/AI平台岗，并在HR沟通时先确认固定月薪≥10K与风场出差比例',
  },
  'flypai-ai-agent-product-2027': {
    eligible: true,
    reason: '飞派官方AI Agent产品经理，本科专业不限，明确覆盖企业知识库、RAG、工作流和PRD',
    salaryKind: '未公开',
    salarySourceUrl: 'https://www.flypai.com/jobs.html',
    salarySourceLabel: '飞派科技官方2027校招岗位页（薪资未公开）',
    exceptionReason: 'AI/B端产品高度匹配且官网注明弹性工作、不打卡；私企薪资和转正机制未公开，投前必须核实基本月薪与交付/客户现场比例',
  },
  'xiaopeng-embodied-data-product-2027': {
    eligible: true,
    reason: '小鹏官方具身智能数据硬件产品经理，本科可投，岗位职责包含需求分析、方案和产品验证',
    salaryKind: '招聘转载参考', monthlyMin: 12500,
    salarySourceUrl: 'https://career.hebut.edu.cn/correcruit/content/id/78926.html',
    salarySourceLabel: '小鹏集团公开校招薪资参考（本科应届15–17W，往届口径非本届承诺）',
    exceptionReason: 'AI硬件破格项：大型汽车科技企业且需深入现场、动手验证，薪资用往届本科年薪折算仅作量级参考，投前确认本届Offer与工作节奏',
  },
  'spirit-ai-product-2027': {
    eligible: true,
    reason: '千寻智能2027具身智能/机器人产品经理，本科计算机、软件、电子相关专业可投，产品职责明确',
    salaryKind: '未公开',
    salarySourceUrl: 'https://nwd4iy9rd2s.jobs.feishu.cn/campusofSpiritAI/m/position/7672031985867295002/detail',
    salarySourceLabel: '千寻智能官方2027具身智能产品经理岗位页（薪资未公开）',
    exceptionReason: 'AI/机器人垂直破格项：官方仅写极具竞争力薪酬，岗位门槛和技术理解要求高，投前确认团队学历偏好、薪资与加班节奏；作为冲刺项',
  },
  'hyperstrong-energy-solution-2027': {
    eligible: true,
    reason: '储能/算力能源解决方案与电力交易方向，本科计算机可投，公告标注10K以上',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.hebut.edu.cn/home/correcruit/content/id/80177.html',
    salarySourceLabel: '海博思创2027校招公告',
    exceptionReason: '能源垂直B端高匹配：解决方案和电力交易可能有客户/海外支持，优先确认岗位地点和出差比例',
  },
  'bluetti-energy-product-2027': {
    eligible: true,
    reason: '储能/微电网产品经理，本科理工可投，首年本科综合年薪12–25W',
    salaryKind: '本届公开',
    salarySourceUrl: 'https://campus.51job.com/poweroak2027/job.html',
    salarySourceLabel: '德兰明海2027校招官方岗位页（综合年薪口径）',
    exceptionReason: '能源产品高匹配：待遇为综合年薪而非基本月薪，投前确认固定薪资、CET-6和加班节奏',
  },
  'inbo-energy-product-engineer-2027': {
    eligible: true,
    reason: '储能PCS产品/解决方案工程师，本科计算机可投，能源垂直度高',
    salaryKind: '本届公开',
    salarySourceUrl: 'https://career.hebut.edu.cn/recruitment/content/type/2/id/5308.html',
    salarySourceLabel: '英博电气2027秋招公告（院校分档年薪）',
    exceptionReason: '低推荐能源破格项：普通一本本科年薪8–15W可能低于1万/月基线，仅在确认固定薪资和愿意进入储能PCS时投',
  },
  'zhiguang-bms-software-2027': {
    eligible: true,
    reason: '数字能源/储能BMS嵌入式软件，本科计算机可投，能源产品技术路线明确',
    salaryKind: '未公开',
    exceptionReason: '能源技术产品破格项：本届薪资未公开、非纯产品岗；六险一金/双休/宿舍等福利较明确，投前确认薪资和研发节奏',
  },
  'xinyueneng-cim-energy-2027': {
    eligible: true,
    reason: '碳化硅功率半导体数字化工厂IT/CIM，本科计算机可投，服务光伏储能和智能电网',
    salaryKind: '招聘转载参考',
    salarySourceUrl: 'https://gdcs.stu.edu.cn/Job/22992',
    salarySourceLabel: '芯粤能往届同公司校招薪酬参考，非本届承诺',
    exceptionReason: '能源制造B端软件破格项：岗位偏MES/产线系统而非产品经理，但公告强调双休和数字化工厂经验；需确认夜班/现场支持与本届年薪',
  },
  'hkaco-software-solution-2027': {
    eligible: true,
    reason: '企业软件/AI应用解决方案工程师，本科计算机可投，公开区间15–20K/月',
    salaryKind: '本届公开', monthlyMin: 15000,
    salarySourceUrl: 'https://career.hebut.edu.cn/home/correcruit/content/id/80647.html',
    salarySourceLabel: '虹科2027校园招聘岗位表（高校就业网公开区间）',
    exceptionReason: '高薪B端技术产品相邻岗：售前、客户现场和出差占比高，只投软件方向并先确认交付比例',
  },
  'shining3d-product-reserve-2027': {
    eligible: true,
    reason: '3D视觉/AI工业产品方向，本科开放，产品经理储备与产品应用工程师岗位，公开待遇10K以上',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.hebut.edu.cn/home/correcruit/content/id/80710.html',
    salarySourceLabel: '先临三维2027校园招聘公告',
    exceptionReason: '智能制造与AI硬件产品备选：岗位名称和学历口径需官网确认，产品应用可能有客户现场支持，不投项目管理工程师',
  },
  'beisen-ai-saas-product-2027': {
    eligible: true,
    reason: '成都可选的 HR SaaS 产品岗，本科开放。职责含用户研究、需求分析、功能和交互设计。',
    salaryKind: '本届公开', monthlyMin: 14000,
    salarySourceUrl: 'https://mnowpick.nowcoder.com/jobs/detail/470226?deliverSource=2&pageSource=5003',
    salarySourceLabel: '北森招聘方在牛客发布的 2027 软件产品经理 J14870，14–20K/月×14薪。',
  },
  'jiufang-ai-data-product-2027': {
    eligible: true,
    reason: 'AI数据与智能运营中台产品经理，本科开放，岗位页20–30K/月×12薪',
    salaryKind: '本届公开', monthlyMin: 20000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/466589?urlSource=sitemap',
    salarySourceLabel: '九方云2027 AI产品经理具体岗位页',
    exceptionReason: '高薪AI产品备选：业务偏金融/运营增长而非能源，投递前确认工作节奏与实际产品职责',
  },
  'mingyuan-b2b-ai-product-2027': {
    eligible: true,
    reason: '本届B端SaaS产品经理，本科可投，AI企业管理场景，转正待遇10K以上',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.hebut.edu.cn/correcruit/content/id/80636.html',
    salarySourceLabel: '明源云2027校招产品经理公告',
  },
  'threatbook-ai-product-2027': {
    eligible: true,
    reason: '本届产品经理/产品运营明确本科开放；本科18万起、八险一金与期权，AI安全B端方向',
    salaryKind: '本届公开',
    salarySourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/116958.html',
    salarySourceLabel: '微步在线2027校招公告（年薪口径，非月薪承诺）',
    exceptionReason: '高薪AI安全中厂：公告要求党员或团员，投前确认政治面貌；待遇用年薪口径，不强行折算月薪',
  },
  'qiyuan-energy-product-2027': {
    eligible: true,
    reason: '新能源商用车能源服务平台，本科产品经理/产品运营开放，校招待遇10K以上',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.hebut.edu.cn/correcruit/content/id/79135.html',
    salarySourceLabel: '启源芯动力2027校招岗位与待遇公告',
    exceptionReason: '能源平台高度垂直：岗位池混合运营与客户服务，投递时只选产品/产品运营/能源管理',
  },
  'novastar-product-solution-2027': {
    eligible: true,
    reason: '本届产品与解决方案工程师，本科理工科可投，工作含产品规划建议、竞品分析与研发反馈',
    salaryKind: '未公开',
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/462610',
    salarySourceLabel: '诺瓦星云2027具体岗位页（薪资面议）',
    exceptionReason: '技术产品相邻岗：薪资待核验且接受全国办事处，确认月薪和出差比例后再决定',
  },
  'sifang-power-service-2027': {
    eligible: true,
    reason: '电力装备与新能源场景，本科计算机可投调试/工程服务，调试岗位10–15K/月',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.cup.edu.cn/campus/view/id/460244',
    salarySourceLabel: '四方股份2027校招岗位与薪资表',
    exceptionReason: '电力垂直保底项：现场调试属性强，只有接受出差/现场时投递，不投项目管理',
  },
  'fanruan-product-2027': {
    eligible: true, reason: '本届官方产品岗：理工本科、ToB产品实习优先，16–20.5K/月',
    salaryKind: '本届公开', monthlyMin: 16000,
    salarySourceUrl: 'https://join.fanruan.com/campus/detail?id=9869',
    salarySourceLabel: '帆软官方2027产品经理岗位',
  },
  'yangteng-product-2027': {
    eligible: true, reason: '本届简章单列技术研发序列产品经理，计算机/软件专业，13–20K/月',
    salaryKind: '本届公开', monthlyMin: 13000,
    salarySourceUrl: 'https://job.hust.edu.cn/zpinfo1/2407468.htm',
    salarySourceLabel: '华科就业网2027简章岗位薪资表',
  },
  'emdoor-product-2027': {
    eligible: true, reason: '产品经理岗位明确接受计算机本科，15–20K/月；另有CET-6要求',
    salaryKind: '本届公开', monthlyMin: 15000,
    salarySourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/116842.html',
    salarySourceLabel: '南开就业网产品经理独立岗位页',
  },
  'kedacom-pm-2027': {
    eligible: true, reason: '官网2027本科产品岗在招；官网面议，13–23K/月取自同届同岗招聘转载',
    salaryKind: '招聘转载参考', monthlyMin: 13000,
    salarySourceUrl: 'https://fs.jrzp.com/nView_E84FDF39AB5A6F35.shtml',
    salarySourceLabel: '2027产品经理同岗转载，非官网报价',
  },
  'sitech-ai-product-2027': {
    relatedRoles: [{
      title: '成都 · 产品经理-运营（00157166，成都易信同名方向） · 4 星',
      applyUrl: 'https://xyzp.myyule.com#/recruit/recruitDetail?dynamicId=2091793743233187840',
      note: '思特奇 12月22日收官简章列成都本科岗，12月27日单岗显示立即投递。物联网工程明确在专业名单中，产品实习优先。做客户访谈、需求说明和原型确认，可讲计费结算及企业 AI。成都易信为汇总表所列单位，实际签约主体待核。单岗面议，往届同城产品岗仅供参考。',
    }],
    eligible: true, reason: '成都单岗00157130明确接受计算机相关本科，职责覆盖AI原生产品需求、原型、验收与迭代。月薪下限采用往届成都产品岗参考。',
    salaryKind: '往届参考', monthlyMin: 11000,
    salarySourceUrl: 'https://m.zhipin.com/zhaopin/b3ce09c8e956c20c0nB_0tu5Ew~~/',
    salarySourceLabel: '2026届成都产品经理招聘参考（非2027承诺）',
  },
  'ronds-software-product-2027': {
    eligible: true, reason: '本届独立软件产品岗：计算机本科，14–20K/月，AI工业平台覆盖电力场景',
    salaryKind: '本届公开', monthlyMin: 14000,
    salarySourceUrl: 'https://career.scnu.edu.cn/detail/job?id=2581456&online_id=3591408',
    salarySourceLabel: '华南师大就业网2027软件产品经理岗位',
  },
  'huice-b2b-product-2027': {
    eligible: true, reason: '2027高潜产品经理，本科可投，企业ERP/WMS产品，15–25K×13薪',
    salaryKind: '本届公开', monthlyMin: 15000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/459148?urlSource=sitemap',
    salarySourceLabel: '慧策招聘人员发布的2027高潜产品岗',
  },
  'intsig-data-product-2027': {
    eligible: true, reason: '27届秋招J14511：本科、SQL与大模型应用，数据产品需求与设计，13–18K/月',
    salaryKind: '本届公开', monthlyMin: 13000,
    salarySourceUrl: 'https://cn.linkedin.com/jobs/view/27届秋招-数据产品经理-j14511-at-合合信息-4460900438',
    salarySourceLabel: '合合信息岗位薪酬范围（领英/猎聘）',
  },
  'kylin-product-2027': {
    eligible: true, reason: '同ID更新为中国电子官网上海产品经理-SH，2027计算机本科、11月18日24时截止；文档知识库不是RAG产品，不新增重复卡',
    salaryKind: '未公开',
    salarySourceUrl: 'https://career.cec.com.cn/student-api/api/position/find/839965403512977',
    salarySourceLabel: '中国电子官方上海单岗仅列六险二金等，无金额',
  },
  'richinfo-ai-product-2027': {
    eligible: true, reason: '本届AI产品经理具体岗本科，RAG/Agent需求与评测匹配；川大雇主单岗12–20K，保留原记录',
    salaryKind: '本届公开', monthlyMin: 12000,
    salarySourceUrl: 'https://jy.scu.edu.cn/index/index/employjobdetail.html?data=MDAwMDAwMDAwMJG6n3_Ed6imi4qQtLh4Y9-Kz7bOs4bddricp9CWi5qikaeWacSdqLqGfaK2w4iil5C4zNbGiL-E',
    salarySourceLabel: '四川大学雇主2027具体AI产品经理单岗，18人、本科、12–20K/月',
  },
  'autohome-b2b-product-2027': {
    eligible: true,
    reason: '本届独立B端产品岗：车商CRM/SaaS/供应链，本科可投，18–22K×16薪',
    salaryKind: '本届公开', monthlyMin: 18000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/466943',
    salarySourceLabel: '企业校园招聘人员发布的2027具体岗位',
  },
  'cmic-ai-product-2027': {
    eligible: false,
    reason: '2026年11月2日官网具体岗位已显示招聘关闭，退出待投递列表；已有准备/投递进度保留。',
    salaryKind: '未公开',
  },
  'nio-energy-product-2027': {
    eligible: true,
    reason: '本届充电/能源产品独立岗位，本科可投，覆盖充电管理系统与AI；薪资用往届产品岗Offer谨慎参考',
    salaryKind: '往届参考', monthlyMin: 17500,
    salarySourceUrl: 'https://www.nowcoder.com/discuss/455071324004769792',
    salarySourceLabel: '蔚来2023届产品岗Offer分享，非本届承诺',
  },
  'envision-product-2027': {
    eligible: true,
    reason: '2027校招明确开放产品类和本科，能源大模型/新型电力系统高度匹配；20K+为项目公开口径，具体产品子岗需再次确认',
    salaryKind: '本届公开', monthlyMin: 20000,
    salarySourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/116772.html',
    salarySourceLabel: '南开就业网远景能源2027校招项目口径（非单一子岗报价）',
  },
  'lalamove-strategy-product-2027': {
    eligible: true,
    reason: '本届具体策略产品岗位，本科可投，16–26K/月；物流产品而非能源方向，因此推荐度靠后',
    salaryKind: '本届公开', monthlyMin: 16000,
    salarySourceUrl: 'https://m.zhipin.com/zhaopin/298301ce32a28e331nV_2tW9FQ~~/',
    salarySourceLabel: '货拉拉当前同届策略产品岗位',
  },
  'ninebot-navimow-product-2027': {
    eligible: true,
    reason: '九号旗下智能机器人子公司本届软件产品岗，计算机本科，15–30K×15薪；非项目管理或客户交付',
    salaryKind: '本届公开', monthlyMin: 15000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/465296',
    salarySourceLabel: '未岚大陆招聘人员发布的2027软件产品经理岗位',
  },
  'inovance-b2b-market-2027': {
    eligible: true,
    reason: '本届具体市场类岗位本科可投，工业自动化/新能源B端方案，12–20K/月',
    salaryKind: '本届公开', monthlyMin: 12000,
    salarySourceUrl: 'https://jy.scu.edu.cn/index/index/employjobdetail.html?data=MDAwMDAwMDAwMJG6n3_Ed6imi4qQtLh4Y9yK0dTOs4bddricp9CWi5qikaeWacSdqLqGfaK2w4iil5C4zNbGiL-E',
    salarySourceLabel: '高校就业网2027具体市场类岗位页',
    exceptionReason: '高薪私企工业B端：允许销售/出差属性，但明确排在纯产品与AI+能源岗位之后',
  },
  'vivo-platform-product-2027': {
    eligible: true,
    reason: '你已于9月15日投递平台方向产品经理，作为真实流程保留；后续仅按你填写的日期提醒',
    salaryKind: '未公开',
    exceptionReason: '已投递保留：不再用尚未核实的薪资或竞争强度覆盖你的实际选择',
  },
  'engergy-ai-energy-solution-2027': {
    eligible: true,
    reason: '2027校招AI+能源解决方案岗，计算机/AI/控制/能源专业开放，10–15K/月',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://job.zut.edu.cn/module/position_brief_detail/id-113985/nid-6287',
    salarySourceLabel: '中原工学院就业网2027岗位与待遇页',
    exceptionReason: 'AI+能源高度垂直且双休弹性：可接受部分方案与客户现场工作',
  },
  'fanruan-fde-ai-solution-2027': {
    eligible: true,
    reason: '官方2027 AI解决方案岗，本科计算机可投，职责含需求洞察与产品反馈闭环，13–17K/月',
    salaryKind: '本届公开', monthlyMin: 13000,
    salarySourceUrl: 'https://join.fanruan.com/campus/detail?id=9889',
    salarySourceLabel: '帆软官方FDE解决方案工程师岗位页',
    exceptionReason: '高薪私企AI方案：允许售前、POC和客户赋能，但不是项目经理',
  },
  'siemens-sales100-2027': {
    eligible: true,
    reason: '西门子官方2027本科项目，计算机/AI可投，聚焦工业数字化解决方案',
    salaryKind: '未公开',
    salarySourceUrl: 'https://www.siemens.com/zh-cn/company/jobs/campus-recruiting/',
    salarySourceLabel: '西门子官方2027校园招聘与福利说明',
    exceptionReason: '外企与工作节奏例外：官方注明混合办公、拒绝996和系统培训',
  },
  'kehua-digital-energy-2027': {
    eligible: true,
    reason: '本届产品工程师/IT产品助理/微网EMS岗位，本科开放，项目页标注10K以上',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.hebut.edu.cn/home/correcruit/content/id/80200.html',
    salarySourceLabel: '河北工大就业网科华2027校招与岗位表',
    exceptionReason: 'AI+数字能源垂直：岗位专业分流较细，投递时只选产品工程师、IT产品助理或微网EMS',
  },
  'ampace-aidc-solution-2027': {
    eligible: true,
    reason: 'AIDC供电、储能EMS/BMS解决方案本科开放，校招项目月薪10K起',
    salaryKind: '本届公开', monthlyMin: 10000,
    salarySourceUrl: 'https://career.hebut.edu.cn/correcruit/content/id/79145.html',
    salarySourceLabel: '高校就业网2027校招岗位与待遇页',
    exceptionReason: 'AI+能源售前相邻岗：保留的是方案方向，不把纯交付自动纳入；现有10K+仅为校招项目口径，若具体职责偏项目/交付，须先核实有保证的年包约15万元及以上',
  },
  'teld-solution-2027': {
    eligible: true,
    reason: '总部电气类本科岗位10.5–15K/月，数字充电网、电力交易和能源方案高度匹配',
    salaryKind: '本届公开', monthlyMin: 10500,
    salarySourceUrl: 'https://myjob.dlmu.edu.cn/campus/view/id/868552',
    salarySourceLabel: '高校就业网2027岗位与薪资表',
    exceptionReason: '高薪私企电力垂直：接受售前/方案，避开纯项目管理和强销售岗位',
  },
  'nrec-support-2027': {
    eligible: true,
    reason: '2027届本科开放技术支持与信息技术，电力系统/储能垂直，七险二金',
    salaryKind: '未公开',
    salarySourceUrl: 'https://www.wondercv.com/xiaozhao/nanrui-jibao-2027-campus-recruitment-13172-8ca5ea/',
    salarySourceLabel: '南瑞继保2027校招岗位、学历与福利汇总',
    exceptionReason: '央国企电力与高福利例外：可接受技术支持，但不选择纯现场调试',
  },
  'sac-power-ai-service-2027': {
    eligible: true,
    reason: '2027本科开放，人工智能、系统软件与储能/新能源服务均在招，六险二金',
    salaryKind: '未公开',
    salarySourceUrl: 'https://m.nj.bendibao.com/job/182644.shtm',
    salarySourceLabel: '国电南自2027校招岗位与福利汇总',
    exceptionReason: '央企电力垂直例外：优先AI/系统软件；调试服务仅作保底',
  },
  'wisdom-power-solution-marketing-2027': {
    eligible: true,
    reason: '国企数字电力/智慧能源方案岗位，本科可投，客户覆盖电网与工业企业',
    salaryKind: '本届公开', monthlyMin: 5000,
    salarySourceUrl: 'https://www.fenbi.com/page/exam-information-detail/468601157997568',
    salarySourceLabel: '2027具体岗位与福利页',
    exceptionReason: '国企电力垂直例外：不设私企10K门槛，但需接受驻外/出差',
  },
  'wisdri-automation-technical-marketing-2027': {
    eligible: true,
    reason: '央企工业自动化技术/营销岗位，本科开放，七险一金与单身公寓',
    salaryKind: '未公开',
    salarySourceUrl: 'https://career.hebut.edu.cn/home/correcruit/content/id/79331.html',
    salarySourceLabel: '2027校招岗位学历与福利表',
    exceptionReason: '央企B端与福利例外：技术营销可投，现场调试岗位放在后排',
  },
  'cmcc-qinghai-solution-2027': {
    eligible: true,
    reason: '央企省公司明确开放产品管理、解决方案和经营分析，本科计算机可投',
    salaryKind: '本届公开', monthlyMin: 5000,
    salarySourceUrl: 'https://career.sustech.edu.cn/detail/online?id=3595540',
    salarySourceLabel: '中国移动青海2027校招公告',
    exceptionReason: '央企产品岗位例外：薪资不设下限，仅在能接受青海长期发展时投递',
  },
  'ecoflow-presales-2027': {
    eligible: true,
    reason: '2027本科售前解决方案岗，储能场景含需求反馈与产品迭代，14–17K/月',
    salaryKind: '本届公开', monthlyMin: 14000,
    salarySourceUrl: 'https://www.nowcoder.com/jobs/detail/464341',
    salarySourceLabel: '正浩创新校招HR发布的2027具体岗位',
    exceptionReason: '高薪私企清洁能源：允许售前/客户培训，但不是纯项目交付',
  },
  'oppo-ai-pm-2027': {
    eligible: true,
    reason: '官方2027互联网产品经理（AI方向），计算机本科可投；本届未公开月薪，采用深圳经验不限AI产品岗20–40K参考并降低推荐度',
    salaryKind: '招聘转载参考', monthlyMin: 20000,
    salarySourceUrl: 'https://www.zhipin.com/zhaopin/33e51e8132a7a8381HF92NW7Ew~~/',
    salarySourceLabel: 'OPPO深圳经验不限AI产品岗参考，非本届报价',
  },
  'xiaomi-product-2027': {
    eligible: true,
    reason: '2027具体策略产品岗，计算机本科可投；薪资采用本届校招项目公开区间，因C端且竞争强放在后排',
    salaryKind: '本届公开', monthlyMin: 15000,
    salarySourceUrl: 'https://career.nankai.edu.cn/correcruit/content/id/116728.html',
    salarySourceLabel: '小米集团2027校招项目公开区间（非单一子岗报价）',
  },
  'anker-campus-2027': {
    eligible: true,
    reason: '企业招聘人员发布的2027硬件产品经理，本科理工科；本届面议，采用深圳经验不限同岗18–30K参考',
    salaryKind: '招聘转载参考', monthlyMin: 18000,
    salarySourceUrl: 'https://www.zhipin.com/zhaopin/a1b60e9324c386830XF93tq9/',
    salarySourceLabel: '安克深圳经验不限产品经理同岗参考，非本届报价',
  },
};

// 2026-11-02纠偏：计算机本科能报、RAG领域相关，不等于接受开发转岗。
const developmentRoleIds = [
  'sdic-intelligence-agent-xiamen-2027', 'ccssoft-agent-chengdu-2027',
  'aspire-ai-application-guangzhou-2027', 'chinatower-tianjin-aiot-2027',
  'greatwall-power-data-2027', 'invt-it-development-2027', 'huali-ai-system-2027',
  'scc-software-digital-2027', 'zhiguang-bms-software-2027', 'xinyueneng-cim-energy-2027',
  'czbank-ai-application-2027', 'hzbank-ai-tech-2027', 'sinopec-shengli-ai-application-2027',
  'sac-power-ai-service-2027', 'sifang-power-service-2027',
];
const unconfirmedDirectionIds = [
  'csg-ecosystem-ict-guangzhou-2027', 'cnpc-zhejiang-digital-2027',
  'sinopec-zhejiang-ai-2027', 'sinopec-jiangsu-ai-2027', 'sinopec-hubei-ai-management-2027',
  'cofco-dongguan-ai-engineer-trainee-2027', 'uniview-ai-software-energy-product-2027',
  'goldwind-product-rd-2027', 'mingyang-smart-energy-ai-2027', 'nrec-support-2027',
  'nbcb-fintech-product-2027', 'huaneng-beijing-digital-2027', 'wisdri-automation-technical-marketing-2027',
];
export const roleDirectionExclusions: Record<string, string> = Object.fromEntries([
  ...developmentRoleIds.map((id) => [id, '岗位方向撤回：主要为开发、研发、数据工程、运维或现场调试，不符合产品/需求/业务分析路线；薪资和央企背景不构成研发转岗例外。']),
  ...unconfirmedDirectionIds.map((id) => [id, '职责待核，退出待投递推荐：尚未锁定非开发产品/需求/业务分析职能，或可能分流研发；不能只按计算机专业、能源行业或福利宣传判断匹配。']),
]);
for (const [id, reason] of Object.entries(roleDirectionExclusions)) {
  if (screeningReviews[id]) Object.assign(screeningReviews[id], { eligible: false, reason, exceptionReason: undefined });
}

type DeadlineItem = { endDate?: string | null; endTime?: string | null };
type ProgressItem = DeadlineItem & { id: string; stage: string; isCustom: boolean };
const protectedStages = new Set(['准备中', '已投递', '笔试', '面试', 'Offer', '已拒绝']);

export function chinaToday(timestamp = Date.now()) {
  return new Date(timestamp + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function getDeadlineTime(item: DeadlineItem) {
  if (!item.endDate || !item.endTime || !/^(?:[01]\d|2[0-3]):[0-5]\d$|^24:00$/.test(item.endTime)) return null;
  return Number.isFinite(Date.parse(`${item.endDate}T${item.endTime}:00+08:00`)) ? item.endTime : null;
}

export function isDeadlineExpired(item: DeadlineItem, timestamp = Date.now()) {
  if (!item.endDate) return false;
  const time = getDeadlineTime(item);
  return time
    ? timestamp >= Date.parse(`${item.endDate}T${time}:00+08:00`)
    : item.endDate < chinaToday(timestamp);
}

export function deadlineCountdown(item: DeadlineItem, timestamp = Date.now()) {
  if (!item.endDate) return '截止未公布';
  if (isDeadlineExpired(item, timestamp)) return '已截止';
  const time = getDeadlineTime(item);
  if (time) {
    const minutes = Math.ceil((Date.parse(`${item.endDate}T${time}:00+08:00`) - timestamp) / 60000);
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);
    if (days > 0) return `剩${days}天${hours}小时`;
    if (hours > 0) return `剩${hours}小时${minutes % 60}分`;
    return `剩${minutes}分钟`;
  }
  const days = Math.round((Date.parse(`${item.endDate}T00:00:00Z`) - Date.parse(`${chinaToday(timestamp)}T00:00:00Z`)) / 86400000);
  return days === 0 ? '今天截止 · 时刻未公布' : `剩${days}天 · 时刻未公布`;
}

// 显式传日期用于历史审计，按该日北京时间零点判断；正常页面按实际时刻判断。
export function isOpportunityInScope(item: ProgressItem, retiredIds: readonly string[], asOfDate?: string, timestamp = Date.now()) {
  if (item.stage === '放弃' || retiredIds.includes(item.id)) return false;
  const protectedStage = protectedStages.has(item.stage);
  const reference = asOfDate ? Date.parse(`${asOfDate}T00:00:00+08:00`) : timestamp;
  const review = screeningReviews[item.id];
  if (!protectedStage || item.stage === '准备中') {
    if (isDeadlineExpired(item, reference)) return false;
    if (review?.stoppedAsOf && review.stoppedAsOf <= chinaToday(reference)) return false;
  }
  if (protectedStage) return true;
  return (review ? review.eligible : item.isCustom) && !locationExclusions[item.id];
}

export function isProtectedFromScreening(item: ProgressItem) {
  return protectedStages.has(item.stage) &&
    (screeningReviews[item.id]?.eligible === false || Boolean(locationExclusions[item.id]));
}
