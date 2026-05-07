/**
 * POST /api/student-affairs/generate-cards
 * Generate or reissue student cards
 * 
 * Creates student_cards records with DABT:CARD:{card_id} format
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface GenerateCardsRequest {
  studentIds: number[];
  reissue?: boolean; // If true, revoke old cards and create new ones
}

interface GenerateCardsResponse {
  success: boolean;
  cards?: Array<{
    studentId: number;
    cardId: string;
    cardNumber: string;
    qrData: string;
  }>;
  error?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse<GenerateCardsResponse>> {
  try {
    const supabase = await createClient();
    
    // Auth check
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized'
      }, { status: 401 });
    }

    // Get user data
    const { data: userData, error: userError } = await supabase
      .from('profiles')
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (userError || !userData) {
      return NextResponse.json({
        success: false,
        error: 'User data not found'
      }, { status: 403 });
    }

    // Check role
    if (!['student_affairs', 'principal', 'admin'].includes(userData.role)) {
      return NextResponse.json({
        success: false,
        error: 'Insufficient permissions'
      }, { status: 403 });
    }

    const schoolId = userData.school_id;

    // Parse request
    const body: GenerateCardsRequest = await request.json();
    const { studentIds, reissue = false } = body;

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'No students selected'
      }, { status: 400 });
    }

    // Validate students belong to school
    const { data: students, error: studentsError } = await supabase
      .from('students')
      .select('id, full_name_ar, full_name_en, grade, section')
      .eq('school_id', schoolId)
      .in('id', studentIds)
      .eq('is_active', true)
      .eq('is_deleted', false);

    if (studentsError || !students || students.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'No valid students found'
      }, { status: 404 });
    }

    const cards: Array<{
      studentId: number;
      cardId: string;
      cardNumber: string;
      qrData: string;
    }> = [];

    const currentYear = new Date().getFullYear();

    // Process each student
    for (const student of students) {
      try {
        let cardId: string;
        let cardNumber: string;

        if (reissue) {
          // Revoke existing active cards
          await supabase
            .from('student_cards')
            .update({
              status: 'revoked',
              revoked_at: new Date().toISOString(),
              revoked_by: user.id,
              revoke_reason: 'Reissued by Student Affairs'
            })
            .eq('student_id', student.id)
            .eq('school_id', schoolId)
            .eq('status', 'active');
        } else {
          // Check if active card exists
          const { data: existingCard } = await supabase
            .from('student_cards')
            .select('id, card_number')
            .eq('student_id', student.id)
            .eq('school_id', schoolId)
            .eq('status', 'active')
            .single();

          if (existingCard) {
            // Use existing card
            cards.push({
              studentId: student.id,
              cardId: existingCard.id,
              cardNumber: existingCard.card_number,
              qrData: `DABT:CARD:${existingCard.id}`
            });
            continue;
          }
        }

        // Generate card number
        const { data: countData } = await supabase
          .from('student_cards')
          .select('id', { count: 'exact', head: true })
          .eq('school_id', schoolId);

        const count = (countData as any)?.count || 0;
        cardNumber = `SC-${currentYear}-${String(count + 1).padStart(3, '0')}`;

        // Create new card
        const { data: newCard, error: cardError } = await supabase
          .from('student_cards')
          .insert({
            school_id: schoolId,
            student_id: student.id,
            card_number: cardNumber,
            status: 'active',
            issued_by: user.id,
            issued_at: new Date().toISOString()
          })
          .select('id, card_number')
          .single();

        if (cardError || !newCard) {
          console.error(`Failed to create card for student ${student.id}:`, cardError);
          continue;
        }

        cards.push({
          studentId: student.id,
          cardId: newCard.id,
          cardNumber: newCard.card_number,
          qrData: `DABT:CARD:${newCard.id}`
        });

      } catch (error) {


        console.error(`Error processing student ${student.id}:`, error);
      }
    }

    if (cards.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Failed to generate any cards'
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      cards
    });

  } catch (error) {


    console.error('Generate cards error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
}
