import React, { useState } from 'react';
import type { EPRRecord, EPRStatus, MockSession, PersonListItem } from '../types';
import { api } from '../api/client';
import { StarRating } from './StarRating';
import { Spinner } from './Spinner';

interface Props {
  person: PersonListItem;
  session: MockSession;
  epr?: EPRRecord; // if provided, we're editing
  onSaved: () => void;
  onCancel: () => void;
}

export function EPRForm({ person, session, epr, onSaved, onCancel }: Props) {
  const [form, setForm] = useState({
    periodStart: epr?.period_start?.slice(0, 10) ?? '',
    periodEnd: epr?.period_end?.slice(0, 10) ?? '',
    overallRating: epr?.overall_rating ?? 3,
    technicalSkillsRating: epr?.technical_skills_rating ?? 3,
    nonTechnicalSkillsRating: epr?.non_technical_skills_rating ?? 3,
    remarks: epr?.remarks ?? '',
    status: (epr?.status ?? 'draft') as EPRStatus,
  });

  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: string, value: unknown) => setForm((f) => ({ ...f, [key]: value }));

  const handleGenerateRemarks = async () => {
    setGenerating(true);
    try {
      const { suggestedRemarks } = await api.assistRemarks({
        overallRating: form.overallRating,
        technicalSkillsRating: form.technicalSkillsRating,
        nonTechnicalSkillsRating: form.nonTechnicalSkillsRating,
      }, { userId: session.userId, userRole: session.userRole });
      set('remarks', suggestedRemarks);
    } catch {
      setError('Failed to generate remarks');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (epr) {
        await api.updateEPR(epr.id, {
          overallRating: form.overallRating,
          technicalSkillsRating: form.technicalSkillsRating,
          nonTechnicalSkillsRating: form.nonTechnicalSkillsRating,
          remarks: form.remarks,
          status: form.status,
        }, { userId: session.userId, userRole: session.userRole });
      } else {
        await api.createEPR({
          personId: person.id,
          evaluatorId: session.userId,
          roleType: person.role === 'student' ? 'student' : 'instructor',
          periodStart: form.periodStart,
          periodEnd: form.periodEnd,
          overallRating: form.overallRating,
          technicalSkillsRating: form.technicalSkillsRating,
          nonTechnicalSkillsRating: form.nonTechnicalSkillsRating,
          remarks: form.remarks,
          status: form.status,
        }, { userId: session.userId, userRole: session.userRole });
      }
      onSaved();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const isStudent = session.userRole === 'student';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <h3 className="font-semibold text-slate-800 mb-4 text-sm">
        {epr ? '✏️ Edit EPR' : '➕ New EPR'} — {person.name}
      </h3>

      {isStudent && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-amber-700 text-sm mb-4">
          Students can only view EPRs, not create or edit them.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {!epr && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1">Period Start</label>
              <input
                type="date"
                required
                value={form.periodStart}
                onChange={(e) => set('periodStart', e.target.value)}
                disabled={isStudent}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:opacity-50 disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 block mb-1">Period End</label>
              <input
                type="date"
                required
                value={form.periodEnd}
                min={form.periodStart}
                onChange={(e) => set('periodEnd', e.target.value)}
                disabled={isStudent}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:opacity-50 disabled:bg-slate-50"
              />
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-600">Overall Rating</label>
            <StarRating value={form.overallRating} onChange={isStudent ? undefined : (v) => set('overallRating', v)} readOnly={isStudent} />
          </div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-600">Technical Skills</label>
            <StarRating value={form.technicalSkillsRating} onChange={isStudent ? undefined : (v) => set('technicalSkillsRating', v)} readOnly={isStudent} />
          </div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-600">Non-Technical Skills</label>
            <StarRating value={form.nonTechnicalSkillsRating} onChange={isStudent ? undefined : (v) => set('nonTechnicalSkillsRating', v)} readOnly={isStudent} />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-slate-600">Remarks</label>
            {!isStudent && (
              <button
                type="button"
                onClick={handleGenerateRemarks}
                disabled={generating}
                className="flex items-center gap-1.5 text-xs text-sky-600 hover:text-sky-700 font-medium disabled:opacity-50"
              >
                {generating ? <Spinner className="text-sky-500 w-3 h-3" /> : '✨'}
                Generate Suggested Remarks
              </button>
            )}
          </div>
          <textarea
            rows={4}
            value={form.remarks}
            onChange={(e) => set('remarks', e.target.value)}
            disabled={isStudent}
            placeholder="Add evaluation remarks..."
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none disabled:opacity-50 disabled:bg-slate-50"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Status</label>
          <select
            value={form.status}
            onChange={(e) => set('status', e.target.value)}
            disabled={isStudent}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:opacity-50 disabled:bg-slate-50"
          >
            <option value="draft">Draft</option>
            <option value="submitted">Submitted</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 text-rose-700 text-sm">{error}</div>
        )}

        <div className="flex gap-2 pt-1">
          {!isStudent && (
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              {saving && <Spinner className="text-white w-4 h-4" />}
              {saving ? 'Saving…' : 'Save EPR'}
            </button>
          )}
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            {isStudent ? 'Close' : 'Cancel'}
          </button>
        </div>
      </form>
    </div>
  );
}
