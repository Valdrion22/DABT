'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { issueHealthCard } from '@/features/health-cards/health-card.service.server';
import { Loader2, Plus, Check } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function HealthCardsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    cardType: 'permanent',
    bathroomAnytime: false,
    allowMultipleExitsWithoutMisuseReport: false,
    earlyBuildingEntry: false,
    publicOperationalNote: ''
  });
  const [result, setResult] = useState<any>(null);

  const supabase = createClient();

  useEffect(() => {
    if (search.length > 2) {
      const delay = setTimeout(async () => {
        setLoading(true);
        const { data } = await supabase
          .from('students')
          .select('id, full_name_ar, full_name_en, grade, section')
          .or(`full_name_ar.ilike.%${search}%,full_name_en.ilike.%${search}%`)
          .limit(10);
        setStudents(data || []);
        setLoading(false);
      }, 300);
      return () => clearTimeout(delay);
    } else {
      setStudents([]);
    }
  }, [search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    setLoading(true);
    try {
      const res = await issueHealthCard({
        studentId: selectedStudent.id,
        cardType: form.cardType as any,
        privileges: {
          bathroomAnytime: form.bathroomAnytime,
          allowMultipleExitsWithoutMisuseReport: form.allowMultipleExitsWithoutMisuseReport,
          earlyBuildingEntry: form.earlyBuildingEntry,
          teacherOperationalNote: form.publicOperationalNote
        },
        publicOperationalNote: form.publicOperationalNote
      });
      setResult(res);
    } catch (err) {
      alert('Error creating health card');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Health Cards Management</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Search Student</label>
            <input 
              type="text" 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name..."
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent"
            />
            
            {students.length > 0 && (
              <ul className="mt-2 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden divide-y divide-gray-100 dark:divide-gray-700">
                {students.map(s => (
                  <li 
                    key={s.id} 
                    onClick={() => { setSelectedStudent(s); setResult(null); }}
                    className="p-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                  >
                    {s.full_name_ar || s.full_name_en} - Grade {s.grade} Section {s.section}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {selectedStudent && (
            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
              <h2 className="text-lg font-bold">Configure Privileges</h2>
              <p className="text-sm text-gray-500 mb-4">For: {selectedStudent.full_name_ar}</p>

              <div>
                <label className="block text-sm font-medium mb-1">Card Type</label>
                <select 
                  value={form.cardType}
                  onChange={e => setForm({...form, cardType: e.target.value})}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent"
                >
                  <option value="permanent">Permanent</option>
                  <option value="annual">Annual</option>
                  <option value="temporary">Temporary</option>
                </select>
              </div>

              <div className="space-y-2 pt-2">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={form.bathroomAnytime} onChange={e => setForm({...form, bathroomAnytime: e.target.checked})} className="rounded border-gray-300 text-blue-600" />
                  <span>Bathroom Anytime</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={form.allowMultipleExitsWithoutMisuseReport} onChange={e => setForm({...form, allowMultipleExitsWithoutMisuseReport: e.target.checked})} className="rounded border-gray-300 text-blue-600" />
                  <span>Allow Multiple Exits</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={form.earlyBuildingEntry} onChange={e => setForm({...form, earlyBuildingEntry: e.target.checked})} className="rounded border-gray-300 text-blue-600" />
                  <span>Early Building Entry</span>
                </label>
              </div>

              <div className="pt-2">
                <label className="block text-sm font-medium mb-1">Operational Note (Visible to Teachers)</label>
                <textarea 
                  value={form.publicOperationalNote}
                  onChange={e => setForm({...form, publicOperationalNote: e.target.value})}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent"
                  rows={3}
                  placeholder="e.g. Needs frequent water breaks"
                />
              </div>

              <button type="submit" disabled={loading} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center justify-center">
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5 mr-2" />}
                Generate Health Card
              </button>
            </form>
          )}
        </div>

        <div>
          {result && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 text-center animate-in fade-in zoom-in">
              <Check className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2">Health Card Generated</h2>
              <p className="text-sm text-gray-500 mb-6">The old health card (if any) has been revoked.</p>

              <div className="border rounded-xl p-6 bg-gray-50 dark:bg-gray-900 inline-block text-left mb-6">
                <div className="text-center mb-4">
                  <p className="font-bold">{selectedStudent.full_name_ar}</p>
                  <p className="text-sm text-blue-600 font-medium">بطاقة صحية / Health Card</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm mx-auto w-fit mb-4">
                  <QRCodeSVG value={result.credential.qr_payload} size={150} level="H" />
                </div>
                <div className="text-xs space-y-1 text-gray-600 dark:text-gray-400">
                  <p>Type: {result.card.card_type}</p>
                  <p>Bathroom: {result.card.privileges.bathroomAnytime ? 'Yes' : 'No'}</p>
                  <p>Multiple Exits: {result.card.privileges.allowMultipleExitsWithoutMisuseReport ? 'Yes' : 'No'}</p>
                  {result.card.public_operational_note && (
                    <p className="mt-2 text-blue-600 font-medium">{result.card.public_operational_note}</p>
                  )}
                </div>
              </div>

              <button onClick={() => window.print()} className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-medium">
                Print Card
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
