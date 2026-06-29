import { RoleName, UserStatus } from '@prisma/client';
import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
export class CreateUserDto {
  @IsString() firstName!: string; @IsString() lastName!: string; @IsEmail() email!: string;
  @IsString() @MinLength(10) password!: string; @IsEnum(RoleName) role!: RoleName;
  @IsOptional() @IsString() phone?: string;
}
export class UpdateUserDto {
  @IsOptional() @IsString() firstName?: string; @IsOptional() @IsString() lastName?: string;
  @IsOptional() @IsString() phone?: string; @IsOptional() @IsString() profileImage?: string;
}
export class UpdateStatusDto { @IsEnum(UserStatus) status!: UserStatus; }
