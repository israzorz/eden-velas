import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { DemoController } from './demo.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [DemoController],
})
export class DemoModule {}
