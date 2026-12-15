import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Public } from '../../common/decorators/public.decorator';
import type { AuthUser } from '../../common/interfaces/auth-user.interface';
import type { VelaDto, StockMovementDto } from '../../common/mappers';
import type { Paginated } from '../../common/utils/pagination';
import { VelasService } from './velas.service';
import {
  CreateVelaDto,
  ListVelasQueryDto,
  UpdateVelaDto,
} from './dto/velas.dto';

@ApiTags('velas')
@Controller('velas')
export class VelasController {
  constructor(private readonly velasService: VelasService) {}

  @Public()
  @Get()
  list(@Query() query: ListVelasQueryDto): Promise<Paginated<VelaDto>> {
    return this.velasService.list(query);
  }

  @Public()
  @Get('aromas')
  listAromas(): Promise<string[]> {
    return this.velasService.listAromas();
  }

  @Public()
  @Get(':id')
  getById(@Param('id') id: string): Promise<VelaDto> {
    return this.velasService.getById(id);
  }

  @ApiBearerAuth()
  @Get(':id/stock-movements')
  @Permissions('velas.manage')
  listStockMovements(@Param('id') id: string): Promise<StockMovementDto[]> {
    return this.velasService.listStockMovements(id);
  }

  @ApiBearerAuth()
  @Post()
  @Permissions('velas.manage')
  create(
    @Body() dto: CreateVelaDto,
    @CurrentUser() user: AuthUser,
  ): Promise<VelaDto> {
    return this.velasService.create(dto, { id: user.id, name: user.fullName });
  }

  @ApiBearerAuth()
  @Patch(':id')
  @Permissions('velas.manage')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateVelaDto,
    @CurrentUser() user: AuthUser,
  ): Promise<VelaDto> {
    return this.velasService.update(id, dto, { id: user.id, name: user.fullName });
  }

  @ApiBearerAuth()
  @Delete(':id')
  @Permissions('velas.manage')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.velasService.remove(id);
  }

  @ApiBearerAuth()
  @Post(':id/restore')
  @Permissions('velas.manage')
  @HttpCode(HttpStatus.OK)
  restore(@Param('id') id: string): Promise<VelaDto> {
    return this.velasService.restore(id);
  }
}
