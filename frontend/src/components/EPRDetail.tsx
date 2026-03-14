import React, { useState } from 'react';
import type { EPRRecord, MockSession, PersonListItem } from '../types';
import { Badge } from './Badge';
import { StarRating } from './StarRating';
import { EPRForm } from './EPRForm';
import type { EPRStatus } from '../types';

interface Props {
  epr: EPRRecord;
  person: PersonListItem;
  session: MockSession;
  onClose: () => void;
  onUpdated: () => void;
}

export function EPRDetail({ epr, person, session, onClose, onUpdated }: Props) {
  const [editing, setEditing] = useState(false);

  const fmt = (d: string) =>
    new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  const canEdit = session.userRole !== 'student';

  if (editing) {
    return (
      <EPRForm
        person={person}
        session={session}
        epr={epr}
        onSaved={() => { setEditing(false); onUpdated(); }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-slate-800">EPR Detail</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {fmt(epr.period_start)} → {fmt(epr.period_end)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge label={epr.status} variant={epr.status as EPRStatus} />
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-lg leading-none">✕</button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-xs text-slate-500 block">Person</span>
            <span className="font-medium">{epr.person_name}</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Evaluator</span>
            <span className="font-medium">{epr.evaluator_name}</span>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Overall Rating</span>
            <StarRating value={epr.overall_rating} readOnly />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Technical Skills</span>
            <StarRating value={epr.technical_skills_rating} readOnly />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Non-Technical Skills</span>
            <StarRating value={epr.non_technical_skills_rating} readOnly />
          </div>
        </div>

        {epr.remarks && (
          <div className="border-t border-slate-100 pt-3">
            <span className="text-xs font-medium text-slate-600 block mb-1.5">Remarks</span>
            <p className="text-sm text-slate-700 leading-relaxed">{epr.remarks}</p>
          </div>
        )}

        {canEdit && (
          <div className="border-t border-slate-100 pt-3">
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              ✏️ Edit EPR
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
