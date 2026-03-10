import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Car {
    id: string;
    model: string;
    make: string;
    year: bigint;
    available: boolean;
    seats: bigint;
    pricePerDay: bigint;
    imageUrl: string;
    transmission: Transmission;
    fuelType: FuelType;
    category: CarCategory;
}
export type Time = bigint;
export interface Reservation {
    id: string;
    customerName: string;
    status: ReservationStatus;
    endDate: Time;
    carId: string;
    customerId: string;
    totalPrice: bigint;
    customerEmail: string;
    startDate: Time;
}
export enum CarCategory {
    suv = "suv",
    van = "van",
    economy = "economy",
    compact = "compact",
    luxury = "luxury"
}
export enum FuelType {
    petrol = "petrol",
    hybrid = "hybrid",
    diesel = "diesel",
    electric = "electric"
}
export enum ReservationStatus {
    cancelled = "cancelled",
    confirmed = "confirmed"
}
export enum Transmission {
    automatic = "automatic",
    manual = "manual"
}
export interface backendInterface {
    addCar(id: string, make: string, model: string, year: bigint, category: CarCategory, pricePerDay: bigint, imageUrl: string, seats: bigint, transmission: Transmission, fuelType: FuelType, available: boolean): Promise<void>;
    cancelReservation(reservationId: string): Promise<void>;
    createReservation(id: string, carId: string, customerId: string, customerName: string, customerEmail: string, startDate: Time, endDate: Time, totalPrice: bigint): Promise<void>;
    getAvailableCars(): Promise<Array<Car>>;
    getCars(): Promise<Array<Car>>;
    getReservations(): Promise<Array<Reservation>>;
    getReservationsByCustomer(customerId: string): Promise<Array<Reservation>>;
    updateReservationStatus(reservationId: string, newStatus: ReservationStatus): Promise<void>;
}
