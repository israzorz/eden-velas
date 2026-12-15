import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { Trim } from '../../../common/validators/transforms';
import type { PaymentMethod, SaleStatus } from '../../../entities';

export class SaleItemInputDto {
  @Trim()
  @IsString({ message: 'Selecciona una vela.' })
  velaId: string;

  @Type(() => Number)
  @IsInt({ message: 'Cada cantidad debe ser un entero mayor a 0.' })
  @Min(1, { message: 'Cada cantidad debe ser un entero mayor a 0.' })
  quantity: number;
}

export class CreateSaleDto {
  @IsArray({ message: 'Agrega al menos una vela a la venta.' })
  @ArrayNotEmpty({ message: 'Agrega al menos una vela a la venta.' })
  @ValidateNested({ each: true })
  @Type(() => SaleItemInputDto)
  items: SaleItemInputDto[];

  @IsIn(['efectivo', 'qr', 'transferencia'], {
    message: 'Selecciona un método de pago válido.',
  })
  paymentMethod: PaymentMethod;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(255, { message: 'La nota no puede superar los 255 caracteres.' })
  note?: string;
}

export class ListSalesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsDateString({}, { message: 'La fecha inicial no es válida.' })
  from?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha final no es válida.' })
  to?: string;

  @IsOptional()
  @IsString()
  sellerId?: string;

  @IsOptional()
  @IsIn(['completed', 'voided', 'all'], { message: 'El estado de venta no es válido.' })
  status?: SaleStatus | 'all';

  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;
}
