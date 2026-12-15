import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vela } from '../../entities';
import { InventoryModule } from '../inventory/inventory.module';
import { VelasController } from './velas.controller';
import { VelasService } from './velas.service';

@Module({
  imports: [TypeOrmModule.forFeature([Vela]), InventoryModule],
  controllers: [VelasController],
  providers: [VelasService],
})
export class VelasModule {}
