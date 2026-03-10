import { useState } from 'react';
import { Search, Loader2, BookOpen, AlertCircle } from 'lucide-react';
import { useReservationsByCustomer, useCancelReservation, useAllCars } from '../hooks/useQueries';
import BookingCard from '../components/BookingCard';
import type { Car } from '../backend';
import { toast } from 'sonner';

export default function MyBookings() {
  const [emailInput, setEmailInput] = useState('');
  const [searchEmail, setSearchEmail] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const { data: reservations, isLoading, isError, refetch } = useReservationsByCustomer(searchEmail);
  const { data: allCars } = useAllCars();
  const cancelReservation = useCancelReservation();

  const carMap = new Map<string, Car>(allCars?.map((c) => [c.id, c]) ?? []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = emailInput.trim();
    if (!trimmed) return;
    setSearchEmail(trimmed);
  }

  async function handleCancel(reservationId: string) {
    setCancellingId(reservationId);
    try {
      await cancelReservation.mutateAsync(reservationId);
      toast.success('Booking cancelled successfully.');
      refetch();
    } catch {
      toast.error('Failed to cancel booking. Please try again.');
    } finally {
      setCancellingId(null);
    }
  }

  const sortedReservations = reservations
    ? [...reservations].sort((a, b) => Number(b.startDate) - Number(a.startDate))
    : [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page header */}
      <div className="mb-8">
        <p className="text-amber text-sm font-semibold tracking-widest uppercase mb-1">
          Manage Reservations
        </p>
        <h1 className="font-display text-4xl font-700 text-foreground mb-2">My Bookings</h1>
        <p className="text-muted-foreground">
          Enter your email address to view and manage your reservations.
        </p>
      </div>

      {/* Email search */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Enter your email address..."
              className="w-full pl-10 pr-4 py-3 bg-surface-2 border border-border rounded-xl text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-amber/50 transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={!emailInput.trim() || isLoading}
            className="px-6 py-3 bg-amber text-surface-1 rounded-xl font-semibold text-sm hover:bg-amber-bright transition-all duration-200 hover:shadow-amber-glow disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Looking up...
              </>
            ) : (
              'Look Up'
            )}
          </button>
        </div>
      </form>

      {/* Results */}
      {searchEmail && (
        <>
          {isLoading && (
            <div className="flex items-center justify-center py-16 gap-3 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin text-amber" />
              <span>Loading your bookings...</span>
            </div>
          )}

          {isError && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertCircle className="w-7 h-7 text-destructive" />
              </div>
              <p className="text-muted-foreground">Failed to load bookings. Please try again.</p>
            </div>
          )}

          {!isLoading && !isError && sortedReservations.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-16 h-16 rounded-full bg-surface-3 flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-foreground font-medium mb-1">No bookings found</p>
                <p className="text-muted-foreground text-sm">
                  No reservations found for <strong className="text-foreground">{searchEmail}</strong>.
                </p>
              </div>
            </div>
          )}

          {!isLoading && !isError && sortedReservations.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">
                  Found <strong className="text-foreground">{sortedReservations.length}</strong>{' '}
                  {sortedReservations.length === 1 ? 'booking' : 'bookings'} for{' '}
                  <strong className="text-amber">{searchEmail}</strong>
                </p>
              </div>
              {sortedReservations.map((reservation) => (
                <BookingCard
                  key={reservation.id}
                  reservation={reservation}
                  car={carMap.get(reservation.carId)}
                  onCancel={handleCancel}
                  isCancelling={cancellingId === reservation.id}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Initial state (no search yet) */}
      {!searchEmail && (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <div className="w-20 h-20 rounded-full bg-surface-3 flex items-center justify-center text-3xl">
            🔍
          </div>
          <div>
            <p className="text-foreground font-medium mb-1">Find Your Bookings</p>
            <p className="text-muted-foreground text-sm max-w-xs">
              Enter the email address you used when making your reservation to view your bookings.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
