'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { issueStudentCard, reissueStudentCard, getStudentCards } from '@/features/student-cards/student-card.service.server';
import { Loader2, Printer, CreditCard } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface Student {
  id: number;
  full_name_ar: string | null;
  full_name_en: string | null;
  grade: number | string | null;
  section: string | null;
}

interface StudentCard {
  id: string | number;
  created_at: string;
  status: string;
  qr_credentials?: {
    qr_payload?: string;
  } | null;
}

export default function CardsManagementPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [cards, setCards] = useState<StudentCard[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (search.trim()) {
      const delay = setTimeout(async () => {
        setLoading(true);
        const supabase = createClient();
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

  const loadCards = async (studentId: number) => {
    setLoading(true);
    const data = await getStudentCards(studentId);
    setCards(data);
    setLoading(false);
  };

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    loadCards(student.id);
  };

  const handleIssue = async () => {
    if (!selectedStudent) return;
    setLoading(true);
    await issueStudentCard(selectedStudent.id);
    await loadCards(selectedStudent.id);
    setLoading(false);
  };

  const handleReissue = async () => {
    if (!selectedStudent) return;
    if (!confirm('Are you sure? This will revoke the old card.')) return;
    setLoading(true);
    await reissueStudentCard(selectedStudent.id);
    await loadCards(selectedStudent.id);
    setLoading(false);
  };

  const activeCard = cards.find((c) => c.status === 'active');

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Student Cards Management</h1>
      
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
                onClick={() => handleSelectStudent(s)}
                className="p-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
              >
                {s.full_name_ar || s.full_name_en} - Grade {s.grade} Section {s.section}
              </li>
            ))}
          </ul>
        )}
      </div>

      {selectedStudent && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-bold mb-4">Student Details</h2>
            <p><strong>Name:</strong> {selectedStudent.full_name_ar}</p>
            <p><strong>Class:</strong> {selectedStudent.grade} / {selectedStudent.section}</p>
            
            <div className="mt-6 flex space-x-3">
              {!activeCard ? (
                <button onClick={handleIssue} disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center">
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Generate Card
                </button>
              ) : (
                <>
                  <button onClick={handleReissue} disabled={loading} className="px-4 py-2 bg-orange-600 text-white rounded-lg flex items-center">
                    {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Reissue Card
                  </button>
                  <button onClick={() => window.print()} className="px-4 py-2 bg-gray-100 text-gray-800 rounded-lg flex items-center">
                    <Printer className="w-4 h-4 mr-2" />
                    Print
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-bold mb-4">Active Card Preview</h2>
            {activeCard ? (
              <div className="border rounded-xl p-6 flex flex-col items-center justify-center space-y-4 bg-gray-50 dark:bg-gray-900 print:bg-white print:border-none print:shadow-none">
                <div className="text-center">
                  <p className="font-bold text-lg">{selectedStudent.full_name_ar}</p>
                  <p className="text-sm text-gray-500">Grade {selectedStudent.grade} - Section {selectedStudent.section}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <QRCodeSVG value={activeCard.qr_credentials?.qr_payload || ''} size={150} level="H" />
                </div>
                <p className="text-xs text-gray-400">بطاقة طالب / Student Card</p>
                <p className="text-[10px] text-gray-300">by DABT</p>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-12 flex flex-col items-center">
                <CreditCard className="w-12 h-12 mb-3 opacity-20" />
                <p>No active card.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {cards.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-bold mb-4">Card History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b dark:border-gray-700">
                  <th className="pb-2">Date</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Payload Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-gray-700">
                {cards.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2">{new Date(c.created_at).toLocaleDateString()}</td>
                    <td className="py-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${c.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-2 font-mono text-xs text-gray-500 truncate max-w-[200px]">
                      {c.qr_credentials?.qr_payload}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
