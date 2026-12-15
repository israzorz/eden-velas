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
import { Permissions } from '../../common/decorators/permissions.decorator';
import type { UserDto } from '../../common/mappers';
import type { Paginated } from '../../common/utils/pagination';
import {
  CreateUserDto,
  ListUsersQueryDto,
  SetAccountStatusDto,
  SetActiveDto,
  UpdateUserDto,
} from './dto/users.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@Permissions('sellers.manage')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  list(@Query() query: ListUsersQueryDto): Promise<Paginated<UserDto>> {
    return this.usersService.list(query);
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<UserDto> {
    return this.usersService.getById(id);
  }

  @Post()
  create(@Body() dto: CreateUserDto): Promise<UserDto> {
    return this.usersService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateUserDto): Promise<UserDto> {
    return this.usersService.update(id, dto);
  }

  @Patch(':id/active')
  setActive(@Param('id') id: string, @Body() dto: SetActiveDto): Promise<UserDto> {
    return this.usersService.setActive(id, dto);
  }

  @Patch(':id/account-status')
  setStatus(@Param('id') id: string, @Body() dto: SetAccountStatusDto): Promise<UserDto> {
    return this.usersService.setStatus(id, dto);
  }

  @Post(':id/unlock')
  @HttpCode(HttpStatus.OK)
  unlock(@Param('id') id: string): Promise<UserDto> {
    return this.usersService.unlock(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.usersService.remove(id);
  }
}
