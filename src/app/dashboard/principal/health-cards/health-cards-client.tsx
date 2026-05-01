'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit, Trash2, Heart, Clock, Users, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IssueHealthCardModal } from './components/issue-health-card-modal';
import { HealthCardListItem } from './components/health-card-list-item';
import { useUnifiedRealtime } from '@/lib/realtime/unified-realtime';

interface HealthCardsClientProps {
  schoolId: string;
  userId: string;
}

export function HealthCardsClient({ schoolId, userId }: HealthCardsClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [selectedHealthCard, setSelectedHealthCard] = useState<any>(null);
  const queryClient = useQueryClient();

  useUnifiedRealtime({ schoolId, userId, role: 'principal' });

  // Fetch health cards
  const { data: healthCards, isLoading } = useQuery({
    queryKey: ['health-cards', schoolId],
    queryFn: async () => {
      const res = await fetch(`/api/principal/health-cards?schoolId=${schoolId}`);
      if (!res.ok) throw new Error('Failed to fetch health cards');
      const data = await res.json();
      return data.healthCards;
    }
  });

  // Delete health card mutation
  const deleteMutation = useMutation({
    mutationFn: async (healthCardId: string) => {
      const res = await fetch(`/api/principal/health-cards/${healthCardId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete health card');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-cards', schoolId] });
    }
  });

  // Filter health cards
  const filteredHealthCards = healthCards?.filter((card: any) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      card.students?.full_name_en?.toLowerCase().includes(query) ||
      card.students?.full_name_ar?.includes(query) ||
      card.condition_type?.toLowerCase().includes(query)
    );
  });

  // Stats
  const activeCards = healthCards?.filter((c: any) => c.is_active).length || 0;
  const earlyDismissalCards = healthCards?.filter((c: any) => c.early_dismissal_enabled).length || 0;
  const assemblyPriorityCards = healthCards?.filter((c: any) => c.assembly_queue_priority).length || 0;

  const handleEdit = (card: any) => {
    setSelectedHealthCard(card);
    setIsIssueModalOpen(true);
  };

  const handleDelete = async (cardId: string) => {
    if (confirm('Are you sure you want to delete this health card?')) {
      await deleteMutation.mutateAsync(cardId);
    }
  };

  const handleCloseModal = () => {
    setIsIssueModalOpen(false);
    setSelectedHealthCard(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Health Cards</h1>
          <p className="text-gray-600">Manage student health cards and privileges</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Heart className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Cards</p>
                <p className="text-2xl font-bold text-gray-900">{activeCards}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Early Dismissal</p>
                <p className="text-2xl font-bold text-gray-900">{earlyDismissalCards}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Assembly Priority</p>
                <p className="text-2xl font-bold text-gray-900">{assemblyPriorityCards}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Cards</p>
                <p className="text-2xl font-bold text-gray-900">{healthCards?.length || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by student name or condition..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <Button
              onClick={() => setIsIssueModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Issue Health Card
            </Button>
          </div>
        </div>

        {/* Health Cards List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          {isLoading ? (
            <div className="p-8 text-center text-gray-500">Loading health cards...</div>
          ) : filteredHealthCards?.length === 0 ? (
            <div className="p-8 text-center">
              <Heart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No health cards found</p>
              <Button
                onClick={() => setIsIssueModalOpen(true)}
                variant="outline"
                className="mt-4"
              >
                Issue First Health Card
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredHealthCards?.map((card: any) => (
                <HealthCardListItem
                  key={card.id}
                  healthCard={card}
                  onEdit={() => handleEdit(card)}
                  onDelete={() => handleDelete(card.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Issue/Edit Modal */}
      {isIssueModalOpen && (
        <IssueHealthCardModal
          schoolId={schoolId}
          healthCard={selectedHealthCard}
          onClose={handleCloseModal}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['health-cards', schoolId] });
            handleCloseModal();
          }}
        />
      )}
    </div>
  );
}
