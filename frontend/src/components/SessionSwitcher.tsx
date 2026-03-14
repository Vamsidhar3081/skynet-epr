import React from 'react';
import type { MockSession, PersonListItem } from '../types';

interface Props {
  session: MockSession;
  people: PersonListItem[];
  onSwitch: (session: MockSession) => void;
}

export function SessionSwitcher({ session, people, onSwitch }: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = people.find((p) => p.id === e.target.value);
    if (!selected) return;
    onSwitch({ userId: selected.id, userName: selected.name, userRole: selected.role });
  };

  const roleColor = session.userRole === 'admin'
    ? 'bg-slate-700'
    : session.userRole === 'instructor'
    ? 'bg-violet-700'
    : 'bg-blue-700';

  return (
    <div className="flex items-center gap-3">
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-white text-sm ${roleColor}`}>
        <span className="font-medium">{session.userName}</span>
        <span className="opacity-70 capitalize">({session.userRole})</span>
      </div>
      <div className="text-slate-400 text-xs">Switch:</div>
      <select
        value={session.userId}
        onChange={handleChange}
        className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
      >
        {people.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name} ({p.role})
          </option>
        ))}
      </select>
    </div>
  );
}
