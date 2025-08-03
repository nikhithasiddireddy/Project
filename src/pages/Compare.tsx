import React, { useState, useEffect } from 'react';
import { 
  GitCompare, 
  CheckCircle, 
  AlertCircle, 
  Clock,
  Zap,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import { ComparisonResult, MatchedTransaction, LedgerEntry, BankTransaction } from '../types';
import { mockLedgerEntries, mockBankTransactions } from '../services/mockData';
import { matchTransactions } from '../services/matching';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const Compare: React.FC = () => {
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'matched' | 'ledger-only' | 'bank-only'>('matched');

  const runComparison = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const matches = matchTransactions(mockLedgerEntries, mockBankTransactions);
      const matchedLedgerIds = new Set(matches.map(m => m.ledger.id));
      const matchedBankIds = new Set(matches.map(m => m.bank.id));
      
      const ledgerOnly = mockLedgerEntries.filter(entry => !matchedLedgerIds.has(entry.id));
      const bankOnly = mockBankTransactions.filter(tx => !matchedBankIds.has(tx.id));
      
      setResult({
        matched: matches,
        ledgerOnly,
        bankOnly
      });
    } catch (err) {
      setError('Failed to run comparison analysis');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runComparison();
  }, []);

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600 bg-green-100';
    if (confidence >= 0.6) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 0.8) return 'High';
    if (confidence >= 0.6) return 'Medium';
    return 'Low';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <LoadingSpinner size="lg" />
        <p className="text-gray-600">Analyzing transactions and finding matches...</p>
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={runComparison} />;
  }

  if (!result) return null;

  const tabs = [
    { 
      id: 'matched' as const, 
      label: 'Matched', 
      count: result.matched.length,
      icon: CheckCircle,
      color: 'text-green-600'
    },
    { 
      id: 'ledger-only' as const, 
      label: 'Ledger Only', 
      count: result.ledgerOnly.length,
      icon: AlertCircle,
      color: 'text-amber-600'
    },
    { 
      id: 'bank-only' as const, 
      label: 'Bank Only', 
      count: result.bankOnly.length,
      icon: Clock,
      color: 'text-blue-600'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Transaction Comparison</h1>
          <p className="mt-2 text-gray-600">
            Intelligent matching results between ledger entries and bank transactions.
          </p>
        </div>
        <button
          onClick={runComparison}
          className="mt-4 sm:mt-0 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center"
        >
          <Zap className="w-4 h-4 mr-2" />
          Re-run Analysis
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-md flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Successfully Matched
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {result.matched.length} pairs
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-amber-100 rounded-md flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-amber-600" />
              </div>
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Match Rate
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {mockLedgerEntries.length > 0 
                    ? Math.round((result.matched.length / mockLedgerEntries.length) * 100)
                    : 0}%
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Needs Review
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {result.ledgerOnly.length + result.bankOnly.length}
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className={`mr-2 h-4 w-4 ${tab.color}`} />
                {tab.label}
                <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2.5 rounded-full text-xs">
                  {tab.count}
                </span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'matched' && (
            <div className="space-y-4">
              {result.matched.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No matches found</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Try adjusting the matching criteria or check your data.
                  </p>
                </div>
              ) : (
                result.matched.map((match, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getConfidenceColor(match.confidence)}`}>
                        {getConfidenceLabel(match.confidence)} Confidence ({(match.confidence * 100).toFixed(0)}%)
                      </span>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
                      <div className="bg-blue-50 rounded-md p-3">
                        <h4 className="text-sm font-medium text-blue-900 mb-2">Ledger Entry</h4>
                        <p className="text-sm text-blue-700"><strong>{match.ledger.vendor}</strong></p>
                        <p className="text-xs text-blue-600 mt-1">
                          {new Date(match.ledger.date).toLocaleDateString()} • ${match.ledger.amount.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex justify-center">
                        <ArrowRight className="h-5 w-5 text-gray-400" />
                      </div>
                      <div className="bg-green-50 rounded-md p-3">
                        <h4 className="text-sm font-medium text-green-900 mb-2">Bank Transaction</h4>
                        <p className="text-sm text-green-700"><strong>{match.bank.description}</strong></p>
                        <p className="text-xs text-green-600 mt-1">
                          {new Date(match.bank.date).toLocaleDateString()} • ${Math.abs(match.bank.amount).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'ledger-only' && (
            <div className="space-y-4">
              {result.ledgerOnly.length === 0 ? (
                <div className="text-center py-8">
                  <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">All ledger entries matched</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Every receipt has a corresponding bank transaction.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {result.ledgerOnly.map((entry, index) => (
                    <div key={index} className="bg-amber-50 border border-amber-200 rounded-md p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-amber-900">{entry.vendor}</h4>
                          <p className="text-xs text-amber-700 mt-1">
                            {new Date(entry.date).toLocaleDateString()} • {entry.category}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-amber-900">
                            ${entry.amount.toFixed(2)}
                          </p>
                          <p className="text-xs text-amber-600">No bank match</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'bank-only' && (
            <div className="space-y-4">
              {result.bankOnly.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">All bank transactions matched</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Every transaction has a corresponding receipt.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {result.bankOnly.map((transaction, index) => (
                    <div key={index} className="bg-blue-50 border border-blue-200 rounded-md p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-blue-900">{transaction.description}</h4>
                          <p className="text-xs text-blue-700 mt-1">
                            {new Date(transaction.date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-blue-900">
                            ${Math.abs(transaction.amount).toFixed(2)}
                          </p>
                          <p className="text-xs text-blue-600">No receipt found</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Compare;