import { LedgerEntry, BankTransaction, ComparisonResult, DashboardStats } from '../types';

const API_BASE = process.env.NODE_ENV === 'production' 
  ? 'https://your-backend-url.com/api' 
  : 'http://localhost:3001/api';

class APIService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API Error: ${response.statusText}`);
    }

    return response.json();
  }

  // Email processing
  async fetchEmails(): Promise<{ success: boolean; processed: number }> {
    return this.request('/emails/fetch', { method: 'POST' });
  }

  // Ledger operations
  async getLedgerEntries(page = 1, limit = 50): Promise<{
    data: LedgerEntry[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    return this.request(`/ledger?page=${page}&limit=${limit}`);
  }

  async createLedgerEntry(entry: Omit<LedgerEntry, 'id' | 'created_at'>): Promise<LedgerEntry> {
    return this.request('/ledger', {
      method: 'POST',
      body: JSON.stringify(entry),
    });
  }

  async updateLedgerEntry(id: string, entry: Partial<LedgerEntry>): Promise<LedgerEntry> {
    return this.request(`/ledger/${id}`, {
      method: 'PUT',
      body: JSON.stringify(entry),
    });
  }

  async deleteLedgerEntry(id: string): Promise<void> {
    return this.request(`/ledger/${id}`, { method: 'DELETE' });
  }

  // Bank transactions
  async uploadBankStatements(file: File): Promise<{ success: boolean; imported: number }> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE}/bank/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Upload failed: ${response.statusText}`);
    }

    return response.json();
  }

  async getBankTransactions(page = 1, limit = 50): Promise<{
    data: BankTransaction[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    return this.request(`/bank?page=${page}&limit=${limit}`);
  }

  async deleteBankTransaction(id: string): Promise<void> {
    return this.request(`/bank/${id}`, { method: 'DELETE' });
  }

  // Transaction matching
  async compareTransactions(): Promise<ComparisonResult> {
    return this.request('/compare');
  }

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    return this.request('/dashboard/stats');
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.request('/health');
  }
}

export const apiService = new APIService();