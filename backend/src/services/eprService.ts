import db from '../db/knex';
import type {
  EPRRecord, EPRWithNames, EPRSummary, CreateEPRBody, UpdateEPRBody,
} from '../types';

export async function getEPRsByPerson(personId: string): Promise<EPRWithNames[]> {
  return db('epr_records as e')
    .join('users as p', 'e.person_id', 'p.id')
    .join('users as ev', 'e.evaluator_id', 'ev.id')
    .select(
      'e.*',
      'p.name as person_name',
      'ev.name as evaluator_name'
    )
    .where('e.person_id', personId)
    .orderBy('e.period_start', 'desc');
}

export async function getEPRById(id: string): Promise<EPRWithNames | null> {
  const record = await db('epr_records as e')
    .join('users as p', 'e.person_id', 'p.id')
    .join('users as ev', 'e.evaluator_id', 'ev.id')
    .select('e.*', 'p.name as person_name', 'ev.name as evaluator_name')
    .where('e.id', id)
    .first();
  return record ?? null;
}

export async function createEPR(data: CreateEPRBody): Promise<EPRRecord> {
  const [record] = await db('epr_records')
    .insert({
      person_id: data.personId,
      evaluator_id: data.evaluatorId,
      role_type: data.roleType,
      period_start: data.periodStart,
      period_end: data.periodEnd,
      overall_rating: data.overallRating,
      technical_skills_rating: data.technicalSkillsRating,
      non_technical_skills_rating: data.nonTechnicalSkillsRating,
      remarks: data.remarks,
      status: data.status,
    })
    .returning('*');
  return record;
}

export async function updateEPR(id: string, data: UpdateEPRBody): Promise<EPRRecord | null> {
  const updates: Record<string, unknown> = {};
  if (data.overallRating !== undefined) updates.overall_rating = data.overallRating;
  if (data.technicalSkillsRating !== undefined) updates.technical_skills_rating = data.technicalSkillsRating;
  if (data.nonTechnicalSkillsRating !== undefined) updates.non_technical_skills_rating = data.nonTechnicalSkillsRating;
  if (data.remarks !== undefined) updates.remarks = data.remarks;
  if (data.status !== undefined) updates.status = data.status;
  updates.updated_at = db.fn.now();

  const [record] = await db('epr_records')
    .where('id', id)
    .update(updates)
    .returning('*');

  return record ?? null;
}

export async function getEPRSummary(personId: string): Promise<EPRSummary | null> {
  const user = await db('users').where('id', personId).first();
  if (!user) return null;

  const stats = await db('epr_records')
    .where('person_id', personId)
    .where('status', '!=', 'archived')
    .select(
      db.raw('COUNT(*) as epr_count'),
      db.raw('ROUND(AVG(overall_rating)::numeric, 2) as avg_overall'),
      db.raw('ROUND(AVG(technical_skills_rating)::numeric, 2) as avg_technical'),
      db.raw('ROUND(AVG(non_technical_skills_rating)::numeric, 2) as avg_non_technical'),
    )
    .first();

  const lastThree = await db('epr_records')
    .where('person_id', personId)
    .where('status', '!=', 'archived')
    .orderBy('period_start', 'desc')
    .limit(3)
    .select('period_start', 'period_end', 'overall_rating');

  const formatPeriodLabel = (start: string, end: string): string => {
    const s = new Date(start);
    const e = new Date(end);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[s.getMonth()]} – ${months[e.getMonth()]} ${e.getFullYear()}`;
  };

  return {
    personId,
    roleType: user.role === 'student' ? 'student' : 'instructor',
    eprCount: Number(stats?.epr_count ?? 0),
    averageOverallRating: Number(stats?.avg_overall ?? 0),
    averageTechnicalRating: Number(stats?.avg_technical ?? 0),
    averageNonTechnicalRating: Number(stats?.avg_non_technical ?? 0),
    lastThreePeriods: lastThree.map((r) => ({
      periodLabel: formatPeriodLabel(r.period_start, r.period_end),
      overallRating: r.overall_rating,
    })),
  };
}

function generateRuleBasedRemarks(
  overall: number,
  technical: number,
  nonTechnical: number,
): string {
  const avg = (overall + technical + nonTechnical) / 3;

  if (avg >= 4.5) {
    return `This individual demonstrates exceptional performance across all evaluated dimensions. Technical flying skills are at the highest standard, and non-technical skills including CRM, communication, and checklist discipline are exemplary. No areas of concern identified; recommend for advanced progression.`;
  }
  if (avg >= 3.5) {
    const weak = [];
    if (technical < nonTechnical) weak.push('technical flying precision');
    if (nonTechnical < technical) weak.push('non-technical skills such as CRM and communication');
    const weakStr = weak.length > 0 ? ` Areas recommended for continued development: ${weak.join(' and ')}.` : '';
    return `Strong overall performance this period. Consistent and reliable in most evaluated areas.${weakStr} Continue the current trajectory and build on existing strengths.`;
  }
  if (avg >= 2.5) {
    const areas = [];
    if (technical <= 3) areas.push('technical flying accuracy and instrument scan');
    if (nonTechnical <= 3) areas.push('CRM, communication, and checklist discipline');
    return `Satisfactory performance this period, with clear areas requiring focused improvement. Specifically: ${areas.join('; ')}. A structured improvement plan is recommended, with follow-up review at the next scheduled assessment.`;
  }
  return `Performance this period has fallen below the expected standard. Significant remedial training is required across technical and non-technical competency areas. A formal improvement programme should be initiated immediately, with regular monitoring and documented progress reviews.`;
}

export async function generateAssistRemarks(
  overallRating: number,
  technicalSkillsRating: number,
  nonTechnicalSkillsRating: number,
): Promise<string> {
  // If Anthropic API key is available, use Claude for richer remarks
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 200,
          messages: [{
            role: 'user',
            content: `You are an aviation training evaluator writing an EPR (Electronic Progress Record) remark for a flight school. Write a concise, professional 2-3 sentence remark based on these ratings (1-5 scale):
- Overall: ${overallRating}/5
- Technical Skills (flying, instruments, procedures): ${technicalSkillsRating}/5  
- Non-Technical Skills (CRM, communication, checklist discipline): ${nonTechnicalSkillsRating}/5

Be specific about strengths and areas for improvement. Use aviation terminology. Do not use the word "aviator". Output only the remark text, no preamble.`,
          }],
        }),
      });

      if (response.ok) {
        const json = await response.json() as { content: Array<{ type: string; text: string }> };
        const text = json.content.find((b) => b.type === 'text')?.text?.trim();
        if (text) return text;
      }
    } catch (_err) {
      // fall through to rule-based
    }
  }

  return generateRuleBasedRemarks(overallRating, technicalSkillsRating, nonTechnicalSkillsRating);
}
