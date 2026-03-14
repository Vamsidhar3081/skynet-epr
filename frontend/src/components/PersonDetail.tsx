import React, { useEffect, useState, useCallback } from 'react';
import type { PersonListItem, EPRRecord, MockSession, EPRStatus } from '../types';
import { api } from '../api/client';
import { Badge } from './Badge';
import { StarRating } from './StarRating';
import { PerformanceSnapshot } from './PerformanceSnapshot';
import { EPRForm } from './EPRForm';
import { EPRDetail } from './EPRDetail';
import { Spinner } from './Spinner';

interface Props {
  person: PersonListItem;
  session: MockSession;
}

export function PersonDetail({ person, session }: Props) {
  const [eprs, setEprs] = useState<EPRRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEPR, setSelectedEPR] = useState<EPRRecord | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);

  const loadEPRs = useCallback(() => {
    setLoading(true);
    setError(null);
    api.getEPRs(person.id, { userId: session.userId, userRole: session.userRole })
      .then(setEprs)
      .catch(() => setError('Failed to load EPRs'))
      .finally(() => setLoading(false));
  }, [person.id, session]);

  useEffect(() => {
    setSelectedEPR(null);
    setShowNewForm(false);
    loadEPRs();
  }, [loadEPRs]);

  const initials = person.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
  const avatarColor = person.role === 'instructor' ? 'bg-violet-100 text-violet-700' : 'bg-blue-100 text-blue-700';
  const canCreate = session.userRole !== 'student';

  const fmt = (d: string) =>
    new Date(d).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Person header */}
      <div className="px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-base shrink-0 ${avatarColor}`}>
            {initials}
          </div>
          <div>
            <h2 className="font-semibold text-slate-800">{person.name}</h2>
            <p className="text-xs text-slate-500">{person.email}</p>
          </div>
          <div className="ml-auto">
            <Badge label={person.role} variant={person.role as 'student' | 'instructor' | 'admin'} />
          </div>
        </div>

        {person.role === 'student' && person.course_name && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span>📚</span>
            <span>{person.course_name}</span>
            {person.enrollment_status && (
              <Badge label={person.enrollment_status} variant={person.enrollment_status as 'active' | 'completed' | 'dropped'} />
            )}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-4 space-y-4">
        {/* Level 2A: Performance Snapshot */}
        <PerformanceSnapshot personId={person.id} />

        {/* Active form */}
        {showNewForm && (
          <EPRForm
            person={person}
            session={session}
            onSaved={() => { setShowNewForm(false); loadEPRs(); }}
            onCancel={() => setShowNewForm(false)}
          />
        )}

        {selectedEPR && (
          <EPRDetail
            epr={selectedEPR}
            person={person}
            session={session}
            onClose={() => setSelectedEPR(null)}
            onUpdated={() => { setSelectedEPR(null); loadEPRs(); }}
          />
        )}

        {/* EPR list */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-700 text-sm">Performance Records</h3>
            {canCreate && !showNewForm && !selectedEPR && (
              <button
                onClick={() => setShowNewForm(true)}
                className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
              >
                ＋ New EPR
              </button>
            )}
          </div>

          {loading && (
            <div className="flex justify-center py-6">
              <Spinner className="text-sky-500" />
            </div>
          )}

          {error && (
            <div className="bg-rose-50 border border-rose-100 rounded-lg px-3 py-2 text-rose-600 text-sm">{error}</div>
          )}

          {!loading && eprs.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-sm">
              <p className="text-2xl mb-2">📋</p>
              No EPR records yet.
              {canCreate && <p className="mt-1">Click "New EPR" to create one.</p>}
            </div>
          )}

          <div className="space-y-2">
            {eprs.map((epr) => (
              <button
                key={epr.id}
                onClick={() => { setSelectedEPR(epr); setShowNewForm(false); }}
                className={`w-full text-left border rounded-xl px-4 py-3 transition-all hover:border-sky-300 hover:bg-sky-50 
                  ${selectedEPR?.id === epr.id ? 'border-sky-400 bg-sky-50' : 'border-slate-200 bg-white'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700">
                      {fmt(epr.period_start)} – {fmt(epr.period_end)}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">by {epr.evaluator_name}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge label={epr.status} variant={epr.status as EPRStatus} />
                  </div>
                </div>
                <div className="mt-2">
                  <StarRating value={epr.overall_rating} readOnly size="sm" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
