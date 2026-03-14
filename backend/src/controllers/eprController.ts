import type { Request, Response } from 'express';
import {
  getEPRsByPerson, getEPRById, createEPR, updateEPR,
  getEPRSummary, generateAssistRemarks,
} from '../services/eprService';
import db from '../db/knex';

export async function listEPRs(req: Request, res: Response): Promise<void> {
  try {
    const { personId } = req.query;
    if (!personId || typeof personId !== 'string') {
      res.status(400).json({ error: 'personId query param is required' });
      return;
    }
    const records = await getEPRsByPerson(personId);
    res.json(records);
  } catch (err) {
    console.error('[listEPRs]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getEPR(req: Request, res: Response): Promise<void> {
  try {
    const record = await getEPRById(req.params.id);
    if (!record) {
      res.status(404).json({ error: 'EPR record not found' });
      return;
    }
    res.json(record);
  } catch (err) {
    console.error('[getEPR]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function createEPRRecord(req: Request, res: Response): Promise<void> {
  try {
    // Verify person and evaluator exist
    const [person, evaluator] = await Promise.all([
      db('users').where('id', req.body.personId).first(),
      db('users').where('id', req.body.evaluatorId).first(),
    ]);

    if (!person) {
      res.status(400).json({ error: 'personId does not exist' });
      return;
    }
    if (!evaluator) {
      res.status(400).json({ error: 'evaluatorId does not exist' });
      return;
    }

    // Level 2B: Access control checks
    const _currentUserId = req.headers['x-user-id'] as string | undefined;
    const currentUserRole = req.headers['x-user-role'] as string | undefined;

    if (currentUserRole === 'student') {
      res.status(403).json({ error: 'Students cannot create EPR records' });
      return;
    }

    const record = await createEPR(req.body);
    res.status(201).json(record);
  } catch (err) {
    console.error('[createEPRRecord]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateEPRRecord(req: Request, res: Response): Promise<void> {
  try {
    // Level 2B: Students can only view, not modify
    const currentUserRole = req.headers['x-user-role'] as string | undefined;
    const currentUserId = req.headers['x-user-id'] as string | undefined;

    if (currentUserRole === 'student') {
      const record = await getEPRById(req.params.id);
      if (!record || record.person_id !== currentUserId) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }
      // Students cannot edit even their own EPRs
      res.status(403).json({ error: 'Students cannot modify EPR records' });
      return;
    }

    const record = await updateEPR(req.params.id, req.body);
    if (!record) {
      res.status(404).json({ error: 'EPR record not found' });
      return;
    }
    res.json(record);
  } catch (err) {
    console.error('[updateEPRRecord]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getSummary(req: Request, res: Response): Promise<void> {
  try {
    const summary = await getEPRSummary(req.params.personId);
    if (!summary) {
      res.status(404).json({ error: 'Person not found' });
      return;
    }
    res.json(summary);
  } catch (err) {
    console.error('[getSummary]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function assistRemarks(req: Request, res: Response): Promise<void> {
  try {
    const { overallRating, technicalSkillsRating, nonTechnicalSkillsRating } = req.body;

    const ratings = [overallRating, technicalSkillsRating, nonTechnicalSkillsRating];
    if (ratings.some((r) => !r || Number(r) < 1 || Number(r) > 5)) {
      res.status(400).json({ error: 'All three ratings (1-5) are required' });
      return;
    }

    const suggestedRemarks = await generateAssistRemarks(
      Number(overallRating),
      Number(technicalSkillsRating),
      Number(nonTechnicalSkillsRating),
    );

    res.json({ suggestedRemarks });
  } catch (err) {
    console.error('[assistRemarks]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
