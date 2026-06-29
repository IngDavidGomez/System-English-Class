import { AssignmentStatus, MaterialCategory, SubmissionStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsDateString, IsEnum, IsNumber, IsOptional, IsString, IsUrl, IsUUID, Min } from 'class-validator';
export class CreateMaterialDto {
  @IsString() title!: string; @IsOptional() @IsString() description?: string; @IsEnum(MaterialCategory) category!: MaterialCategory;
  @IsUUID() groupId!: string; @IsOptional() @IsBoolean() isRequired?: boolean; @IsOptional() @IsUrl() externalUrl?: string;
}
export class CreateAssignmentDto {
  @IsString() title!: string; @IsOptional() @IsString() description?: string; @IsString() instructions!: string;
  @IsArray() @IsUUID('4', { each: true }) groupIds!: string[]; @IsDateString() dueDate!: string;
  @Type(() => Number) @IsNumber() @Min(0) maxScore!: number; @IsOptional() @IsBoolean() allowLateSubmission?: boolean;
  @IsOptional() @IsEnum(AssignmentStatus) status?: AssignmentStatus;
}
export class SubmitAssignmentDto { @IsOptional() @IsString() comments?: string; @IsOptional() @IsString() fileUrl?: string; }
export class GradeSubmissionDto { @Type(() => Number) @IsNumber() @Min(0) score!: number; @IsOptional() @IsString() feedback?: string; }
export class CreateGradeDto {
  @IsUUID() studentId!: string; @IsUUID() groupId!: string; @IsUUID() categoryId!: string;
  @IsOptional() @IsUUID() assignmentId?: string; @IsString() title!: string;
  @Type(() => Number) @IsNumber() @Min(0) score!: number; @Type(() => Number) @IsNumber() @Min(0) maxScore!: number;
  @IsOptional() @IsString() feedback?: string;
}
export class UpdateSubmissionDto { @IsOptional() @IsString() comments?: string; @IsOptional() @IsEnum(SubmissionStatus) status?: SubmissionStatus; }
