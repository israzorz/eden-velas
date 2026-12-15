import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Permissions } from '../../common/decorators/permissions.decorator';
import type { AccessLogDto } from '../../common/mappers';
import type { Paginated } from '../../common/utils/pagination';
import { AccessLogsService } from './access-logs.service';
import { ListAccessLogsQueryDto } from './dto/access-logs.dto';

@ApiTags('access-logs')
@ApiBearerAuth()
@Permissions('accessLogs.view')
@Controller('access-logs')
export class AccessLogsController {
  constructor(private readonly accessLogsService: AccessLogsService) {}

  @Get()
  list(@Query() query: ListAccessLogsQueryDto): Promise<Paginated<AccessLogDto>> {
    return this.accessLogsService.list(query);
  }
}
