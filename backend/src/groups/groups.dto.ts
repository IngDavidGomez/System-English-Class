import { GroupLevel, GroupStatus } from '@prisma/client';
import { IsArray, IsDateString, IsEnum, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';
export class CreateGroupDto {
  @IsString() name!: string; @IsEnum(GroupLevel) level!: GroupLevel; @IsOptional() @IsString() description?: string;
  @IsObject() schedule!: Record<string, unknown>; @IsDateString() startDate!: string; @IsOptional() @IsDateString() endDate?: string;
  @IsUUID() teacherId!: string;
}
export class UpdateGroupDto {
  @IsOptional() @IsString() name?: string; @IsOptional() @IsEnum(GroupLevel) level?: GroupLevel;
  @IsOptional() @IsString() description?: string; @IsOptional() @IsObject() schedule?: Record<string, unknown>;
  @IsOptional() @IsDateString() startDate?: string; @IsOptional() @IsDateString() endDate?: string;
  @IsOptional() @IsUUID() teacherId?: string; @IsOptional() @IsEnum(GroupStatus) status?: GroupStatus;
}
export class AddStudentsDto { @IsArray() @IsUUID('4', { each: true }) studentIds!: string[]; }
