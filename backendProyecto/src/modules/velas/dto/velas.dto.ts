import { PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { VELA_CATEGORIES } from '../../../common/utils/category';
import { ToBoolean, Trim } from '../../../common/validators/transforms';
import type { VelaIllustration } from '../../../entities';

export class CreateVelaDto {
  @Trim()
  @IsString({ message: 'El nombre de la vela es obligatorio.' })
  @MinLength(2, { message: 'El nombre de la vela debe tener al menos 2 caracteres.' })
  @MaxLength(120, { message: 'El nombre no puede superar los 120 caracteres.' })
  name: string;

  @Trim()
  @IsString({ message: 'Describe el aroma principal de la vela.' })
  @MinLength(2, { message: 'Describe el aroma principal de la vela.' })
  @MaxLength(80, { message: 'El aroma no puede superar los 80 caracteres.' })
  aroma: string;

  @IsIn([...VELA_CATEGORIES], { message: 'Selecciona una categoría válida.' })
  category: (typeof VELA_CATEGORIES)[number];

  @Trim()
  @IsString({ message: 'La descripción es obligatoria.' })
  @MinLength(20, { message: 'La descripción debe tener al menos 20 caracteres.' })
  @MaxLength(5000, { message: 'La descripción es demasiado larga.' })
  description: string;

  @IsArray({ message: 'Las notas aromáticas deben ser una lista.' })
  @ArrayNotEmpty({ message: 'Agrega al menos una nota aromática.' })
  @IsString({ each: true, message: 'Cada nota aromática debe ser texto.' })
  @MaxLength(60, { each: true, message: 'Cada nota puede tener hasta 60 caracteres.' })
  notes: string[];

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El precio debe ser un número con hasta 2 decimales.' })
  @Min(0.01, { message: 'El precio debe ser mayor a 0 y menor a 10.000 Bs.' })
  @Max(10000, { message: 'El precio debe ser mayor a 0 y menor a 10.000 Bs.' })
  price: number;

  @Type(() => Number)
  @IsInt({ message: 'El stock debe ser un número entero igual o mayor a 0.' })
  @Min(0, { message: 'El stock debe ser un número entero igual o mayor a 0.' })
  stock: number;

  @Type(() => Number)
  @IsInt({ message: 'El stock mínimo debe ser un entero igual o mayor a 0.' })
  @Min(0, { message: 'El stock mínimo debe ser un entero igual o mayor a 0.' })
  minStock: number;

  @Type(() => Number)
  @IsInt({ message: 'El peso debe ser un entero de al menos 20 g.' })
  @Min(20, { message: 'El peso debe ser un entero de al menos 20 g.' })
  weightGrams: number;

  @Type(() => Number)
  @IsInt({ message: 'Las horas de quemado deben ser un entero mayor a 0.' })
  @Min(1, { message: 'Las horas de quemado deben ser un entero mayor a 0.' })
  burnHours: number;

  @Trim()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'Elige un color válido para la ilustración.' })
  color: string;

  @IsIn(['jar', 'single', 'trio'], { message: 'Selecciona una ilustración válida.' })
  illustration: VelaIllustration;

  @IsOptional()
  @IsString({ message: 'La imagen debe ser JPG, PNG o WebP.' })
  @MaxLength(1_500_000, { message: 'La imagen es demasiado pesada. Elige una foto más liviana.' })
  imageUrl?: string | null;

  @IsOptional()
  @ToBoolean()
  @IsBoolean({ message: 'El campo destacado debe ser true o false.' })
  featured?: boolean;

  @IsOptional()
  @ToBoolean()
  @IsBoolean({ message: 'El campo activo debe ser true o false.' })
  active?: boolean;
}

export class UpdateVelaDto extends PartialType(CreateVelaDto) {}

export class ListVelasQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @IsIn([...VELA_CATEGORIES], { message: 'Selecciona una categoría válida.' })
  category?: (typeof VELA_CATEGORIES)[number];

  @IsOptional()
  @IsString()
  @MaxLength(80)
  aroma?: string;

  @IsOptional()
  @ToBoolean()
  @IsBoolean({ message: 'El filtro destacado debe ser true o false.' })
  featured?: boolean;

  @IsOptional()
  @ToBoolean()
  @IsBoolean({ message: 'El filtro activo debe ser true o false.' })
  active?: boolean;

  @IsOptional()
  @ToBoolean()
  @IsBoolean({ message: 'El filtro eliminado debe ser true o false.' })
  deleted?: boolean;

  @IsOptional()
  @IsIn(['featured', 'price-asc', 'price-desc', 'name-asc', 'newest'], {
    message: 'El orden no es válido.',
  })
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'name-asc' | 'newest';
}
