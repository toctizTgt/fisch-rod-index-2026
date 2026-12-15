import { useMemo, useState } from 'react';
import {
  Anchor,
  BookOpen,
  Coins,
  Cpu,
  Crosshair,
  FileCheck2,
  Filter,
  Gift,
  LayoutGrid,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Table2,
  X,
} from 'lucide-react';
import rawRods from './data/rods.json';
import type { PurposeKey, Rod, RodCategory, RodObtainabilityStatus, RodTier } from './types/rod';
import {
  PURPOSES,
  PURPOSE_MAP,
  getScoreColorClass,
  getTopMutation,
  parseNumericStat,
} from './utils/scoring';
import { RodCard } from './components/RodCard';
import { RodTable, type TableSortField } from './components/RodTable';
import { RodDetailModal } from './components/RodDetailModal';
import { CompareModal } from './components/CompareModal';
import { MethodologyModal } from './components/MethodologyModal';
import { RodImage } from './components/RodImage';

const ALL_RODS = rawRods as Rod[];

const PURPOSE_ICONS: Record<PurposeKey, typeof Anchor> = {
  overall: Anchor,
  bossHunt: Crosshair,
  moneyEvent: Coins,
  afkMacro: Cpu,
  aesthetics: Sparkles,
  wishValue: Gift,
};

const COMPARE_PRESETS: Array<{ label: string; ids: string[] }> = [
  { label: 'Kèo 2 Wish: Astraeus + Halibut', ids: ['astraeus-serenade', 'halibut-harpoon'] },
  { label: 'Kèo 2 Wish: Black Fairy + Polaris', ids: ['black-fairy', 'polaris-serenade'] },
  { label: 'So kè Top 3 C$: Halibut / Masterline / D.R.E.D.', ids: ['halibut-harpoon', 'masterline-rod', 'd-r-e-d'] },
];

export default function App() {
  const [purpose, setPurpose] = useState<PurposeKey>('overall');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | RodObtainabilityStatus>('ALL');
  const [tierFilter, setTierFilter] = useState<'ALL' | RodTier>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | RodCategory>('ALL');
  const [wishEligibleOnly, setWishEligibleOnly] = useState(false);
  const [antiSlopOnly, setAntiSlopOnly] = useState(false);
  const [macroFriendlyOnly, setMacroFriendlyOnly] = useState(false);
  const [masteryOnly, setMasteryOnly] = useState(false);

  const [sortField, setSortField] = useState<TableSortField>('purpose');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const [selectedRod, setSelectedRod] = useState<Rod | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [methodologyOpen, setMethodologyOpen] = useState(false);

  const purposeMeta = PURPOSE_MAP[purpose];

  const handlePurposeChange = (next: PurposeKey) => {
    setPurpose(next);
    setSortField('purpose');
    setSortDir('desc');
  };

  const handleTableSort = (field: TableSortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const toggleCompare = (rodId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(rodId)) return prev.filter((id) => id !== rodId);
      if (prev.length >= 3) return prev;
      return [...prev, rodId];
    });
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setTierFilter('ALL');
    setCategoryFilter('ALL');
    setWishEligibleOnly(false);
    setAntiSlopOnly(false);
    setMacroFriendlyOnly(false);
    setMasteryOnly(false);
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    statusFilter !== 'ALL' ||
    tierFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    wishEligibleOnly ||
    antiSlopOnly ||
    macroFriendlyOnly ||
    masteryOnly;

  const filteredAndSortedRods = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = ALL_RODS.filter((rod) => {
      if (statusFilter !== 'ALL' && rod.obtainability.status !== statusFilter) return false;
      if (tierFilter !== 'ALL' && rod.scores.tier !== tierFilter) return false;
      if (categoryFilter !== 'ALL' && rod.category !== categoryFilter) return false;
      if (wishEligibleOnly && !rod.obtainability.wishEligible) return false;
      if (antiSlopOnly && rod.aesthetics.slopRisk !== 'None' && rod.aesthetics.slopRisk !== 'Low') return false;
      if (macroFriendlyOnly && rod.stats.control < 0.15) return false;
      if (masteryOnly && !rod.mastery.hasMastery) return false;

      if (q) {
        const haystack = [
          rod.name,
          rod.category,
          rod.aesthetics.theme,
          rod.obtainability.method,
          rod.communityVerdict.summary,
          ...rod.passives,
          ...rod.stats.specialFlags,
          ...rod.mutations.map((m) => m.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const getSortValue = (rod: Rod): number => {
      switch (sortField) {
        case 'purpose':
          return rod.scores[purpose];
        case 'overall':
          return rod.scores.overall;
        case 'lureSpeed':
          return parseNumericStat(rod.stats.lureSpeed);
        case 'luck':
          return parseNumericStat(rod.stats.luck);
        case 'control':
          return rod.stats.control;
        case 'resilience':
          return parseNumericStat(rod.stats.resilience);
        case 'maxKg':
          return parseNumericStat(rod.stats.maxKg);
        case 'topMutation':
          return getTopMutation(rod).multiplier;
        case 'levelRequirement':
          return rod.obtainability.levelRequirement;
      }
    };

    return [...filtered].sort((a, b) => {
      const va = getSortValue(a);
      const vb = getSortValue(b);
      if (va !== vb) return sortDir === 'desc' ? vb - va : va - vb;
      // Tie-breaker: overall meta score
      if (a.scores.overall !== b.scores.overall) return b.scores.overall - a.scores.overall;
      return a.name.localeCompare(b.name);
    });
  }, [
    search,
    statusFilter,
    tierFilter,
    categoryFilter,
    wishEligibleOnly,
    antiSlopOnly,
    macroFriendlyOnly,
    masteryOnly,
    sortField,
    sortDir,
    purpose,
  ]);

  const top3ForPurpose = useMemo(() => {
    return [...ALL_RODS]
      .sort((a, b) => {
        const diff = b.scores[purpose] - a.scores[purpose];
        return diff !== 0 ? diff : b.scores.overall - a.scores.overall;
      })
      .slice(0, 3);
  }, [purpose]);

  const comparedRods = useMemo(
    () => compareIds.map((id) => ALL_RODS.find((r) => r.id === id)).filter((r): r is Rod => Boolean(r)),
    [compareIds]
  );

  return (
    <div className="min-h-screen bg-[#090C10] text-[#E6EDF3] pb-24">
      {/* Compact Technical Header */}
      <header className="telemetry-grid border-b border-[#222D3D] bg-[#0B0F15]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-num">
              <span className="px-2 py-0.5 rounded bg-[#38BDF8]/12 border border-[#38BDF8]/35 text-[#38BDF8] font-semibold">
                FISCH v2.14.2 // FISCHMAS 3
              </span>
              <span className="px-2 py-0.5 rounded bg-[#10B981]/12 border border-[#10B981]/30 text-[#34D399]">
                45 RODS VERIFIED
              </span>
              <span className="text-[#667891]">UPDATED 2026-12-15</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#E6EDF3] tracking-tight">
              ROBLOX FISCH — DEEP-SEA FIELD INDEX
            </h1>
            <p className="text-xs sm:text-sm text-[#8B9BB4] max-w-2xl">
              Hệ thống xếp hạng 45 cây cần câu đã đối chiếu trực tiếp từ Official Fisch Wiki &amp; r/FischRoblox theo 6 mục đích thực chiến, có kiểm định ảnh thật, video showcase YouTube và công cụ chốt cặp Santa&apos;s Wish.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCompareIds(['astraeus-serenade', 'halibut-harpoon']);
                setCompareOpen(true);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#F59E0B]/12 border border-[#F59E0B]/40 text-xs font-mono-num font-semibold text-[#FBBF24] hover:bg-[#F59E0B]/20 transition-colors"
            >
              <Scale className="w-3.5 h-3.5" />
              SO SÁNH KÈO 2 WISH MẪU
            </button>
            <button
              type="button"
              onClick={() => setMethodologyOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#141B24] border border-[#2A374B] text-xs font-mono-num font-semibold text-[#CBD5E1] hover:border-[#38BDF8] hover:text-[#E6EDF3] transition-colors"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-[#38BDF8]" />
              METHODOLOGY &amp; AUDIT LOG
            </button>
          </div>
        </div>
      </header>

      {/* Sticky 6-Purpose Switcher Bar */}
      <nav
        aria-label="Chọn mục đích xếp hạng"
        className="sticky top-0 z-30 bg-[#0B0F15]/95 backdrop-blur-sm border-b border-[#222D3D]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
            {PURPOSES.map((p) => {
              const Icon = PURPOSE_ICONS[p.key];
              const active = purpose === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => handlePurposeChange(p.key)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md border text-left transition-colors ${
                    active
                      ? 'bg-[#16202C] border-[#38BDF8] text-[#E6EDF3]'
                      : 'bg-[#0F141B] border-[#1F2937] text-[#8B9BB4] hover:text-[#E6EDF3] hover:border-[#304057]'
                  }`}
                >
                  <Icon
                    className="w-4 h-4 shrink-0"
                    style={{ color: active ? p.accent : '#667891' }}
                  />
                  <div className="min-w-0">
                    <div className="font-mono-num text-[9px] uppercase tracking-wider opacity-75">
                      {p.code}
                    </div>
                    <div className="text-xs font-semibold truncate">{p.shortLabel}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Active Purpose Rationale + Top-3 Telemetry Strip */}
        <section className="bg-[#111720] border border-[#222D3D] rounded-lg p-4 grid grid-cols-1 lg:grid-cols-[1.2fr_1.5fr] gap-4 items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: purposeMeta.accent }}
              />
              <h2 className="font-display font-bold text-base text-[#E6EDF3]">
                Chế Độ: {purposeMeta.label}
              </h2>
            </div>
            <p className="text-xs text-[#94A3B8] leading-relaxed">{purposeMeta.rationale}</p>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {purposeMeta.priorityMetrics.map((m) => (
                <span
                  key={m}
                  className="font-mono-num text-[10px] px-2 py-0.5 rounded bg-[#090C10] border border-[#222D3D] text-[#CBD5E1]"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {top3ForPurpose.map((rod, idx) => (
              <button
                key={rod.id}
                type="button"
                onClick={() => setSelectedRod(rod)}
                className="flex items-center gap-2.5 p-2.5 rounded-md bg-[#0B1016] border border-[#222D3D] hover:border-[#38BDF8]/60 text-left transition-colors"
              >
                <div className="w-10 h-12 rounded bg-[#141B24] border border-[#222D3D] flex items-center justify-center p-1 shrink-0">
                  <RodImage
                    src={rod.media.imageUrl}
                    fallbackSrc={rod.media.imageFallbackUrl}
                    alt={rod.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono-num text-[10px] font-bold text-[#F59E0B]">
                      TOP #{idx + 1}
                    </span>
                    <span
                      className={`font-mono-num text-sm font-bold ${getScoreColorClass(
                        rod.scores[purpose]
                      )}`}
                    >
                      {rod.scores[purpose].toFixed(1)}
                    </span>
                  </div>
                  <div className="font-display text-xs font-semibold text-[#E6EDF3] truncate mt-0.5">
                    {rod.name}
                  </div>
                  <div className="font-mono-num text-[10px] text-[#667891] truncate">
                    {rod.obtainability.status}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Search, Multi-Condition Filters & View Switcher */}
        <section className="bg-[#111720] border border-[#222D3D] rounded-lg p-3.5 space-y-3">
          <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#667891] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên cần, nội tại (Parry, Harpoon, Duplication), đột biến (Hadal, Ascended, Astraeus)..."
                className="w-full pl-9 pr-8 py-2 rounded-md bg-[#090C10] border border-[#263345] text-xs sm:text-sm text-[#E6EDF3] placeholder:text-[#5C6D85] focus:outline-none focus:border-[#38BDF8]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Xóa từ khóa"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667891] hover:text-[#E6EDF3]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | RodObtainabilityStatus)}
                aria-label="Lọc trạng thái"
                className="px-2.5 py-2 rounded-md bg-[#090C10] border border-[#263345] text-xs font-mono-num text-[#CBD5E1] focus:outline-none focus:border-[#38BDF8]"
              >
                <option value="ALL">Trạng thái: Tất cả</option>
                <option value="Limited">Limited (Đã đóng)</option>
                <option value="Obtainable">Obtainable (Vĩnh viễn)</option>
                <option value="Event Active">Event Active (Fischmas 3)</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | RodCategory)}
                aria-label="Lọc phân khúc"
                className="px-2.5 py-2 rounded-md bg-[#090C10] border border-[#263345] text-xs font-mono-num text-[#CBD5E1] focus:outline-none focus:border-[#38BDF8]"
              >
                <option value="ALL">Phân khúc: Tất cả</option>
                <option value="Endgame Limited">Endgame Limited</option>
                <option value="Endgame Permanent">Endgame Permanent</option>
                <option value="Mid-to-Late Meta">Mid-to-Late Meta</option>
                <option value="Fischmas 3 & Unique">Fischmas 3 &amp; Unique</option>
              </select>

              <select
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value as 'ALL' | RodTier)}
                aria-label="Lọc Tier"
                className="px-2.5 py-2 rounded-md bg-[#090C10] border border-[#263345] text-xs font-mono-num text-[#CBD5E1] focus:outline-none focus:border-[#38BDF8]"
              >
                <option value="ALL">Tier: Tất cả</option>
                <option value="S+">Tier S+</option>
                <option value="S">Tier S</option>
                <option value="A+">Tier A+</option>
                <option value="A">Tier A</option>
              </select>

              <div className="inline-flex rounded-md border border-[#263345] bg-[#090C10] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-mono-num transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-[#1D2838] text-[#38BDF8]'
                      : 'text-[#8B9BB4] hover:text-[#E6EDF3]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>GRID</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-mono-num transition-colors ${
                    viewMode === 'table'
                      ? 'bg-[#1D2838] text-[#38BDF8]'
                      : 'text-[#8B9BB4] hover:text-[#E6EDF3]'
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" />
                  <span>TABLE</span>
                </button>
              </div>
            </div>
          </div>

          {/* Toggle Chips Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1E2836]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-mono-num text-[#667891] mr-1">
                <Filter className="w-3 h-3" /> LỌC NHANH:
              </span>
              {[
                {
                  active: wishEligibleOnly,
                  toggle: () => setWishEligibleOnly((v) => !v),
                  label: 'Wish Eligible Only (Ẩn Blacklist)',
                },
                {
                  active: antiSlopOnly,
                  toggle: () => setAntiSlopOnly((v) => !v),
                  label: 'Anti-Slop Only (None/Low)',
                },
                {
                  active: macroFriendlyOnly,
                  toggle: () => setMacroFriendlyOnly((v) => !v),
                  label: 'Macro-Friendly (Ctrl ≥ 0.15)',
                },
                {
                  active: masteryOnly,
                  toggle: () => setMasteryOnly((v) => !v),
                  label: 'Có Rod Mastery',
                },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.toggle}
                  className={`px-2.5 py-1 rounded border text-[11px] font-medium transition-colors ${
                    chip.active
                      ? 'bg-[#38BDF8]/15 border-[#38BDF8]/60 text-[#38BDF8]'
                      : 'bg-[#090C10] border-[#222D3D] text-[#8B9BB4] hover:text-[#E6EDF3] hover:border-[#34465E]'
                  }`}
                >
                  {chip.label}
                </button>
              ))}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono-num text-[#F59E0B] hover:underline"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>

            <div className="font-mono-num text-[11px] text-[#8B9BB4]">
              HIỂN THỊ <span className="text-[#E6EDF3] font-bold">{filteredAndSortedRods.length}</span> /{' '}
              {ALL_RODS.length} CẦN
            </div>
          </div>
        </section>

        {/* Quick Compare Presets Strip */}
        <section className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono-num text-[10px] uppercase tracking-wider text-[#667891]">
            SO SÁNH NHANH:
          </span>
          {COMPARE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setCompareIds(preset.ids);
                setCompareOpen(true);
              }}
              className="px-2.5 py-1 rounded bg-[#141B24] border border-[#222D3D] text-[11px] text-[#CBD5E1] hover:border-[#38BDF8]/60 hover:text-[#38BDF8] transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </section>

        {/* Main Viewport: Visual Grid OR Compact Data Table */}
        {filteredAndSortedRods.length === 0 ? (
          <div className="bg-[#141B24] border border-[#222D3D] rounded-lg p-10 text-center space-y-2">
            <BookOpen className="w-8 h-8 text-[#5C6D85] mx-auto" />
            <div className="font-display font-semibold text-[#E6EDF3]">
              Không tìm thấy cây cần nào khớp điều kiện lọc
            </div>
            <p className="text-xs text-[#8B9BB4]">
              Hãy nới lỏng bộ lọc trạng thái / Anti-Slop / Macro-Friendly hoặc xóa từ khóa tìm kiếm.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 px-3 py-1.5 rounded bg-[#38BDF8]/15 border border-[#38BDF8]/50 text-xs font-mono-num text-[#38BDF8]"
            >
              Đặt lại tất cả bộ lọc
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredAndSortedRods.map((rod, idx) => (
              <RodCard
                key={rod.id}
                rod={rod}
                rank={idx + 1}
                purpose={purpose}
                isCompared={compareIds.includes(rod.id)}
                compareDisabled={compareIds.length >= 3}
                onSelect={setSelectedRod}
                onToggleCompare={toggleCompare}
              />
            ))}
          </section>
        ) : (
          <RodTable
            rods={filteredAndSortedRods}
            purpose={purpose}
            sortField={sortField}
            sortDir={sortDir}
            onSort={handleTableSort}
            compareIds={compareIds}
            onSelect={setSelectedRod}
            onToggleCompare={toggleCompare}
          />
        )}
      </main>

      {/* Persistent Bottom Compare Tray */}
      {comparedRods.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-3xl bg-[#0F151E]/95 backdrop-blur-md border border-[#38BDF8]/60 rounded-xl shadow-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono-num text-[11px] font-bold text-[#38BDF8] uppercase mr-1">
              COMPARE ({comparedRods.length}/3):
            </span>
            {comparedRods.map((r) => (
              <span
                key={r.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#16202C] border border-[#2A3A4F] text-xs text-[#E6EDF3]"
              >
                <span className="truncate max-w-[140px]">{r.name}</span>
                <button
                  type="button"
                  onClick={() => toggleCompare(r.id)}
                  className="text-[#667891] hover:text-[#EF4444]"
                  aria-label={`Bỏ ${r.name}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="px-2.5 py-1.5 rounded border border-[#263345] text-xs font-mono-num text-[#8B9BB4] hover:text-[#E6EDF3]"
            >
              Xóa
            </button>
            <button
              type="button"
              disabled={comparedRods.length < 2}
              onClick={() => setCompareOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-mono-num font-bold transition-colors ${
                comparedRods.length >= 2
                  ? 'bg-[#38BDF8] text-[#090C10] hover:bg-[#7DD3FC]'
                  : 'bg-[#1D2838] text-[#5C6D85] cursor-not-allowed'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              {comparedRods.length >= 2 ? 'MỞ BẢNG ĐỐI CHIẾU' : 'CHỌN THÊM 1 CÂY'}
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {selectedRod && (
        <RodDetailModal
          rod={selectedRod}
          isCompared={compareIds.includes(selectedRod.id)}
          compareDisabled={compareIds.length >= 3}
          onClose={() => setSelectedRod(null)}
          onToggleCompare={toggleCompare}
        />
      )}

      {compareOpen && comparedRods.length >= 2 && (
        <CompareModal
          rods={comparedRods}
          onRemove={(id) => {
            const next = compareIds.filter((x) => x !== id);
            setCompareIds(next);
            if (next.length < 2) setCompareOpen(false);
          }}
          onClose={() => setCompareOpen(false)}
        />
      )}

      {methodologyOpen && (
        <MethodologyModal rods={ALL_RODS} onClose={() => setMethodologyOpen(false)} />
      )}
    </div>
  );
}
