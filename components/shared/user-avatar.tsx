'use client';

import { useAuth } from '@/lib/auth/use-auth';
import { cn } from '@/lib/utils/utils';

interface UserAvatarProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showName?: boolean;
}

/**
 * Componente de avatar do usuário autenticado
 */
export function UserAvatar({ className, size = 'md', showName = false }: UserAvatarProps) {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
  };

  const initials = user.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {user.avatarUrl ? (
        <img
          src={user.avatarUrl}
          alt={user.fullName}
          className={cn('rounded-full', sizeClasses[size])}
        />
      ) : (
        <div
          className={cn(
            'flex items-center justify-center rounded-full bg-primary text-primary-foreground font-medium',
            sizeClasses[size],
          )}
        >
          {initials}
        </div>
      )}
      {showName && <span className="font-medium">{user.fullName}</span>}
    </div>
  );
}
