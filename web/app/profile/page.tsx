'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Flame, Target, Clock, Code2, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/app/components/AuthProvider';
import UserMenu from '@/app/components/UserMenu';

interface ProfileStats {
  username: string;
  display_name: string;
  avatar_url: string | null;
  problems_solved: number;
  total_submissions: number;
  current_streak: number;
  longest_streak: number;
  last_solved_at: string | null;
  created_at: string;
}

interface RecentSolution {
  problem_id: string;
  language: string;
  status: string;
  passed_tests: number;
  total_tests: number;
  submitted_at: string;
}

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [recentSolutions, setRecentSolutions] = useState<RecentSolution[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setIsLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/profile');
        if (res.ok) {
          const data = await res.json();
          setStats(data.profile);
          setRecentSolutions(data.recentSolutions || []);
        }
      } catch (e) {
        console.error('Failed to load profile', e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user, loading]);

  if (loading || isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-5 h-5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <p className="text-zinc-400">Sign in to view your profile</p>
        <Link href="/auth/login" className="text-blue-400 hover:text-blue-300 text-sm">
          Go to Login
        </Link>
      </div>
    );
  }

  const displayName = stats?.display_name || user.user_metadata?.full_name || user.email;
  const avatarUrl = stats?.avatar_url || user.user_metadata?.avatar_url;
  const memberSince = stats?.created_at
    ? new Date(stats.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '';

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <Link href="/" className="text-zinc-500 hover:text-white transition-colors flex items-center gap-1.5">
            <ChevronLeft size={16} />
            <span className="text-xs font-medium">Dashboard</span>
          </Link>
          <UserMenu />
        </div>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-xl p-8 mb-6"
        >
          <div className="flex items-center gap-5 mb-8">
            {avatarUrl ? (
              <img src={avatarUrl} alt="" className="w-16 h-16 rounded-2xl object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-xl font-bold text-white">
                {(displayName || '?')[0].toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold text-white">{displayName}</h1>
              <p className="text-xs text-zinc-500">{user.email}</p>
              {memberSince && (
                <p className="text-[10px] text-zinc-600 mt-1">Member since {memberSince}</p>
              )}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              icon={<Target className="w-4 h-4 text-green-400" />}
              label="Solved"
              value={stats?.problems_solved ?? 0}
            />
            <StatCard
              icon={<Code2 className="w-4 h-4 text-blue-400" />}
              label="Submissions"
              value={stats?.total_submissions ?? 0}
            />
            <StatCard
              icon={<Flame className="w-4 h-4 text-orange-400" />}
              label="Current Streak"
              value={`${stats?.current_streak ?? 0}d`}
            />
            <StatCard
              icon={<Trophy className="w-4 h-4 text-amber-400" />}
              label="Best Streak"
              value={`${stats?.longest_streak ?? 0}d`}
            />
          </div>
        </motion.div>

        {/* Recent Solutions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-xl p-6"
        >
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-zinc-500" />
            Recent Submissions
          </h2>

          {recentSolutions.length === 0 ? (
            <p className="text-xs text-zinc-600 text-center py-8">
              No submissions yet. Start solving problems!
            </p>
          ) : (
            <div className="space-y-1">
              {recentSolutions.map((sol, i) => (
                <Link
                  key={i}
                  href={`/problems/${sol.problem_id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-white/[0.04] transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-1.5 h-1.5 rounded-full ${
                      sol.status === 'completed' ? 'bg-green-500' : 'bg-amber-500'
                    }`} />
                    <span className="text-xs text-zinc-300 font-medium">
                      {sol.problem_id.split('/').pop()?.replace(/-/g, ' ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-zinc-600">
                    <span className="uppercase">{sol.language.slice(0, 2)}</span>
                    <span>{sol.passed_tests}/{sol.total_tests} tests</span>
                    <span>{new Date(sol.submitted_at).toLocaleDateString()}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/[0.04] p-4">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-[10px] text-zinc-600 uppercase tracking-widest font-medium">{label}</span>
      </div>
      <p className="text-xl font-bold text-white tabular-nums">{value}</p>
    </div>
  );
}
