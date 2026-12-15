import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import type { AuthUser } from '../../common/interfaces/auth-user.interface';
import type { SaleDto } from '../../common/mappers';
import type { Paginated } from '../../common/utils/pagination';
import { CreateSaleDto, ListSalesQueryDto } from './dto/sales.dto';
import { SalesService, type TodaySalesSummaryDto } from './sales.service';

@ApiTags('sales')
@ApiBearerAuth()
@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @Permissions('sales.register')
  create(@Body() dto: CreateSaleDto, @CurrentUser() user: AuthUser): Promise<SaleDto> {
    return this.salesService.create(dto, user);
  }

  @Get()
  @Permissions('sales.viewOwn')
  list(
    @Query() query: ListSalesQueryDto,
    @CurrentUser() user: AuthUser,
  ): Promise<Paginated<SaleDto>> {
    return this.salesService.list(query, user);
  }

  @Get('today')
  @Permissions('sales.viewOwn')
  listToday(@CurrentUser() user: AuthUser): Promise<TodaySalesSummaryDto> {
    return this.salesService.listToday(user);
  }

  @Get(':id')
  @Permissions('sales.viewOwn')
  getById(@Param('id') id: string, @CurrentUser() user: AuthUser): Promise<SaleDto> {
    return this.salesService.getById(id, user);
  }

  @Post(':id/void')
  @Permissions('sales.void')
  @HttpCode(HttpStatus.OK)
  voidSale(@Param('id') id: string, @CurrentUser() user: AuthUser): Promise<SaleDto> {
    return this.salesService.voidSale(id, user);
  }
}
