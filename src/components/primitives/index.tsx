import React from 'react';
import clsx from 'clsx';
import {
  Activity,
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Gamepad2,
  Lock,
  Music,
  PauseCircle,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { ColorToken, EventStatus, SessionStatus } from '../../domain/types';

// 1. BRUTALIST HARD-SHADOW BUTTON (design.md §14b)
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'destructive' | 'cyan' | 'green' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  disabledReason?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  disabled,
  disabledReason,
  className,
  children,
  title,
  ...rest
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-mono uppercase tracking-wider font-bold border-2 transition-transform duration-100 select-none';

  const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-signal-yellow text-ink border-ink shadow-hard-pink hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none focus-ink',
    secondary:
      'bg-ink-2 text-paper border-paper shadow-hard-cyan hover:bg-ink-3 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none',
    destructive:
      'bg-danger-red text-ink border-ink shadow-hard-yellow hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none',
    cyan:
      'bg-electric-cyan text-ink border-ink shadow-hard-ink hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none focus-ink',
    green:
      'bg-acid-green text-ink border-ink shadow-hard-ink hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none focus-ink',
    ghost:
      'bg-transparent text-paper border-line hover:border-signal-yellow hover:text-signal-yellow',
  };

  const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'min-h-[36px] px-3 py-1 text-xs',
    md: 'min-h-[44px] px-4 py-2 text-xs',
    lg: 'min-h-[52px] px-6 py-3 text-sm',
    xl: 'min-h-[60px] px-8 py-4 text-base',
  };

  return (
    <button
      disabled={disabled}
      title={disabled && disabledReason ? disabledReason : title}
      className={clsx(
        base,
        variantClasses[variant],
        sizeClasses[size],
        disabled &&
          'opacity-45 bg-disabled-hatch cursor-not-allowed !transform-none !shadow-none',
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
};

// 2. STATUS BADGE (NEVER COLOUR ALONE — ALWAYS ICON + TEXT, design.md §19)
export type AnyStatus =
  | SessionStatus
  | EventStatus
  | 'approved'
  | 'pending'
  | 'rejected'
  | 'withdrawn'
  | 'locked'
  | 'retracted'
  | 'ready'
  | 'preparing'
  | 'issue';

export const StatusBadge: React.FC<{ status: AnyStatus; className?: string }> = ({
  status,
  className,
}) => {
  const config: Record<
    AnyStatus,
    { label: string; bg: string; icon: React.ReactNode }
  > = {
    live: {
      label: 'LIVE NOW',
      bg: 'bg-acid-green text-ink border-ink',
      icon: <span className="inline-block w-2 h-2 bg-ink animate-ping" aria-hidden="true" />,
    },
    in_progress: {
      label: 'LIVE / IN PROGRESS',
      bg: 'bg-acid-green text-ink border-ink',
      icon: <Activity className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    paused: {
      label: 'PAUSED',
      bg: 'bg-signal-yellow text-ink border-ink',
      icon: <PauseCircle className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    scheduled: {
      label: 'UPCOMING',
      bg: 'bg-ink-3 text-electric-cyan border-electric-cyan',
      icon: <Clock className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    published: {
      label: 'PUBLISHED',
      bg: 'bg-ink-3 text-paper border-paper',
      icon: <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    registration_open: {
      label: 'REGISTRATION OPEN',
      bg: 'bg-signal-yellow text-ink border-ink',
      icon: <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    completed: {
      label: 'FINAL / DONE',
      bg: 'bg-ink-2 text-acid-green border-acid-green',
      icon: <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    postponed: {
      label: 'POSTPONED',
      bg: 'bg-warning-orange text-ink border-ink',
      icon: <RefreshCw className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    cancelled: {
      label: 'CANCELLED',
      bg: 'bg-danger-red text-ink border-ink',
      icon: <XCircle className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    draft: {
      label: 'DRAFT',
      bg: 'bg-ink-3 text-muted-grey border-line',
      icon: <Clock className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    approved: {
      label: 'APPROVED',
      bg: 'bg-acid-green text-ink border-ink',
      icon: <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    pending: {
      label: 'PENDING REVIEW',
      bg: 'bg-hot-pink text-ink border-ink',
      icon: <Clock className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    rejected: {
      label: 'REJECTED',
      bg: 'bg-danger-red text-ink border-ink',
      icon: <XCircle className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    withdrawn: {
      label: 'WITHDRAWN',
      bg: 'bg-ink-3 text-muted-grey border-line',
      icon: <XCircle className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    locked: {
      label: 'LOCKED',
      bg: 'bg-electric-cyan text-ink border-ink',
      icon: <Lock className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    retracted: {
      label: 'UNDER REVIEW',
      bg: 'bg-warning-orange text-ink border-ink',
      icon: <AlertTriangle className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    ready: {
      label: 'VENUE READY',
      bg: 'bg-acid-green text-ink border-ink',
      icon: <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    preparing: {
      label: 'PREPARING',
      bg: 'bg-signal-yellow text-ink border-ink',
      icon: <RefreshCw className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
    issue: {
      label: 'VENUE ISSUE',
      bg: 'bg-warning-orange text-ink border-ink',
      icon: <AlertTriangle className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />,
    },
  };

  const item = config[status] || config.scheduled;

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 border-2 font-mono text-[11px] font-bold uppercase tracking-wider whitespace-nowrap',
        item.bg,
        className
      )}
    >
      {item.icon}
      <span>{item.label}</span>
    </span>
  );
};

// 3. CATEGORY CHIP (ICON + TEXT + PALETTE ACCENT, design.md §3)
export const CategoryChip: React.FC<{
  name: string;
  accent?: ColorToken | string;
  className?: string;
}> = ({ name, accent = 'yellow', className }) => {
  const styles: Record<string, string> = {
    pink: 'bg-hot-pink text-ink border-ink',
    blue: 'bg-electric-blue text-ink border-ink',
    green: 'bg-acid-green text-ink border-ink',
    cyan: 'bg-electric-cyan text-ink border-ink',
    orange: 'bg-warning-orange text-ink border-ink',
    yellow: 'bg-signal-yellow text-ink border-ink',
  };

  const getIcon = () => {
    const lower = name.toLowerCase();
    if (lower.includes('dance') || lower.includes('cultural'))
      return <Music className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />;
    if (lower.includes('gaming') || lower.includes('esports'))
      return <Gamepad2 className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />;
    if (lower.includes('outdoor'))
      return <Flame className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />;
    if (lower.includes('indoor'))
      return <Trophy className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />;
    return <Award className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />;
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 border-2 font-mono text-[11px] font-bold uppercase tracking-wider',
        styles[accent] || styles.yellow,
        className
      )}
    >
      {getIcon()}
      <span>{name}</span>
    </span>
  );
};

// 4. STAMP (PROVISIONAL vs OFFICIAL vs DEMO, design.md §10)
export const Stamp: React.FC<{
  kind: 'PROVISIONAL' | 'OFFICIAL' | 'DEMO' | 'UPDATED' | 'HIDDEN';
  text?: string;
  className?: string;
}> = ({ kind, text, className }) => {
  if (kind === 'OFFICIAL') {
    return (
      <span
        className={clsx(
          'inline-flex items-center gap-1 px-2.5 py-0.5 bg-acid-green text-ink border-2 border-ink font-mono text-[11px] font-bold uppercase tracking-widest',
          className
        )}
      >
        <CheckCircle2 className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />
        <span>{text || 'OFFICIAL'}</span>
      </span>
    );
  }
  if (kind === 'PROVISIONAL') {
    return (
      <span
        className={clsx(
          'inline-flex items-center gap-1 px-2.5 py-0.5 bg-ink text-hot-pink border-2 border-hot-pink font-mono text-[11px] font-bold uppercase tracking-widest -rotate-2',
          className
        )}
      >
        <Activity className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />
        <span>{text || 'PROVISIONAL'}</span>
      </span>
    );
  }
  if (kind === 'HIDDEN') {
    return (
      <span
        className={clsx(
          'inline-flex items-center gap-1 px-2.5 py-0.5 bg-ink-3 text-signal-yellow border-2 border-signal-yellow font-mono text-[11px] font-bold uppercase tracking-wider',
          className
        )}
      >
        <Lock className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />
        <span>{text || 'SCORES HIDDEN UNTIL OFFICIAL'}</span>
      </span>
    );
  }
  if (kind === 'UPDATED') {
    return (
      <span
        className={clsx(
          'inline-flex items-center gap-1 px-2 py-0.5 bg-warning-orange text-ink border border-ink font-mono text-[10px] font-bold uppercase tracking-wider',
          className
        )}
      >
        <RefreshCw className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />
        <span>{text || 'UPDATED'}</span>
      </span>
    );
  }
  return null;
};

// 5. COLLAGE BROWSER WINDOW (UGLY BY DESIGN fake OS window frame, design.md §2 & §8)
export const CollageWindow: React.FC<{
  title: string;
  accent?: 'yellow' | 'pink' | 'cyan' | 'green' | 'blue' | 'orange';
  className?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, accent = 'yellow', className, headerRight, children }) => {
  const barColors: Record<string, string> = {
    yellow: 'bg-signal-yellow text-ink',
    pink: 'bg-hot-pink text-ink',
    cyan: 'bg-electric-cyan text-ink',
    green: 'bg-acid-green text-ink',
    blue: 'bg-electric-blue text-ink',
    orange: 'bg-warning-orange text-ink',
  };

  return (
    <div
      className={clsx(
        'bg-ink-2 border-4 border-ink shadow-hard-yellow relative',
        className
      )}
    >
      <div
        className={clsx(
          'flex items-center justify-between px-3 py-1.5 border-b-4 border-ink font-mono text-xs font-bold uppercase tracking-wider select-none',
          barColors[accent]
        )}
      >
        <div className="flex items-center gap-2 truncate">
          <span className="inline-block w-2.5 h-2.5 bg-ink" aria-hidden="true" />
          <span className="truncate">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          {headerRight}
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="w-3.5 h-3.5 border-2 border-ink bg-paper inline-flex items-center justify-center text-[9px] leading-none">
              _
            </span>
            <span className="w-3.5 h-3.5 border-2 border-ink bg-paper inline-flex items-center justify-center text-[9px] leading-none">
              □
            </span>
            <span className="w-3.5 h-3.5 border-2 border-ink bg-danger-red text-ink inline-flex items-center justify-center text-[9px] leading-none font-bold">
              ×
            </span>
          </div>
        </div>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
};

// 6. WARNING STICKER LABEL
export const WarningLabel: React.FC<{ text: string; className?: string }> = ({
  text,
  className,
}) => (
  <div
    className={clsx(
      'inline-flex items-center gap-2 px-3 py-1 bg-warning-orange text-ink border-2 border-ink font-mono text-xs font-bold uppercase tracking-widest shadow-hard-ink',
      className
    )}
  >
    <ShieldAlert className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
    <span>{text}</span>
  </div>
);

// 7. URBAN SKYLINE SILHOUETTE SVG (design.md §2)
export const SkylineSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 1200 120"
    fill="currentColor"
    aria-hidden="true"
    className={clsx('w-full h-16 md:h-24 pointer-events-none select-none', className)}
    preserveAspectRatio="none"
  >
    <path d="M0,120 L0,75 L45,75 L45,45 L95,45 L95,85 L130,85 L130,25 L195,25 L195,65 L235,65 L235,40 L290,40 L290,90 L330,90 L330,15 L405,15 L405,70 L450,70 L450,35 L510,35 L510,80 L555,80 L555,20 L630,20 L630,60 L680,60 L680,42 L740,42 L740,85 L790,85 L790,10 L860,10 L860,65 L915,65 L915,30 L980,30 L980,75 L1030,75 L1030,22 L1100,22 L1100,68 L1150,68 L1150,48 L1200,48 L1200,120 Z" />
  </svg>
);

// 8. GENERATED PATTERN ART FOR GALLERY & PLACEHOLDERS (design.md §18)
export const PatternArt: React.FC<{
  patternId: string;
  label?: string;
  className?: string;
}> = ({ patternId, label, className }) => {
  const map: Record<string, { bg: string; fg: string; tag: string }> = {
    'skyline-orange': {
      bg: 'bg-warning-orange',
      fg: 'text-ink',
      tag: 'URBAN SKYLINE // 27',
    },
    'halftone-pink': {
      bg: 'bg-hot-pink bg-halftone-dark',
      fg: 'text-ink',
      tag: 'HALFTONE ECHO // DBCL',
    },
    'scan-cyan': {
      bg: 'bg-ink border-2 border-electric-cyan',
      fg: 'text-electric-cyan',
      tag: 'SIGNAL SCAN // 60HZ',
    },
    'acid-grid': {
      bg: 'bg-acid-green bg-halftone-dark',
      fg: 'text-ink',
      tag: 'ACID GRID // ARENA',
    },
    'stencil-yellow': {
      bg: 'bg-signal-yellow',
      fg: 'text-ink',
      tag: 'STENCIL SERIES // KURLA',
    },
    'cobalt-collage': {
      bg: 'bg-electric-blue',
      fg: 'text-ink',
      tag: 'COLLAGE BLOCK // 027',
    },
  };

  const theme = map[patternId] || map['skyline-orange'];

  return (
    <div
      className={clsx(
        'relative overflow-hidden flex flex-col justify-between p-4 select-none',
        theme.bg,
        theme.fg,
        className
      )}
    >
      <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest z-10">
        <span>{theme.tag}</span>
        <span className="px-1.5 py-0.5 bg-ink text-signal-yellow">EUPHORIA 27</span>
      </div>
      <div className="my-4 z-10">
        <div className="font-display text-3xl md:text-4xl uppercase leading-none tracking-tight">
          {label || 'EUPHORIA ✕ 27'}
        </div>
      </div>
      <SkylineSvg className="absolute bottom-0 left-0 right-0 opacity-25 h-16" />
    </div>
  );
};

