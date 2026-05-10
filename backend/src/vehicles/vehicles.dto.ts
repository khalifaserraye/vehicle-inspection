import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class CheckVehicleDto {
  @IsString()
  @IsNotEmpty({ message: "L'immatriculation ne peut pas être vide" })
  @MinLength(2, { message: "L'immatriculation est trop courte" })
  immatriculation: string;
}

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
