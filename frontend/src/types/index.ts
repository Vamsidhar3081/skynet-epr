export type UserRole = 'student' | 'instructor' | 'admin';
export type EnrollmentStatus = 'active' | 'completed' | 'dropped';
export type EPRStatus = 'draft' | 'submitted' | 'archived';
export type RoleType = 'student' | 'instructor';

export interface PersonListItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  course_name?: string | null;
  enrollment_status?: EnrollmentStatus | null;
  total_eprs_written?: number;
}

export interface EPRRecord {
  id: string;
  person_id: string;
  evaluator_id: string;
  role_type: RoleType;
  period_start: string;
  period_end: string;
  overall_rating: number;
  technical_skills_rating: number;
  non_technical_skills_rating: number;
  remarks: string;
  status: EPRStatus;
  created_at: string;
  updated_at: string;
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
  lastThreePeriods: Array<{ periodLabel: string; overallRating: number }>;
}

export interface MockSession {
  userId: string;
  userName: string;
  userRole: UserRole;
}
