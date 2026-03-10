import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Car, Reservation } from '../backend';

export function useAvailableCars() {
  const { actor, isFetching } = useActor();

  return useQuery<Car[]>({
    queryKey: ['availableCars'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAvailableCars();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCar(carId: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Car | null>({
    queryKey: ['car', carId],
    queryFn: async () => {
      if (!actor || !carId) return null;
      const cars = await actor.getCars();
      return cars.find(c => c.id === carId) ?? null;
    },
    enabled: !!actor && !isFetching && !!carId,
  });
}

export function useAllCars() {
  const { actor, isFetching } = useActor();

  return useQuery<Car[]>({
    queryKey: ['allCars'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCars();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useReservationsByCustomer(email: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Reservation[]>({
    queryKey: ['reservations', email],
    queryFn: async () => {
      if (!actor || !email) return [];
      return actor.getReservationsByCustomer(email);
    },
    enabled: !!actor && !isFetching && !!email,
  });
}

export function useCreateReservation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: string;
      carId: string;
      customerId: string;
      customerName: string;
      customerEmail: string;
      startDate: bigint;
      endDate: bigint;
      totalPrice: bigint;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createReservation(
        params.id,
        params.carId,
        params.customerId,
        params.customerName,
        params.customerEmail,
        params.startDate,
        params.endDate,
        params.totalPrice
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['availableCars'] });
    },
  });
}

export function useCancelReservation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reservationId: string) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.cancelReservation(reservationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
    },
  });
}
