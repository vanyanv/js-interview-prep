import { prisma } from './prisma';

export async function ensureProfile(user: {
  id: string;
  email?: string;
  user_metadata?: {
    user_name?: string;
    name?: string;
    full_name?: string;
    avatar_url?: string;
  };
}) {
  const existing = await prisma.profile.findUnique({
    where: { id: user.id },
  });

  if (existing) return existing;

  const baseUsername =
    user.user_metadata?.user_name ||
    user.user_metadata?.name ||
    user.email?.split('@')[0] ||
    'user';

  let username = baseUsername;
  let attempt = 0;

  while (true) {
    const taken = await prisma.profile.findUnique({
      where: { username },
      select: { username: true },
    });

    if (!taken) break;

    username = `${baseUsername}_${Math.floor(Math.random() * 10000)}`;
    attempt++;

    if (attempt > 10) {
      username = `${baseUsername}_${user.id.slice(0, 8)}`;
      break;
    }
  }

  return prisma.profile.create({
    data: {
      id: user.id,
      username,
      displayName:
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split('@')[0] ||
        null,
      avatarUrl: user.user_metadata?.avatar_url || null,
    },
  });
}
