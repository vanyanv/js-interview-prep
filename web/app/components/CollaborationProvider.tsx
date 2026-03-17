import { ReactNode } from 'react';

export function CollaborationProvider({ children }: { children: ReactNode; roomId?: string }) {
  return <>{children}</>;
}
