// Export all services
export { default as api, apiUtils } from './api';
export { authService } from './authService';
export { destinationService } from './destinationService';
export { vehicleService } from './vehicleService';
export { driverService } from './driverService';
export { travelService } from './travelService';
export { customerService } from './customerService';
export { reservationService } from './reservationService';
export { userService } from './userService';
export { printService } from './printService';
export { handlingService } from './handlingService';

// Export types
export type { ApiResponse, PaginatedResponse } from './api';
export type { LoginCredentials, LoginResponse } from './authService';
export type { DestinationCreateData, DestinationUpdateData } from './destinationService';
export type { VehicleCreateData, VehicleUpdateData } from './vehicleService';
export type { DriverCreateData, DriverUpdateData } from './driverService';
export type { TravelCreateData, TravelUpdateData } from './travelService';
export type { CustomerCreateData, CustomerUpdateData } from './customerService';
export type { ReservationCreateData, ReservationUpdateData } from './reservationService';
export type { User, UserCreateData, UserUpdateData } from './userService';
export type { PrintOptions, PrintResponse } from './printService';
