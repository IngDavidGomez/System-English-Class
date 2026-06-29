import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import { AuthUser } from '../common/auth.types';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateAssignmentDto, CreateGradeDto, CreateMaterialDto, GradeSubmissionDto, SubmitAssignmentDto, UpdateSubmissionDto } from './learning.dto';
import { LearningService } from './learning.service';

@ApiTags('materials') @ApiBearerAuth() @Controller('materials')
export class MaterialsController {
  constructor(private readonly service: LearningService) {}
  @Get() list(@Query('groupId') groupId?: string) { return this.service.materials(groupId); }
  @Get(':id') get(@Param('id') id: string) { return this.service.material(id); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Post() create(@Body() dto: CreateMaterialDto, @CurrentUser() user: AuthUser) { return this.service.createMaterial(dto, user); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Patch(':id') update(@Param('id') id: string, @Body() dto: CreateMaterialDto) { return this.service.updateMaterial(id, dto); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Delete(':id') remove(@Param('id') id: string) { return this.service.deleteMaterial(id); }
}

@ApiTags('assignments') @ApiBearerAuth() @Controller('assignments')
export class AssignmentsController {
  constructor(private readonly service: LearningService) {}
  @Get() list(@CurrentUser() user: AuthUser, @Query('groupId') groupId?: string) { return this.service.assignments(user, groupId); }
  @Get(':id') get(@Param('id') id: string) { return this.service.assignment(id); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Post() create(@Body() dto: CreateAssignmentDto, @CurrentUser() user: AuthUser) { return this.service.createAssignment(dto, user); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Patch(':id') update(@Param('id') id: string, @Body() dto: CreateAssignmentDto) { return this.service.updateAssignment(id, dto); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Delete(':id') remove(@Param('id') id: string) { return this.service.deleteAssignment(id); }
  @Roles(RoleName.STUDENT) @Post(':id/submissions') submit(@Param('id') id: string, @Body() dto: SubmitAssignmentDto, @CurrentUser() user: AuthUser) { return this.service.submit(id, dto, user); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Get(':id/submissions') submissions(@Param('id') id: string) { return this.service.submissions(id); }
}

@ApiTags('submissions') @ApiBearerAuth() @Controller('submissions')
export class SubmissionsController {
  constructor(private readonly service: LearningService) {}
  @Get(':id') get(@Param('id') id: string) { return this.service.submission(id); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateSubmissionDto) { return this.service.updateSubmission(id, dto); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Patch(':id/grade') grade(@Param('id') id: string, @Body() dto: GradeSubmissionDto) { return this.service.gradeSubmission(id, dto); }
}

@ApiTags('grades') @ApiBearerAuth() @Controller('grades')
export class GradesController {
  constructor(private readonly service: LearningService) {}
  @Get() list(@Query('studentId') studentId?: string, @Query('groupId') groupId?: string) { return this.service.grades(studentId, groupId); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Post() create(@Body() dto: CreateGradeDto) { return this.service.createGrade(dto); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Patch(':id') update(@Param('id') id: string, @Body() dto: CreateGradeDto) { return this.service.updateGrade(id, dto); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Delete(':id') remove(@Param('id') id: string) { return this.service.deleteGrade(id); }
}
