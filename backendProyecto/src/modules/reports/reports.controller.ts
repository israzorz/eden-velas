import { Controller, Get, Query, StreamableFile } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { ReportQueryDto } from './dto/reports.dto';
import { ReportsService, type DashboardDto, type ReportDto } from './reports.service';

@ApiTags('reports')
@ApiBearerAuth()
@Permissions('reports.view')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  getDashboard(): Promise<DashboardDto> {
    return this.reportsService.getDashboard();
  }

  @Get()
  getReport(@Query() query: ReportQueryDto): Promise<ReportDto> {
    return this.reportsService.getReport(query);
  }

  @Get('export')
  @Permissions('reports.export')
  async exportPdf(@Query() query: ReportQueryDto): Promise<StreamableFile> {
    return this.reportsService.exportPdf(query);
  }
}
