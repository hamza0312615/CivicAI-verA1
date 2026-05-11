import { Complaint } from '../types';

export function calculatePriorityScore(complaint: Complaint): number {
  let urgencyWeight = 0;
  
  switch (complaint.urgency) {
    case 'CRITICAL': urgencyWeight = 4; break;
    case 'HIGH': urgencyWeight = 3; break;
    case 'MEDIUM': urgencyWeight = 2; break;
    case 'LOW': urgencyWeight = 1; break;
  }
  
  const createdDate = new Date(complaint.created_at);
  const now = new Date();
  const ageMs = now.getTime() - createdDate.getTime();
  const ageHours = Math.floor(ageMs / (1000 * 60 * 60));
  
  return (urgencyWeight * 1000) + (complaint.report_count * 10) + ageHours;
}

export function sortComplaintsByPriority(complaints: Complaint[]): Complaint[] {
  return [...complaints].sort((a, b) => calculatePriorityScore(b) - calculatePriorityScore(a));
}
