import type { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  // Clean up in reverse dependency order
  await knex('epr_records').del();
  await knex('enrollments').del();
  await knex('users').del();
  await knex('courses').del();

  // --- COURSES ---
  const [cpl, ppl] = await knex('courses').insert([
    { name: 'CPL Integrated', license_type: 'CPL', total_required_hours: 200 },
    { name: 'PPL Foundation', license_type: 'PPL', total_required_hours: 45 },
  ]).returning('*');

  // --- USERS ---
  const [admin] = await knex('users').insert([
    { name: 'Admin User', email: 'admin@airman.aero', role: 'admin' },
  ]).returning('*');

  const instructors = await knex('users').insert([
    { name: 'Capt. Sarah Mitchell', email: 'smitchell@airman.aero', role: 'instructor' },
    { name: 'Capt. James Hartwell', email: 'jhartwell@airman.aero', role: 'instructor' },
    { name: 'FO. Priya Nair', email: 'pnair@airman.aero', role: 'instructor' },
  ]).returning('*');

  const students = await knex('users').insert([
    { name: 'Alex Thompson', email: 'athompson@student.airman.aero', role: 'student' },
    { name: 'Maria Santos', email: 'msantos@student.airman.aero', role: 'student' },
    { name: 'Rohan Verma', email: 'rverma@student.airman.aero', role: 'student' },
    { name: 'Emily Chen', email: 'echen@student.airman.aero', role: 'student' },
    { name: 'Lucas Oliveira', email: 'loliveira@student.airman.aero', role: 'student' },
    { name: 'Fatima Al-Hassan', email: 'falhassan@student.airman.aero', role: 'student' },
    { name: 'Tom Walker', email: 'twalker@student.airman.aero', role: 'student' },
    { name: 'Aisha Patel', email: 'apatel@student.airman.aero', role: 'student' },
  ]).returning('*');

  // --- ENROLLMENTS ---
  await knex('enrollments').insert([
    { student_id: students[0].id, course_id: cpl.id, start_date: '2024-01-15', status: 'active' },
    { student_id: students[1].id, course_id: cpl.id, start_date: '2024-01-15', status: 'active' },
    { student_id: students[2].id, course_id: cpl.id, start_date: '2024-02-01', status: 'active' },
    { student_id: students[3].id, course_id: ppl.id, start_date: '2024-03-01', status: 'active' },
    { student_id: students[4].id, course_id: ppl.id, start_date: '2024-01-10', status: 'completed' },
    { student_id: students[5].id, course_id: cpl.id, start_date: '2023-09-01', status: 'completed' },
    { student_id: students[6].id, course_id: ppl.id, start_date: '2024-04-01', status: 'active' },
    { student_id: students[7].id, course_id: cpl.id, start_date: '2024-02-15', status: 'dropped' },
  ]);

  // --- EPR RECORDS ---
  const inst0 = instructors[0].id;
  const inst1 = instructors[1].id;
  const inst2 = instructors[2].id;

  await knex('epr_records').insert([
    // Alex Thompson EPRs
    {
      person_id: students[0].id, evaluator_id: inst0,
      role_type: 'student', period_start: '2024-01-15', period_end: '2024-03-31',
      overall_rating: 4, technical_skills_rating: 4, non_technical_skills_rating: 4,
      remarks: 'Alex shows solid fundamentals and good situational awareness. Consistent performance in circuit work. Needs to improve radio communication clarity.',
      status: 'submitted',
    },
    {
      person_id: students[0].id, evaluator_id: inst0,
      role_type: 'student', period_start: '2024-04-01', period_end: '2024-06-30',
      overall_rating: 5, technical_skills_rating: 5, non_technical_skills_rating: 4,
      remarks: 'Excellent progress. Alex demonstrated outstanding instrument work during the cross-country navigation exercise. CRM skills improving noticeably.',
      status: 'submitted',
    },
    {
      person_id: students[0].id, evaluator_id: inst1,
      role_type: 'student', period_start: '2024-07-01', period_end: '2024-09-30',
      overall_rating: 5, technical_skills_rating: 5, non_technical_skills_rating: 5,
      remarks: 'Alex is performing at the highest level. Ready for licence skills test. Exemplary checklist discipline and crew resource management.',
      status: 'submitted',
    },
    // Maria Santos EPRs
    {
      person_id: students[1].id, evaluator_id: inst1,
      role_type: 'student', period_start: '2024-01-15', period_end: '2024-03-31',
      overall_rating: 3, technical_skills_rating: 3, non_technical_skills_rating: 4,
      remarks: 'Maria has good interpersonal skills and strong CRM awareness. Technical flying requires more practice, especially in turbulent conditions.',
      status: 'submitted',
    },
    {
      person_id: students[1].id, evaluator_id: inst1,
      role_type: 'student', period_start: '2024-04-01', period_end: '2024-06-30',
      overall_rating: 4, technical_skills_rating: 4, non_technical_skills_rating: 4,
      remarks: 'Noticeable improvement since last review. Handling crosswind landings much better. Continue focusing on instrument scan patterns.',
      status: 'submitted',
    },
    // Rohan Verma EPR
    {
      person_id: students[2].id, evaluator_id: inst2,
      role_type: 'student', period_start: '2024-02-01', period_end: '2024-04-30',
      overall_rating: 4, technical_skills_rating: 4, non_technical_skills_rating: 3,
      remarks: 'Rohan excels in technical precision flying. Communication with ATC needs improvement. Encourage more active participation in briefings.',
      status: 'submitted',
    },
    {
      person_id: students[2].id, evaluator_id: inst2,
      role_type: 'student', period_start: '2024-05-01', period_end: '2024-07-31',
      overall_rating: 4, technical_skills_rating: 5, non_technical_skills_rating: 4,
      remarks: 'Excellent technical skills this period. CRM has improved significantly. One incident of checklist deviation noted and addressed in debrief.',
      status: 'draft',
    },
    // Instructor EPRs (evaluating instructors)
    {
      person_id: inst0, evaluator_id: admin.id,
      role_type: 'instructor', period_start: '2024-01-01', period_end: '2024-06-30',
      overall_rating: 5, technical_skills_rating: 5, non_technical_skills_rating: 5,
      remarks: 'Capt. Mitchell continues to set the standard for instructional excellence. Students consistently score highly under her tutelage. Outstanding contribution to the SMS programme.',
      status: 'submitted',
    },
    {
      person_id: inst1, evaluator_id: admin.id,
      role_type: 'instructor', period_start: '2024-01-01', period_end: '2024-06-30',
      overall_rating: 4, technical_skills_rating: 4, non_technical_skills_rating: 4,
      remarks: 'Capt. Hartwell is a reliable and thorough instructor. Debriefing technique is strong. Recommend focusing on integrating modern CRM theory into ground school sessions.',
      status: 'submitted',
    },
    {
      person_id: inst2, evaluator_id: admin.id,
      role_type: 'instructor', period_start: '2024-01-01', period_end: '2024-06-30',
      overall_rating: 4, technical_skills_rating: 4, non_technical_skills_rating: 5,
      remarks: 'FO. Nair demonstrates exceptional non-technical skill facilitation. Students rate her highly for communication and feedback quality. Continue development on advanced aircraft systems instruction.',
      status: 'submitted',
    },
    // Emily Chen
    {
      person_id: students[3].id, evaluator_id: inst0,
      role_type: 'student', period_start: '2024-03-01', period_end: '2024-05-31',
      overall_rating: 3, technical_skills_rating: 2, non_technical_skills_rating: 4,
      remarks: 'Emily has a great attitude and strong CRM awareness for a PPL student. Technical flying needs significant improvement – instrument scan and altitude holding below standard.',
      status: 'submitted',
    },
    // Lucas Oliveira
    {
      person_id: students[4].id, evaluator_id: inst2,
      role_type: 'student', period_start: '2024-01-10', period_end: '2024-05-31',
      overall_rating: 5, technical_skills_rating: 5, non_technical_skills_rating: 4,
      remarks: 'Lucas completed the PPL course with distinction. Exceptional technical flying throughout. Recommended for CPL pathway.',
      status: 'submitted',
    },
  ]);

  console.log('✅ Seed complete');
}
