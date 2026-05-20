import { Bill } from '../types';

const BILLS_KEY = 'dt_bills';
const NEXT_ID_KEY = 'dt_nextId';

export function loadBills(): Bill[] {
  try {
    const raw = localStorage.getItem(BILLS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBills(bills: Bill[]): void {
  localStorage.setItem(BILLS_KEY, JSON.stringify(bills));
}

export function loadNextId(): number {
  try {
    const raw = localStorage.getItem(NEXT_ID_KEY);
    return raw ? parseInt(raw, 10) : 1;
  } catch {
    return 1;
  }
}

export function saveNextId(id: number): void {
  localStorage.setItem(NEXT_ID_KEY, String(id));
}

export function billCode(id: number): string {
  return 'DT-' + String(id).padStart(4, '0');
}

export function formatPKR(amount: number): string {
  return 'Rs. ' + amount.toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}
