'use client';

import { useSyncExternalStore } from 'react';
import { Gift } from 'lucide-react';
import giftCards from '@/data/gift-cards.json';
import { trackEvent } from '@/lib/analytics';

export const GIFT_CARD_URL = giftCards.url;
// "an Off-Peak Hour ($40) or a Peak Hour ($62)"
export const GIFT_CARD_SUMMARY = giftCards.cards
  .map((card) => `${/^[AEIOU]/i.test(card.name) ? 'an' : 'a'} ${card.name} ($${card.price})`)
  .join(' or ');

function subscribe(callback: () => void) {
  const timer = window.setInterval(callback, 60_000);
  return () => window.clearInterval(timer);
}

// Christmas wording runs until Houston midnight after Dec 25; the gift card
// link itself stays up all year.
function getHolidaySnapshot() {
  return Date.now() < Date.parse(giftCards.holidayEndsAt);
}

export function useHolidayGifting() {
  return useSyncExternalStore(subscribe, getHolidaySnapshot, () => false);
}

function trackGiftCardClick(location: string) {
  trackEvent('gift_card_click', { location });
}

export function GiftCardLink({
  location,
  className = '',
  children,
}: {
  location: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={GIFT_CARD_URL}
      data-booking-location={location}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackGiftCardClick(location)}
      className={className}
    >
      {children}
    </a>
  );
}

export function GiftCardButton({ location, label = 'Buy a Gift Card', size = 'md', variant = 'outline' }: {
  location: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'outline';
}) {
  const sizes = { sm: 'px-5 py-2.5 text-[11px]', md: 'px-7 py-3 text-[12px]', lg: 'px-8 py-4 text-[13px]' };
  const variants = {
    primary: 'bg-trace text-carbon-0 hover:bg-trace-hover hover:shadow-[var(--glow-cta)]',
    outline: 'border border-[rgba(69,240,166,.55)] text-trace-soft hover:bg-[rgba(69,240,166,.1)]',
  };
  return (
    <GiftCardLink
      location={location}
      className={`inline-flex items-center justify-center gap-2 rounded-btn font-data font-bold uppercase tracking-[.08em] transition-all duration-300 hover:-translate-y-0.5 ${variants[variant]} ${sizes[size]}`}
    >
      <Gift className="h-4 w-4" aria-hidden="true" />
      {label}
      <span aria-hidden="true">→</span>
    </GiftCardLink>
  );
}

// Compact strip for the Pricing chapter.
export function GiftCardStrip() {
  const holiday = useHolidayGifting();
  return (
    <div className="mt-3 rounded-card border border-[rgba(69,240,166,.28)] bg-[rgba(69,240,166,.06)] px-4 py-3.5 md:px-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Gift className="mt-0.5 h-4 w-4 shrink-0 text-trace" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-ink-body md:text-[13px]">
            <strong className="text-ink">{holiday ? 'Give bay time this Christmas.' : 'Give bay time.'}</strong>{' '}
            Gift {GIFT_CARD_SUMMARY}, taxes and fees included. Emailed on the date you choose. No expiration.
          </p>
        </div>
        <div className="shrink-0">
          <GiftCardButton location="pricing-gift-card" size="sm" label="Gift Cards" />
        </div>
      </div>
    </div>
  );
}
