// Export all services
export { default as api, apiUtils } from './api';
export { authService } from './authService';
export { destinationService } from './destinationService';
export { vehicleService } from './vehicleService';
export { driverService } from './driverService';
export { travelService } from './travelService';

// Export types
export type { ApiResponse, PaginatedResponse } from './api';
export type { LoginCredentials, LoginResponse } from './authService';
export type { DestinationCreateData, DestinationUpdateData } from './destinationService';
export type { VehicleCreateData, VehicleUpdateData } from './vehicleService';
export type { DriverCreateData, DriverUpdateData } from './driverService';
export type { TravelCreateData, TravelUpdateData } from './travelService';
