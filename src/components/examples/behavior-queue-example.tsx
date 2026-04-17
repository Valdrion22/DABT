/**
 * Example: Behavior Queue Component
 * Shows real-time updates with clean API
 */

'use client';

import { useIncidentQueue } from '@/lib/data';
import { updateIncidentStatus } from '@/lib/mutations';
import { useState } from 'react';

export function BehaviorQueueExample() {
  const [statusFilter, setStatusFilter] = useState(['requested', 'on_the_way']);
  
  // Auto-refetches every 30 seconds
  const { data: incidents, isLoading } = useIncidentQueue(statusFilter);
  
  async function handleStatusChange(incidentId: string, newStatus: string) {
    const result = await updateIncidentStatus(incidentId, newStatus);
    if (result.success) {
      // React Query automatically refetches
      console.log('Status updated!');
    }
  }
  
  if (isLoading) return <div>Loading queue...</div>;
  
  return (
    <div>
      <h2>Incident Queue ({incidents?.length || 0})</h2>
      
      <div>
        <button onClick={() => setStatusFilter(['requested'])}>
          Requested Only
        </button>
        <button onClick={() => setStatusFilter(['in_review'])}>
          In Review
        </button>
      </div>
      
      <ul>
        {incidents?.map(incident => (
          <li key={incident.id}>
            <strong>{incident.student_name_ar}</strong>
            <span> - {incident.status}</span>
            <button onClick={() => handleStatusChange(incident.id, 'in_review')}>
              Start Review
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
