import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import { AuthUser } from '../common/auth.types';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { AddStudentsDto, CreateGroupDto, UpdateGroupDto } from './groups.dto';
import { GroupsService } from './groups.service';

@ApiTags('groups') @ApiBearerAuth() @Controller('groups')
export class GroupsController {
  constructor(private readonly groups: GroupsService) {}
  @Get() list(@CurrentUser() user: AuthUser) { return this.groups.list(user); }
  @Get(':id') get(@Param('id') id: string, @CurrentUser() user: AuthUser) { return this.groups.get(id, user); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Post() create(@Body() dto: CreateGroupDto) { return this.groups.create(dto); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateGroupDto) { return this.groups.update(id, dto); }
  @Roles(RoleName.ADMIN) @Delete(':id') remove(@Param('id') id: string) { return this.groups.remove(id); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Post(':id/students') add(@Param('id') id: string, @Body() dto: AddStudentsDto) { return this.groups.addStudents(id, dto); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Delete(':id/students/:studentId') removeStudent(@Param('id') id: string, @Param('studentId') studentId: string) { return this.groups.removeStudent(id, studentId); }
  @Get(':id/students') students(@Param('id') id: string) { return this.groups.students(id); }
}
