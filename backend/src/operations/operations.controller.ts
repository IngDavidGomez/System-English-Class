import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import { AuthUser } from '../common/auth.types';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateEventDto, CreateMeetingDto, TakeAttendanceDto, UpdateMeetingDto } from './operations.dto';
import { OperationsService } from './operations.service';

@ApiTags('attendance') @ApiBearerAuth() @Controller('attendance')
export class AttendanceController {
  constructor(private readonly service: OperationsService) {}
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Post() take(@Body() dto: TakeAttendanceDto, @CurrentUser() user: AuthUser) { return this.service.takeAttendance(dto, user); }
  @Get() list(@Query('groupId') groupId?: string, @Query('studentId') studentId?: string) { return this.service.attendance(groupId, studentId); }
}
@ApiTags('meetings') @ApiBearerAuth() @Controller('meetings')
export class MeetingsController {
  constructor(private readonly service: OperationsService) {}
  @Get() list(@CurrentUser() user: AuthUser) { return this.service.meetings(user); }
  @Get(':id') get(@Param('id') id: string) { return this.service.meeting(id); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Post() create(@Body() dto: CreateMeetingDto, @CurrentUser() user: AuthUser) { return this.service.createMeeting(dto, user); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateMeetingDto) { return this.service.updateMeeting(id, dto); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Delete(':id') remove(@Param('id') id: string) { return this.service.deleteMeeting(id); }
}
@ApiTags('calendar') @ApiBearerAuth() @Controller('calendar')
export class CalendarController {
  constructor(private readonly service: OperationsService) {}
  @Get() list(@CurrentUser() user: AuthUser, @Query('from') from?: string, @Query('to') to?: string) { return this.service.events(user, from, to); }
  @Roles(RoleName.ADMIN, RoleName.TEACHER) @Post() create(@Body() dto: CreateEventDto) { return this.service.createEvent(dto); }
}
@ApiTags('notifications') @ApiBearerAuth() @Controller('notifications')
export class NotificationsController {
  constructor(private readonly service: OperationsService) {}
  @Get() list(@CurrentUser() user: AuthUser) { return this.service.notifications(user.sub); }
  @Patch('read-all') all(@CurrentUser() user: AuthUser) { return this.service.markAllRead(user.sub); }
  @Patch(':id/read') read(@Param('id') id: string, @CurrentUser() user: AuthUser) { return this.service.markRead(id, user.sub); }
}
@ApiTags('dashboard') @ApiBearerAuth() @Controller('dashboard')
export class DashboardController { constructor(private readonly service: OperationsService) {} @Get() get(@CurrentUser() user: AuthUser) { return this.service.dashboard(user); } }
@ApiTags('reports') @ApiBearerAuth() @Controller('reports')
export class ReportsController { constructor(private readonly service: OperationsService) {} @Get('student-progress/:studentId') progress(@Param('studentId') id: string) { return this.service.studentProgress(id); } }
