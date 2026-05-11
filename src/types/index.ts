export type Urgency = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type Department = 'Roads' | 'Water' | 'Electricity' | 'Sanitation' | 'Traffic' | 'Safety' | 'Noise' | 'Emergency' | 'Other';

export type Status = 'new' | 'in_progress' | 'resolved' | 'escalated';

export interface Complaint {
  id: string;
  ticket_id: string;
  original_text: string;
  cleaned_text: string | null;
  urgency: Urgency | null;
  department: Department | null;
  status: Status;
  summary: string | null;
  tags: string[] | null;
  action_suggestion: string | null;
  location: string;
  report_count: number;
  merged_ids: string[] | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

export interface ActivityLog {
  id: string;
  complaint_id: string;
  action: string;
  note: string | null;
  admin_id: string | null;
  created_at: string;
}

export interface ClassificationResult {
  cleaned_text: string;
  urgency: Urgency;
  department: Department;
  summary: string;
  tags: string[];
  action_suggestion: string;
  urgency_reason: string;
}

export interface DuplicateCheckResult {
  is_duplicate: boolean;
  duplicate_ticket_id: string | null;
  confidence: number;
  reason: string;
}
