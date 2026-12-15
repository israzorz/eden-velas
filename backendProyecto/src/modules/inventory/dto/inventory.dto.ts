import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { ToBoolean, Trim } from '../../../common/validators/transforms';
import type { StockMovementType } from '../../../entities';
import type { StockLevel } from '../../../common/mappers';

export class CreateMovementDto {
  @Trim()
  @IsString({ message: 'Selecciona una vela.' })
  @MinLength(1, { message: 'Selecciona una vela.' })
  velaId: string;

  @IsIn(['entrada', 'salida', 'ajuste'], { message: 'El tipo de movimiento no es válido.' })
  type: 'entrada' | 'salida' | 'ajuste';

  @IsOptional()
  @IsIn(['sumar', 'restar'], { message: 'Indica si el ajuste suma o resta unidades.' })
  direction?: 'sumar' | 'restar';

  @Type(() => Number)
  @IsInt({ message: 'La cantidad debe ser un entero mayor a 0.' })
  @Min(1, { message: 'La cantidad debe ser un entero mayor a 0.' })
  quantity: number;

  @Trim()
  @IsString({ message: 'Escribe el motivo del movimiento.' })
  @MinLength(3, { message: 'Escribe el motivo del movimiento (mínimo 3 caracteres).' })
  @MaxLength(120, { message: 'El motivo no puede superar los 120 caracteres.' })
  reason: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(255, { message: 'La nota no puede superar los 255 caracteres.' })
  note?: string;
}

export class ListMovementsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  velaId?: string;

  @IsOptional()
  @IsIn(['entrada', 'salida', 'venta', 'anulacion', 'ajuste'], {
    message: 'El tipo de movimiento no es válido.',
  })
  type?: StockMovementType;

  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha inicial no es válida.' })
  from?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha final no es válida.' })
  to?: string;
}

export class StockStatusQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @IsIn(['normal', 'bajo', 'agotado'], { message: 'El estado de stock no es válido.' })
  state?: StockLevel;

  @IsOptional()
  @ToBoolean()
  @IsBoolean({ message: 'includeDeleted debe ser true o false.' })
  includeDeleted?: boolean;
}
