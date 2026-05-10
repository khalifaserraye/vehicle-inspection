export interface VehicleRecord {
  marque: string;
  modele: string;
  immatriculation: string;
}

export interface CheckVehicleResponse {
  inspect: boolean;
  message: string;
  vehicle: VehicleRecord | null;
}

export interface VehiclesListResponse {
  total: number;
  vehicles: VehicleRecord[];
  lastUpdated: string | null;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  vehiclesLoaded: number;
  filename: string;
}
