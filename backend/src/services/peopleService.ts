import db from '../db/knex';
import type { PersonListItem, UserRole } from '../types';

interface PeopleFilters {
  role?: UserRole;
  search?: string;
}

export async function getPeople(filters: PeopleFilters): Promise<PersonListItem[]> {
  const query = db('users as u')
    .select(
      'u.id',
      'u.name',
      'u.email',
      'u.role'
    )
    .whereIn('u.role', filters.role ? [filters.role] : ['student', 'instructor', 'admin']);

  if (filters.search) {
    const term = `%${filters.search.toLowerCase()}%`;
    query.andWhere((builder) => {
      builder.whereRaw('LOWER(u.name) LIKE ?', [term])
        .orWhereRaw('LOWER(u.email) LIKE ?', [term]);
    });
  }

  const baseUsers = await query.orderBy('u.name');

  // Enrich with role-specific data
  const enriched: PersonListItem[] = await Promise.all(
    baseUsers.map(async (user) => {
      if (user.role === 'student') {
        const enrollment = await db('enrollments as e')
          .join('courses as c', 'e.course_id', 'c.id')
          .select('c.name as course_name', 'e.status as enrollment_status')
          .where('e.student_id', user.id)
          .orderBy('e.created_at', 'desc')
          .first();

        return {
          ...user,
          course_name: enrollment?.course_name ?? null,
          enrollment_status: enrollment?.enrollment_status ?? null,
        };
      } else {
        const countResult = await db('epr_records')
          .count('id as total')
          .where('evaluator_id', user.id)
          .first();

        return {
          ...user,
          total_eprs_written: Number(countResult?.total ?? 0),
        };
      }
    })
  );

  return enriched;
}
