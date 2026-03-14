import React from 'react';

type Variant = 'student' | 'instructor' | 'admin' | 'active' | 'completed' | 'dropped' | 'draft' | 'submitted' | 'archived';

const styles: Record<Variant, string> = {
  student:    'bg-blue-100 text-blue-800',
  instructor: 'bg-violet-100 text-violet-800',
  admin:      'bg-slate-100 text-slate-700',
  active:     'bg-emerald-100 text-emerald-800',
  completed:  'bg-sky-100 text-sky-800',
  dropped:    'bg-rose-100 text-rose-800',
  draft:      'bg-amber-100 text-amber-800',
  submitted:  'bg-green-100 text-green-800',
  archived:   'bg-slate-100 text-slate-500',
};

interface Props {
  label: string;
  variant: Variant;
}

export function Badge({ label, variant }: Props) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${styles[variant]}`}>
      {label}
    </span>
  );
}
