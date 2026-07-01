import React from 'react';
import { clsx } from 'clsx';

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  src,
  size = 'md',
  className,
  ...props
}) => {
  const sizes = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-10 h-10 text-sm font-medium',
    lg: 'w-16 h-16 text-lg font-semibold',
  };

  const getInitials = (userName: string) => {
    if (!userName) return 'U';
    const parts = userName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0][0].toUpperCase();
  };

  const hashString = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return hash;
  };

  const getColor = (userName: string) => {
    const hash = hashString(userName || '');
    const hues = [220, 200, 160, 280, 340, 20, 140]; // Diverse color hues
    const hue = hues[Math.abs(hash) % hues.length];
    return `hsl(${hue}, 65%, 45%)`;
  };

  const initials = getInitials(name);
  const bgColor = getColor(name);

  return (
    <div
      className={clsx(
        'relative flex items-center justify-center rounded-full text-white overflow-hidden shadow-sm border border-white/20 select-none flex-shrink-0',
        sizes[size],
        className
      )}
      style={!src ? { backgroundColor: bgColor } : undefined}
      title={name}
      {...props}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
};
