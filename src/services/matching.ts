import { LedgerEntry, BankTransaction, MatchedTransaction } from '../types';

// Simple string similarity function (Dice coefficient)
function stringSimilarity(str1: string, str2: string): number {
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  
  const a = clean(str1);
  const b = clean(str2);
  
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  
  const bigrams = (s: string) => {
    const result = [];
    for (let i = 0; i < s.length - 1; i++) {
      result.push(s.substring(i, i + 2));
    }
    return result;
  };
  
  const bigramsA = bigrams(a);
  const bigramsB = bigrams(b);
  
  let matches = 0;
  for (const bigram of bigramsA) {
    const index = bigramsB.indexOf(bigram);
    if (index !== -1) {
      matches++;
      bigramsB.splice(index, 1);
    }
  }
  
  return (2 * matches) / (bigramsA.length + bigramsB.length);
}

function daysDifference(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function matchTransactions(
  ledgerEntries: LedgerEntry[],
  bankTransactions: BankTransaction[]
): MatchedTransaction[] {
  const matches: MatchedTransaction[] = [];
  const usedBankIds = new Set<string>();
  
  for (const ledger of ledgerEntries) {
    let bestMatch: { transaction: BankTransaction; confidence: number } | null = null;
    
    for (const bank of bankTransactions) {
      if (usedBankIds.has(bank.id)) continue;
      
      // Check amount match (convert to positive for comparison)
      const amountMatch = Math.abs(Math.abs(bank.amount) - ledger.amount) < 0.01;
      if (!amountMatch) continue;
      
      // Check date proximity (within 3 days)
      const dateDiff = daysDifference(ledger.date, bank.date);
      if (dateDiff > 3) continue;
      
      // Calculate vendor similarity
      const similarity = stringSimilarity(ledger.vendor, bank.description);
      
      // Calculate overall confidence
      let confidence = 0;
      if (amountMatch) confidence += 0.4;
      confidence += Math.max(0, (4 - dateDiff) / 4) * 0.3; // Date proximity
      confidence += similarity * 0.3; // Vendor similarity
      
      if (confidence > 0.6 && (!bestMatch || confidence > bestMatch.confidence)) {
        bestMatch = { transaction: bank, confidence };
      }
    }
    
    if (bestMatch) {
      matches.push({
        ledger,
        bank: bestMatch.transaction,
        confidence: bestMatch.confidence
      });
      usedBankIds.add(bestMatch.transaction.id);
    }
  }
  
  return matches;
}