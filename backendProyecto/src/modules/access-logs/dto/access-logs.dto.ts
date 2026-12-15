import { IsDateString, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import type { AccessEventType } from '../../../entities';

export class ListAccessLogsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  username?: string;

  @IsOptional()
  @IsIn(
    ['login_exitoso', 'login_fallido', 'logout', 'bloqueo', 'recuperacion', 'registro'],
    { message: 'El evento de acceso no es válido.' },
  )
  event?: AccessEventType;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha inicial no es válida.' })
  from?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha final no es válida.' })
  to?: string;
}
