export interface CardRequest {
  id: string;
  status: 'pending' | 'PENDING' | 'rejected' | 'REJECTED' | 'approved' | 'APPROVED';
  rejectionReason?: string;
  created_at: string;
}
