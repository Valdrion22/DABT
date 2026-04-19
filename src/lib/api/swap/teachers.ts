/**
 * Teacher Service
 * Handles teacher-related queries for lesson swaps
 * @server-only
 */

'use server';

import { createClient } from '@/lib/supabase/server';
import type { Teacher } from './types';

export async function getTeachers(excludeTeacherId?: number): Promise<Teacher[]> {
  const supabase = await createClient();

  try {
    let query = supabase
      .from('teachers')
      .select(`
        id,
        person_id,
        people!inner(
          name_ar,
          name_en
        )
      `)
      .eq('is_active', true);

    if (excludeTeacherId) {
      query = query.neq('id', excludeTeacherId);
    }

    const { data, error } = await query;

    if (error) throw error;

    return (data || []).map((teacher: any) => ({
      id: teacher.id,
      name: teacher.people?.name_ar || teacher.people?.name_en || 'Unknown Teacher'
    }));
  } catch (error) {
    console.error('Error fetching teachers:', error);
    return [];
  }
}
