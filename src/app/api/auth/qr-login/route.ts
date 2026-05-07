import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { qrData } = await request.json();

    if (!qrData || typeof qrData !== 'string') {
      return NextResponse.json({ error: 'Invalid QR data' }, { status: 400 });
    }

    return NextResponse.json(
      {
        error: 'QR login is not enabled in the new Supabase schema yet.',
        message: 'Use normal Supabase email/password login while teacher QR login is redesigned around profiles.',
      },
      { status: 501 },
    );
  } catch (error) {
    console.error('QR login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
