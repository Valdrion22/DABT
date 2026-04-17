/**
 * Behavior Queue - Production Example
 * 
 * PURPOSE: Real-time incident queue management for Student Affairs
 * - Shows all behavior incidents requiring attention
 * - Auto-refreshes every 30 seconds
 * - Allows status updates (requested → on_the_way → arrived → in_review → closed)
 * - Filters by status (pending, in review, closed)
 * 
 * FEATURES:
 * - Automatic caching (React Query)
 * - Real-time updates (polling)
 * - Optimistic UI updates
 * - Clean API integration
 */

'use client';

import { useState } from 'react';
import { useIncidentQueue } from '@/lib/data';
import { updateIncidentStatus } from '@/lib/mutations';
import { AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

// Use the exported type from data layer
import type { IncidentQueueItem } from '@/lib/data/behavior';

export function BehaviorQueueExample() {
  const [filter, setFilter] = useState<string[]>(['requested', 'on_the_way', 'arrived']);
  const queryClient = useQueryClient();
  
  // Auto-refetches every 30 seconds with proper typing
  const { data: incidents = [], isLoading } = useIncidentQueue(filter);
  
  async function handleStatusChange(incidentId: string, newStatus: string) {
    const result = await updateIncidentStatus(incidentId, newStatus);
    
    if (result.success) {
      // Automatically refetch the queue
      queryClient.invalidateQueries({ queryKey: ['incidents', 'queue'] });
    }
  }
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'requested': return 'bg-yellow-100 text-yellow-700';
      case 'on_the_way': return 'bg-blue-100 text-blue-700';
      case 'arrived': return 'bg-purple-100 text-purple-700';
      case 'in_review': return 'bg-orange-100 text-orange-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };
  
  const getSeverityIcon = (level: string) => {
    switch (level) {
      case 'level_3': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'level_2': return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      default: return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
    }
  };
  
  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Incident Queue</h1>
          <p className="text-slate-600">Real-time behavior incident management</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-violet-100 rounded-lg">
          <Clock className="w-5 h-5 text-violet-600" />
          <span className="font-bold text-violet-900">
            {incidents?.length || 0} Active
          </span>
        </div>
      </div>
      
      {/* Filters */}
      <div className="flex gap-2">
        <button
          onClick={() => setFilter(['requested', 'on_the_way', 'arrived'])}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter.includes('requested') 
              ? 'bg-violet-600 text-white' 
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setFilter(['in_review'])}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter.includes('in_review') 
              ? 'bg-violet-600 text-white' 
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          In Review
        </button>
        <button
          onClick={() => setFilter(['closed'])}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter.includes('closed') 
              ? 'bg-violet-600 text-white' 
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Closed
        </button>
      </div>
      
      {/* Queue */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin mx-auto" />
        </div>
      ) : incidents?.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-lg">
          <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">All Clear!</h3>
          <p className="text-slate-600">No incidents in this queue</p>
        </div>
      ) : (
        <div className="space-y-4">
          {incidents.map((incident) => (
            <div
              key={incident.id}
              className="p-6 bg-white border rounded-xl hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start gap-4">
                {/* Severity Icon */}
                <div className="flex-shrink-0">
                  {getSeverityIcon(incident.severity_level)}
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-lg">
                        {incident.student_name_ar || 'Unknown Student'}
                      </h3>
                      <p className="text-sm text-slate-600">
                        Grade {incident.student_grade || 'N/A'} • {incident.incident_type}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(incident.status)}`}>
                      {incident.status.replace('_', ' ')}
                    </span>
                  </div>
                  
                  <p className="text-slate-700 mb-4">{incident.description || incident.reason || 'No description'}</p>
                  
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                    <Clock className="w-4 h-4" />
                    <span>
                      Requested {new Date(incident.requested_at).toLocaleTimeString()}
                    </span>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex gap-2">
                    {incident.status === 'requested' && (
                      <button
                        onClick={() => handleStatusChange(incident.id, 'on_the_way')}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
                      >
                        On My Way
                      </button>
                    )}
                    {incident.status === 'on_the_way' && (
                      <button
                        onClick={() => handleStatusChange(incident.id, 'arrived')}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium"
                      >
                        Mark Arrived
                      </button>
                    )}
                    {incident.status === 'arrived' && (
                      <button
                        onClick={() => handleStatusChange(incident.id, 'in_review')}
                        className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-medium"
                      >
                        Start Review
                      </button>
                    )}
                    {incident.status === 'in_review' && (
                      <button
                        onClick={() => handleStatusChange(incident.id, 'closed')}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium"
                      >
                        Close Incident
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
