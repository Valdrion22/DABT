'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

interface TokenResult {
  teacher_id: string;
  full_name_ar: string;
  email: string;
  token?: string;
  status: 'created' | 'existing' | 'error';
  error?: string;
}

export function GenerateTokensClient() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<TokenResult[]>([]);
  const [summary, setSummary] = useState<{
    total: number;
    created: number;
    existing: number;
    errors: number;
  } | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setResults([]);
    setSummary(null);

    try {
      const response = await fetch('/api/admin/generate-teacher-tokens', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        alert(`Error: ${data.error}`);
        return;
      }

      setResults(data.results);
      setSummary({
        total: data.total,
        created: data.created,
        existing: data.existing,
        errors: data.errors,
      });
    } catch (error) {

      console.error('Error:', error);
      alert('Failed to generate tokens');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Generate Teacher Login Tokens</CardTitle>
            <p className="text-sm text-gray-600">
              Generate login access records for all teachers in your school
            </p>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full mb-6"
            >
              {loading ? 'Generating...' : 'Generate Tokens'}
            </Button>

            {summary && (
              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{summary.total}</div>
                  <div className="text-sm text-gray-600">Total Teachers</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{summary.created}</div>
                  <div className="text-sm text-gray-600">Created</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">{summary.existing}</div>
                  <div className="text-sm text-gray-600">Existing</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{summary.errors}</div>
                  <div className="text-sm text-gray-600">Errors</div>
                </div>
              </div>
            )}

            {results.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold mb-3">Results:</h3>
                {results.map((result) => (
                  <div
                    key={result.teacher_id}
                    className="flex items-center justify-between p-3 bg-white border rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="font-medium">{result.full_name_ar}</div>
                      <div className="text-sm text-gray-600" dir="ltr">{result.email}</div>
                      {result.token && (
                        <div className="text-xs text-gray-400 font-mono mt-1" dir="ltr">
                          {result.token.substring(0, 20)}...
                        </div>
                      )}
                    </div>
                    <div className="ml-4">
                      {result.status === 'created' && (
                        <div className="flex items-center gap-2 text-green-600">
                          <CheckCircle2 size={20} />
                          <span className="text-sm">Created</span>
                        </div>
                      )}
                      {result.status === 'existing' && (
                        <div className="flex items-center gap-2 text-yellow-600">
                          <AlertCircle size={20} />
                          <span className="text-sm">Existing</span>
                        </div>
                      )}
                      {result.status === 'error' && (
                        <div className="flex items-center gap-2 text-red-600">
                          <XCircle size={20} />
                          <span className="text-sm">Error</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
