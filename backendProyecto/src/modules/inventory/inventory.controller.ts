import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import type { AuthUser } from '../../common/interfaces/auth-user.interface';
import type { StockMovementDto, StockStatusDto } from '../../common/mappers';
import type { Paginated } from '../../common/utils/pagination';
import {
  CreateMovementDto,
  ListMovementsQueryDto,
  StockStatusQueryDto,
} from './dto/inventory.dto';
import { InventoryService } from './inventory.service';

@ApiTags('inventory')
@ApiBearerAuth()
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post('movements')
  @Permissions('inventory.manage')
  registerMovement(
    @Body() dto: CreateMovementDto,
    @CurrentUser() user: AuthUser,
  ): Promise<StockMovementDto> {
    return this.inventoryService.registerMovement(dto, {
      id: user.id,
      name: user.fullName,
    });
  }

  @Get('movements')
  @Permissions('inventory.manage')
  listMovements(
    @Query() query: ListMovementsQueryDto,
  ): Promise<Paginated<StockMovementDto>> {
    return this.inventoryService.listMovements(query);
  }

  @Get('stock')
  @Permissions('inventory.view')
  getStockStatus(@Query() query: StockStatusQueryDto): Promise<Paginated<StockStatusDto>> {
    return this.inventoryService.getStockStatus(query);
  }
}
