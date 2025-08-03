export interface LedgerEntry {
  id: string;
  date: string;
  vendor: string;
  amount: number;
  category: string;
  source: string;
  created_at: string;
}

export interface BankTransaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  created_at: string;
}

export interface MatchedTransaction {
  ledger: LedgerEntry;
  bank: BankTransaction;
  confidence: number;
}

export interface ComparisonResult {
  matched: MatchedTransaction[];
  ledgerOnly: LedgerEntry[];
  bankOnly: BankTransaction[];
}

export interface DashboardStats {
  totalLedgerEntries: number;
  totalBankTransactions: number;
  matchedTransactions: number;
  unmatchedAmount: number;
  lastSync: string;
}

export interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
}