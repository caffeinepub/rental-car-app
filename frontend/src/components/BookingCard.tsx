import { Calendar, Car, DollarSign, Loader2 } from 'lucide-react';
import type { Reservation, Car as CarType } from '../backend';
import { ReservationStatus } from '../backend';

interface BookingCardProps {
  reservation: Reservation;
  car: CarType | null | undefined;
  onCancel: (id: string) => void;
  isCancelling: boolean;
}

function formatDate(ns: bigint): string {
  const ms = Number(ns) / 1_000_000;
  return new Date(ms).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function BookingCard({ reservation, car, onCancel, isCancelling }: BookingCardProps) {
  const isConfirmed = reservation.status === ReservationStatus.confirmed;

  return (
    <article className="bg-surface-2 border border-border rounded-xl p-5 shadow-card hover:shadow-card-hover transition-all duration-300">
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Left: Car info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <h3 className="font-display text-lg font-700 text-foreground">
                {car ? `${car.make} ${car.model}` : `Car #${reservation.carId}`}
              </h3>
              {car && (
                <p className="text-sm text-muted-foreground capitalize">
                  {car.year.toString()} · {car.category}
                </p>
              )}
            </div>
            {/* Status badge */}
            <span
              className={`shrink-0 inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                isConfirmed
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : 'bg-red-500/15 text-red-400 border-red-500/30'
              }`}
            >
              {isConfirmed ? '● Confirmed' : '✕ Cancelled'}
            </span>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4 text-amber shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground/70">Pick-up</p>
                <p className="text-foreground font-medium">{formatDate(reservation.startDate)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4 text-amber shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground/70">Return</p>
                <p className="text-foreground font-medium">{formatDate(reservation.endDate)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <DollarSign className="w-4 h-4 text-amber shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground/70">Total</p>
                <p className="text-amber font-display font-700 text-lg">${reservation.totalPrice.toString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Cancel button */}
        {isConfirmed && (
          <div className="flex sm:flex-col items-center justify-end sm:justify-center">
            <button
              onClick={() => onCancel(reservation.id)}
              disabled={isCancelling}
              className="px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
            >
              {isCancelling ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Cancelling...
                </>
              ) : (
                'Cancel Booking'
              )}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
