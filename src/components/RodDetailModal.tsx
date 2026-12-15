import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ExternalLink,
  Flame,
  Play,
  Scale,
  ShieldAlert,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
  Youtube,
} from 'lucide-react';
import type { Rod } from '../types/rod';
import {
  getControlBarPercent,
  getStatusBadgeClass,
  getTierBadgeClass,
} from '../utils/scoring';
import { RodImage } from './RodImage';
import { TelemetryChart } from './TelemetryChart';

interface RodDetailModalProps {
  rod: Rod;
  isCompared: boolean;
  compareDisabled: boolean;
  onClose: () => void;
  onToggleCompare: (rodId: string) => void;
}

export function RodDetailModal({
  rod,
  isCompared,
  compareDisabled,
  onClose,
  onToggleCompare,
}: RodDetailModalProps) {
  const [ytLoaded, setYtLoaded] = useState(false);

  useEffect(() => {
    setYtLoaded(false);
  }, [rod.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const barPct = getControlBarPercent(rod.stats.control);
  const ytThumb = `https://i.ytimg.com/vi/${rod.media.youtubeVideoId}/hqdefault.jpg`;
  const ytEmbedUrl = `https://www.youtube-nocookie.com/embed/${rod.media.youtubeVideoId}?autoplay=1${
    rod.media.youtubeTimestampSec > 0 ? `&start=${rod.media.youtubeTimestampSec}` : ''
  }`;
  const ytWatchUrl = `https://www.youtube.com/watch?v=${rod.media.youtubeVideoId}${
    rod.media.youtubeTimestampSec > 0 ? `&t=${rod.media.youtubeTimestampSec}s` : ''
  }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070A]/85 p-2 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rod-detail-title"
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#0D1218] border border-[#2A374B] rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 px-5 py-3.5 bg-[#0D1218]/95 border-b border-[#222D3D]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`font-mono-num text-xs font-bold px-2 py-0.5 rounded border ${getTierBadgeClass(
                rod.scores.tier
              )}`}
            >
              TIER {rod.scores.tier}
            </span>
            <h2 id="rod-detail-title" className="font-display text-lg sm:text-xl font-bold text-[#E6EDF3] truncate">
              {rod.name}
            </h2>
            <span
              className={`hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded border ${getStatusBadgeClass(
                rod.obtainability.status
              )}`}
            >
              {rod.obtainability.status}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!isCompared && compareDisabled}
              onClick={() => onToggleCompare(rod.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-mono-num transition-colors ${
                isCompared
                  ? 'bg-[#38BDF8]/15 border-[#38BDF8]/60 text-[#38BDF8]'
                  : compareDisabled
                  ? 'bg-[#141B24] border-[#1F2937] text-[#4B5A70] cursor-not-allowed'
                  : 'bg-[#141B24] border-[#2A384D] text-[#CBD5E1] hover:border-[#38BDF8]'
              }`}
            >
              {isCompared ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
              <span>{isCompared ? 'Đang so sánh' : 'So sánh'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng chi tiết"
              className="p-1.5 rounded border border-[#222D3D] bg-[#141B24] text-[#8B9BB4] hover:text-[#E6EDF3] hover:border-[#3A4D66]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Santa's Wish Status Banner */}
          <div
            className={`flex items-start gap-3 p-3.5 rounded-lg border ${
              !rod.obtainability.wishEligible
                ? 'bg-[#EF4444]/10 border-[#EF4444]/40 text-[#FECACA]'
                : rod.scores.wishValue >= 8.5
                ? 'bg-[#F59E0B]/10 border-[#F59E0B]/35 text-[#FDE68A]'
                : 'bg-[#141B24] border-[#222D3D] text-[#CBD5E1]'
            }`}
          >
            {!rod.obtainability.wishEligible ? (
              <ShieldAlert className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
            )}
            <div className="text-xs leading-relaxed">
              <div className="font-mono-num uppercase font-semibold tracking-wider mb-0.5">
                {!rod.obtainability.wishEligible
                  ? "SANTA'S WISH STATUS: BLACKLISTED (UNWISHABLE)"
                  : `SANTA'S WISH VALUE: ${rod.scores.wishValue.toFixed(1)}/10 • ${
                      rod.obtainability.levelRequirement > 0
                        ? `YÊU CẦU LV ${rod.obtainability.levelRequirement}`
                        : 'KHÔNG KHÓA LEVEL'
                    }`}
              </div>
              <p>{rod.obtainability.wishNote}</p>
            </div>
          </div>

          {/* Top Grid: Real Render + Lazy YouTube Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4">
            {/* Render Panel */}
            <div className="bg-[#090C10] border border-[#222D3D] rounded-lg p-4 flex flex-col items-center justify-between">
              <div className="w-full flex items-center justify-between text-[10px] font-mono-num text-[#667891] mb-2">
                <span>WIKI RENDER</span>
                <span>{rod.category.toUpperCase()}</span>
              </div>
              <div className="h-52 w-full flex items-center justify-center p-2">
                <RodImage
                  src={rod.media.imageUrl}
                  fallbackSrc={rod.media.imageFallbackUrl}
                  alt={rod.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="w-full pt-2 mt-2 border-t border-[#1D2735] flex items-center justify-between text-[11px] font-mono-num text-[#8B9BB4]">
                <span>VERIFIED</span>
                <span>{rod.lastVerifiedDate}</span>
              </div>
            </div>

            {/* Lazy-Load Verified YouTube Showcase */}
            <div className="bg-[#0F141B] border border-[#222D3D] rounded-lg p-3.5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Youtube className="w-4 h-4 text-[#EF4444] shrink-0" />
                  <span className="text-xs font-medium text-[#E6EDF3] truncate">
                    {rod.media.youtubeTitle}
                  </span>
                </div>
                <a
                  href={ytWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-mono-num text-[#38BDF8] hover:underline shrink-0"
                >
                  YouTube <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="relative flex-1 min-h-[220px] rounded overflow-hidden bg-[#090C10] border border-[#1E2836]">
                {ytLoaded ? (
                  <iframe
                    src={ytEmbedUrl}
                    title={rod.media.youtubeTitle}
                    className="w-full h-full min-h-[220px]"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setYtLoaded(true)}
                    className="group relative w-full h-full min-h-[220px] flex items-center justify-center overflow-hidden focus:outline-none"
                  >
                    <img
                      src={ytThumb}
                      alt={rod.media.youtubeTitle}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:opacity-80 transition-opacity"
                    />
                    <div className="relative z-10 flex flex-col items-center gap-2 px-4 py-3 rounded-lg bg-[#090C10]/85 border border-[#38BDF8]/50 group-hover:border-[#38BDF8]">
                      <div className="w-11 h-11 rounded-full bg-[#38BDF8] text-[#090C10] flex items-center justify-center">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                      <span className="font-mono-num text-[11px] text-[#E6EDF3]">
                        CLICK ĐỂ TẢI VIDEO SHOWCASE (LAZY-LOAD)
                      </span>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 5-Axis Telemetry Radar & Bars */}
          <TelemetryChart scores={rod.scores} />

          {/* Raw Base Stats + Control Bar Width Simulator */}
          <div className="bg-[#141B24] border border-[#222D3D] rounded-lg p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-[#E6EDF3]">
                Thông Số Gốc Đã Xác Minh (Patch v2.14.2)
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {rod.stats.specialFlags.map((flag) => (
                  <span
                    key={flag}
                    className="font-mono-num text-[10px] px-2 py-0.5 rounded bg-[#0F141B] border border-[#2A374B] text-[#38BDF8]"
                  >
                    {flag}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {[
                { label: 'LURE SPEED', value: rod.stats.lureSpeed },
                { label: 'LUCK', value: rod.stats.luck },
                {
                  label: 'CONTROL',
                  value: rod.stats.control > 0 ? `+${rod.stats.control}` : `${rod.stats.control}`,
                  tone:
                    rod.stats.control >= 0.2
                      ? 'text-[#10B981]'
                      : rod.stats.control < 0
                      ? 'text-[#EF4444]'
                      : 'text-[#E6EDF3]',
                },
                {
                  label: 'RESILIENCE',
                  value: rod.stats.resilience,
                  tone: rod.stats.resilience.startsWith('-') ? 'text-[#EF4444]' : 'text-[#E6EDF3]',
                },
                { label: 'MAX KG', value: rod.stats.maxKg },
                { label: 'LINE DIST', value: rod.stats.lineDistance },
                {
                  label: 'DURABILITY',
                  value: rod.stats.durability === 0 ? 'Standard' : String(rod.stats.durability),
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-[#0F141B] border border-[#1E2836] rounded p-2.5"
                >
                  <div className="text-[10px] font-mono-num text-[#667891]">{stat.label}</div>
                  <div className={`font-mono-num text-sm font-bold mt-0.5 ${stat.tone || 'text-[#E6EDF3]'}`}>
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Control Minigame Bar Preview */}
            <div className="bg-[#0F141B] border border-[#1E2836] rounded p-3">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[#8B9BB4]">Mô phỏng độ rộng thanh kéo (Control Minigame Bar)</span>
                <span className="font-mono-num font-semibold text-[#E6EDF3]">
                  {barPct}% chiều rộng thanh ({rod.stats.control >= 0 ? `+${Math.round(rod.stats.control * 100)}%` : `${Math.round(rod.stats.control * 100)}%`})
                </span>
              </div>
              <div className="h-4 w-full bg-[#090C10] border border-[#222D3D] rounded relative flex items-center justify-center overflow-hidden">
                <div
                  className={`h-full rounded-sm flex items-center justify-center font-mono-num text-[10px] font-bold ${
                    rod.stats.control < 0
                      ? 'bg-[#EF4444]/80 text-white'
                      : rod.stats.control >= 0.2
                      ? 'bg-[#10B981]/85 text-[#04120C]'
                      : 'bg-[#38BDF8]/85 text-[#06131F]'
                  }`}
                  style={{ width: `${barPct}%` }}
                >
                  {barPct >= 14 ? `${barPct}%` : ''}
                </div>
              </div>
            </div>
          </div>

          {/* Passives + Mutations */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4">
            <div className="bg-[#141B24] border border-[#222D3D] rounded-lg p-4">
              <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-[#E6EDF3] mb-3 flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#38BDF8]" />
                Nội Tại & Cơ Chế Đặc Biệt
              </h3>
              <ul className="space-y-2 text-xs text-[#CBD5E1] leading-relaxed">
                {rod.passives.map((passive, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono-num text-[#38BDF8] mt-0.5">[{i + 1}]</span>
                    <span>{passive}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              {/* Mutations Table */}
              <div className="bg-[#141B24] border border-[#222D3D] rounded-lg p-4">
                <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-[#E6EDF3] mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#10B981]" />
                  Đột Biến & Hệ Số Tiền
                </h3>
                <div className="space-y-2">
                  {rod.mutations.map((m) => (
                    <div
                      key={m.name}
                      className="flex items-center justify-between gap-2 bg-[#0F141B] border border-[#1E2836] rounded px-3 py-2 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[#E6EDF3]">{m.name}</div>
                        <div className="text-[11px] font-mono-num text-[#8B9BB4]">{m.chance}</div>
                      </div>
                      <span className="font-mono-num text-sm font-bold text-[#10B981]">
                        {m.multiplier}×
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mastery Card */}
              <div className="bg-[#141B24] border border-[#222D3D] rounded-lg p-4">
                <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-[#E6EDF3] mb-2 flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#F59E0B]" />
                  Rod Mastery & Skins
                </h3>
                <p className="text-xs text-[#CBD5E1] leading-relaxed">{rod.mastery.summary}</p>
                {rod.mastery.skins.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {rod.mastery.skins.map((skin) => (
                      <span
                        key={skin}
                        className="text-[11px] px-2 py-0.5 rounded bg-[#0F141B] border border-[#F59E0B]/30 text-[#FBBF24]"
                      >
                        {skin}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Enchants by Purpose */}
          <div className="bg-[#141B24] border border-[#222D3D] rounded-lg p-4">
            <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-[#E6EDF3] mb-3">
              Bộ Enchant Gợi Ý Theo 3 Mục Đích
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { title: 'Boss / Hunt', items: rod.bestEnchants.bossHunt, color: 'text-[#F43F5E]' },
                { title: 'Farm C$ & Event', items: rod.bestEnchants.moneyEvent, color: 'text-[#10B981]' },
                { title: 'AFK / Macro', items: rod.bestEnchants.afkMacro, color: 'text-[#60A5FA]' },
              ].map((group) => (
                <div key={group.title} className="bg-[#0F141B] border border-[#1E2836] rounded p-3">
                  <div className={`font-mono-num text-[11px] uppercase font-bold mb-2 ${group.color}`}>
                    {group.title}
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#CBD5E1]">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#5C6D85] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Anti-Slop Aesthetic + Community Verdict */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-[#141B24] border border-[#222D3D] rounded-lg p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-[#E6EDF3]">
                  Đánh Giá Thẩm Mỹ (Anti-Slop)
                </h3>
                <span className="font-mono-num text-xs font-semibold text-[#A78BFA]">
                  {rod.scores.aesthetics.toFixed(1)}/10 • SLOP RISK: {rod.aesthetics.slopRisk.toUpperCase()}
                </span>
              </div>
              <div className="text-xs font-medium text-[#38BDF8]">{rod.aesthetics.theme}</div>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">{rod.aesthetics.aestheticNotes}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {rod.aesthetics.visualStyleTags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono-num text-[10px] px-2 py-0.5 rounded bg-[#0F141B] border border-[#263345] text-[#CBD5E1]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-[#141B24] border border-[#222D3D] rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-[#E6EDF3]">
                  Đồng Thuận Cộng Đồng (r/FischRoblox)
                </h3>
                <span className="font-mono-num text-xs font-bold text-[#10B981]">
                  {rod.communityVerdict.approvalRating}
                </span>
              </div>
              <p className="text-xs text-[#E6EDF3] leading-relaxed">{rod.communityVerdict.summary}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="bg-[#0F141B] border border-[#10B981]/25 rounded p-2.5">
                  <div className="flex items-center gap-1.5 text-[#10B981] font-mono-num text-[10px] font-bold uppercase mb-1.5">
                    <ThumbsUp className="w-3 h-3" /> Ưu điểm thực tế
                  </div>
                  <ul className="space-y-1 text-[#CBD5E1]">
                    {rod.communityVerdict.pros.map((p, i) => (
                      <li key={i}>• {p}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-[#0F141B] border border-[#EF4444]/25 rounded p-2.5">
                  <div className="flex items-center gap-1.5 text-[#F87171] font-mono-num text-[10px] font-bold uppercase mb-1.5">
                    <ThumbsDown className="w-3 h-3" /> Nhược điểm / Rủi ro
                  </div>
                  <ul className="space-y-1 text-[#CBD5E1]">
                    {rod.communityVerdict.cons.map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Obtainment + Verified Sources */}
          <div className="bg-[#0F141B] border border-[#222D3D] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[#CBD5E1]">
              <span className="font-mono-num text-[10px] uppercase text-[#667891] block mb-0.5">
                Cách sở hữu & trạng thái bản v2.14.2
              </span>
              {rod.obtainability.method}
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {rod.sources.map((src, i) => (
                <a
                  key={src}
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#141B24] border border-[#263345] text-[11px] font-mono-num text-[#38BDF8] hover:border-[#38BDF8]"
                >
                  Nguồn #{i + 1} <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
