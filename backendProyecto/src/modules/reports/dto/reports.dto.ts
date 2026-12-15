import { IsIn, IsOptional, Matches } from 'class-validator';

export class ReportQueryDto {
  @IsIn(['day', 'month', 'custom'], { message: 'El rango del reporte no es válido.' })
  range: 'day' | 'month' | 'custom';

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Selecciona una fecha inicial y una fecha final válidas.',
  })
  from?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Selecciona una fecha inicial y una fecha final válidas.',
  })
  to?: string;
}
