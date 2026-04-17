import { createClient } from '@/lib/supabase/client';

export interface Subject {
  ar: string;
  en: string;
}
export interface TeacherClass {
  id: number;
  nameAr: string;
  grade: number;
  section: string;
  studentCount: number;
  status: 'active' | 'inactive';
  isHomeroom: boolean;
  color: string;
}
export interface BehaviorCategory {
  id: number;
  nameAr: string;
  nameEn: string;
  severity: 'low' | 'medium' | 'high';
  isCustom: boolean;
}
export interface SchoolDestination {
  id: string;
  nameAr: string;
  nameEn: string;
  duration: number;
  icon: string;
  isCustom: boolean;
}

// Singleton client instance
const supabase = createClient();
const db: any = supabase;

export const settingsService = {
  async getSubjects(): Promise<Subject[]> {
    const { data, error } = await db.from('subjects').select('name_ar, name_en').order('name_ar');
    if (error) throw error;
    return (data || []).map((s: any) => ({ ar: s.name_ar, en: s.name_en }));
  },
  async getTeacherClasses(): Promise<TeacherClass[]> {
    const { data, error } = await db.from('classes').select('*').order('grade');
    if (error) throw error;
    return (data || []).map((c: any) => ({
      id: c.id,
      nameAr: c.name_ar || `${c.grade}-${c.section}`,
      grade: c.grade,
      section: c.section,
      studentCount: c.student_count || 0,
      status: c.active ? 'active' : 'inactive',
      isHomeroom: !!c.is_homeroom,
      color: c.color || '#8B5CF6',
    }));
  },
  async saveDefaultSubject(_subject: string): Promise<void> {},
  async getBehaviorCategories(): Promise<BehaviorCategory[]> {
    // Note: There is no behavior_categories table in the schema
    // Behavior types are stored as enums and within behavior_incidents
    // Return empty array or predefined categories
    return [
      { id: 1, nameAr: 'تعطيل الصف', nameEn: 'Class Disruption', severity: 'high', isCustom: false },
      { id: 2, nameAr: 'التأخر', nameEn: 'Tardiness', severity: 'low', isCustom: false },
      { id: 3, nameAr: 'استخدام الهاتف', nameEn: 'Phone Use', severity: 'medium', isCustom: false },
      { id: 4, nameAr: 'مساعدة الآخرين', nameEn: 'Helping Others', severity: 'low', isCustom: false },
    ];
  },
  async addBehaviorCategory(_category: Omit<BehaviorCategory, 'id'>): Promise<BehaviorCategory> {
    // Note: There is no behavior_categories table in the schema
    throw new Error('Adding behavior categories is not supported - categories are predefined');
  },
  async deleteBehaviorCategory(_id: number): Promise<void> {
    // Note: There is no behavior_categories table in the schema
    throw new Error('Deleting behavior categories is not supported - categories are predefined');
  },
  async getSchoolDestinations(): Promise<SchoolDestination[]> {
    const { data, error } = await db.from('exit_destinations').select('*').order('name_ar');
    if (error) throw error;
    return (data || []).map((d: any) => ({
      id: d.id,
      nameAr: d.name_ar,
      nameEn: d.name_en,
      duration: d.default_duration_minutes || 10,
      icon: d.icon || 'map-pin',
      isCustom: !!d.is_custom,
    }));
  },
  async addCustomDestination(dest: Omit<SchoolDestination, 'id' | 'isCustom'>): Promise<SchoolDestination> {
    const { data, error } = await db
      .from('exit_destinations')
      .insert({
        name_ar: dest.nameAr,
        name_en: dest.nameEn,
        default_duration_minutes: dest.duration,
        icon: dest.icon,
        is_custom: true,
      })
      .select()
      .single();
    if (error) throw error;
    return {
      id: data.id,
      nameAr: data.name_ar,
      nameEn: data.name_en,
      duration: data.default_duration_minutes,
      icon: data.icon,
      isCustom: true,
    };
  },
  async updateCustomDestination(id: string, dest: Partial<SchoolDestination>): Promise<void> {
    const { error } = await db
      .from('exit_destinations')
      .update({
        name_ar: dest.nameAr,
        name_en: dest.nameEn,
        default_duration_minutes: dest.duration,
        icon: dest.icon,
      })
      .eq('id', id);
    if (error) throw error;
  },
  async deleteCustomDestination(id: string): Promise<void> {
    const { error } = await db.from('exit_destinations').delete().eq('id', id);
    if (error) throw error;
  },
};

export const EXIT_DESTINATION_ICONS = [
  'map-pin',
  'door-open',
  'person-standing',
  'file-text',
  'laptop',
  'microscope',
  'palette',
  'trophy',
  'music',
  'book',
];
