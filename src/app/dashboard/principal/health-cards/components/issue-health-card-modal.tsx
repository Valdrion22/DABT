'use client';

import { useState, useEffect } from 'react';
import { X, Search, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMutation } from '@tanstack/react-query';

interface IssueHealthCardModalProps {
  schoolId: string;
  healthCard?: any;
  onClose: () => void;
  onSuccess: () => void;
}

export function IssueHealthCardModal({ 
  schoolId, 
  healthCard, 
  onClose, 
  onSuccess 
}: IssueHealthCardModalProps) {
  const isEdit = !!healthCard;

  // Form state
  const [studentId, setStudentId] = useState(healthCard?.student_id || '');
  const [conditionType, setConditionType] = useState(healthCard?.condition_type || 'diabetes');
  const [conditionDetails, setConditionDetails] = useState(healthCard?.condition_details || '');
  
  // Privileges
  const [earlyDismissalEnabled, setEarlyDismissalEnabled] = useState(healthCard?.early_dismissal_enabled || false);
  const [earlyDismissalMinutes, setEarlyDismissalMinutes] = useState(healthCard?.early_dismissal_minutes_before || 15);
  const [assemblyQueuePriority, setAssemblyQueuePriority] = useState(healthCard?.assembly_queue_priority || false);
  const [assemblyQueuePosition, setAssemblyQueuePosition] = useState(healthCard?.assembly_queue_position || 'second_row');
  const [lastPeriodBathroom, setLastPeriodBathroom] = useState(healthCard?.last_period_bathroom_enabled || false);
  
  // Exit rules
  const [defaultDurationOverride, setDefaultDurationOverride] = useState(healthCard?.default_exit_duration_override || '');
  const [securityFloor, setSecurityFloor] = useState(healthCard?.exit_duration_security_floor || '');
  const [maxExitsPerDay, setMaxExitsPerDay] = useState(healthCard?.max_exits_per_day || '');
  const [requiresScanReturn, setRequiresScanReturn] = useState(healthCard?.requires_scan_return ?? true);
  
  // Dates
  const [expiresAt, setExpiresAt] = useState(
    healthCard?.expires_at ? new Date(healthCard.expires_at).toISOString().split('T')[0] : ''
  );
  const [notes, setNotes] = useState(healthCard?.notes || '');

  // Student search
  const [studentSearch, setStudentSearch] = useState('');
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  // Load students
  useEffect(() => {
    if (!isEdit) {
      fetch(`/api/principal/students?schoolId=${schoolId}`)
        .then(res => res.json())
        .then(data => setStudents(data.students || []))
        .catch(console.error);
    }
  }, [schoolId, isEdit]);

  // Filter students
  const filteredStudents = students.filter(s => {
    if (!studentSearch) return true;
    const query = studentSearch.toLowerCase();
    return (
      s.full_name_en?.toLowerCase().includes(query) ||
      s.full_name_ar?.includes(query) ||
      s.student_id_number?.toLowerCase().includes(query)
    );
  });

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      const url = isEdit 
        ? `/api/principal/health-cards/${healthCard.id}`
        : '/api/principal/health-cards';
      
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to save health card');
      }
      
      return res.json();
    },
    onSuccess: () => {
      onSuccess();
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const data = {
      student_id: isEdit ? studentId : selectedStudent?.id,
      school_id: schoolId,
      condition_type: conditionType,
      condition_details: conditionDetails,
      
      // Privileges
      early_dismissal_enabled: earlyDismissalEnabled,
      early_dismissal_minutes_before: earlyDismissalEnabled ? parseInt(earlyDismissalMinutes as any) : 0,
      assembly_queue_priority: assemblyQueuePriority,
      assembly_queue_position: assemblyQueuePriority ? assemblyQueuePosition : 'second_row',
      last_period_bathroom_enabled: lastPeriodBathroom,
      
      // Exit rules
      default_exit_duration_override: defaultDurationOverride ? parseInt(defaultDurationOverride as any) : null,
      exit_duration_security_floor: securityFloor ? parseInt(securityFloor as any) : null,
      max_exits_per_day: maxExitsPerDay ? parseInt(maxExitsPerDay as any) : null,
      requires_scan_return: requiresScanReturn,
      
      // Dates
      expires_at: expiresAt || null,
      notes: notes,
      is_active: true
    };
    
    await submitMutation.mutateAsync(data);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <Heart className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {isEdit ? 'Edit Health Card' : 'Issue Health Card'}
              </h2>
              <p className="text-sm text-gray-500">
                {isEdit ? 'Update health card privileges' : 'Create new health card for student'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Student Selection (only for new cards) */}
          {!isEdit && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Student *
              </label>
              <div className="relative mb-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name or ID..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {selectedStudent ? (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{selectedStudent.full_name_en}</p>
                    <p className="text-sm text-gray-600">
                      {selectedStudent.full_name_ar} • Grade {selectedStudent.grade}-{selectedStudent.section}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedStudent(null)}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
                  {filteredStudents.slice(0, 10).map((student) => (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => setSelectedStudent(student)}
                      className="w-full p-3 text-left hover:bg-gray-50 transition-colors"
                    >
                      <p className="font-medium text-gray-900">{student.full_name_en}</p>
                      <p className="text-sm text-gray-600">
                        {student.full_name_ar} • Grade {student.grade}-{student.section}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Condition */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Condition Type *
              </label>
              <select
                value={conditionType}
                onChange={(e) => setConditionType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="diabetes">Diabetes</option>
                <option value="asthma">Asthma</option>
                <option value="stomach_issues">Stomach Issues</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expires At
              </label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Condition Details
            </label>
            <textarea
              value={conditionDetails}
              onChange={(e) => setConditionDetails(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Additional details about the condition..."
            />
          </div>

          {/* Privileges */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="font-semibold text-gray-900 mb-4">Privileges</h3>
            
            {/* Early Dismissal */}
            <div className="mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={earlyDismissalEnabled}
                  onChange={(e) => setEarlyDismissalEnabled(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="font-medium text-gray-700">Early Dismissal</span>
              </label>
              {earlyDismissalEnabled && (
                <div className="mt-2 ml-6">
                  <label className="block text-sm text-gray-600 mb-1">Minutes before dismissal</label>
                  <input
                    type="number"
                    value={earlyDismissalMinutes}
                    onChange={(e) => setEarlyDismissalMinutes(e.target.value as any)}
                    min="0"
                    max="60"
                    className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>

            {/* Assembly Queue */}
            <div className="mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={assemblyQueuePriority}
                  onChange={(e) => setAssemblyQueuePriority(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="font-medium text-gray-700">Assembly Queue Priority</span>
              </label>
              {assemblyQueuePriority && (
                <div className="mt-2 ml-6 flex gap-2">
                  {['first_row', 'second_row', 'third_row'].map((pos) => (
                    <label key={pos} className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        name="queuePosition"
                        value={pos}
                        checked={assemblyQueuePosition === pos}
                        onChange={(e) => setAssemblyQueuePosition(e.target.value)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="text-sm text-gray-700">{pos.replace('_', ' ')}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Last Period Bathroom */}
            <div className="mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lastPeriodBathroom}
                  onChange={(e) => setLastPeriodBathroom(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="font-medium text-gray-700">Last Period Bathroom Access</span>
              </label>
            </div>
          </div>

          {/* Exit Rules */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="font-semibold text-gray-900 mb-4">Exit Rules</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Default Duration Override (min)
                </label>
                <input
                  type="number"
                  value={defaultDurationOverride}
                  onChange={(e) => setDefaultDurationOverride(e.target.value)}
                  min="0"
                  placeholder="e.g., 7"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">Raises minimum duration (e.g., bathroom 5→7 min)</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Security Floor (min)
                </label>
                <input
                  type="number"
                  value={securityFloor}
                  onChange={(e) => setSecurityFloor(e.target.value)}
                  min="0"
                  placeholder="e.g., 7"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">Cannot reduce below this value</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Exits Per Day
                </label>
                <input
                  type="number"
                  value={maxExitsPerDay}
                  onChange={(e) => setMaxExitsPerDay(e.target.value)}
                  min="0"
                  placeholder="Leave empty for unlimited"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  QR Scan Return
                </label>
                <select
                  value={requiresScanReturn ? 'true' : 'false'}
                  onChange={(e) => setRequiresScanReturn(e.target.value === 'true')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="true">Required</option>
                  <option value="false">Not Required</option>
                </select>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Additional notes or instructions..."
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitMutation.isPending || (!isEdit && !selectedStudent)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {submitMutation.isPending ? 'Saving...' : isEdit ? 'Update Card' : 'Issue Card'}
            </Button>
          </div>

          {submitMutation.isError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {(submitMutation.error as Error).message}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
