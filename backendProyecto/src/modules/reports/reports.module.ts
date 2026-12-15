import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vela, Sale, SaleItem } from '../../entities';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';

@Module({
  imports: [TypeOrmModule.forFeature([Sale, SaleItem, Vela])],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
