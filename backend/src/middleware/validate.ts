import type { Request, Response, NextFunction } from 'express';

export function validateCreateEPR(req: Request, res: Response, next: NextFunction): void {
  const {
    personId, evaluatorId, roleType, periodStart, periodEnd,
    overallRating, technicalSkillsRating, nonTechnicalSkillsRating, status,
  } = req.body;

  const errors: string[] = [];

  if (!personId) errors.push('personId is required');
  if (!evaluatorId) errors.push('evaluatorId is required');
  if (!roleType || !['student', 'instructor'].includes(roleType)) {
    errors.push('roleType must be "student" or "instructor"');
  }
  if (!periodStart) errors.push('periodStart is required');
  if (!periodEnd) errors.push('periodEnd is required');

  const start = new Date(periodStart);
  const end = new Date(periodEnd);
  if (isNaN(start.getTime())) errors.push('periodStart must be a valid date');
  if (isNaN(end.getTime())) errors.push('periodEnd must be a valid date');
  if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end < start) {
    errors.push('periodEnd must be >= periodStart');
  }

  const ratingFields = [
    ['overallRating', overallRating],
    ['technicalSkillsRating', technicalSkillsRating],
    ['nonTechnicalSkillsRating', nonTechnicalSkillsRating],
  ] as [string, unknown][];

  for (const [field, value] of ratingFields) {
    const num = Number(value);
    if (isNaN(num) || num < 1 || num > 5 || !Number.isInteger(num)) {
      errors.push(`${field} must be an integer between 1 and 5`);
    }
  }

  if (status && !['draft', 'submitted', 'archived'].includes(status)) {
    errors.push('status must be "draft", "submitted", or "archived"');
  }

  if (errors.length > 0) {
    res.status(400).json({ error: 'Validation failed', details: errors });
    return;
  }

  next();
}

export function validateUpdateEPR(req: Request, res: Response, next: NextFunction): void {
  const { overallRating, technicalSkillsRating, nonTechnicalSkillsRating, status } = req.body;
  const errors: string[] = [];

  const ratingFields = [
    ['overallRating', overallRating],
    ['technicalSkillsRating', technicalSkillsRating],
    ['nonTechnicalSkillsRating', nonTechnicalSkillsRating],
  ] as [string, unknown][];

  for (const [field, value] of ratingFields) {
    if (value !== undefined) {
      const num = Number(value);
      if (isNaN(num) || num < 1 || num > 5 || !Number.isInteger(num)) {
        errors.push(`${field} must be an integer between 1 and 5`);
      }
    }
  }

  if (status !== undefined && !['draft', 'submitted', 'archived'].includes(status)) {
    errors.push('status must be "draft", "submitted", or "archived"');
  }

  if (errors.length > 0) {
    res.status(400).json({ error: 'Validation failed', details: errors });
    return;
  }

  next();
}
