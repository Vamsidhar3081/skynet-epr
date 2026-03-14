import React from 'react';
import type { PersonListItem } from '../types';
import { Badge } from './Badge';
import type { EnrollmentStatus, UserRole } from '../types';

interface Props {
  person: PersonListItem;
  selected: boolean;
  onClick: () => void;
}

export function PersonCard({ person, selected, onClick }: Props) {
  const initials = person.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const avatarColor = person.role === 'instructor' ? 'bg-violet-100 text-violet-700' : 'bg-blue-100 text-blue-700';

  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-3 border-b border-slate-100 transition-colors flex items-start gap-3 hover:bg-sky-50 
        ${selected ? 'bg-sky-50 border-l-2 border-l-sky-500' : 'border-l-2 border-l-transparent'}`}
    >
      <div className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm shrink-0 ${avatarColor}`}>
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-slate-800 text-sm truncate">{person.name}</span>
          <Badge label={person.role} variant={person.role as UserRole} />
        </div>
        <p className="text-xs text-slate-500 truncate mt-0.5">{person.email}</p>
        {person.role === 'student' && person.course_name && (
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-xs text-slate-500 truncate">{person.course_name}</span>
            {person.enrollment_status && (
              <Badge label={person.enrollment_status} variant={person.enrollment_status as EnrollmentStatus} />
            )}
          </div>
        )}
        {person.role === 'instructor' && (
          <p className="text-xs text-slate-400 mt-0.5">
            {person.total_eprs_written ?? 0} EPR{person.total_eprs_written !== 1 ? 's' : ''} written
          </p>
        )}
      </div>
    </button>
  );
}
