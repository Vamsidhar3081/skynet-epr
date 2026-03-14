import React, { useEffect, useState, useCallback } from 'react';
import { api } from './api/client';
import type { PersonListItem, MockSession, UserRole } from './types';
import { PersonCard } from './components/PersonCard';
import { PersonDetail } from './components/PersonDetail';
import { SessionSwitcher } from './components/SessionSwitcher';
import { Spinner } from './components/Spinner';
import { useDebounce } from './hooks/useDebounce';

type TabRole = 'student' | 'instructor';

export default function App() {
  const [tab, setTab] = useState<TabRole>('student');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [people, setPeople] = useState<PersonListItem[]>([]);
  const [allPeople, setAllPeople] = useState<PersonListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<PersonListItem | null>(null);

  // Default session = admin (ID will be set after fetching people)
  const [session, setSession] = useState<MockSession>({
    userId: '',
    userName: 'Loading…',
    userRole: 'admin',
  });

  // Load all people once for SessionSwitcher
  useEffect(() => {
    api.getPeople().then((p) => {
      setAllPeople(p);
      const admin = p.find((u) => u.role === 'admin');
      if (admin) {
        setSession({ userId: admin.id, userName: admin.name, userRole: admin.role });
      }
    }).catch(() => {});
  }, []);

  const loadPeople = useCallback(() => {
    setLoading(true);
    setError(null);
    api.getPeople({ role: tab, search: debouncedSearch || undefined })
      .then((data) => {
        setPeople(data);
        setSelectedPerson((prev) => {
          if (!prev) return null;
          return data.find((p) => p.id === prev.id) ?? null;
        });
      })
      .catch(() => setError('Failed to load people'))
      .finally(() => setLoading(false));
  }, [tab, debouncedSearch]);

  useEffect(() => {
    loadPeople();
  }, [loadPeople]);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-sky-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">✈</div>
            <div>
              <h1 className="font-bold text-base leading-tight">Skynet EPR</h1>
              <p className="text-sky-300 text-xs">AIRMAN Academy Performance Records</p>
            </div>
          </div>
          {allPeople.length > 0 && (
            <SessionSwitcher
              session={session}
              people={[...allPeople]}
              onSwitch={(s) => { setSession(s); setSelectedPerson(null); }}
            />
          )}
        </div>
      </header>

      {/* Main layout */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-4 flex gap-4 overflow-hidden" style={{ height: 'calc(100vh - 64px)' }}>
        {/* Left pane */}
        <div className="w-80 shrink-0 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-100">
            {(['student', 'instructor'] as TabRole[]).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setSelectedPerson(null); }}
                className={`flex-1 py-3 text-sm font-medium capitalize transition-colors
                  ${tab === t ? 'text-sky-700 border-b-2 border-sky-600 bg-sky-50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
              >
                {t === 'student' ? '👨‍🎓 Students' : '✈️ Instructors'}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="px-3 py-2 border-b border-slate-100">
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
              <input
                type="text"
                placeholder="Search by name or email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-400 bg-slate-50"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            {loading && (
              <div className="flex justify-center py-8">
                <Spinner className="text-sky-500" />
              </div>
            )}
            {error && (
              <div className="px-4 py-3 text-rose-500 text-sm text-center">{error}</div>
            )}
            {!loading && people.length === 0 && (
              <div className="px-4 py-8 text-center text-slate-400 text-sm">
                {search ? 'No results found.' : 'No people found.'}
              </div>
            )}
            {people.map((person) => (
              <PersonCard
                key={person.id}
                person={person}
                selected={selectedPerson?.id === person.id}
                onClick={() => setSelectedPerson(person)}
              />
            ))}
          </div>
        </div>

        {/* Right pane */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {selectedPerson ? (
            <PersonDetail key={selectedPerson.id} person={selectedPerson} session={session} />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 select-none">
              <p className="text-5xl mb-3">📋</p>
              <p className="font-medium text-slate-500">Select a person to view their EPR records</p>
              <p className="text-sm mt-1">Use the list on the left to browse {tab}s</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
