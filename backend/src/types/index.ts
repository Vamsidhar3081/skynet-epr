export type UserRole = 'student' | 'instructor' | 'admin';
export type EnrollmentStatus = 'active' | 'completed' | 'dropped';
export type EPRStatus = 'draft' | 'submitted' | 'archived';
export type RoleType = 'student' | 'instructor';
export type LicenseType = 'PPL' | 'CPL' | 'ATPL';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export interface Course {
  id: string;
  name: string;
  license_type: LicenseType;
  total_required_hours: number;
}

export interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  start_date: Date;
  status: EnrollmentStatus;
}

export interface EPRRecord {
  id: string;
  person_id: string;
  evaluator_id: string;
  role_type: RoleType;
  period_start: Date;
  period_end: Date;
  overall_rating: number;
  technical_skills_rating: number;
  non_technical_skills_rating: number;
  remarks: string;
  status: EPRStatus;
  created_at: Date;
  updated_at: Date;
}

export interface PersonListItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  course_name?: string | null;
  enrollment_status?: EnrollmentStatus | null;
  total_eprs_written?: number;
}

export interface EPRWithNames extends EPRRecord {
  person_name: string;
  evaluator_name: string;
}

export interface EPRSummary {
  personId: string;
  roleType: RoleType;
  averageOverallRating: number;
  averageTechnicalRating: number;
  averageNonTechnicalRating: number;
  eprCount: number;
  lastThreePeriods: Array<{
    periodLabel: string;
    overallRating: number;
  }>;
}

export interface CreateEPRBody {
  personId: string;
  evaluatorId: string;
  roleType: RoleType;
  periodStart: string;
  periodEnd: string;
  overallRating: number;
  technicalSkillsRating: number;
  nonTechnicalSkillsRating: number;
  remarks: string;
  status: EPRStatus;
}

export interface UpdateEPRBody {
  overallRating?: number;
  technicalSkillsRating?: number;
  nonTechnicalSkillsRating?: number;
  remarks?: string;
  status?: EPRStatus;
}
