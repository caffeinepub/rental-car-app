import { useState, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle } from 'lucide-react';
import type { Car } from '../backend';
import { CarCategory } from '../backend';
import { useAvailableCars } from '../hooks/useQueries';
import CarCard from '../components/CarCard';
import FilterBar from '../components/FilterBar';
import ReservationModal from '../components/ReservationModal';

const HERO_IMAGE = '/assets/generated/hero-banner.dim_1400x500.png';

export default function BrowseCars() {
  const [selectedCategory, setSelectedCategory] = useState<CarCategory | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);

  const { data: cars, isLoading, isError } = useAvailableCars();

  const filteredAndSorted = useMemo(() => {
    if (!cars) return [];
    let result = [...cars];

    if (selectedCategory !== 'all') {
      result = result.filter((car) => car.category === selectedCategory);
    }

    result.sort((a, b) => {
      const diff = Number(a.pricePerDay) - Number(b.pricePerDay);
      return sortOrder === 'asc' ? diff : -diff;
    });

    return result;
  }, [cars, selectedCategory, sortOrder]);

  return (
    <>
      {/* Hero Banner */}
      <section className="relative w-full overflow-hidden" style={{ maxHeight: '420px' }}>
        <img
          src={HERO_IMAGE}
          alt="DriveEasy Rentals — Premium Car Rental"
          className="w-full object-cover object-center"
          style={{ maxHeight: '420px', minHeight: '220px' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
        <div className="absolute inset-0 flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-lg">
              <p className="text-amber text-sm font-semibold tracking-widest uppercase mb-2">
                Premium Car Rental
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-700 text-foreground leading-tight mb-3">
                Drive Your<br />
                <span className="text-amber">Dream Car</span>
              </h1>
              <p className="text-muted-foreground text-base">
                Choose from our fleet of premium vehicles. Transparent pricing, no hidden fees.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Filter bar */}
        <FilterBar
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          sortOrder={sortOrder}
          onSortChange={setSortOrder}
          totalCount={filteredAndSorted.length}
        />

        {/* Loading state */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-surface-2 border border-border rounded-xl overflow-hidden">
                <Skeleton className="aspect-[3/2] w-full bg-surface-3" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-5 w-3/4 bg-surface-3" />
                  <Skeleton className="h-4 w-full bg-surface-3" />
                  <Skeleton className="h-10 w-full bg-surface-3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {isError && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="w-7 h-7 text-destructive" />
            </div>
            <p className="text-muted-foreground text-center">
              Failed to load cars. Please refresh the page.
            </p>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !isError && filteredAndSorted.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-14 h-14 rounded-full bg-surface-3 flex items-center justify-center text-2xl">
              🚗
            </div>
            <p className="text-muted-foreground text-center">
              No cars available in this category.
            </p>
            <button
              onClick={() => setSelectedCategory('all')}
              className="text-amber hover:text-amber-bright text-sm font-medium transition-colors"
            >
              View all cars →
            </button>
          </div>
        )}

        {/* Car grid */}
        {!isLoading && !isError && filteredAndSorted.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredAndSorted.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                onRentNow={setSelectedCar}
              />
            ))}
          </div>
        )}
      </div>

      {/* Reservation Modal */}
      {selectedCar && (
        <ReservationModal
          car={selectedCar}
          onClose={() => setSelectedCar(null)}
        />
      )}
    </>
  );
}
