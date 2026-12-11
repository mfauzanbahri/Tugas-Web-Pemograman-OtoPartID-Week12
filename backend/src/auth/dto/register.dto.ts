import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString({ message: 'nama harus berupa teks' })
  @MinLength(2, { message: 'nama minimal 2 karakter' })
  @MaxLength(100, { message: 'nama maksimal 100 karakter' })
  nama: string;

  @IsEmail({}, { message: 'format email tidak valid' })
  email: string;

  @IsString({ message: 'password harus berupa teks' })
  @MinLength(6, { message: 'password minimal 6 karakter' })
  @MaxLength(72, { message: 'password maksimal 72 karakter' })
  password: string;
}
