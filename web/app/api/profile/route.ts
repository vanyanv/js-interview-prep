import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { id: user.id },
    });

    const recentSolutions = await prisma.solution.findMany({
      where: {
        userId: user.id,
        isLatest: true,
      },
      select: {
        problemId: true,
        language: true,
        status: true,
        passedTests: true,
        totalTests: true,
        submittedAt: true,
      },
      orderBy: { submittedAt: 'desc' },
      take: 10,
    });

    return NextResponse.json({
      profile: profile
        ? {
            username: profile.username,
            display_name: profile.displayName,
            avatar_url: profile.avatarUrl,
            problems_solved: profile.problemsSolved,
            total_submissions: profile.totalSubmissions,
            current_streak: profile.currentStreak,
            longest_streak: profile.longestStreak,
            last_solved_at: profile.lastSolvedAt,
            created_at: profile.createdAt,
          }
        : {
            username: user.email?.split('@')[0],
            display_name: user.user_metadata?.full_name || user.email?.split('@')[0],
            avatar_url: user.user_metadata?.avatar_url,
            problems_solved: 0,
            total_submissions: 0,
            current_streak: 0,
            longest_streak: 0,
            last_solved_at: null,
            created_at: user.created_at,
          },
      recentSolutions: recentSolutions.map((s) => ({
        problem_id: s.problemId,
        language: s.language,
        status: s.status,
        passed_tests: s.passedTests,
        total_tests: s.totalTests,
        submitted_at: s.submittedAt,
      })),
    });
  } catch (error) {
    console.error('Profile API error:', error);
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}
