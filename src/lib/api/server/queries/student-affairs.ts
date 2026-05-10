import { createClient } from '@/lib/supabase/server';

export type StudentAffairsRole = 'student_affairs' | 'principal' | 'admin';

export const STUDENT_AFFAIRS_ROLES: StudentAffairsRole[] = [
  'student_affairs',
  'principal',
  'admin',
];

export interface AuthorizedUser {
  userId: string;
  schoolId: string;
  role: string;
}

/**
 * Resolve current user + school + role. Returns null if unauthenticated.
 */
export async function getCurrentUserContext(): Promise<AuthorizedUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role')
    .eq('auth_user_id', user.id)
    .single();

  if (!userData) return null;
  return { userId: user.id, schoolId: userData.school_id, role: userData.role };
}

/**
 * Require a role from STUDENT_AFFAIRS_ROLES. Throws otherwise.
 */
export async function requireStudentAffairsAccess(): Promise<AuthorizedUser> {
  const ctx = await getCurrentUserContext();
  if (!ctx) throw new Error('UNAUTHORIZED');
  if (!STUDENT_AFFAIRS_ROLES.includes(ctx.role as StudentAffairsRole)) {
    throw new Error('FORBIDDEN');
  }
  return ctx;
}

/* -------------------------------------------------------------- */
/*  Students                                                       */
/* -------------------------------------------------------------- */

export interface StudentLite {
  id: number;
  full_name_ar: string;
  full_name_en: string | null;
  grade: string;
  section: string;
  card_token: string | null;
  card_issued_at: string | null;
  student_id_number: string | null;
  is_active: boolean | null;
}

export interface StudentSearchOpts {
  search?: string;
  grade?: string;
  section?: string;
  classId?: string;
  /**
   * Restrict to classes this teacher owns. Pass user.id (UUID).
   */
  teacherUserId?: string;
}

export async function getStudentsForSchool(
  schoolId: string,
  opts: StudentSearchOpts = {}
): Promise<StudentLite[]> {
  const supabase = await createClient();

  let classIds: string[] | null = null;
  if (opts.teacherUserId) {
    const { data: classes } = await supabase
      .from('classes')
      .select('id')
      .eq('school_id', schoolId)
      .eq('started_by', opts.teacherUserId)
      .eq('is_active', true);

    classIds = classes?.map((c) => c.id) ?? [];
    if (classIds.length === 0) return [];
  }

  let query = supabase
    .from('students')
    .select(
      'id, full_name_ar, full_name_en, grade, section, card_token, card_issued_at, student_id_number, is_active'
    )
    .eq('school_id', schoolId)
    .eq('is_active', true);

  if (classIds && classIds.length) {
    // Filter by grade+section matching classes
    const gradesSections = await supabase
      .from('classes')
      .select('grade, section')
      .in('id', classIds);
    
    if (gradesSections.data && gradesSections.data.length > 0) {
      const filters = gradesSections.data.map(c => `grade.eq.${c.grade},section.eq.${c.section}`).join(',');
      query = query.or(filters);
    }
  }
  if (opts.classId) {
    // Get grade+section for this class
    const { data: classData } = await supabase
      .from('classes')
      .select('grade, section')
      .eq('id', opts.classId)
      .single();
    
    if (classData) {
      query = query.eq('grade', String(classData.grade)).eq('section', String(classData.section));
    }
  }
  if (opts.grade) query = query.eq('grade', opts.grade);
  if (opts.section) query = query.eq('section', opts.section);
  if (opts.search) {
    const s = opts.search;
    query = query.or(
      `full_name_ar.ilike.%${s}%,full_name_en.ilike.%${s}%,student_id_number.ilike.%${s}%`
    );
  }

  query = query.order('full_name_ar', { ascending: true });
  const { data, error } = await query;
  if (error) {
    console.error('getStudentsForSchool error', error);
    return [];
  }
  return (data as unknown as StudentLite[]) ?? [];
}

/**
 * Role-aware student fetch: teacher → only own classes; principal/student_affairs/admin → school-wide.
 */
export async function getStudentsForRole(
  user: AuthorizedUser,
  opts: StudentSearchOpts = {}
): Promise<StudentLite[]> {
  if (user.role === 'teacher' || user.role === 'yard_supervisor') {
    return getStudentsForSchool(user.schoolId, {
      ...opts,
      teacherUserId: user.userId,
    });
  }
  return getStudentsForSchool(user.schoolId, opts);
}

/* -------------------------------------------------------------- */
/*  Health Cards                                                   */
/* -------------------------------------------------------------- */

export interface HealthCardRow {
  id: string;
  student_id: number;
  school_id: string;
  template_key: string | null;
  condition_type: string;
  condition_details: string | null;
  duration_type: string | null;
  valid_from: string | null;
  expires_at: string | null;
  allow_early_dismissal: boolean | null;
  allow_assembly_entry: boolean | null;
  allow_recess_entry: boolean | null;
  extra_time_minutes: number | null;
  min_exit_duration_minutes: number | null;
  max_exits_per_day: number | null;
  requires_scan_return: boolean | null;
  visibility_level: string | null;
  notes: string | null;
  is_active: boolean | null;
  issued_at: string | null;
  issued_by: string | null;
  created_at: string | null;
}

export async function getHealthCardsForStudent(
  schoolId: string,
  studentId: number,
  activeOnly = false
): Promise<HealthCardRow[]> {
  const supabase = await createClient();
  let query = supabase
    .from('health_cards')
    .select('*')
    .eq('school_id', schoolId)
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });

  if (activeOnly) query = query.eq('is_active', true);

  const { data, error } = await query;
  if (error) {
    console.error('getHealthCardsForStudent error', error);
    return [];
  }
  return (data ?? []) as HealthCardRow[];
}

export interface HealthCardTemplateRow {
  id: string;
  template_key: string;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  card_type: string;
  icon: string | null;
  color: string | null;
  allow_early_dismissal: boolean | null;
  allow_assembly_entry: boolean | null;
  allow_recess_entry: boolean | null;
  extra_time_minutes: number | null;
  min_exit_duration_minutes: number | null;
  requires_scan_return: boolean | null;
  sort_order: number | null;
}

export async function getHealthCardTemplates(): Promise<HealthCardTemplateRow[]> {
  return [
    {
      id: 'general-health-card',
      template_key: 'general',
      name_ar: 'بطاقة صحية',
      name_en: 'Health card',
      description_ar: null,
      description_en: null,
      card_type: 'general',
      icon: null,
      color: null,
      allow_early_dismissal: false,
      allow_assembly_entry: false,
      allow_recess_entry: false,
      extra_time_minutes: 0,
      min_exit_duration_minutes: null,
      requires_scan_return: null,
      sort_order: 1,
    },
  ];
}

/* -------------------------------------------------------------- */
/*  Active Exits                                                   */
/* -------------------------------------------------------------- */

export interface ActiveExitRow {
  id: string;
  status: string;
  requested_at: string;
  expected_return_at: string;
  health_card_applied: boolean | null;
  delay_minutes: number;
  is_overdue: boolean;
  students: {
    id: number;
    full_name_ar: string;
    full_name_en: string | null;
    grade: string;
    section: string;
  };
  requested_by_user: {
    full_name_en: string | null;
    full_name_ar: string;
  } | null;
  destination: {
    name_en: string | null;
    name_ar: string;
  } | null;
}

export async function getActiveExits(schoolId: string): Promise<ActiveExitRow[]> {
  const supabase = await createClient();
  const { data, error } = await (supabase
    .from('exit_requests')
    .select(
      `*,
       students!inner(id, full_name_ar, full_name_en, grade, section),
       requested_by_user:users!exit_requests_requested_by_fkey(full_name_en, full_name_ar),
       destination:exit_destinations!exit_requests_destination_id_fkey(name_en, name_ar)`
    )
    .eq('school_id', schoolId)
    .in('status', ['approved', 'overdue'])
    .order('requested_at', { ascending: false }) as any);

  if (error) {
    console.error('getActiveExits error', error);
    return [];
  }
  const now = Date.now();
  return (data ?? []).map((exit: any) => {
    const expected = new Date(exit.expected_return_at).getTime();
    const delay = Math.max(0, Math.floor((now - expected) / 60000));
    return { ...exit, delay_minutes: delay, is_overdue: delay > 0 };
  });
}

/* -------------------------------------------------------------- */
/*  School info                                                    */
/* -------------------------------------------------------------- */

export interface SchoolInfo {
  name_ar: string;
  name_en: string;
  logo_url: string | null;
}

export async function getSchoolInfo(schoolId: string): Promise<SchoolInfo> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('schools')
    .select('name_ar, name_en, logo_url')
    .eq('id', schoolId)
    .single();
  return (
    (data as SchoolInfo) ?? { name_ar: 'المدرسة', name_en: 'School', logo_url: null }
  );
}

/* -------------------------------------------------------------- */
/*  Card statistics                                                */
/* -------------------------------------------------------------- */

export interface CardsStats {
  totalStudents: number;
  cardsPrinted: number;
  pending: number;
  printRate: number;
}

export async function getCardsStats(schoolId: string): Promise<CardsStats> {
  const supabase = await createClient();
  const [{ count: total }, { count: printed }] = await Promise.all([
    supabase
      .from('students')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('is_active', true),
    supabase
      .from('students')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .not('card_token', 'is', null),
  ]);

  const totalStudents = total ?? 0;
  const cardsPrinted = printed ?? 0;
  return {
    totalStudents,
    cardsPrinted,
    pending: Math.max(0, totalStudents - cardsPrinted),
    printRate:
      totalStudents > 0 ? Math.round((cardsPrinted / totalStudents) * 100) : 0,
  };
}
