import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { problemId, code, language, passedTests, totalTests, executionTimeMs } = await request.json();

    await prisma.$transaction([
      prisma.solution.updateMany({
        where: {
          userId: user.id,
          problemId,
        },
        data: { isLatest: false },
      }),
      prisma.solution.create({
        data: {
          userId: user.id,
          problemId,
          code,
          language,
          status: passedTests === totalTests ? 'completed' : 'attempted',
          passedTests,
          totalTests,
          executionTimeMs,
          isLatest: true,
        },
      }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Solutions API error:', error);
    return NextResponse.json({ error: 'Failed to save solution' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const problemId = searchParams.get('problemId');

    if (!problemId) {
      return NextResponse.json({ error: 'problemId required' }, { status: 400 });
    }

    const solution = await prisma.solution.findFirst({
      where: {
        userId: user.id,
        problemId,
        isLatest: true,
      },
    });

    return NextResponse.json({ solution: solution || null });
  } catch (error) {
    console.error('Solutions API error:', error);
    return NextResponse.json({ error: 'Failed to fetch solution' }, { status: 500 });
  }
}
