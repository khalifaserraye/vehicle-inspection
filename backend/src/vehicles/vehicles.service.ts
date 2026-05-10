import {
  Injectable,
  Logger,
  OnModuleInit,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import * as XLSX from 'xlsx';
import { VehicleRecord } from './vehicles.dto';

@Injectable()
export class VehiclesService implements OnModuleInit {
  private readonly logger = new Logger(VehiclesService.name);
  private vehicles: Map<string, VehicleRecord> = new Map();
  private lastUpdated: string | null = null;
  private readonly excelPath: string;

  constructor() {
    const uploadsDir = join(process.cwd(), 'uploads');
    if (!existsSync(uploadsDir)) {
      mkdirSync(uploadsDir, { recursive: true });
      this.logger.log(`Dossier uploads créé : ${uploadsDir}`);
    }
    this.excelPath = join(uploadsDir, 'flex.xlsm');
  }

  async onModuleInit() {
    if (existsSync(this.excelPath)) {
      this.logger.log('Fichier Excel trouvé au démarrage, chargement...');
      await this.loadExcelFile(this.excelPath);
    } else {
      this.logger.warn(
        'Aucun fichier Excel trouvé. Uploadez flex.xlsm pour initialiser les données.',
      );
    }
  }

  async loadExcelFile(filePath: string): Promise<number> {
    try {
      const workbook = XLSX.readFile(filePath, { type: 'file' });
      const sheetName = workbook.SheetNames[0];

      if (!sheetName) {
        throw new BadRequestException('Le fichier Excel est vide ou invalide');
      }

      const worksheet = workbook.Sheets[sheetName];
      const rawData = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
        header: 1,
        defval: '',
      });

      if (rawData.length < 2) {
        throw new BadRequestException(
          'Le fichier Excel doit contenir au moins une ligne de données',
        );
      }

      const headers = (rawData[0] as unknown[]).map((h) =>
        String(h).trim().toLowerCase(),
      );

      const marqueIdx = this.findColumnIndex(headers, ['marque', 'brand', 'make']);
      const modeleIdx = this.findColumnIndex(headers, ['modele', 'modèle', 'model']);
      const immatIdx = this.findColumnIndex(headers, [
        'immatriculation',
        'immat',
        'plaque',
        'registration',
        'plate',
      ]);

      if (marqueIdx === -1 || modeleIdx === -1 || immatIdx === -1) {
        throw new BadRequestException(
          `Colonnes introuvables. Colonnes détectées : ${headers.join(', ')}. ` +
            'Attendu : Marque, Modele, Immatriculation',
        );
      }

      const newVehicles = new Map<string, VehicleRecord>();
      let skipped = 0;

      for (let i = 1; i < rawData.length; i++) {
        const row = rawData[i] as unknown[];
        const marque = String(row[marqueIdx] || '').trim().toUpperCase();
        const modele = String(row[modeleIdx] || '').trim().toUpperCase();
        const rawImmat = String(row[immatIdx] || '').trim();

        if (!rawImmat || !marque) {
          skipped++;
          continue;
        }

        const immatriculation = this.normalizeImmatriculation(rawImmat);

        newVehicles.set(immatriculation, { marque, modele, immatriculation });
      }

      this.vehicles = newVehicles;
      this.lastUpdated = new Date().toISOString();

      this.logger.log(
        `Chargé ${newVehicles.size} véhicule(s) (${skipped} ligne(s) ignorée(s))`,
      );

      return newVehicles.size;
    } catch (err) {
      if (err instanceof BadRequestException) throw err;
      this.logger.error('Erreur lors de la lecture du fichier Excel', err);
      throw new InternalServerErrorException(
        'Impossible de lire le fichier Excel : ' + err.message,
      );
    }
  }

  checkVehicle(rawImmatriculation: string): {
    inspect: boolean;
    message: string;
    vehicle: VehicleRecord | null;
  } {
    const immatriculation = this.normalizeImmatriculation(rawImmatriculation);
    this.logger.debug(`Vérification : ${immatriculation}`);

    const vehicle = this.vehicles.get(immatriculation);

    if (vehicle) {
      this.logger.log(`❌ À NE PAS INSPECTER : ${immatriculation}`);
      return {
        inspect: false,
        message: 'VOITURE À NE PAS INSPECTER',
        vehicle,
      };
    }

    this.logger.log(`✅ À INSPECTER : ${immatriculation}`);
    return {
      inspect: true,
      message: 'VOITURE À INSPECTER',
      vehicle: null,
    };
  }

  getAllVehicles(): { total: number; vehicles: VehicleRecord[]; lastUpdated: string | null } {
    return {
      total: this.vehicles.size,
      vehicles: Array.from(this.vehicles.values()),
      lastUpdated: this.lastUpdated,
    };
  }

  private normalizeImmatriculation(raw: string): string {
    return raw
      .toUpperCase()
      .replace(/\s+/g, '')
      .replace(/[–—]/g, '-');
  }

  private findColumnIndex(headers: string[], candidates: string[]): number {
    for (const candidate of candidates) {
      const idx = headers.findIndex(
        (h) => h === candidate || h.includes(candidate),
      );
      if (idx !== -1) return idx;
    }
    return -1;
  }
}
