'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { LogOut, User, LogIn } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { signOut } from '@/app/auth/actions';

export default function UserMenu() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loading) {
    return <div className="w-7 h-7 rounded-full bg-zinc-800 animate-pulse" />;
  }

  if (!user) {
    return (
      <Link
        href="/auth/login"
        className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/[0.06]"
      >
        <LogIn size={14} />
        Sign In
      </Link>
    );
  }

  const initials = (user.user_metadata?.full_name || user.email || '?')
    .split(' ')
    .map((s: string) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const avatarUrl = user.user_metadata?.avatar_url;

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-7 h-7 rounded-full overflow-hidden ring-2 ring-transparent hover:ring-blue-500/30 transition-all"
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white">
            {initials}
          </div>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-white/[0.08] bg-[#18181b] backdrop-blur-xl p-1.5 shadow-2xl z-50">
          <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
            <p className="text-xs font-medium text-zinc-200 truncate">
              {user.user_metadata?.full_name || user.email}
            </p>
            <p className="text-[10px] text-zinc-600 truncate">{user.email}</p>
          </div>

          <Link
            href="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-xs text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-all"
          >
            <User size={13} />
            Profile
          </Link>

          <form action={signOut}>
            <button
              type="submit"
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
            >
              <LogOut size={13} />
              Sign Out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
