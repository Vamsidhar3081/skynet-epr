import React, { useEffect, useState } from 'react';
import type { EPRSummary } from '../types';
import { api } from '../api/client';
import { StarRating } from './StarRating';
import { Spinner } from './Spinner';

interface Props {
  personId: string;
}

export function PerformanceSnapshot({ personId }: Props) {
  const [summary, setSummary] = useState<EPRSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getSummary(personId)
      .then(setSummary)
      .catch(() => setSummary(null))
      .finally(() => setLoading(false));
  }, [personId]);

  if (loading) return <div className="flex justify-center py-4"><Spinner className="text-sky-500" /></div>;
  if (!summary || summary.eprCount === 0) return null;

  const ratingBg = (r: number) => {
    if (r >= 4.5) return 'bg-emerald-100 text-emerald-800';
    if (r >= 3.5) return 'bg-sky-100 text-sky-800';
    if (r >= 2.5) return 'bg-amber-100 text-amber-800';
    return 'bg-rose-100 text-rose-800';
  };

  return (
    <div className="bg-gradient-to-br from-slate-50 to-sky-50 border border-sky-100 rounded-xl p-4 mb-4">
      <h3 className="text-xs font-semibold text-sky-700 uppercase tracking-wider mb-3">📊 Performance Snapshot</h3>

      <div className="flex items-center gap-4 mb-3">
        <div className="text-center">
          <div className={`text-2xl font-bold px-3 py-1 rounded-lg ${ratingBg(summary.averageOverallRating)}`}>
            {summary.averageOverallRating.toFixed(1)}
          </div>
          <div className="text-xs text-slate-500 mt-1">Overall Avg</div>
        </div>
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-600">Technical</span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ratingBg(summary.averageTechnicalRating)}`}>
              {summary.averageTechnicalRating.toFixed(1)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-600">Non-Technical</span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ratingBg(summary.averageNonTechnicalRating)}`}>
              {summary.averageNonTechnicalRating.toFixed(1)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-600">Total EPRs</span>
            <span className="text-xs font-semibold text-slate-700">{summary.eprCount}</span>
          </div>
        </div>
      </div>

      {summary.lastThreePeriods.length > 0 && (
        <div>
          <div className="text-xs text-slate-500 mb-1.5 font-medium">Recent Trend</div>
          <div className="space-y-1">
            {summary.lastThreePeriods.map((p, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <span className="text-slate-600 truncate flex-1 mr-2">{p.periodLabel}</span>
                <StarRating value={p.overallRating} readOnly size="sm" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
