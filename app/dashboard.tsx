'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ArrowDownUp,
  BriefcaseBusiness,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  FileUp,
  FilterX,
  LoaderCircle,
  Plus,
  Search,
  Star,
  StarOff,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { retiredSeedIds } from '@/lib/opportunities';
import { focusEmployers } from '@/lib/focus-employers';
import { highlighted, followUps } from '@/lib/december-review';
import { normalizeCompanyName } from '@/lib/opportunity-state';
import { chinaToday, deadlineCountdown, getDeadlineTime, getPreferredCityNote, isDeadlineExpired, isOpportunityInScope, isProtectedFromScreening, locationExclusions, screeningReviews } from '@/lib/screening';

type Opportunity = {
  id: string;
  company: string;
  role: string;
  tracks: string[];
  ownership: string;
  scale: string;
  city: string;
  applyUrl: string;
  sourceUrl: string;
  sourceLabel: string;
  startDate: string | null;
  endDate: string | null;
  endTime?: string | null;
  deadlineNote: string;
  recommendation: number;
  fitReason: string;
  riskNote: string;
  degreeGate: string;
  compensation: string;
  verifiedAt: string;
  stage: string;
  appliedAt: string | null;
  nextActionAt: string | null;
  notes: string;
  favorite: boolean;
  archived: boolean;
  isCustom: boolean;
  updatedAt?: string;
  createdAt?: string;
};

const TRACKS = [
  '全部方向',
  'AI应用产品',
  'B端软件/平台',
  '智能硬件/IoT',
  '能源数字化/央国企',
  '其他产品备选',
  '经营/业务分析备选',
];
const STAGES = [
  '待投递',
  '准备中',
  '已投递',
  '笔试',
  '面试',
  'Offer',
  '已拒绝',
  '放弃',
];
const OWNERSHIPS = ['全部性质', '央企', '国企', '私企', '外企', '混合所有制'];
const SCALES = ['全部规模', '中厂', '成长公司', '大型科技企业', '大厂'];
const STAGE_ORDER: Record<string, number> = {
  待投递: 0,
  准备中: 1,
  已投递: 2,
  笔试: 3,
  面试: 4,
  Offer: 5,
  已拒绝: 6,
  放弃: 7,
};
const EMPTY: Opportunity = {
  id: '',
  company: '',
  role: '',
  tracks: ['B端软件/平台'],
  ownership: '私企',
  scale: '中厂',
  city: '',
  applyUrl: '',
  sourceUrl: '',
  sourceLabel: '手动添加',
  startDate: null,
  endDate: null,
  deadlineNote: '待核实',
  recommendation: 3,
  fitReason: '',
  riskNote: '',
  degreeGate: '待核实',
  compensation: '未公开',
  verifiedAt: new Date().toISOString().slice(0, 10),
  stage: '待投递',
  appliedAt: null,
  nextActionAt: null,
  notes: '',
  favorite: false,
  archived: false,
  isCustom: true,
};

function localDate(date: string | null) {
  if (!date) return '未公布';
  return date.slice(5).replace('-', '.');
}

function daysUntil(date: string | null) {
  if (!date) return null;
  return Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${chinaToday()}T00:00:00Z`)) / 86400000);
}

function deadlineTone(item: Opportunity) {
  if (isDeadlineExpired(item)) return 'text-destructive';
  const days = daysUntil(item.endDate);
  if (days === null) return 'text-muted-foreground';
  if (days < 0) return 'text-destructive';
  if (days <= 7) return 'text-orange-700';
  if (days <= 30) return 'text-amber-700';
  return 'text-muted-foreground';
}

function recommendationLabel(score: number) {
  if (score >= 5) return '强推';
  if (score === 4) return '优先';
  if (score === 3) return '可投';
  return '低优先';
}

function csvCell(value: unknown) {
  const content = Array.isArray(value)
    ? value.join(' / ')
    : typeof value === 'string' || typeof value === 'number'
      ? String(value)
      : '';
  return `"${content.replaceAll('"', '""')}"`;
}

function formString(data: FormData, name: string, fallback = '') {
  const value = data.get(name);
  return typeof value === 'string' ? value : fallback;
}

function downloadBlob(content: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function Dashboard() {
  const [items, setItems] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [clockNow, setClockNow] = useState(() => Date.now());
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [track, setTrack] = useState('全部方向');
  const [ownership, setOwnership] = useState('全部性质');
  const [scale, setScale] = useState('全部规模');
  const [stage, setStage] = useState('全部阶段');
  const [sort, setSort] = useState('recommended');
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [highOnly, setHighOnly] = useState(false);
  const [chengduOnly, setChengduOnly] = useState(false);
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [showAbandoned, setShowAbandoned] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Opportunity | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/opportunities', { cache: 'no-store' });
      if (!response.ok) throw new Error('企业库加载失败');
      const data = (await response.json()) as { opportunities: Opportunity[] };
      setItems(data.opportunities);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  useEffect(() => {
    const refreshClock = () => setClockNow(Date.now());
    const timer = window.setInterval(refreshClock, 30_000);
    document.addEventListener('visibilitychange', refreshClock);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshClock);
    };
  }, []);

  useEffect(() => {
    queueMicrotask(() => setPage(1));
  }, [
    query,
    track,
    ownership,
    scale,
    stage,
    sort,
    favoriteOnly,
    highOnly,
    chengduOnly,
    upcomingOnly,
    showAbandoned,
    showArchived,
    pageSize,
  ]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const patchItem = useCallback(
    async (id: string, changes: Partial<Opportunity>) => {
      const previous = items.find((item) => item.id === id);
      const editedAt = new Date().toISOString();
      setItems((current) =>
        current.map((item) =>
          item.id === id ? { ...item, ...changes, updatedAt: editedAt } : item,
        ),
      );
      setSavingIds((current) => new Set(current).add(id));
      try {
        const response = await fetch(
          `/api/opportunities/${encodeURIComponent(id)}`,
          {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(changes),
          },
        );
        if (!response.ok)
          throw new Error(
            ((await response.json()) as { error?: string }).error || '保存失败',
          );
        setNotice('已自动保存');
      } catch (error) {
        if (previous)
          setItems((current) =>
            current.map((item) => (item.id === id ? previous : item)),
          );
        setNotice(error instanceof Error ? error.message : '保存失败');
      } finally {
        setSavingIds((current) => {
          const next = new Set(current);
          next.delete(id);
          return next;
        });
      }
    },
    [items],
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const result = items.filter((item) => {
      const abandonedVisible =
        showAbandoned &&
        item.stage === '放弃' &&
        !retiredSeedIds.includes(item.id);
      if (!isOpportunityInScope(item, retiredSeedIds, undefined, clockNow) && !abandonedVisible)
        return false;
      if (item.archived !== showArchived) return false;
      if (
        normalized &&
        ![
          item.company,
          item.role,
          item.city,
          item.notes,
          item.fitReason,
          ...(screeningReviews[item.id]?.relatedRoles ?? []).map((role) => role.title),
          ...item.tracks,
        ]
          .join(' ')
          .toLowerCase()
          .includes(normalized)
      )
        return false;
      if (track !== '全部方向' && !item.tracks.includes(track)) return false;
      if (ownership !== '全部性质' && item.ownership !== ownership)
        return false;
      if (scale !== '全部规模' && item.scale !== scale) return false;
      if (stage !== '全部阶段' && item.stage !== stage) return false;
      if (favoriteOnly && !item.favorite) return false;
      if (highOnly && item.recommendation < 4) return false;
      if (chengduOnly && !item.city.includes('成都')) return false;
      if (upcomingOnly) {
        const days = daysUntil(item.endDate);
        if (days === null || days < 0 || days > 30 || isDeadlineExpired(item, clockNow)) return false;
      }
      return true;
    });
    return result.sort((a, b) => {
      if (sort === 'deadline')
        return (a.endDate || '9999-12-31').localeCompare(
          b.endDate || '9999-12-31',
        );
      if (sort === 'company')
        return a.company.localeCompare(b.company, 'zh-CN');
      if (sort === 'stage-updated-desc' || sort === 'stage-updated-asc') {
        const stageOrder =
          (STAGE_ORDER[a.stage] ?? 99) - (STAGE_ORDER[b.stage] ?? 99);
        if (stageOrder) return stageOrder;
        const edited = (b.updatedAt || b.createdAt || '').localeCompare(
          a.updatedAt || a.createdAt || '',
        );
        return sort.endsWith('asc') ? -edited : edited;
      }
      if (sort === 'updated-desc' || sort === 'updated-asc') {
        const edited = (b.updatedAt || b.createdAt || '').localeCompare(
          a.updatedAt || a.createdAt || '',
        );
        return sort.endsWith('asc') ? -edited : edited;
      }
      if (sort === 'midfirst')
        return (
          Number(b.scale === '中厂') - Number(a.scale === '中厂') ||
          b.recommendation - a.recommendation
        );
      return (
        b.recommendation - a.recommendation ||
        Number(b.favorite) - Number(a.favorite)
      );
    });
  }, [
    items,
    clockNow,
    query,
    track,
    ownership,
    scale,
    stage,
    sort,
    favoriteOnly,
    highOnly,
    chengduOnly,
    upcomingOnly,
    showAbandoned,
    showArchived,
  ]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pages);
  const visible = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const metrics = useMemo(() => {
    const active = items.filter(
      (item) => !item.archived && isOpportunityInScope(item, retiredSeedIds, undefined, clockNow),
    );
    const curated = active.filter((item) =>
      !item.isCustom &&
      screeningReviews[item.id]?.eligible === true &&
      !locationExclusions[item.id] && !isDeadlineExpired(item, clockNow),
    ).length;
    return {
      total: active.length,
      curated,
      retained: active.length - curated,
      mid: active.filter(
        (item) => item.scale === '中厂' || item.scale === '成长公司',
      ).length,
      urgent: active.filter((item) => {
        const days = daysUntil(item.endDate);
        return days !== null && days >= 0 && days <= 14 && !isDeadlineExpired(item, clockNow);
      }).length,
      applied: active.filter(
        (item) => !['待投递', '准备中', '放弃'].includes(item.stage),
      ).length,
    };
  }, [items, clockNow]);

  const workflowAlerts = useMemo(() => {
    const activeStages = new Set(['已投递', '笔试', '面试', 'Offer']);
    return items
      .filter(
        (item) =>
          !item.archived &&
          activeStages.has(item.stage) &&
          Boolean(item.nextActionAt),
      )
      .filter((item) => {
        const days = daysUntil(item.nextActionAt);
        return days !== null && days >= 0 && days <= 30;
      })
      .sort((a, b) =>
        (a.nextActionAt || '').localeCompare(b.nextActionAt || ''),
      )
      .slice(0, 6);
  }, [items, clockNow]);

  const applicationDeadlines = useMemo(() => items
    .filter((item) =>
      !item.archived &&
      isOpportunityInScope(item, retiredSeedIds, undefined, clockNow) &&
      !isDeadlineExpired(item, clockNow) &&
      ['待投递', '准备中'].includes(item.stage) &&
      (() => {
        const days = daysUntil(item.endDate);
        return days !== null && days >= 0 && days <= 14;
      })(),
    )
    .sort((a, b) =>
      (a.endDate || '').localeCompare(b.endDate || '') ||
      b.recommendation - a.recommendation,
    )
    .slice(0, 6), [items, clockNow]);

  function resetFilters() {
    setQuery('');
    setTrack('全部方向');
    setOwnership('全部性质');
    setScale('全部规模');
    setStage('全部阶段');
    setFavoriteOnly(false);
    setHighOnly(false);
    setChengduOnly(false);
    setUpcomingOnly(false);
    setShowAbandoned(false);
    setShowArchived(false);
    setSort('recommended');
  }

  function focusDeadlines() {
    setUpcomingOnly(true);
    setSort('deadline');
    setShowArchived(false);
    document
      .getElementById('opportunity-table')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function focusOpportunity(item: Opportunity) {
    resetFilters();
    setQuery(item.company);
    setShowAbandoned(item.stage === '放弃');
    setShowArchived(item.archived);
    setPage(1);
    setExpandedId(item.id);
    document
      .getElementById('opportunity-table')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function saveEditor(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const data = new FormData(event.currentTarget);
    const payload: Partial<Opportunity> = {
      company: formString(data, 'company').trim(),
      role: formString(data, 'role').trim(),
      tracks: formString(data, 'tracks')
        .split(/[、,，/]/)
        .map((part) => part.trim())
        .filter(Boolean)
        .slice(0, 4),
      ownership: formString(data, 'ownership', '私企'),
      scale: formString(data, 'scale', '中厂'),
      city: formString(data, 'city').trim(),
      applyUrl: formString(data, 'applyUrl').trim(),
      sourceUrl: formString(data, 'sourceUrl').trim(),
      startDate: formString(data, 'startDate') || null,
      endDate: formString(data, 'endDate') || null,
      deadlineNote: formString(data, 'deadlineNote').trim(),
      recommendation: Number(formString(data, 'recommendation', '3')),
      fitReason: formString(data, 'fitReason').trim(),
      riskNote: formString(data, 'riskNote').trim(),
      degreeGate: formString(data, 'degreeGate').trim(),
      compensation: formString(data, 'compensation').trim(),
      stage: formString(data, 'stage', '待投递'),
      appliedAt: formString(data, 'appliedAt') || null,
      nextActionAt: formString(data, 'nextActionAt') || null,
      notes: formString(data, 'notes').trim(),
      archived: data.get('archived') === 'on',
    };
    if (!payload.company || !payload.role) {
      setNotice('企业和岗位不能为空');
      return;
    }
    setSubmitting(true);
    try {
      const url = editing.id
        ? `/api/opportunities/${encodeURIComponent(editing.id)}`
        : '/api/opportunities';
      const response = await fetch(url, {
        method: editing.id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok)
        throw new Error(
          ((await response.json()) as { error?: string }).error || '保存失败',
        );
      setEditing(null);
      setNotice(editing.id ? '修改已保存' : '机会已添加');
      await load();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : '保存失败');
    } finally {
      setSubmitting(false);
    }
  }

  async function importJson(file: File) {
    try {
      const parsed = JSON.parse(await file.text());
      const itemsToImport = Array.isArray(parsed)
        ? parsed
        : parsed.opportunities;
      if (!Array.isArray(itemsToImport))
        throw new Error('请选择本看板导出的 JSON 文件');
      const response = await fetch('/api/opportunities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: itemsToImport }),
      });
      if (!response.ok)
        throw new Error(
          ((await response.json()) as { error?: string }).error || '导入失败',
        );
      setNotice(`成功导入 ${itemsToImport.length} 条`);
      await load();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : '导入失败');
    }
  }

  function exportJson() {
    downloadBlob(
      JSON.stringify(
        { exportedAt: new Date().toISOString(), opportunities: items },
        null,
        2,
      ),
      '胡佳仪-2027秋招投递表.json',
      'application/json',
    );
    setNotice('JSON 已导出');
  }

  function exportCsv() {
    const headers = [
      '企业',
      '岗位',
      '方向',
      '性质',
      '规模',
      '城市',
      '推荐度',
      '阶段',
      '开始时间',
      '截止时间',
      '网申链接',
      '待遇',
      '下一步日期',
      '备注',
    ];
    const rows = items.map((item) => [
      item.company,
      item.role,
      item.tracks,
      item.ownership,
      item.scale,
      item.city,
      item.recommendation,
      item.stage,
      item.startDate,
      item.endDate ? `${item.endDate}${getDeadlineTime(item) ? ` ${item.endTime} 北京时间` : ''}` : '',
      item.applyUrl,
      item.compensation,
      item.nextActionAt,
      item.notes,
    ]);
    downloadBlob(
      '\ufeff' +
        [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n'),
      '胡佳仪-2027秋招投递表.csv',
      'text/csv;charset=utf-8',
    );
    setNotice('CSV 已导出');
  }

  return (
    <main className="min-h-screen bg-background px-3 py-4 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1540px]">
        <header className="flex flex-col gap-5 border-b border-border/80 pb-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
              Hu Jiayi · 2027 Campus Recruiting
            </p>
            <h1 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">
              秋招投递台
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              聚焦 B 端 / AI / 能源产品、需求分析和业务分析；产品工程师按实际职责筛选，开发、算法、测试、运维不作为备选。
              新增私企岗位参考月薪下限须超过一线 12K、新一线 10K；项目和交付岗仅在可核实年薪约 15 万以上时放宽，
              央国企约 12 万年包及较好福利可放宽岗位匹配度。高福利例外须注明薪资未知与风险。
            </p>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
              本批更新 2026-12-27。北京时间 {chinaToday(clockNow)}，已过期的待投递和准备中岗位自动移出看板，已投递后的进度继续保留。
            </p>
            <p className="mt-2 inline-flex max-w-2xl rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs leading-5 text-amber-900">
              城市边界：北京、西安不投；优先一线／新一线及沿海、南方高科技城市。多城市岗位须核对具体工作地。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={upcomingOnly ? 'secondary' : 'outline'}
              onClick={focusDeadlines}
            >
              <CalendarClock /> 30天内截止
            </Button>
            <Button
              variant="outline"
              onClick={() => importRef.current?.click()}
            >
              <FileUp /> 导入
            </Button>
            <input
              ref={importRef}
              className="hidden"
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void importJson(file);
                event.target.value = '';
              }}
            />
            <Button onClick={() => setEditing({ ...EMPTY })}>
              <Plus /> 新增机会
            </Button>
          </div>
        </header>

        <section aria-label="本批岗位核查" className="mt-5 rounded-[18px] border border-primary/20 bg-primary/5 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">本次新增 · 四星及以上</h2>
            <div className="flex flex-wrap gap-2">
              {(['成都', '外企'] as const).map((scope) => <Button key={scope} size="sm" onClick={() => {
                resetFilters();
                setHighOnly(true);
                if (scope === '成都') setChengduOnly(true);
                else setOwnership('外企');
                setExpandedId(null);
                setPage(1);
                document.getElementById('opportunity-table')?.scrollIntoView({ behavior: 'smooth' });
              }}>{scope}四星以上</Button>)}
            </div>
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-3">
            {['yzw-procurement-product-trainee-2027', 'wilmar-it-agent-016006'].map((id) => {
              const item = items.find((row) => row.id === id);
              if (!item || item.archived || item.recommendation < 4 ||
                !isOpportunityInScope(item, retiredSeedIds, undefined, clockNow)) return null;
              const additions = id === 'wilmar-it-agent-016006'
                ? [{ title: '上海 · IT 储备生（AI 解决方案） · 4 星', applyUrl: item.applyUrl,
                    compensation: '薪资未公开', endDate: item.endDate, note: '智能体需求与方案评审，要求用 AI 辅助 Python 分析和调试。' }]
                : screeningReviews[id].relatedRoles?.filter((role) => role.endDate) ?? [];
              return additions.filter((role) => !isDeadlineExpired(role, clockNow)).map((role) => (
                <article key={role.applyUrl} className="flex min-w-0 flex-col rounded-xl border bg-background p-3 text-sm">
                  <button type="button" className="mb-1 text-left text-xs font-medium text-primary hover:underline" onClick={() => focusOpportunity(item)}>
                    {item.company} · {item.stage} · 查看公司记录
                  </button>
                  <h3 className="font-medium">{role.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{role.compensation} · {role.endDate ? role.endDate + ' 截止' : '截止未公布'}</p>
                  <p className="my-2 text-xs leading-5">{role.note}</p>
                  <a className="mt-auto inline-flex items-center gap-1 self-start font-medium text-primary hover:underline"
                    href={role.applyUrl} target="_blank" rel="noreferrer">岗位网申 <ArrowUpRight className="size-4" /></a>
                </article>
              ));
            })}
          </div>
          <p className="my-2 text-xs leading-5 text-muted-foreground">同公司岗位分别申请，共用一条投递记录。快捷筛选覆盖历次记录，含四星。</p>
          {[
            { label: '高亮岗位逐项核查', rows: highlighted },
            { label: '外企、BOSS 与其他待核岗位', rows: followUps },
          ].map(({ label, rows }) => (
            <details key={label} className="border-t border-primary/15">
              <summary className="cursor-pointer py-2 text-sm font-medium text-primary">{label}</summary>
              <div className="grid gap-2 pb-3 md:grid-cols-2">
                {rows.map((row) => {
                  const card = items.find((item) => item.id === row.companyId);
                  if (isDeadlineExpired(row, clockNow) || (card && (card.archived || card.stage === '放弃'))) return null;
                  return (
                    <article key={row.title} className="min-w-0 rounded-xl bg-background p-3 text-sm">
                      <h3 className="font-medium">{row.title}</h3>
                      <p className="mt-1 break-words text-xs leading-5 text-muted-foreground">{row.note}</p>
                      {row.link && <a className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline" href={row.link} target="_blank" rel="noreferrer">{row.label}<ArrowUpRight className="size-3" /></a>}
                    </article>
                  );
                })}
              </div>
            </details>
          ))}
        </section>
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-medium text-primary">此前指定的央国企核查记录</summary>
        <section aria-labelledby="focus-employers-title" className="mt-3 rounded-[18px] border border-primary/20 bg-primary/5 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 id="focus-employers-title" className="text-base font-semibold">指定企业核查</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">企业线索单独保留；有具体岗位的关联原记录，待核线索不计入可投机会数。原投递阶段与放弃决定保留。</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {focusEmployers.map((employer) => {
              const related = employer.relatedOpportunity;
              const item = related ? items.find((row) =>
                row.id === related.id || normalizeCompanyName(row.company) === normalizeCompanyName(related.company),
              ) : undefined;
              return (
                <article key={employer.id} className="flex min-w-0 flex-col rounded-xl border border-border bg-background p-4">
                  <h3 className="text-base font-semibold">{employer.company}</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{employer.affiliation}</p>
                  <p className="mt-3 text-xs font-medium text-primary">{employer.status} · {employer.checkedAt}</p>
                  <p className="mt-2 break-words text-sm leading-6">{employer.summary}</p>
                  <p className="mt-2 break-words text-xs leading-5 text-muted-foreground">{employer.constraint}</p>
                  <div className="mt-auto pt-3">
                    {item ? (
                      <Button variant="outline" size="sm" className="mb-3 max-w-full" onClick={() => focusOpportunity(item)}>
                        查看关联记录 · {item.stage}<ArrowUpRight className="size-3.5" />
                      </Button>
                    ) : null}
                    <div className="flex flex-wrap gap-x-3 gap-y-2">
                      {employer.links.map((link) => (
                        <a key={link.url} className="inline-flex items-center gap-0.5 text-xs text-primary underline underline-offset-4" href={link.url} target="_blank" rel="noreferrer">
                          {link.label}<ArrowUpRight className="size-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        </details>
        {applicationDeadlines.length > 0 ? (
          <section
            aria-label="近期网申截止"
            className="mt-5 overflow-hidden rounded-[18px] border border-red-200 bg-red-50/70"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-200 px-4 py-3 text-sm font-semibold text-red-950">
              <span className="flex items-center gap-2"><CalendarClock className="size-4 text-red-700" />近期网申截止</span>
              <span className="font-normal text-red-800">仅待投递 / 准备中 · 不含笔试提醒</span>
            </div>
            <div className="grid gap-px bg-red-200 sm:grid-cols-2 xl:grid-cols-3">
              {applicationDeadlines.map((item) => (
                <a
                  key={item.id}
                  href={item.applyUrl || item.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group bg-red-50 px-4 py-3 transition-colors hover:bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-sm text-red-950">{localDate(item.endDate)}{getDeadlineTime(item) ? ` ${item.endTime}` : ''}</strong>
                    <span className="text-xs text-red-700">{deadlineCountdown(item, clockNow)}</span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-sm font-medium text-foreground">
                    {item.company}
                    <ArrowUpRight className="size-3.5 shrink-0 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.role}</p>
                </a>
              ))}
            </div>
          </section>
        ) : null}

        {workflowAlerts.length > 0 ? (
          <section
            aria-label="我的流程提醒"
            className="mt-5 overflow-hidden rounded-[18px] border border-orange-200 bg-orange-50/70"
          >
            <div className="flex items-center gap-2 border-b border-orange-200 px-4 py-3 text-sm font-semibold text-orange-950">
              <CalendarClock className="size-4 text-orange-700" />
              我的流程提醒
              <span className="font-normal text-orange-800">仅显示已投递及后续阶段，并读取你填写的下一步日期</span>
            </div>
            <div className="grid gap-px bg-orange-200 sm:grid-cols-2 xl:grid-cols-3">
              {workflowAlerts.map((item) => (
                <a
                  key={item.id}
                  href={item.applyUrl || item.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group bg-orange-50 px-4 py-3 transition-colors hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm text-orange-950">{localDate(item.nextActionAt)}</strong>
                    <span className="text-xs text-orange-700">{item.stage}</span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-sm font-medium text-foreground">
                    {item.company}
                    <ArrowUpRight className="size-3.5 shrink-0 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.role}</p>
                </a>
              ))}
            </div>
          </section>
        ) : null}

        <section className="grid gap-3 py-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['本轮默认推荐', metrics.curated, `另有 ${metrics.retained} 条旧进度／自建保留`],
            ['中厂 / 成长公司', metrics.mid, '本轮重点补充'],
            ['14天内截止', metrics.urgent, '按明确截止日统计'],
            ['已推进投递', metrics.applied, '投递及后续阶段'],
          ].map(([label, value, note]) => (
            <article key={label} className="metric-card">
              <p className="text-xs font-medium text-muted-foreground">
                {label}
              </p>
              <div className="mt-3 flex items-end justify-between gap-3">
                <strong className="text-3xl font-semibold tracking-[-0.05em]">
                  {loading ? '—' : value}
                </strong>
                <span className="pb-1 text-xs text-muted-foreground">
                  {note}
                </span>
              </div>
            </article>
          ))}
        </section>

        <section
          id="opportunity-table"
          className="scroll-mt-3 overflow-hidden rounded-[18px] border border-border bg-card shadow-[0_16px_50px_rgba(31,42,35,0.06)]"
        >
          <div className="border-b border-border bg-card p-4">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-9 pl-9"
                  placeholder="搜索企业、岗位、城市、备注…"
                  aria-label="搜索企业或岗位"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant={highOnly ? 'secondary' : 'outline'}
                  aria-pressed={highOnly}
                  onClick={() => setHighOnly((value) => !value)}
                >
                  {highOnly && '✓ '}四星及以上
                </Button>
                <Button size="sm" variant={chengduOnly ? 'secondary' : 'outline'}
                  aria-pressed={chengduOnly}
                  onClick={() => setChengduOnly((value) => !value)}
                >
                  {chengduOnly && '✓ '}工作地含成都
                </Button>
                <Button
                  size="sm"
                  variant={favoriteOnly ? 'secondary' : 'ghost'}
                  onClick={() => setFavoriteOnly((value) => !value)}
                >
                  <Star /> 收藏
                </Button>
                <Button
                  size="sm"
                  variant={showAbandoned ? 'secondary' : 'ghost'}
                  onClick={() => {
                    setShowAbandoned((value) => {
                      const next = !value;
                      if (!next && stage === '放弃') setStage('全部阶段');
                      return next;
                    });
                  }}
                >
                  {showAbandoned ? '隐藏已放弃' : '查看已放弃'}
                </Button>
                <Button
                  size="sm"
                  variant={showArchived ? 'secondary' : 'ghost'}
                  onClick={() => setShowArchived((value) => !value)}
                >
                  归档
                </Button>
                <Button size="sm" variant="ghost" onClick={resetFilters}>
                  <FilterX /> 清空筛选
                </Button>
                <Button size="sm" variant="outline" onClick={exportCsv}>
                  <Download /> CSV
                </Button>
                <Button size="sm" variant="outline" onClick={exportJson}>
                  <Download /> JSON
                </Button>
              </div>
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {TRACKS.map((item) => (
                <Button
                  key={item}
                  size="sm"
                  variant={track === item ? 'secondary' : 'ghost'}
                  onClick={() => setTrack(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              <NativeSelect
                className="w-full"
                aria-label="企业性质"
                value={ownership}
                onChange={(event) => setOwnership(event.target.value)}
              >
                {OWNERSHIPS.map((item) => (
                  <NativeSelectOption key={item}>{item}</NativeSelectOption>
                ))}
              </NativeSelect>
              <NativeSelect
                className="w-full"
                aria-label="企业规模"
                value={scale}
                onChange={(event) => setScale(event.target.value)}
              >
                {SCALES.map((item) => (
                  <NativeSelectOption key={item}>{item}</NativeSelectOption>
                ))}
              </NativeSelect>
              <NativeSelect
                className="w-full"
                aria-label="投递阶段"
                value={stage}
                onChange={(event) => setStage(event.target.value)}
              >
                <NativeSelectOption>全部阶段</NativeSelectOption>
                {STAGES.filter((item) => showAbandoned || item !== '放弃').map((item) => (
                  <NativeSelectOption key={item}>{item}</NativeSelectOption>
                ))}
              </NativeSelect>
              <NativeSelect
                className="w-full"
                aria-label="排序"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <NativeSelectOption value="recommended">
                  推荐度优先
                </NativeSelectOption>
                <NativeSelectOption value="stage-updated-desc">
                  同阶段 · 最近修改
                </NativeSelectOption>
                <NativeSelectOption value="stage-updated-asc">
                  同阶段 · 最早修改
                </NativeSelectOption>
                <NativeSelectOption value="midfirst">
                  中厂优先
                </NativeSelectOption>
                <NativeSelectOption value="deadline">
                  截止日优先
                </NativeSelectOption>
                <NativeSelectOption value="company">
                  企业名称
                </NativeSelectOption>
                <NativeSelectOption value="updated-desc">
                  全表 · 最近编辑
                </NativeSelectOption>
                <NativeSelectOption value="updated-asc">
                  全表 · 最早编辑
                </NativeSelectOption>
              </NativeSelect>
              {sort.startsWith('stage-updated') || sort.startsWith('updated-') ? (
                <Button
                  variant="outline"
                  onClick={() =>
                    setSort((value) => {
                      if (value === 'stage-updated-desc') return 'stage-updated-asc';
                      if (value === 'stage-updated-asc') return 'stage-updated-desc';
                      if (value === 'updated-desc') return 'updated-asc';
                      if (value === 'updated-asc') return 'updated-desc';
                      return 'stage-updated-desc';
                    })
                  }
                  title="切换最近/最早修改"
                >
                  <ArrowDownUp /> 倒序切换
                </Button>
              ) : null}
              <Button
                variant={upcomingOnly ? 'secondary' : 'outline'}
                onClick={() => setUpcomingOnly((value) => !value)}
              >
                <CalendarClock /> {upcomingOnly ? '30天内截止' : '不限截止日'}
              </Button>
            </div>
          </div>

          <div className="hidden overflow-x-auto md:block">
            <Table className="min-w-[1190px]">
              <TableHeader className="bg-muted/55">
                <TableRow>
                  <TableHead className="w-[44px]">完成</TableHead>
                  <TableHead>企业与岗位</TableHead>
                  <TableHead>匹配方向</TableHead>
                  <TableHead>性质 / 规模</TableHead>
                  <TableHead>网申时间</TableHead>
                  <TableHead>待遇</TableHead>
                  <TableHead>推荐</TableHead>
                  <TableHead>我的阶段</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <LoadingRows />
                ) : visible.length === 0 ? (
                  <EmptyRow />
                ) : (
                  visible.map((item) => (
                    <OpportunityRows
                      key={item.id}
                      item={item}
                      expanded={expandedId === item.id}
                      saving={savingIds.has(item.id)}
                      onExpand={() =>
                        setExpandedId((id) => (id === item.id ? null : item.id))
                      }
                      onPatch={(changes) => void patchItem(item.id, changes)}
                      onEdit={() => setEditing(item)}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-10 text-sm text-muted-foreground">
                <LoaderCircle className="size-4 animate-spin" />
                加载企业库…
              </div>
            ) : visible.length === 0 ? (
              <div className="p-10 text-center text-sm text-muted-foreground">
                没有符合当前筛选的机会
              </div>
            ) : (
              visible.map((item) => (
                <MobileCard
                  key={item.id}
                  item={item}
                  expanded={expandedId === item.id}
                  saving={savingIds.has(item.id)}
                  onExpand={() =>
                    setExpandedId((id) => (id === item.id ? null : item.id))
                  }
                  onPatch={(changes) => void patchItem(item.id, changes)}
                  onEdit={() => setEditing(item)}
                />
              ))
            )}
          </div>

          <Pagination
            filteredCount={filtered.length}
            page={safePage}
            pages={pages}
            pageSize={pageSize}
            onPageSize={setPageSize}
            onPage={setPage}
          />
        </section>
      </div>

      <OpportunityDialog
        editing={editing}
        submitting={submitting}
        onClose={() => setEditing(null)}
        onSubmit={saveEditor}
      />
      {notice ? (
        <div className="fixed bottom-5 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-xl">
          <Check className="size-4" />
          {notice}
        </div>
      ) : null}
    </main>
  );
}

function Pagination({
  filteredCount,
  page,
  pages,
  pageSize,
  onPageSize,
  onPage,
}: {
  filteredCount: number;
  page: number;
  pages: number;
  pageSize: number;
  onPageSize: (size: number) => void;
  onPage: (page: number) => void;
}) {
  const numbers = Array.from({ length: pages }, (_, index) => index + 1).filter(
    (value) =>
      pages <= 7 ||
      Math.abs(value - page) <= 1 ||
      value === 1 ||
      value === pages,
  );
  return (
    <div className="flex flex-col gap-3 border-t border-border bg-muted/25 px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <span className="flex items-center gap-1.5">
        <BriefcaseBusiness className="size-3.5" /> 筛选后 {filteredCount} 条 ·
        第 {page}/{pages} 页
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <span>每页</span>
        <NativeSelect
          size="sm"
          value={String(pageSize)}
          onChange={(event) => onPageSize(Number(event.target.value))}
        >
          <NativeSelectOption value="8">8</NativeSelectOption>
          <NativeSelectOption value="12">12</NativeSelectOption>
          <NativeSelectOption value="24">24</NativeSelectOption>
        </NativeSelect>
        <Button
          size="icon-sm"
          variant="outline"
          disabled={page <= 1}
          onClick={() => onPage(Math.max(1, page - 1))}
          aria-label="上一页"
        >
          <ChevronLeft />
        </Button>
        {numbers.map((value, index) => (
          <span key={value} className="contents">
            {index > 0 && value - numbers[index - 1] > 1 ? (
              <span>…</span>
            ) : null}
            <Button
              size="icon-sm"
              variant={page === value ? 'secondary' : 'ghost'}
              onClick={() => onPage(value)}
            >
              {value}
            </Button>
          </span>
        ))}
        <Button
          size="icon-sm"
          variant="outline"
          disabled={page >= pages}
          onClick={() => onPage(Math.min(pages, page + 1))}
          aria-label="下一页"
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}

function OpportunityRows({
  item,
  expanded,
  saving,
  onExpand,
  onPatch,
  onEdit,
}: {
  item: Opportunity;
  expanded: boolean;
  saving: boolean;
  onExpand: () => void;
  onPatch: (changes: Partial<Opportunity>) => void;
  onEdit: () => void;
}) {
  const checked = !['待投递', '准备中', '放弃'].includes(item.stage);
  return (
    <>
      <TableRow
        className="h-[78px] cursor-pointer"
        onClick={onExpand}
        data-state={expanded ? 'expanded' : undefined}
      >
        <TableCell>
          <Checkbox
            checked={checked}
            onClick={(event) => event.stopPropagation()}
            onCheckedChange={(value) =>
              onPatch({
                stage: value ? '已投递' : '待投递',
                appliedAt: value ? new Date().toISOString().slice(0, 10) : null,
              })
            }
            aria-label={`${item.company}已投递`}
          />
        </TableCell>
        <TableCell className="max-w-[330px]">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onExpand();
            }}
            className="group w-full cursor-pointer text-left"
          >
            <span className="inline-flex items-center gap-1 font-semibold tracking-tight group-hover:text-primary">
              {item.favorite ? (
                <Star className="size-3.5 fill-current text-amber-500" />
              ) : null}
              {item.company}
              <ChevronDown
                className={cn(
                  'size-3.5 transition-transform',
                  expanded && 'rotate-180',
                )}
              />
            </span>
            <span className="mt-1 block truncate text-xs text-muted-foreground">
              {item.role}
            </span>
          </button>
        </TableCell>
        <TableCell className="max-w-[210px]">
          <div className="flex flex-wrap gap-1">
            {item.tracks.slice(0, 2).map((value) => (
              <Badge key={value} variant="outline" className="text-[11px]">
                {value}
              </Badge>
            ))}
          </div>
        </TableCell>
        <TableCell>
          <div className="text-sm">{item.ownership}</div>
          <div className="mt-1 text-xs text-muted-foreground">
            {item.scale} · {item.city}
          </div>
        </TableCell>
        <TableCell className={cn('font-mono text-xs', deadlineTone(item))}>
          <div>
            {localDate(item.startDate)} — {localDate(item.endDate)}{getDeadlineTime(item) ? ` ${item.endTime}` : ''}{isDeadlineExpired(item) ? ' · 已截止' : ''}
          </div>
          <div className="mt-1 max-w-[190px] truncate font-sans">
            {item.deadlineNote}
          </div>
        </TableCell>
        <TableCell className="max-w-[180px] text-xs text-muted-foreground">
          <span className="line-clamp-2">{item.compensation || '未公开'}</span>
        </TableCell>
        <TableCell>
          <span
            className={cn(
              'rating',
              item.recommendation >= 5
                ? 'rating-emerald'
                : item.recommendation === 4
                  ? 'rating-violet'
                  : 'rating-amber',
            )}
          >
            {recommendationLabel(item.recommendation)} · {item.recommendation}
          </span>
        </TableCell>
        <TableCell>
          <NativeSelect
            size="sm"
            value={item.stage}
            onClick={(event) => event.stopPropagation()}
            onChange={(event) =>
              onPatch({
                stage: event.target.value,
                appliedAt:
                  event.target.value === '已投递' && !item.appliedAt
                    ? new Date().toISOString().slice(0, 10)
                    : item.appliedAt,
              })
            }
          >
            {STAGES.map((value) => (
              <NativeSelectOption key={value}>{value}</NativeSelectOption>
            ))}
          </NativeSelect>
          {saving ? (
            <span className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
              <LoaderCircle className="size-2.5 animate-spin" />
              保存中
            </span>
          ) : null}
        </TableCell>
        <TableCell className="text-right">
          <div className="flex justify-end gap-1">
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={(event) => {
                event.stopPropagation();
                onPatch({ favorite: !item.favorite });
              }}
              aria-label={item.favorite ? '取消收藏' : '收藏'}
            >
              {item.favorite ? <StarOff /> : <Star />}
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={(event) => {
                event.stopPropagation();
                onEdit();
              }}
              aria-label="编辑"
            >
              <Edit3 />
            </Button>
            {item.applyUrl ? (
              <a
                className={buttonVariants({
                  variant: 'ghost',
                  size: 'icon-sm',
                })}
                href={item.applyUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(event) => event.stopPropagation()}
                aria-label={`打开${item.company}网申`}
              >
                <ArrowUpRight />
              </a>
            ) : null}
          </div>
        </TableCell>
      </TableRow>
      {expanded ? (
        <TableRow className="bg-muted/22">
          <TableCell colSpan={9} className="whitespace-normal">
            <div className="grid min-w-0 gap-5 px-2 py-3 text-xs leading-5 lg:grid-cols-2 xl:grid-cols-4">
              <Detail label={screeningReviews[item.id]?.eligible === false ? '历史匹配说明（已退出推荐）' : '为什么推荐'} value={item.fitReason} />
              <Detail label="风险 / 准备重点" value={item.riskNote} />
              <Detail label="学历门槛" value={item.degreeGate} />
              <div className="min-w-0">
                <p className="font-semibold text-foreground">核实与备注</p>
                <p className="mt-1 text-muted-foreground">
                  {item.verifiedAt} · {item.sourceLabel}
                </p>
                <ScreeningNote item={item} />
                {item.notes ? (
                  <p className="mt-2 whitespace-pre-wrap">{item.notes}</p>
                ) : (
                  <p className="mt-2 text-muted-foreground">暂无个人备注</p>
                )}
                {item.sourceUrl ? (
                  <a
                    className="mt-2 inline-flex items-center gap-1 text-primary hover:underline"
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    查看信息源
                    <ArrowUpRight className="size-3" />
                  </a>
                ) : null}
              </div>
            </div>
          </TableCell>
        </TableRow>
      ) : null}
    </>
  );
}

function MobileCard({
  item,
  expanded,
  saving,
  onExpand,
  onPatch,
  onEdit,
}: {
  item: Opportunity;
  expanded: boolean;
  saving: boolean;
  onExpand: () => void;
  onPatch: (changes: Partial<Opportunity>) => void;
  onEdit: () => void;
}) {
  const checked = !['待投递', '准备中', '放弃'].includes(item.stage);
  return (
    <article className="cursor-pointer p-4" onClick={onExpand}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={checked}
              onClick={(event) => event.stopPropagation()}
              onCheckedChange={(value) =>
                onPatch({
                  stage: value ? '已投递' : '待投递',
                  appliedAt: value
                    ? new Date().toISOString().slice(0, 10)
                    : null,
                })
              }
            />
            <h2 className="truncate font-semibold">{item.company}</h2>
            {item.favorite ? (
              <Star className="size-3.5 fill-current text-amber-500" />
            ) : null}
          </div>
          <p className="ml-6 mt-1 text-xs text-muted-foreground">{item.role}</p>
        </div>
        <span
          className={cn(
            'rating',
            item.recommendation >= 5
              ? 'rating-emerald'
              : item.recommendation === 4
                ? 'rating-violet'
                : 'rating-amber',
          )}
        >
          {recommendationLabel(item.recommendation)}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1">
        {item.tracks.map((value) => (
          <Badge key={value} variant="outline" className="text-[11px]">
            {value}
          </Badge>
        ))}
        <Badge variant="secondary" className="text-[11px]">
          {item.ownership} · {item.scale}
        </Badge>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
        <div>
          <p className="text-muted-foreground">网申时间</p>
          <p className={cn('mt-1 font-mono', deadlineTone(item))}>
            {localDate(item.startDate)} — {localDate(item.endDate)}{getDeadlineTime(item) ? ` ${item.endTime}` : ''}{isDeadlineExpired(item) ? ' · 已截止' : ''}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">城市</p>
          <p className="mt-1">{item.city}</p>
        </div>
        <div className="col-span-2">
          <p className="text-muted-foreground">待遇</p>
          <p className="mt-1">{item.compensation || '未公开'}</p>
          <ScreeningNote item={item} />
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-xs leading-5 text-muted-foreground">
        {item.fitReason}
      </p>
      <div className="mt-3 flex items-center gap-2">
        <NativeSelect
          className="flex-1"
          size="sm"
          value={item.stage}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => onPatch({ stage: event.target.value })}
        >
          {STAGES.map((value) => (
            <NativeSelectOption key={value}>{value}</NativeSelectOption>
          ))}
        </NativeSelect>
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={(event) => {
            event.stopPropagation();
            onPatch({ favorite: !item.favorite });
          }}
          aria-label={
            item.favorite ? `取消收藏${item.company}` : `收藏${item.company}`
          }
        >
          <Star />
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={(event) => {
            event.stopPropagation();
            onEdit();
          }}
          aria-label={`编辑${item.company}`}
        >
          <Edit3 />
        </Button>
        {item.applyUrl ? (
          <a
            className={buttonVariants({ variant: 'default', size: 'sm' })}
            href={item.applyUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
          >
            网申
            <ArrowUpRight />
          </a>
        ) : null}
      </div>
      {saving ? (
        <p className="mt-2 flex items-center gap-1 text-[10px] text-muted-foreground">
          <LoaderCircle className="size-2.5 animate-spin" />
          保存中
        </p>
      ) : null}
      {expanded ? (
        <div className="mt-4 grid gap-3 border-t border-border pt-3 text-xs leading-5 sm:grid-cols-2">
          <Detail label={screeningReviews[item.id]?.eligible === false ? '历史匹配说明（已退出推荐）' : '为什么推荐'} value={item.fitReason} />
          <Detail label="风险 / 准备重点" value={item.riskNote} />
          <Detail label="学历门槛" value={item.degreeGate} />
          <div>
            <p className="font-semibold">核实与备注</p>
            <p className="mt-1 text-muted-foreground">{item.verifiedAt} · {item.sourceLabel}</p>
            <ScreeningNote item={item} />
            {item.notes ? <p className="mt-2 whitespace-pre-wrap">{item.notes}</p> : null}
          </div>
        </div>
      ) : null}
    </article>
  );
}

function ScreeningNote({ item }: { item: Opportunity }) {
  const review = screeningReviews[item.id];
  if (!review) return null;
  const preferredCityNote = getPreferredCityNote(item.city);
  return (
    <div className="mt-2 min-w-0 space-y-1 whitespace-normal break-words text-xs leading-5 text-muted-foreground">
      {review.relatedRoles?.filter((role) => !isDeadlineExpired(role)).map((role) => (
        <div key={role.applyUrl}>
          <a
            className="inline-flex items-center gap-1 text-primary hover:underline"
            href={role.applyUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
          >
            {role.title}
            <ArrowUpRight className="size-3" />
          </a>
          {role.endDate && <p>{role.compensation} · 国聘报名至 {role.endDate} 23:59:59（北京时间）</p>}
          <p>{role.note}</p>
        </div>
      ))}
      {review.exceptionReason ? (
        <p className="text-orange-700">破格推荐：{review.exceptionReason}</p>
      ) : null}
      {isProtectedFromScreening(item) ? (
        <p className="text-amber-700">已有准备 / 投递，按你的选择保留。{locationExclusions[item.id] || review.reason}</p>
      ) : null}
      {preferredCityNote ? <p className="text-amber-700">城市提醒：{preferredCityNote}</p> : null}
      {review.salaryKind ? <p>薪资口径：{review.salaryKind}</p> : null}
      {review.salarySourceUrl ? (
        <a className="inline-flex max-w-full items-start gap-1 text-primary hover:underline"
          href={review.salarySourceUrl} target="_blank" rel="noreferrer">
          <span className="min-w-0 break-words">{review.salarySourceLabel || '查看薪资依据'}</span>
          <ArrowUpRight className="mt-1 size-3 shrink-0" />
        </a>
      ) : null}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="font-semibold text-foreground">{label}</p>
      <p className="mt-1 whitespace-normal break-words text-muted-foreground">
        {value || '待补充'}
      </p>
    </div>
  );
}

function LoadingRows() {
  return (
    <>
      {Array.from({ length: 5 }, (_, index) => (
        <TableRow key={index} className="h-[78px]">
          <TableCell colSpan={9}>
            <div className="h-8 animate-pulse rounded-lg bg-muted" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

function EmptyRow() {
  return (
    <TableRow>
      <TableCell
        colSpan={9}
        className="h-40 text-center text-sm text-muted-foreground"
      >
        没有符合当前筛选的机会，试试清空筛选或切换“归档”。
      </TableCell>
    </TableRow>
  );
}

function FormField({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <label
      className={cn(
        'grid gap-1.5 text-xs font-medium',
        wide && 'sm:col-span-2',
      )}
    >
      {label}
      {children}
    </label>
  );
}

function OpportunityDialog({
  editing,
  submitting,
  onClose,
  onSubmit,
}: {
  editing: Opportunity | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (event: React.SyntheticEvent<HTMLFormElement>) => void;
}) {
  return (
    <Dialog
      open={Boolean(editing)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {editing ? (
        <DialogContent
          key={editing.id || 'new'}
          className="max-h-[92vh] overflow-y-auto sm:max-w-3xl"
        >
          <DialogHeader>
            <DialogTitle>
              {editing.id ? `编辑 · ${editing.company}` : '新增投递机会'}
            </DialogTitle>
            <DialogDescription>
              保存后会写入你的私人投递表；后续新增企业不会覆盖你的阶段和备注。
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="grid gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="企业 *">
                <Input name="company" defaultValue={editing.company} required />
              </FormField>
              <FormField label="岗位 *">
                <Input name="role" defaultValue={editing.role} required />
              </FormField>
              <FormField label="匹配方向（用顿号分隔）" wide>
                <Input name="tracks" defaultValue={editing.tracks.join('、')} />
              </FormField>
              <FormField label="企业性质">
                <NativeSelect
                  className="w-full"
                  name="ownership"
                  defaultValue={editing.ownership}
                >
                  {OWNERSHIPS.slice(1).map((value) => (
                    <NativeSelectOption key={value}>{value}</NativeSelectOption>
                  ))}
                </NativeSelect>
              </FormField>
              <FormField label="企业规模">
                <NativeSelect
                  className="w-full"
                  name="scale"
                  defaultValue={editing.scale}
                >
                  {SCALES.slice(1).map((value) => (
                    <NativeSelectOption key={value}>{value}</NativeSelectOption>
                  ))}
                </NativeSelect>
              </FormField>
              <FormField label="城市">
                <Input name="city" defaultValue={editing.city} />
              </FormField>
              <FormField label="推荐度">
                <NativeSelect
                  className="w-full"
                  name="recommendation"
                  defaultValue={String(editing.recommendation)}
                >
                  {[5, 4, 3, 2, 1].map((value) => (
                    <NativeSelectOption key={value} value={String(value)}>
                      {value} · {recommendationLabel(value)}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </FormField>
              <FormField label="网申链接" wide>
                <Input
                  name="applyUrl"
                  type="url"
                  defaultValue={editing.applyUrl}
                />
              </FormField>
              <FormField label="信息源链接" wide>
                <Input
                  name="sourceUrl"
                  type="url"
                  defaultValue={editing.sourceUrl}
                />
              </FormField>
              <FormField label="网申开始">
                <Input
                  name="startDate"
                  type="date"
                  defaultValue={editing.startDate || ''}
                />
              </FormField>
              <FormField label="网申截止">
                <Input
                  name="endDate"
                  type="date"
                  defaultValue={editing.endDate || ''}
                />
              </FormField>
              <FormField label="时间说明" wide>
                <Input
                  name="deadlineNote"
                  defaultValue={editing.deadlineNote}
                />
              </FormField>
              <FormField label="我的阶段">
                <NativeSelect
                  className="w-full"
                  name="stage"
                  defaultValue={editing.stage}
                >
                  {STAGES.map((value) => (
                    <NativeSelectOption key={value}>{value}</NativeSelectOption>
                  ))}
                </NativeSelect>
              </FormField>
              <FormField label="投递日期">
                <Input
                  name="appliedAt"
                  type="date"
                  defaultValue={editing.appliedAt || ''}
                />
              </FormField>
              <FormField label="下一步日期">
                <Input
                  name="nextActionAt"
                  type="date"
                  defaultValue={editing.nextActionAt || ''}
                />
              </FormField>
              <FormField label="学历门槛">
                <Input name="degreeGate" defaultValue={editing.degreeGate} />
              </FormField>
              <FormField label="待遇">
                <Input
                  name="compensation"
                  defaultValue={editing.compensation}
                  placeholder="如：15–20K/月，五险一金"
                />
              </FormField>
              <FormField label="推荐理由" wide>
                <Textarea name="fitReason" defaultValue={editing.fitReason} />
              </FormField>
              <FormField label="风险 / 准备重点" wide>
                <Textarea name="riskNote" defaultValue={editing.riskNote} />
              </FormField>
              <FormField label="我的备注" wide>
                <Textarea
                  name="notes"
                  defaultValue={editing.notes}
                  placeholder="内推人、面试准备、岗位编号、沟通记录……"
                />
              </FormField>
              {editing.id ? (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="archived"
                    defaultChecked={editing.archived}
                  />
                  归档这条机会
                </label>
              ) : null}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                取消
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  <Check />
                )}
                {editing.id ? '保存修改' : '添加机会'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}
