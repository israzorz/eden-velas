import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vela, Sale, SaleItem } from '../../entities';
import { InventoryModule } from '../inventory/inventory.module';
import { SalesController } from './sales.controller';
import { SalesService } from './sales.service';

@Module({
  imports: [TypeOrmModule.forFeature([Sale, SaleItem, Vela]), InventoryModule],
  controllers: [SalesController],
  providers: [SalesService],
})
export class SalesModule {}
