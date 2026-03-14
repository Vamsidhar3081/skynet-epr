import type { Request, Response } from 'express';
import { getPeople } from '../services/peopleService';
import type { UserRole } from '../types';

export async function listPeople(req: Request, res: Response): Promise<void> {
  try {
    const { role, search } = req.query;

    const validRoles: UserRole[] = ['student', 'instructor'];
    const roleFilter = validRoles.includes(role as UserRole) ? (role as UserRole) : undefined;

    const people = await getPeople({
      role: roleFilter,
      search: typeof search === 'string' ? search : undefined,
    });

    res.json(people);
  } catch (err) {
    console.error('[listPeople]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
