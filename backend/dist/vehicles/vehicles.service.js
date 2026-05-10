"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var VehiclesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.VehiclesService = void 0;
const common_1 = require("@nestjs/common");
const path_1 = require("path");
const fs_1 = require("fs");
const XLSX = require("xlsx");
let VehiclesService = VehiclesService_1 = class VehiclesService {
    constructor() {
        this.logger = new common_1.Logger(VehiclesService_1.name);
        this.vehicles = new Map();
        this.lastUpdated = null;
        const uploadsDir = (0, path_1.join)(process.cwd(), 'uploads');
        if (!(0, fs_1.existsSync)(uploadsDir)) {
            (0, fs_1.mkdirSync)(uploadsDir, { recursive: true });
            this.logger.log(`Dossier uploads créé : ${uploadsDir}`);
        }
        this.excelPath = (0, path_1.join)(uploadsDir, 'flex.xlsm');
    }
    async onModuleInit() {
        if ((0, fs_1.existsSync)(this.excelPath)) {
            this.logger.log('Fichier Excel trouvé au démarrage, chargement...');
            await this.loadExcelFile(this.excelPath);
        }
        else {
            this.logger.warn('Aucun fichier Excel trouvé. Uploadez flex.xlsm pour initialiser les données.');
        }
    }
    async loadExcelFile(filePath) {
        try {
            const workbook = XLSX.readFile(filePath, { type: 'file' });
            const sheetName = workbook.SheetNames[0];
            if (!sheetName) {
                throw new common_1.BadRequestException('Le fichier Excel est vide ou invalide');
            }
            const worksheet = workbook.Sheets[sheetName];
            const rawData = XLSX.utils.sheet_to_json(worksheet, {
                header: 1,
                defval: '',
            });
            if (rawData.length < 2) {
                throw new common_1.BadRequestException('Le fichier Excel doit contenir au moins une ligne de données');
            }
            const headers = rawData[0].map((h) => String(h).trim().toLowerCase());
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
                throw new common_1.BadRequestException(`Colonnes introuvables. Colonnes détectées : ${headers.join(', ')}. ` +
                    'Attendu : Marque, Modele, Immatriculation');
            }
            const newVehicles = new Map();
            let skipped = 0;
            for (let i = 1; i < rawData.length; i++) {
                const row = rawData[i];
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
            this.logger.log(`Chargé ${newVehicles.size} véhicule(s) (${skipped} ligne(s) ignorée(s))`);
            return newVehicles.size;
        }
        catch (err) {
            if (err instanceof common_1.BadRequestException)
                throw err;
            this.logger.error('Erreur lors de la lecture du fichier Excel', err);
            throw new common_1.InternalServerErrorException('Impossible de lire le fichier Excel : ' + err.message);
        }
    }
    checkVehicle(rawImmatriculation) {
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
    getAllVehicles() {
        return {
            total: this.vehicles.size,
            vehicles: Array.from(this.vehicles.values()),
            lastUpdated: this.lastUpdated,
        };
    }
    normalizeImmatriculation(raw) {
        return raw
            .toUpperCase()
            .replace(/\s+/g, '')
            .replace(/[–—]/g, '-');
    }
    findColumnIndex(headers, candidates) {
        for (const candidate of candidates) {
            const idx = headers.findIndex((h) => h === candidate || h.includes(candidate));
            if (idx !== -1)
                return idx;
        }
        return -1;
    }
};
exports.VehiclesService = VehiclesService;
exports.VehiclesService = VehiclesService = VehiclesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], VehiclesService);
//# sourceMappingURL=vehicles.service.js.map