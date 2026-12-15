import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { SeedService } from '../../database/seed.service';

@ApiTags('demo')
@ApiBearerAuth()
@Controller('demo')
export class DemoController {
  constructor(private readonly seedService: SeedService) {}

  /** Solo responde en NODE_ENV=demo; en cualquier otro entorno devuelve 404. */
  @Post('reset')
  @Permissions('admin.panel')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reset(): Promise<void> {
    await this.seedService.reset();
  }
}
