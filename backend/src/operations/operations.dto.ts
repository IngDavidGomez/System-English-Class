import { AttendanceStatus, EventType, MeetingStatus, MeetingType } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsEnum, IsInt, IsOptional, IsString, IsUUID, Min, ValidateNested } from 'class-validator';
class AttendanceRecordDto { @IsUUID() studentId!: string; @IsEnum(AttendanceStatus) status!: AttendanceStatus; @IsOptional() @IsString() observation?: string; }
export class TakeAttendanceDto {
  @IsUUID() groupId!: string; @IsDateString() classDate!: string; @IsOptional() @IsString() topic?: string;
  @IsArray() @ValidateNested({ each: true }) @Type(() => AttendanceRecordDto) records!: AttendanceRecordDto[];
}
export class CreateMeetingDto {
  @IsString() title!: string; @IsOptional() @IsString() description?: string; @IsEnum(MeetingType) meetingType!: MeetingType;
  @IsOptional() @IsUUID() groupId?: string; @IsOptional() @IsUUID() studentId?: string; @IsDateString() scheduledAt!: string;
  @IsOptional() @IsInt() @Min(15) durationMin?: number;
}
export class UpdateMeetingDto { @IsOptional() @IsString() title?: string; @IsOptional() @IsDateString() scheduledAt?: string; @IsOptional() @IsEnum(MeetingStatus) status?: MeetingStatus; }
export class CreateEventDto {
  @IsString() title!: string; @IsOptional() @IsString() description?: string; @IsEnum(EventType) eventType!: EventType;
  @IsOptional() @IsUUID() groupId?: string; @IsOptional() @IsUUID() userId?: string; @IsDateString() startDate!: string; @IsOptional() @IsDateString() endDate?: string;
}
