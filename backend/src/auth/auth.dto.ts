import { IsEmail, IsString, Matches, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString() @MinLength(2) firstName!: string;
  @IsString() @MinLength(2) lastName!: string;
  @IsEmail() email!: string;
  @IsString() @MinLength(10) @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/) password!: string;
}
export class LoginDto { @IsEmail() email!: string; @IsString() password!: string; }
export class RefreshDto { @IsString() refreshToken!: string; }
export class ForgotPasswordDto { @IsEmail() email!: string; }
export class ResetPasswordDto {
  @IsString() token!: string;
  @IsString() @MinLength(10) @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/) password!: string;
}
