import React from 'react';
import clsx from 'clsx';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, MapPin, Users } from 'lucide-react';
import { EventCategory, FestEvent } from '../../domain/types';
import { CategoryChip, SkylineSvg, Stamp, StatusBadge } from '../primitives';

export interface EventPosterCardProps {
  event: FestEvent;
  index: number;
  category?: EventCategory;
  nextSessionText?: string;
  venueName?: string;
  liveCount?: number;
  compact?: boolean;
  onFocusCard?: () => void;
}

/**
 * 6 Distinct Poster Card Variants (design.md §9):
 * A "Yellow Type": Black card, giant yellow condensed title with cyan/pink ghost
 * B "Blue Block": Electric-blue block, black 4px frame, black title, tape label
 * C "Acid Window": Acid-green fake window frame with title bar EVENT.EXE
 * D "Pink Warning": Hot-pink with orange hazard-stripe band, WARNING: LOUD
 * E "Orange Skyline": Orange block with black skyline silhouette, stencil number
 * F "Cyan Scan": Black with heavy cyan scanlines, outlined stroke title, pixel corner
 */
export const EventPosterCard: React.FC<EventPosterCardProps> = ({
  event,
  index,
  category,
  nextSessionText,
  venueName,
  liveCount = 0,
  compact = false,
  onFocusCard,
}) => {
  const numStr = String(index + 1).padStart(2, '0');
  const v = event.posterVariant || 'A';

  const modeLabel =
    event.participationMode === 'team'
      ? `TEAM (${event.minTeamSize || 2}–${event.maxTeamSize || 10})`
      : event.participationMode === 'individual'
        ? 'SOLO / 1V1'
        : 'SOLO & TEAM';

  const containerVariants: Record<FestEvent['posterVariant'], string> = {
    A: 'bg-ink text-paper border-4 border-signal-yellow shadow-hard-pink',
    B: 'bg-electric-blue text-ink border-4 border-ink shadow-hard-yellow',
    C: 'bg-acid-green text-ink border-4 border-ink shadow-hard-cyan-lg',
    D: 'bg-hot-pink text-ink border-4 border-ink shadow-hard-yellow',
    E: 'bg-warning-orange text-ink border-4 border-ink shadow-hard-cyan-lg',
    F: 'bg-ink text-paper border-4 border-electric-cyan shadow-hard-pink',
  };

  return (
    <article
      onFocus={onFocusCard}
      className={clsx(
        'poster-card group relative flex flex-col justify-between transition-all duration-200 hover:-translate-y-2 hover:-rotate-1',
        containerVariants[v],
        compact
          ? 'min-h-[420px] p-5'
          : 'w-[78vw] sm:w-[400px] lg:w-[460px] min-h-[540px] lg:min-h-[580px] p-6 shrink-0'
      )}
    >
      {/* Variant C fake OS window title bar */}
      {v === 'C' && (
        <div className="-mx-6 -mt-6 mb-4 px-4 py-2 bg-ink text-acid-green border-b-4 border-ink flex items-center justify-between font-mono text-xs font-bold uppercase">
          <span>EVENT_{numStr}.EXE // {event.competitionFormat.toUpperCase()}</span>
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="w-3 h-3 bg-acid-green text-ink inline-flex items-center justify-center text-[9px]">_</span>
            <span className="w-3 h-3 bg-signal-yellow text-ink inline-flex items-center justify-center text-[9px]">□</span>
            <span className="w-3 h-3 bg-hot-pink text-ink inline-flex items-center justify-center text-[9px]">×</span>
          </div>
        </div>
      )}

      {/* Variant D hazard warning header band */}
      {v === 'D' && (
        <div className="-mx-6 -mt-6 mb-4 px-4 py-1.5 bg-hazard-stripe border-b-4 border-ink flex items-center justify-between">
          <span className="px-2 py-0.5 bg-ink text-signal-yellow font-mono text-[10px] font-bold uppercase tracking-widest">
            WARNING // HIGH VOLTAGE
          </span>
          <span className="px-2 py-0.5 bg-ink text-paper font-mono text-[10px] font-bold uppercase">
            #{numStr}
          </span>
        </div>
      )}

      {/* Variant F scanline texture */}
      {v === 'F' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 scanline-overlay opacity-90 pointer-events-none"
        />
      )}

      {/* Top Row: Event Number + Category + Status */}
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span
              className={clsx(
                'font-display text-3xl md:text-4xl leading-none px-2 py-0.5 border-2',
                v === 'A' || v === 'F'
                  ? 'bg-signal-yellow text-ink border-ink'
                  : 'bg-ink text-signal-yellow border-ink'
              )}
            >
              /{numStr}
            </span>
            {category && (
              <CategoryChip name={category.name} accent={category.accent} />
            )}
          </div>

          {liveCount > 0 ? (
            <StatusBadge status="live" />
          ) : (
            <StatusBadge status={event.eventStatus} />
          )}
        </div>

        {/* Format & Mode Tags */}
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <span
            className={clsx(
              'inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[11px] font-bold uppercase border-2',
              v === 'A' || v === 'F'
                ? 'bg-ink-3 text-paper border-line'
                : 'bg-paper text-ink border-ink'
            )}
          >
            <Users className="w-3 h-3" aria-hidden="true" />
            <span>{modeLabel}</span>
          </span>
          <span
            className={clsx(
              'inline-block px-2 py-0.5 font-mono text-[11px] font-bold uppercase border-2',
              v === 'A' || v === 'F'
                ? 'bg-ink-3 text-electric-cyan border-electric-cyan'
                : 'bg-ink text-paper border-ink'
            )}
          >
            {event.competitionFormat.replace('_', ' ')}
          </span>
          <Stamp kind="DEMO" />
        </div>

        {/* Giant Poster Title */}
        <div className="mt-5" data-poster-title>
          {v === 'A' ? (
            <h3
              data-text={event.title.toUpperCase()}
              className="rgb-split rgb-split-hover font-display text-4xl sm:text-5xl lg:text-6xl uppercase leading-[0.88] text-signal-yellow tracking-tight break-words"
            >
              {event.title}
            </h3>
          ) : v === 'F' ? (
            <h3
              data-text={event.title.toUpperCase()}
              className="rgb-split rgb-split-hover font-display text-4xl sm:text-5xl lg:text-6xl uppercase leading-[0.88] text-electric-cyan tracking-tight break-words"
            >
              {event.title}
            </h3>
          ) : (
            <h3 className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase leading-[0.88] text-ink tracking-tight break-words">
              {event.title}
            </h3>
          )}
        </div>

        {/* Variant B tape label sticker */}
        {v === 'B' && (
          <div className="mt-3 inline-block px-3 py-1 bg-paper text-ink border-2 border-ink font-mono text-[11px] font-bold uppercase -rotate-2 shadow-hard-ink">
            EUPHORIA 27 // OFFICIAL EVENT
          </div>
        )}
      </div>

      {/* Variant E skyline art motif */}
      {v === 'E' && (
        <SkylineSvg className="absolute bottom-24 left-0 right-0 text-ink/20 h-20 pointer-events-none" />
      )}

      {/* Bottom Solid Data Box (Always high-contrast for description, time, venue, CTA) */}
      <div className="relative z-10 mt-6 pt-4 border-t-2 border-current/20">
        {event.description && (
          <div className="p-3 bg-ink text-paper border-2 border-ink mb-3">
            <p className="text-sm text-paper/90 line-clamp-2 leading-snug">
              {event.description}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 p-2.5 bg-ink-2 text-paper border-2 border-ink font-mono text-xs mb-4">
          <div className="flex items-center gap-1.5 truncate">
            <Calendar className="w-3.5 h-3.5 text-signal-yellow shrink-0" aria-hidden="true" />
            <span className="truncate">{nextSessionText || 'DAY 02 · 11:00'}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-electric-cyan shrink-0" aria-hidden="true" />
            <span className="truncate">{venueName || 'Campus Arena'}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <Link
            to={`/events/${event.slug}`}
            className={clsx(
              'flex-1 min-h-[44px] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider border-2 border-ink inline-flex items-center justify-between transition-transform active:translate-y-0.5',
              v === 'A' || v === 'F'
                ? 'bg-signal-yellow text-ink shadow-hard-pink hover:bg-paper'
                : 'bg-ink text-signal-yellow shadow-hard-paper hover:bg-ink-2'
            )}
          >
            <span>DETAILS & FIXTURES</span>
            <ArrowUpRight className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
          </Link>

          {event.eventStatus === 'registration_open' && (
            <Link
              to={`/register/${event.slug}`}
              className="min-h-[44px] px-3 py-2 bg-hot-pink text-ink border-2 border-ink font-mono text-xs font-bold uppercase tracking-wider hover:bg-signal-yellow transition-colors inline-flex items-center"
            >
              REGISTER
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};

