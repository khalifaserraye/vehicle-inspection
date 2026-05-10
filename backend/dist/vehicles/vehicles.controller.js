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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var VehiclesController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.VehiclesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const vehicles_service_1 = require("./vehicles.service");
const vehicles_dto_1 = require("./vehicles.dto");
let VehiclesController = VehiclesController_1 = class VehiclesController {
    constructor(vehiclesService) {
        this.vehiclesService = vehiclesService;
        this.logger = new common_1.Logger(VehiclesController_1.name);
    }
    checkVehicle(dto) {
        this.logger.log(`POST /vehicles/check → ${dto.immatriculation}`);
        return this.vehiclesService.checkVehicle(dto.immatriculation);
    }
    getAllVehicles() {
        this.logger.log('GET /vehicles');
        return this.vehiclesService.getAllVehicles();
    }
    async uploadFile(file) {
        if (!file) {
            throw new common_1.BadRequestException('Aucun fichier fourni');
        }
        this.logger.log(`Upload reçu : ${file.originalname} (${file.size} octets)`);
        const count = await this.vehiclesService.loadExcelFile(file.path);
        return {
            success: true,
            message: `Fichier chargé avec succès`,
            vehiclesLoaded: count,
            filename: file.originalname,
        };
    }
};
exports.VehiclesController = VehiclesController;
__decorate([
    (0, common_1.Post)('check'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [vehicles_dto_1.CheckVehicleDto]),
    __metadata("design:returntype", void 0)
], VehiclesController.prototype, "checkVehicle", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], VehiclesController.prototype, "getAllVehicles", null);
__decorate([
    (0, common_1.Post)('upload'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VehiclesController.prototype, "uploadFile", null);
exports.VehiclesController = VehiclesController = VehiclesController_1 = __decorate([
    (0, common_1.Controller)('vehicles'),
    __metadata("design:paramtypes", [vehicles_service_1.VehiclesService])
], VehiclesController);
//# sourceMappingURL=vehicles.controller.js.map