import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateUserDto, UpdateStatusDto, UpdateUserDto } from './users.dto';
import { UsersService } from './users.service';

@ApiTags('users') @ApiBearerAuth() @Roles(RoleName.ADMIN) @Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}
  @Get() list(@Query('search') search?: string) { return this.users.list(search); }
  @Get(':id') get(@Param('id') id: string) { return this.users.get(id); }
  @Post() create(@Body() dto: CreateUserDto) { return this.users.create(dto); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateUserDto) { return this.users.update(id, dto); }
  @Patch(':id/status') status(@Param('id') id: string, @Body() dto: UpdateStatusDto) { return this.users.status(id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.users.remove(id); }
}
