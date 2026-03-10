import { useState, useEffect } from 'react';
import { X, Calendar, User, Mail, Car as CarIcon, Users, Zap, Fuel, CheckCircle2, Loader2 } from 'lucide-react';
import type { Car } from '../backend';
import { CarCategory, Transmission, FuelType } from '../backend';
import { useCreateReservation } from '../hooks/useQueries';
import { toast } from 'sonner';

const CAR_PLACEHOLDER = '/assets/generated/car-placeholder.dim_600x400.png';

const CATEGORY_LABELS: Record<CarCategory, string> = {
  [CarCategory.economy]: 'Economy',
  [CarCategory.compact]: 'Compact',
  [CarCategory.suv]: 'SUV',
  [CarCategory.luxury]: 'Luxury',
  [CarCategory.van]: 'Van',
};

const FUEL_LABELS: Record<FuelType, string> = {
  [FuelType.petrol]: 'Petrol',
  [FuelType.diesel]: 'Diesel',
  [FuelType.electric]: 'Electric',
  [FuelType.hybrid]: 'Hybrid',
};

interface ReservationModalProps {
  car: Car;
  onClose: () => void;
}

function generateId(): string {
  return `res_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export default function ReservationModal({ car, onClose }: ReservationModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const createReservation = useCreateReservation();

  const imageUrl = car.imageUrl && car.imageUrl.startsWith('http') && !car.imageUrl.includes('your-infura')
    ? car.imageUrl
    : CAR_PLACEHOLDER;

  // Calculate total price
  const totalDays = (() => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  })();

  const totalPrice = totalDays * Number(car.pricePerDay);

  // Get today's date string for min date
  const today = new Date().toISOString().split('T')[0];

  function validate(): boolean {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Name is required';
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = 'Invalid email address';
    if (!startDate) newErrors.startDate = 'Pick-up date is required';
    if (!endDate) newErrors.endDate = 'Return date is required';
    if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
      newErrors.endDate = 'Return date must be after pick-up date';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const startMs = new Date(startDate).getTime();
    const endMs = new Date(endDate).getTime();
    // Convert to nanoseconds for IC Time
    const startNs = BigInt(startMs) * BigInt(1_000_000);
    const endNs = BigInt(endMs) * BigInt(1_000_000);

    try {
      await createReservation.mutateAsync({
        id: generateId(),
        carId: car.id,
        customerId: email,
        customerName: name.trim(),
        customerEmail: email.trim(),
        startDate: startNs,
        endDate: endNs,
        totalPrice: BigInt(totalPrice),
      });
      setSuccess(true);
    } catch (err) {
      toast.error('Failed to create reservation. Please try again.');
    }
  }

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Modal */}
      <div className="relative bg-surface-2 border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-fade-in">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-surface-3 hover:bg-surface-4 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {success ? (
          /* Success state */
          <div className="p-10 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <h2 className="font-display text-2xl font-700 text-foreground">Booking Confirmed!</h2>
            <p className="text-muted-foreground max-w-sm">
              Your reservation for the <strong className="text-foreground">{car.make} {car.model}</strong> has been confirmed.
              Check your bookings using your email address.
            </p>
            <div className="bg-surface-3 rounded-xl p-4 w-full max-w-xs text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pick-up</span>
                <span className="text-foreground font-medium">{new Date(startDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Return</span>
                <span className="text-foreground font-medium">{new Date(endDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2">
                <span className="text-muted-foreground">Total</span>
                <span className="text-amber font-700 font-display text-lg">${totalPrice}</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="mt-2 px-8 py-2.5 bg-amber text-surface-1 rounded-lg font-semibold hover:bg-amber-bright transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            {/* Car info header */}
            <div className="relative h-48 overflow-hidden rounded-t-2xl">
              <img
                src={imageUrl}
                alt={`${car.make} ${car.model}`}
                className="w-full h-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).src = CAR_PLACEHOLDER; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-2 via-black/30 to-transparent" />
              <div className="absolute bottom-4 left-5">
                <h2 className="font-display text-2xl font-700 text-white drop-shadow-lg">
                  {car.make} {car.model}
                </h2>
                <p className="text-white/70 text-sm">{car.year.toString()} · {CATEGORY_LABELS[car.category]}</p>
              </div>
            </div>

            {/* Car specs */}
            <div className="px-6 py-4 border-b border-border">
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-amber" />
                  {car.seats.toString()} seats
                </span>
                <span className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber" />
                  {car.transmission === Transmission.automatic ? 'Automatic' : 'Manual'}
                </span>
                <span className="flex items-center gap-1.5">
                  <Fuel className="w-4 h-4 text-amber" />
                  {FUEL_LABELS[car.fuelType]}
                </span>
                <span className="flex items-center gap-1.5 ml-auto">
                  <span className="text-amber font-display font-700 text-xl">${car.pricePerDay.toString()}</span>
                  <span className="text-xs">/day</span>
                </span>
              </div>
            </div>

            {/* Reservation form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <h3 className="font-display text-lg font-600 text-foreground">Your Details</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className={`w-full pl-9 pr-3 py-2.5 bg-surface-3 border rounded-lg text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-amber/50 transition-colors ${errors.name ? 'border-destructive' : 'border-border'}`}
                    />
                  </div>
                  {errors.name && <p className="text-destructive text-xs mt-1">{errors.name}</p>}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john@example.com"
                      className={`w-full pl-9 pr-3 py-2.5 bg-surface-3 border rounded-lg text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-amber/50 transition-colors ${errors.email ? 'border-destructive' : 'border-border'}`}
                    />
                  </div>
                  {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
                </div>

                {/* Start date */}
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                    Pick-up Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="date"
                      value={startDate}
                      min={today}
                      onChange={(e) => setStartDate(e.target.value)}
                      className={`w-full pl-9 pr-3 py-2.5 bg-surface-3 border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-amber/50 transition-colors [color-scheme:dark] ${errors.startDate ? 'border-destructive' : 'border-border'}`}
                    />
                  </div>
                  {errors.startDate && <p className="text-destructive text-xs mt-1">{errors.startDate}</p>}
                </div>

                {/* End date */}
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                    Return Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="date"
                      value={endDate}
                      min={startDate || today}
                      onChange={(e) => setEndDate(e.target.value)}
                      className={`w-full pl-9 pr-3 py-2.5 bg-surface-3 border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-amber/50 transition-colors [color-scheme:dark] ${errors.endDate ? 'border-destructive' : 'border-border'}`}
                    />
                  </div>
                  {errors.endDate && <p className="text-destructive text-xs mt-1">{errors.endDate}</p>}
                </div>
              </div>

              {/* Price summary */}
              {totalDays > 0 && (
                <div className="bg-surface-3 rounded-xl p-4 border border-amber/20">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">
                      ${car.pricePerDay.toString()} × {totalDays} {totalDays === 1 ? 'day' : 'days'}
                    </span>
                    <span className="text-muted-foreground">Subtotal</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-foreground font-medium">Total Price</span>
                    <span className="text-amber font-display font-700 text-2xl">${totalPrice}</span>
                  </div>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={createReservation.isPending}
                className="w-full py-3 bg-amber text-surface-1 rounded-lg font-semibold text-sm hover:bg-amber-bright transition-all duration-200 hover:shadow-amber-glow disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {createReservation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Confirming...
                  </>
                ) : (
                  'Confirm Reservation'
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
