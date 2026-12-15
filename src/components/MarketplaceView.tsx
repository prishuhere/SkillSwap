import { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Clock, Search, Star, UserCheck } from 'lucide-react';
import { getOpenSlots } from '../state/skillSwapService';
import { AppTab, Offer, SkillLevel, SortOption } from '../types/skillswap';
import { formatDateTimeRange } from '../utils/format';
import { EarnCreditsCallout } from './EarnCreditsCallout';
import { TimeCreditIcon } from './TimeCreditBadge';

interface MarketplaceViewProps {
  offers: Offer[];
  activeMemberId: string;
  activeBalance: number;
  onBookSlot: (offerId: string, slotId: string) => void;
  onNavigate: (tab: AppTab) => void;
}

export function MarketplaceView({
  offers,
  activeMemberId,
  activeBalance,
  onBookSlot,
  onNavigate,
}: MarketplaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating_desc');
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({});
  const [shortfallRequiredCost, setShortfallRequiredCost] = useState<number | undefined>(
    undefined
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(offers.map((o) => o.category))).sort();
    return ['All', ...unique];
  }, [offers]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = offers.filter((offer) => {
      if (selectedCategory !== 'All' && offer.category !== selectedCategory) {
        return false;
      }
      if (selectedLevel !== 'All' && offer.level !== selectedLevel) {
        return false;
      }
      if (q) {
        const matchesTitle = offer.title.toLowerCase().includes(q);
        const matchesMentor = offer.mentorName.toLowerCase().includes(q);
        if (!matchesTitle && !matchesMentor) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'cost_asc') {
        return a.creditCost - b.creditCost || b.averageRating - a.averageRating;
      }
      if (sortBy === 'cost_desc') {
        return b.creditCost - a.creditCost || b.averageRating - a.averageRating;
      }
      return b.averageRating - a.averageRating || b.ratingCount - a.ratingCount;
    });
  }, [offers, searchQuery, selectedCategory, selectedLevel, sortBy]);

  useEffect(() => {
    setShortfallRequiredCost(undefined);
  }, [activeMemberId, activeBalance]);

  // Keep selected slot synced with available open slots
  useEffect(() => {
    const now = Date.now();
    setSelectedSlots((prev) => {
      const next: Record<string, string> = {};
      for (const offer of offers) {
        const open = getOpenSlots(offer, now);
        const currentChoice = prev[offer.id];
        if (currentChoice && open.some((s) => s.id === currentChoice)) {
          next[offer.id] = currentChoice;
        } else if (open.length > 0) {
          next[offer.id] = open[0].id;
        }
      }
      return next;
    });
  }, [offers]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'All' || selectedLevel !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSortBy('rating_desc');
  };

  const handleBookClick = (offer: Offer, slotId: string) => {
    if (offer.mentorId !== activeMemberId && activeBalance < offer.creditCost) {
      setShortfallRequiredCost(offer.creditCost);
    } else {
      setShortfallRequiredCost(undefined);
    }
    onBookSlot(offer.id, slotId);
  };

  const showLowCreditCallout =
    activeBalance < 5 || shortfallRequiredCost !== undefined;

  return (
    <section aria-label="Skill Marketplace" className="animate-fade-slide-in">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Skill Marketplace
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Browse peer-taught sessions and reserve an open time slot with your credits.
          </p>
        </div>
        <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Showing <span className="font-bold text-slate-900 dark:text-white">{filteredOffers.length}</span> of{' '}
          <span className="font-bold text-slate-900 dark:text-white">{offers.length}</span> offers
        </div>
      </div>

      {/* Filters, Search & Sort */}
      <div className="mb-7 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white/95 p-5 shadow-xs backdrop-blur-xs sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-900/95">
        <div>
          <label
            htmlFor="market-search"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Search Skills or Mentors
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="market-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g. React, Figma, Priya..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="market-category"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Category
          </label>
          <select
            id="market-category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="market-level"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Level
          </label>
          <select
            id="market-level"
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value as 'All' | SkillLevel)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="All">All</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="market-sort"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Sort By
          </label>
          <select
            id="market-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="rating_desc">Highest Rating</option>
            <option value="cost_asc">Credit Cost: Low to High</option>
            <option value="cost_desc">Credit Cost: High to Low</option>
          </select>
        </div>
      </div>

      {/* Low Credit Guidance */}
      {showLowCreditCallout && (
        <div className="mb-7">
          <EarnCreditsCallout
            balance={activeBalance}
            requiredCredits={shortfallRequiredCost}
            onNavigate={onNavigate}
          />
        </div>
      )}

      {/* Empty State */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white/95 p-12 text-center dark:border-slate-700 dark:bg-slate-900/95">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No skill offers match your current filters.
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Try adjusting your search query, category, or difficulty level.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredOffers.map((offer, index) => {
            const openSlots = getOpenSlots(offer);
            const isOwnOffer = offer.mentorId === activeMemberId;
            const isFullyBooked = openSlots.length === 0;
            const chosenSlotId = selectedSlots[offer.id] ?? openSlots[0]?.id ?? '';
            const needsMoreCredits =
              !isOwnOffer && !isFullyBooked && activeBalance < offer.creditCost;

            return (
              <article
                key={offer.id}
                data-fx
                style={{ ['--i' as string]: Math.min(index, 8) }}
                className="animate-card-in flex flex-col justify-between rounded-xl border border-slate-200 bg-white/95 p-6 shadow-xs backdrop-blur-xs transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/95 dark:hover:border-slate-700"
              >
                <div>
                  {/* Badges Row */}
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {offer.category}
                      </span>
                      <span className="inline-flex items-center rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-200">
                        {offer.level}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {isOwnOffer && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800 dark:border-amber-700 dark:bg-amber-950/80 dark:text-amber-200">
                          <UserCheck className="h-3 w-3" aria-hidden="true" />
                          Your Offer
                        </span>
                      )}
                      {isFullyBooked && (
                        <span className="inline-flex items-center rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-700 dark:border-rose-800 dark:bg-rose-950/80 dark:text-rose-200">
                          Fully Booked
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Mentor */}
                  <h3 className="text-base font-bold leading-snug text-slate-900 dark:text-white">
                    {offer.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Mentor:{' '}
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {offer.mentorName}
                    </span>
                  </p>

                  {/* Metadata */}
                  <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/60">
                    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      <Clock
                        className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400"
                        aria-hidden="true"
                      />
                      <span>{offer.durationMinutes} min</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                      <TimeCreditIcon className="h-4 w-4" />
                      <span>
                        {offer.creditCost} Credit{offer.creditCost === 1 ? '' : 's'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                      <span>
                        {offer.ratingCount > 0
                          ? `${offer.averageRating.toFixed(1)} (${offer.ratingCount})`
                          : 'No ratings yet'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      <CalendarClock
                        className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400"
                        aria-hidden="true"
                      />
                      <span>
                        {openSlots.length} open slot{openSlots.length === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Slot Selector & Action */}
                <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <label
                    htmlFor={`slot-select-${offer.id}`}
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Available Time Slot
                  </label>
                  <select
                    id={`slot-select-${offer.id}`}
                    value={chosenSlotId}
                    onChange={(e) =>
                      setSelectedSlots((prev) => ({
                        ...prev,
                        [offer.id]: e.target.value,
                      }))
                    }
                    disabled={isFullyBooked}
                    className="mb-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                  >
                    {isFullyBooked ? (
                      <option value="">No open slots remaining</option>
                    ) : (
                      openSlots.map((slot) => (
                        <option key={slot.id} value={slot.id}>
                          {formatDateTimeRange(slot.startTimeMs, slot.endTimeMs)}
                        </option>
                      ))
                    )}
                  </select>

                  {needsMoreCredits && (
                    <p className="mb-2 text-xs font-medium text-amber-700 dark:text-amber-300">
                      Requires {offer.creditCost} Cr (you have {activeBalance} Cr) — earn more in
                      Mentor Desk.
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={isFullyBooked}
                    onClick={() => handleBookClick(offer, chosenSlotId)}
                    className={`w-full rounded-lg px-4 py-2 text-sm font-semibold transition focus:ring-2 focus:ring-indigo-600/30 focus:outline-none ${
                      isFullyBooked
                        ? 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-500'
                        : isOwnOffer
                          ? 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200 dark:hover:bg-amber-900/60'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600'
                    }`}
                  >
                    {isFullyBooked
                      ? 'Fully Booked'
                      : isOwnOffer
                        ? 'Your Offer (Booking Blocked)'
                        : `Book Session (${offer.creditCost} Cr)`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
