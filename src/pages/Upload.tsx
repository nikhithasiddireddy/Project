import React, { useState, useCallback } from 'react';
import { Upload as UploadIcon, FileText, CheckCircle, AlertCircle, X } from 'lucide-react';
import { BankTransaction } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';

interface ParsedData {
  transactions: BankTransaction[];
  errors: string[];
}

const Upload: React.FC = () => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (selectedFile: File) => {
    if (selectedFile.type !== 'text/csv') {
      setError('Please select a CSV file');
      return;
    }
    
    setFile(selectedFile);
    setError(null);
    parseCSV(selectedFile);
  };

  const parseCSV = (csvFile: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim());
        const header = lines[0].split(',').map(h => h.trim().toLowerCase());
        
        // Expected columns: date, description, amount
        const dateIndex = header.findIndex(h => h.includes('date'));
        const descIndex = header.findIndex(h => h.includes('description') || h.includes('desc'));
        const amountIndex = header.findIndex(h => h.includes('amount') || h.includes('balance'));
        
        if (dateIndex === -1 || descIndex === -1 || amountIndex === -1) {
          setError('CSV must contain Date, Description, and Amount columns');
          return;
        }
        
        const transactions: BankTransaction[] = [];
        const errors: string[] = [];
        
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
          
          try {
            const date = new Date(values[dateIndex]).toISOString().split('T')[0];
            const description = values[descIndex];
            const amount = parseFloat(values[amountIndex]);
            
            if (isNaN(amount)) {
              errors.push(`Row ${i + 1}: Invalid amount value`);
              continue;
            }
            
            transactions.push({
              id: `import_${Date.now()}_${i}`,
              date,
              description,
              amount,
              created_at: new Date().toISOString()
            });
          } catch (err) {
            errors.push(`Row ${i + 1}: Failed to parse data`);
          }
        }
        
        setParsedData({ transactions, errors });
      } catch (err) {
        setError('Failed to parse CSV file');
      }
    };
    
    reader.readAsText(csvFile);
  };

  const handleUpload = async () => {
    if (!parsedData || !file) return;
    
    try {
      setUploading(true);
      setError(null);
      
      // Simulate upload
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setUploadSuccess(true);
      setTimeout(() => {
        setUploadSuccess(false);
        resetUpload();
      }, 3000);
    } catch (err) {
      setError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setParsedData(null);
    setError(null);
    setUploadSuccess(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Upload Bank Statements</h1>
        <p className="mt-2 text-gray-600">
          Upload your bank statements in CSV format for transaction matching.
        </p>
      </div>

      {/* Upload Area */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {!file ? (
          <div
            className={`relative border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              dragActive 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
            <div className="mt-4">
              <label htmlFor="file-upload" className="cursor-pointer">
                <span className="mt-2 block text-sm font-medium text-gray-900">
                  Drop your CSV file here, or{' '}
                  <span className="text-blue-600 hover:text-blue-500">browse</span>
                </span>
                <input
                  id="file-upload"
                  name="file-upload"
                  type="file"
                  accept=".csv"
                  className="sr-only"
                  onChange={handleFileSelect}
                />
              </label>
              <p className="mt-1 text-xs text-gray-500">
                CSV files up to 10MB. Must include Date, Description, and Amount columns.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* File Info */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-md">
              <div className="flex items-center">
                <FileText className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{file.name}</p>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={resetUpload}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Parsed Data Preview */}
            {parsedData && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Preview</h3>
                  <div className="flex items-center text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                    {parsedData.transactions.length} transactions found
                  </div>
                </div>

                {parsedData.errors.length > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                    <div className="flex">
                      <AlertCircle className="h-5 w-5 text-yellow-400 mr-2" />
                      <div>
                        <h4 className="text-sm font-medium text-yellow-800">
                          Parsing Warnings
                        </h4>
                        <ul className="mt-1 text-sm text-yellow-700 list-disc list-inside">
                          {parsedData.errors.slice(0, 3).map((error, index) => (
                            <li key={index}>{error}</li>
                          ))}
                          {parsedData.errors.length > 3 && (
                            <li>...and {parsedData.errors.length - 3} more</li>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Description
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {parsedData.transactions.slice(0, 5).map((transaction, index) => (
                        <tr key={index}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(transaction.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {transaction.description}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <span className={transaction.amount < 0 ? 'text-red-600' : 'text-green-600'}>
                              ${Math.abs(transaction.amount).toFixed(2)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {parsedData.transactions.length > 5 && (
                    <div className="px-6 py-3 text-sm text-gray-500 text-center bg-gray-50">
                      ...and {parsedData.transactions.length - 5} more transactions
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={resetUpload}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpload}
                    disabled={uploading || parsedData.transactions.length === 0}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-md text-sm font-medium transition-colors flex items-center"
                  >
                    {uploading ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Importing...
                      </>
                    ) : (
                      <>
                        <UploadIcon className="w-4 h-4 mr-2" />
                        Import {parsedData.transactions.length} Transactions
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-3">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {uploadSuccess && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-md p-3">
            <div className="flex">
              <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
              <p className="text-sm text-green-700">
                Transactions imported successfully! Redirecting to comparison view...
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-medium text-blue-900 mb-3">CSV Format Requirements</h3>
        <div className="text-sm text-blue-700 space-y-2">
          <p>Your CSV file should contain the following columns (in any order):</p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li><strong>Date:</strong> Transaction date (MM/DD/YYYY, YYYY-MM-DD, etc.)</li>
            <li><strong>Description:</strong> Transaction description or merchant name</li>
            <li><strong>Amount:</strong> Transaction amount (negative for debits, positive for credits)</li>
          </ul>
          <p className="mt-3">
            <strong>Example:</strong> Most bank CSV exports work out of the box. The system will automatically 
            detect column headers containing these keywords.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Upload;