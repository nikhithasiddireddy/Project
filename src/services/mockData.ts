import { LedgerEntry, BankTransaction, ComparisonResult, DashboardStats } from '../types';

// Mock data for development
export const mockLedgerEntries: LedgerEntry[] = [
  {
    id: '1',
    date: '2024-01-15',
    vendor: 'Amazon',
    amount: 89.99,
    category: 'Office Supplies',
    source: 'email',
    created_at: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    date: '2024-01-14',
    vendor: 'Starbucks Coffee',
    amount: 12.50,
    category: 'Meals',
    source: 'email',
    created_at: '2024-01-14T08:15:00Z'
  },
  {
    id: '3',
    date: '2024-01-13',
    vendor: 'Uber Technologies',
    amount: 24.75,
    category: 'Transportation',
    source: 'email',
    created_at: '2024-01-13T18:45:00Z'
  },
  {
    id: '4',
    date: '2024-01-12',
    vendor: 'Office Depot',
    amount: 156.30,
    category: 'Office Supplies',
    source: 'email',
    created_at: '2024-01-12T14:20:00Z'
  }
];

export const mockBankTransactions: BankTransaction[] = [
  {
    id: 'b1',
    date: '2024-01-15',
    description: 'AMAZON.COM AMZN.COM/BILL WA',
    amount: -89.99,
    created_at: '2024-01-15T23:59:00Z'
  },
  {
    id: 'b2',
    date: '2024-01-14',
    description: 'STARBUCKS STORE #12345',
    amount: -12.50,
    created_at: '2024-01-14T23:59:00Z'
  },
  {
    id: 'b3',
    date: '2024-01-13',
    description: 'UBER TRIP 12/13 UBER.COM',
    amount: -24.75,
    created_at: '2024-01-13T23:59:00Z'
  },
  {
    id: 'b4',
    date: '2024-01-10',
    description: 'TARGET STORE T-1234',
    amount: -45.67,
    created_at: '2024-01-10T23:59:00Z'
  },
  {
    id: 'b5',
    date: '2024-01-09',
    description: 'SHELL OIL 12345678',
    amount: -78.90,
    created_at: '2024-01-09T23:59:00Z'
  }
];

export const mockDashboardStats: DashboardStats = {
  totalLedgerEntries: 4,
  totalBankTransactions: 5,
  matchedTransactions: 3,
  unmatchedAmount: 124.57,
  lastSync: '2024-01-15T15:30:00Z'
};