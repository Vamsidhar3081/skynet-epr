import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('enrollments', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('student_id').notNullable().references('id').inTable('users').onDelete('RESTRICT');
    table.uuid('course_id').notNullable().references('id').inTable('courses').onDelete('RESTRICT');
    table.date('start_date').notNullable();
    table.enu('status', ['active', 'completed', 'dropped']).notNullable().defaultTo('active');
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('enrollments');
}
