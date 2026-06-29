import { Module } from '@nestjs/common';
import { AttendanceController, CalendarController, DashboardController, MeetingsController, NotificationsController, ReportsController } from './operations.controller';
import { OperationsService } from './operations.service';
import { FilesController } from './files.controller';
@Module({ controllers: [AttendanceController, MeetingsController, CalendarController, NotificationsController, DashboardController, ReportsController, FilesController], providers: [OperationsService] })
export class OperationsModule {}
