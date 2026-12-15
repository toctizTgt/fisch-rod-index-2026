import { AlertTriangle, ArrowDown, ArrowUp, Check, Scale } from 'lucide-react';
import type { PurposeKey, Rod } from '../types/rod';
import {
  PURPOSE_MAP,
  getScoreColorClass,
  getStatusBadgeClass,
  getTierBadgeClass,
  getTopMutation,
} from '../utils/scoring';
import { RodImage } from './RodImage';

export type TableSortField =
  | 'purpose'
  | 'overall'
  | 'lureSpeed'
  | 'luck'
  | 'control'
  | 'resilience'
  | 'maxKg'
  | 'topMutation'
  | 'levelRequirement';

interface RodTableProps {
  rods: Rod[];
  purpose: PurposeKey;
  sortField: TableSortField;
  sortDir: 'asc' | 'desc';
  onSort: (field: TableSortField) => void;
  compareIds: string[];
  onSelect: (rod: Rod) => void;
  onToggleCompare: (rodId: string) => void;
}

export function RodTable({
  rods,
  purpose,
  sortField,
  sortDir,
  onSort,
  compareIds,
  onSelect,
  onToggleCompare,
}: RodTableProps) {
  const purposeMeta = PURPOSE_MAP[purpose];

  const renderSortIcon = (field: TableSortField) => {
    if (sortField !== field) return null;
    return sortDir === 'desc' ? (
      <ArrowDown className="w-3 h-3 inline ml-1 text-[#38BDF8]" />
    ) : (
      <ArrowUp className="w-3 h-3 inline ml-1 text-[#38BDF8]" />
    );
  };

  const thClass =
    'px-3 py-2.5 text-left text-[10px] font-mono-num uppercase tracking-wider text-[#8B9BB4] cursor-pointer hover:text-[#E6EDF3] select-none whitespace-nowrap';

  return (
    <div className="bg-[#141B24] border border-[#222D3D] rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-[#0F141B] border-b border-[#222D3D]">
              <th className="px-3 py-2.5 text-left text-[10px] font-mono-num uppercase text-[#667891] w-12">
                #
              </th>
              <th className="px-3 py-2.5 text-left text-[10px] font-mono-num uppercase text-[#8B9BB4] min-w-[210px]">
                Cần Câu / Trạng Thái
              </th>
              <th className={thClass} onClick={() => onSort('purpose')}>
                <span style={{ color: purposeMeta.accent }}>{purposeMeta.shortLabel}</span>
                {renderSortIcon('purpose')}
              </th>
              <th className={thClass} onClick={() => onSort('overall')}>
                Overall{renderSortIcon('overall')}
              </th>
              <th className={thClass} onClick={() => onSort('lureSpeed')}>
                Lure{renderSortIcon('lureSpeed')}
              </th>
              <th className={thClass} onClick={() => onSort('luck')}>
                Luck{renderSortIcon('luck')}
              </th>
              <th className={thClass} onClick={() => onSort('control')}>
                Control{renderSortIcon('control')}
              </th>
              <th className={thClass} onClick={() => onSort('resilience')}>
                Resilience{renderSortIcon('resilience')}
              </th>
              <th className={thClass} onClick={() => onSort('maxKg')}>
                Max Kg{renderSortIcon('maxKg')}
              </th>
              <th className={thClass} onClick={() => onSort('topMutation')}>
                Top Mutation{renderSortIcon('topMutation')}
              </th>
              <th className={thClass} onClick={() => onSort('levelRequirement')}>
                Lv Req{renderSortIcon('levelRequirement')}
              </th>
              <th className="px-3 py-2.5 text-right text-[10px] font-mono-num uppercase text-[#8B9BB4]">
                So Sánh
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1D2735]">
            {rods.map((rod, idx) => {
              const isCompared = compareIds.includes(rod.id);
              const compareDisabled = !isCompared && compareIds.length >= 3;
              const topMut = getTopMutation(rod);
              const activeScore = rod.scores[purpose];

              return (
                <tr
                  key={rod.id}
                  onClick={() => onSelect(rod)}
                  className={`cursor-pointer transition-colors ${
                    isCompared ? 'bg-[#38BDF8]/8 hover:bg-[#38BDF8]/12' : 'hover:bg-[#192330]'
                  }`}
                >
                  <td className="px-3 py-2.5 font-mono-num text-xs text-[#667891]">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-9 shrink-0 rounded bg-[#0B1016] border border-[#222D3D] flex items-center justify-center p-0.5">
                        <RodImage
                          src={rod.media.imageUrl}
                          fallbackSrc={rod.media.imageFallbackUrl}
                          alt={rod.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-semibold text-[#E6EDF3] truncate">
                            {rod.name}
                          </span>
                          <span
                            className={`font-mono-num text-[10px] font-bold px-1 py-0.2 rounded border ${getTierBadgeClass(
                              rod.scores.tier
                            )}`}
                          >
                            {rod.scores.tier}
                          </span>
                          {!rod.obtainability.wishEligible && (
                            <span title="Blacklisted khỏi Santa's Wish">
                              <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444]" />
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span
                            className={`text-[10px] px-1.5 py-0 rounded border ${getStatusBadgeClass(
                              rod.obtainability.status
                            )}`}
                          >
                            {rod.obtainability.status}
                          </span>
                          <span className="text-[10px] text-[#667891] truncate">{rod.category}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-mono-num font-bold text-sm">
                    <span className={getScoreColorClass(activeScore)}>{activeScore.toFixed(1)}</span>
                  </td>
                  <td className="px-3 py-2.5 font-mono-num text-xs text-[#CBD5E1]">
                    {rod.scores.overall.toFixed(1)}
                  </td>
                  <td className="px-3 py-2.5 font-mono-num text-xs text-[#E6EDF3] whitespace-nowrap">
                    {rod.stats.lureSpeed}
                  </td>
                  <td className="px-3 py-2.5 font-mono-num text-xs text-[#E6EDF3] whitespace-nowrap">
                    {rod.stats.luck}
                  </td>
                  <td
                    className={`px-3 py-2.5 font-mono-num text-xs font-semibold whitespace-nowrap ${
                      rod.stats.control >= 0.2
                        ? 'text-[#10B981]'
                        : rod.stats.control < 0
                        ? 'text-[#EF4444]'
                        : 'text-[#E6EDF3]'
                    }`}
                  >
                    {rod.stats.control > 0 ? `+${rod.stats.control}` : rod.stats.control}
                  </td>
                  <td
                    className={`px-3 py-2.5 font-mono-num text-xs whitespace-nowrap ${
                      rod.stats.resilience.startsWith('-') ? 'text-[#EF4444]' : 'text-[#E6EDF3]'
                    }`}
                  >
                    {rod.stats.resilience}
                  </td>
                  <td className="px-3 py-2.5 font-mono-num text-xs text-[#CBD5E1] whitespace-nowrap">
                    {rod.stats.maxKg}
                  </td>
                  <td className="px-3 py-2.5 text-xs whitespace-nowrap">
                    <span className="text-[#CBD5E1]">{topMut.name}</span>{' '}
                    <span className="font-mono-num font-semibold text-[#10B981]">{topMut.multiplier}×</span>
                  </td>
                  <td className="px-3 py-2.5 font-mono-num text-xs text-[#8B9BB4] whitespace-nowrap">
                    {rod.obtainability.levelRequirement > 0 ? `Lv ${rod.obtainability.levelRequirement}` : 'None'}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      type="button"
                      disabled={compareDisabled}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCompare(rod.id);
                      }}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-mono-num transition-colors ${
                        isCompared
                          ? 'bg-[#38BDF8]/15 border-[#38BDF8]/60 text-[#38BDF8]'
                          : compareDisabled
                          ? 'bg-[#0F141B] border-[#1D2633] text-[#455469] cursor-not-allowed'
                          : 'bg-[#0F141B] border-[#263345] text-[#8B9BB4] hover:text-[#E6EDF3]'
                      }`}
                    >
                      {isCompared ? <Check className="w-3 h-3" /> : <Scale className="w-3 h-3" />}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
