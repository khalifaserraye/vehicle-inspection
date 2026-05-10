import {
  Controller,
  Get,
  Post,
  Body,
  UploadedFile,
  UseInterceptors,
  Logger,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { VehiclesService } from './vehicles.service';
import { CheckVehicleDto } from './vehicles.dto';

@Controller('vehicles')
export class VehiclesController {
  private readonly logger = new Logger(VehiclesController.name);

  constructor(private readonly vehiclesService: VehiclesService) {}

  @Post('check')
  @HttpCode(HttpStatus.OK)
  checkVehicle(@Body() dto: CheckVehicleDto) {
    this.logger.log(`POST /vehicles/check → ${dto.immatriculation}`);
    return this.vehiclesService.checkVehicle(dto.immatriculation);
  }

  @Get()
  getAllVehicles() {
    this.logger.log('GET /vehicles');
    return this.vehiclesService.getAllVehicles();
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Aucun fichier fourni');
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
}
