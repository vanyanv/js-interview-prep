'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function login(formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  });

  if (error) {
    redirect('/auth/login?error=' + encodeURIComponent(error.message));
  }

  revalidatePath('/', 'layout');
  redirect('/');
}

export async function signup(formData: FormData) {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  });

  if (error) {
    redirect('/auth/signup?error=' + encodeURIComponent(error.message));
  }

  // Create profile in database (replaces DB trigger)
  if (data.user) {
    const { ensureProfile } = await import('@/lib/create-profile');
    await ensureProfile(data.user);
  }

  revalidatePath('/', 'layout');
  redirect('/auth/login?message=' + encodeURIComponent('Check your email to confirm your account'));
}

export async function signInWithGitHub() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
    },
  });

  if (error) {
    const msg = error.message.includes('provider')
      ? 'GitHub login is not enabled yet. Enable it in Supabase Dashboard > Authentication > Providers, or use email/password.'
      : error.message;
    redirect('/auth/login?error=' + encodeURIComponent(msg));
  }

  if (data.url) {
    redirect(data.url);
  }
}

export async function signInWithGoogle() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
    },
  });

  if (error) {
    const msg = error.message.includes('provider')
      ? 'Google login is not enabled yet. Enable it in Supabase Dashboard > Authentication > Providers, or use email/password.'
      : error.message;
    redirect('/auth/login?error=' + encodeURIComponent(msg));
  }

  if (data.url) {
    redirect(data.url);
  }
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/auth/login');
}
