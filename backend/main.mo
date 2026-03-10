import Array "mo:core/Array";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import MixinStorage "blob-storage/Mixin";

actor {
  include MixinStorage();

  type CarCategory = {
    #economy;
    #suv;
    #luxury;
    #compact;
    #van;
  };

  type Transmission = {
    #automatic;
    #manual;
  };

  type FuelType = {
    #petrol;
    #diesel;
    #electric;
    #hybrid;
  };

  type Car = {
    id : Text;
    make : Text;
    model : Text;
    year : Nat;
    category : CarCategory;
    pricePerDay : Nat;
    imageUrl : Text;
    seats : Nat;
    transmission : Transmission;
    fuelType : FuelType;
    available : Bool;
  };

  type ReservationStatus = {
    #confirmed;
    #cancelled;
  };

  type Reservation = {
    id : Text;
    carId : Text;
    customerId : Text;
    customerName : Text;
    customerEmail : Text;
    startDate : Time.Time;
    endDate : Time.Time;
    totalPrice : Nat;
    status : ReservationStatus;
  };

  module Car {
    public func compareByPrice(car1 : Car, car2 : Car) : Order.Order {
      Nat.compare(car1.pricePerDay, car2.pricePerDay);
    };

    public func compareByYear(car1 : Car, car2 : Car) : Order.Order {
      Nat.compare(car1.year, car2.year);
    };
  };

  let cars = Map.empty<Text, Car>();
  let reservations = Map.empty<Text, Reservation>();

  public shared ({ caller }) func addCar(
    id : Text,
    make : Text,
    model : Text,
    year : Nat,
    category : CarCategory,
    pricePerDay : Nat,
    imageUrl : Text,
    seats : Nat,
    transmission : Transmission,
    fuelType : FuelType,
    available : Bool,
  ) : async () {
    let car : Car = {
      id;
      make;
      model;
      year;
      category;
      pricePerDay;
      imageUrl;
      seats;
      transmission;
      fuelType;
      available;
    };
    cars.add(id, car);
  };

  public query ({ caller }) func getCars() : async [Car] {
    cars.values().toArray().sort(Car.compareByPrice);
  };

  public query ({ caller }) func getAvailableCars() : async [Car] {
    cars.values().toArray().sort(Car.compareByPrice).filter(
      func(car) { car.available }
    );
  };

  public shared ({ caller }) func createReservation(
    id : Text,
    carId : Text,
    customerId : Text,
    customerName : Text,
    customerEmail : Text,
    startDate : Time.Time,
    endDate : Time.Time,
    totalPrice : Nat,
  ) : async () {
    switch (cars.get(carId)) {
      case (null) { Runtime.trap("Car not found") };
      case (?car) {
        let reservation : Reservation = {
          id;
          carId;
          customerId;
          customerName;
          customerEmail;
          startDate;
          endDate;
          totalPrice;
          status = #confirmed;
        };
        reservations.add(id, reservation);
      };
    };
  };

  public query ({ caller }) func getReservations() : async [Reservation] {
    reservations.values().toArray();
  };

  public query ({ caller }) func getReservationsByCustomer(customerId : Text) : async [Reservation] {
    reservations.values().toArray().filter(
      func(reservation) { reservation.customerId == customerId }
    );
  };

  public shared ({ caller }) func cancelReservation(reservationId : Text) : async () {
    switch (reservations.get(reservationId)) {
      case (null) { Runtime.trap("Reservation not found") };
      case (?reservation) {
        let updatedReservation : Reservation = {
          id = reservation.id;
          carId = reservation.carId;
          customerId = reservation.customerId;
          customerName = reservation.customerName;
          customerEmail = reservation.customerEmail;
          startDate = reservation.startDate;
          endDate = reservation.endDate;
          totalPrice = reservation.totalPrice;
          status = #cancelled;
        };
        reservations.add(reservationId, updatedReservation);
      };
    };
  };

  public shared ({ caller }) func updateReservationStatus(reservationId : Text, newStatus : ReservationStatus) : async () {
    switch (reservations.get(reservationId)) {
      case (null) { Runtime.trap("Reservation not found") };
      case (?reservation) {
        let updatedReservation : Reservation = {
          id = reservation.id;
          carId = reservation.carId;
          customerId = reservation.customerId;
          customerName = reservation.customerName;
          customerEmail = reservation.customerEmail;
          startDate = reservation.startDate;
          endDate = reservation.endDate;
          totalPrice = reservation.totalPrice;
          status = newStatus;
        };
        reservations.add(reservationId, updatedReservation);
      };
    };
  };

  // Seed data
  system func preupgrade() {
    let seedCars : [Car] = [
      {
        id = "1";
        make = "Toyota";
        model = "Corolla";
        year = 2021;
        category = #economy;
        pricePerDay = 60;
        imageUrl = "https://pidgin-image-store.infura-ipfs.io/ipfs/QmRfc8gmXh1CjmPY7MfbyGkbohrmst2EdfXnwsRb5Ch1gf";
        seats = 5;
        transmission = #automatic;
        fuelType = #petrol;
        available = true;
      },
      {
        id = "2";
        make = "Honda";
        model = "Civic";
        year = 2020;
        category = #economy;
        pricePerDay = 55;
        imageUrl = "https://pidgin-image-store.infura-ipfs.io/ipfs/QmUU4VBitTE7iBfCh5qJFX3qjaxjs5w2PaHvYsd8Nf42s9";
        seats = 5;
        transmission = #automatic;
        fuelType = #petrol;
        available = true;
      },
      {
        id = "3";
        make = "Tesla";
        model = "Model S";
        year = 2022;
        category = #luxury;
        pricePerDay = 150;
        imageUrl = "https://pidgin-image-store.infura-ipfs.io/ipfs/QmbSyFJF6LkKr7UTrjtU6x3Ztc8nqZKPzeuGEqWyTHFg8p";
        seats = 5;
        transmission = #automatic;
        fuelType = #electric;
        available = true;
      },
      {
        id = "4";
        make = "Jeep";
        model = "Wrangler";
        year = 2019;
        category = #suv;
        pricePerDay = 80;
        imageUrl = "https://pidgin-image-store.infura-ipfs.io/ipfs/QmQGJPxB2MN83AWMeuUCEp9rcbprtUv5Y5NYgVnhbpjoJe";
        seats = 5;
        transmission = #manual;
        fuelType = #diesel;
        available = true;
      },
      {
        id = "5";
        make = "Ford";
        model = "Focus";
        year = 2018;
        category = #compact;
        pricePerDay = 45;
        imageUrl = "https://your-infura-image-url";
        seats = 5;
        transmission = #automatic;
        fuelType = #petrol;
        available = true;
      },
      {
        id = "6";
        make = "BMW";
        model = "5 Series";
        year = 2021;
        category = #luxury;
        pricePerDay = 120;
        imageUrl = "https://your-infura-image-url";
        seats = 5;
        transmission = #automatic;
        fuelType = #diesel;
        available = true;
      },
      {
        id = "7";
        make = "Chevrolet";
        model = "Suburban";
        year = 2020;
        category = #van;
        pricePerDay = 95;
        imageUrl = "https://your-infura-image-url";
        seats = 8;
        transmission = #automatic;
        fuelType = #petrol;
        available = true;
      },
      {
        id = "8";
        make = "Subaru";
        model = "Outback";
        year = 2021;
        category = #suv;
        pricePerDay = 70;
        imageUrl = "https://your-infura-image-url";
        seats = 5;
        transmission = #automatic;
        fuelType = #hybrid;
        available = true;
      },
    ];

    for (car in seedCars.values()) {
      cars.add(car.id, car);
    };
  };
};
