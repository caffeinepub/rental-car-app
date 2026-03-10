import { Users, Zap, Fuel, Star } from 'lucide-react';
import type { Car } from '../backend';
import { CarCategory, Transmission, FuelType } from '../backend';
import { Badge } from '@/components/ui/badge';

const CAR_PLACEHOLDER = '/assets/generated/car-placeholder.dim_600x400.png';

const CATEGORY_LABELS: Record<CarCategory, string> = {
  [CarCategory.economy]: 'Economy',
  [CarCategory.compact]: 'Compact',
  [CarCategory.suv]: 'SUV',
  [CarCategory.luxury]: 'Luxury',
  [CarCategory.van]: 'Van',
};

const CATEGORY_COLORS: Record<CarCategory, string> = {
  [CarCategory.economy]: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  [CarCategory.compact]: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  [CarCategory.suv]: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  [CarCategory.luxury]: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  [CarCategory.van]: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
};

const FUEL_ICONS: Record<FuelType, string> = {
  [FuelType.petrol]: '⛽',
  [FuelType.diesel]: '🛢️',
  [FuelType.electric]: '⚡',
  [FuelType.hybrid]: '🌿',
};

interface CarCardProps {
  car: Car;
  onRentNow: (car: Car) => void;
}

export default function CarCard({ car, onRentNow }: CarCardProps) {
  const imageUrl = car.imageUrl && car.imageUrl.startsWith('http') && !car.imageUrl.includes('your-infura')
    ? car.imageUrl
    : CAR_PLACEHOLDER;

  return (
    <article className="group bg-surface-2 border border-border rounded-xl overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 flex flex-col">
      {/* Image */}
      <div className="relative overflow-hidden bg-surface-3 aspect-[3/2]">
        <img
          src={imageUrl}
          alt={`${car.make} ${car.model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = CAR_PLACEHOLDER;
          }}
        />
        {/* Category badge overlay */}
        <div className="absolute top-3 left-3">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${CATEGORY_COLORS[car.category]}`}>
            {CATEGORY_LABELS[car.category]}
          </span>
        </div>
        {/* Year badge */}
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-black/50 text-white border border-white/10 backdrop-blur-sm">
            {car.year.toString()}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        {/* Title */}
        <div className="mb-3">
          <h3 className="font-display text-lg font-700 text-foreground leading-tight">
            {car.make} {car.model}
          </h3>
        </div>

        {/* Specs row */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            {car.seats.toString()} seats
          </span>
          <span className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" />
            {car.transmission === Transmission.automatic ? 'Auto' : 'Manual'}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-xs">{FUEL_ICONS[car.fuelType]}</span>
            <span className="capitalize">{car.fuelType}</span>
          </span>
        </div>

        {/* Price + CTA */}
        <div className="mt-auto flex items-center justify-between">
          <div>
            <span className="text-2xl font-display font-700 text-amber">
              ${car.pricePerDay.toString()}
            </span>
            <span className="text-xs text-muted-foreground ml-1">/day</span>
          </div>
          <button
            onClick={() => onRentNow(car)}
            className="px-5 py-2.5 bg-amber text-surface-1 rounded-lg text-sm font-semibold hover:bg-amber-bright transition-all duration-200 hover:shadow-amber-glow active:scale-95"
          >
            Rent Now
          </button>
        </div>
      </div>
    </article>
  );
}
