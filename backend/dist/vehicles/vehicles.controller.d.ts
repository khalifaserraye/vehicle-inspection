import { VehiclesService } from './vehicles.service';
import { CheckVehicleDto } from './vehicles.dto';
export declare class VehiclesController {
    private readonly vehiclesService;
    private readonly logger;
    constructor(vehiclesService: VehiclesService);
    checkVehicle(dto: CheckVehicleDto): {
        inspect: boolean;
        message: string;
        vehicle: import("./vehicles.dto").VehicleRecord | null;
    };
    getAllVehicles(): {
        total: number;
        vehicles: import("./vehicles.dto").VehicleRecord[];
        lastUpdated: string | null;
    };
    uploadFile(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        vehiclesLoaded: number;
        filename: string;
    }>;
}
