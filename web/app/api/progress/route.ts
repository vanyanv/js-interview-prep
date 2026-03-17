import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({});
    }

    const progress = await prisma.userProgress.findMany({
      where: { userId: user.id },
      select: { problemId: true, status: true },
    });

    const progressMap: Record<string, string> = {};
    for (const row of progress) {
      progressMap[row.problemId] = row.status;
    }

    return NextResponse.json(progressMap);
  } catch (error) {
    console.error('Progress API error:', error);
    return NextResponse.json({});
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { problemId, status } = await request.json();
    const now = new Date();
    const today = new Date(now.toISOString().split('T')[0]);

    // Upsert progress
    await prisma.userProgress.upsert({
      where: {
        userId_problemId: {
          userId: user.id,
          problemId,
        },
      },
      update: {
        status,
        attempts: { increment: 1 },
        lastAttemptedAt: now,
        ...(status === 'completed' ? { firstSolvedAt: now } : {}),
      },
      create: {
        userId: user.id,
        problemId,
        status,
        attempts: 1,
        lastAttemptedAt: now,
        ...(status === 'completed' ? { firstSolvedAt: now } : {}),
      },
    });

    // Upsert daily activity
    await prisma.dailyActivity.upsert({
      where: {
        userId_activityDate: {
          userId: user.id,
          activityDate: today,
        },
      },
      update: {
        problemsAttempted: { increment: 1 },
        ...(status === 'completed' ? { problemsSolved: { increment: 1 } } : {}),
      },
      create: {
        userId: user.id,
        activityDate: today,
        problemsAttempted: 1,
        problemsSolved: status === 'completed' ? 1 : 0,
      },
    });

    // Update profile stats if completed (atomic increment, no race condition)
    if (status === 'completed') {
      await prisma.profile.update({
        where: { id: user.id },
        data: {
          problemsSolved: { increment: 1 },
          totalSubmissions: { increment: 1 },
          lastSolvedAt: now,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Progress API error:', error);
    return NextResponse.json({ error: 'Failed to update progress' }, { status: 500 });
  }
}
