export interface BillLine {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

export interface Bill {
  id: number;
  customer: string;
  phone: string;
  date: string;
  lines: BillLine[];
  advance: number;
  createdAt: string;
}

export type Page = 'dashboard' | 'new-bill' | 'bills';
