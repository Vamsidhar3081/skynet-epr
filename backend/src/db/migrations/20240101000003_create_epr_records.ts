import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('epr_records', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('person_id').notNullable().references('id').inTable('users').onDelete('RESTRICT');
    table.uuid('evaluator_id').notNullable().references('id').inTable('users').onDelete('RESTRICT');
    table.enu('role_type', ['student', 'instructor']).notNullable();
    table.date('period_start').notNullable();
    table.date('period_end').notNullable();
    table.integer('overall_rating').notNullable().checkBetween([1, 5]);
    table.integer('technical_skills_rating').notNullable().checkBetween([1, 5]);
    table.integer('non_technical_skills_rating').notNullable().checkBetween([1, 5]);
    table.text('remarks').notNullable().defaultTo('');
    table.enu('status', ['draft', 'submitted', 'archived']).notNullable().defaultTo('draft');
    table.timestamps(true, true);

    // Indexes
    table.index('person_id');
    table.index('evaluator_id');
    table.index(['period_start', 'period_end']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('epr_records');
}
