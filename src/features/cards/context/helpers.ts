export type CardStatus = 'active' | 'inactive' | 'pending' | 'blocked';

export function mapStatus(status: number): CardStatus {
  switch (status) {
    case 1: return 'active';
    case 2: return 'inactive';
    case 3: return 'pending';
    case 4: return 'blocked';
    default: return 'inactive';
  }
}
