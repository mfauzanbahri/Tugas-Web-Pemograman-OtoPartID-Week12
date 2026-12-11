import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'format email tidak valid' })
  email: string;

  @IsString({ message: 'password harus berupa teks' })
  @IsNotEmpty({ message: 'password wajib diisi' })
  password: string;
}
