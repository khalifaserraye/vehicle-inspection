import { OnModuleInit } from '@nestjs/common';
import { VehicleRecord } from './vehicles.dto';
export declare class VehiclesService implements OnModuleInit {
    private readonly logger;
    private vehicles;
    private lastUpdated;
    private readonly excelPath;
    constructor();
    onModuleInit(): Promise<void>;
    loadExcelFile(filePath: string): Promise<number>;
    checkVehicle(rawImmatriculation: string): {
        inspect: boolean;
        message: string;
        vehicle: VehicleRecord | null;
    };
    getAllVehicles(): {
        total: number;
        vehicles: VehicleRecord[];
        lastUpdated: string | null;
    };
    private normalizeImmatriculation;
    private findColumnIndex;
}
