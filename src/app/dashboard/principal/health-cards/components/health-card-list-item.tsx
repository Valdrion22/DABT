'use client';

import { Edit, Trash2, Clock, Users, Droplet, AlertCircle, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HealthCardListItemProps {
  healthCard: any;
  onEdit: () => void;
  onDelete: () => void;
}

export function HealthCardListItem({ healthCard, onEdit, onDelete }: HealthCardListItemProps) {
  const student = healthCard.students;
  const isActive = healthCard.is_active;
  const isExpired = healthCard.expires_at && new Date(healthCard.expires_at) < new Date();

  // Privilege badges
  const privileges = [];
  if (healthCard.early_dismissal_enabled) {
    privileges.push({
      icon: Clock,
      label: `Early Dismissal (${healthCard.early_dismissal_minutes_before}min)`,
      color: 'blue'
    });
  }
  if (healthCard.assembly_queue_priority) {
    privileges.push({
      icon: Users,
      label: `Queue: ${healthCard.assembly_queue_position?.replace('_', ' ')}`,
      color: 'purple'
    });
  }
  if (healthCard.last_period_bathroom_enabled) {
    privileges.push({
      icon: Droplet,
      label: 'Last Period Bathroom',
      color: 'cyan'
    });
  }
  if (healthCard.default_exit_duration_override) {
    privileges.push({
      icon: Shield,
      label: `Duration Override: ${healthCard.default_exit_duration_override}min`,
      color: 'orange'
    });
  }

  const conditionColors: Record<string, string> = {
    diabetes: 'bg-red-100 text-red-700',
    asthma: 'bg-blue-100 text-blue-700',
    stomach_issues: 'bg-yellow-100 text-yellow-700',
    other: 'bg-gray-100 text-gray-700'
  };

  const conditionColor = conditionColors[healthCard.condition_type] || conditionColors.other;

  return (
    <div className="p-4 hover:bg-gray-50 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Student Info */}
          <div className="flex items-center gap-3 mb-2">
            <div>
              <h3 className="font-semibold text-gray-900">
                {student?.full_name_en || 'Unknown Student'}
              </h3>
              <p className="text-sm text-gray-500">
                {student?.full_name_ar} • Grade {student?.grade}-{student?.section}
              </p>
            </div>
            
            {/* Status Badge */}
            {!isActive ? (
              <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
                Inactive
              </span>
            ) : isExpired ? (
              <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-600 rounded-full">
                Expired
              </span>
            ) : (
              <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-600 rounded-full">
                Active
              </span>
            )}
          </div>

          {/* Condition */}
          <div className="flex items-center gap-2 mb-3">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${conditionColor}`}>
              {healthCard.condition_type?.replace('_', ' ')}
            </span>
            {healthCard.condition_details && (
              <span className="text-sm text-gray-600">
                {healthCard.condition_details}
              </span>
            )}
          </div>

          {/* Privileges */}
          {privileges.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {privileges.map((privilege, idx) => {
                const Icon = privilege.icon;
                const colorClasses = {
                  blue: 'bg-blue-50 text-blue-700 border-blue-200',
                  purple: 'bg-purple-50 text-purple-700 border-purple-200',
                  cyan: 'bg-cyan-50 text-cyan-700 border-cyan-200',
                  orange: 'bg-orange-50 text-orange-700 border-orange-200'
                };
                const colorClass = colorClasses[privilege.color as keyof typeof colorClasses];

                return (
                  <div
                    key={idx}
                    className={`flex items-center gap-1.5 px-2 py-1 text-xs font-medium rounded-lg border ${colorClass}`}
                  >
                    <Icon className="w-3 h-3" />
                    {privilege.label}
                  </div>
                );
              })}
            </div>
          )}

          {/* Exit Rules */}
          <div className="flex items-center gap-4 text-xs text-gray-500">
            {healthCard.max_exits_per_day && (
              <span>Max exits: {healthCard.max_exits_per_day}/day</span>
            )}
            {healthCard.min_exit_duration_minutes && (
              <span>Min duration: {healthCard.min_exit_duration_minutes}min</span>
            )}
            {healthCard.requires_scan_return !== null && (
              <span>
                {healthCard.requires_scan_return ? 'QR scan required' : 'No QR scan required'}
              </span>
            )}
          </div>

          {/* Dates */}
          <div className="flex items-center gap-4 text-xs text-gray-400 mt-2">
            {healthCard.issued_at && (
              <span>Issued: {new Date(healthCard.issued_at).toLocaleDateString()}</span>
            )}
            {healthCard.expires_at && (
              <span>Expires: {new Date(healthCard.expires_at).toLocaleDateString()}</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 ml-4">
          <Button
            onClick={onEdit}
            variant="outline"
            size="sm"
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            onClick={onDelete}
            variant="outline"
            size="sm"
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
