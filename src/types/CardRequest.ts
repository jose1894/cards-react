export interface CardRequest {
  id: string;
  status: 'pending' | 'PENDING' | 'rejected' | 'REJECTED' | 'approved' | 'APPROVED' | 'resubmission' | 'RESUBMISSION';
  rejectionReason?: string;
  created_at: string;
}
