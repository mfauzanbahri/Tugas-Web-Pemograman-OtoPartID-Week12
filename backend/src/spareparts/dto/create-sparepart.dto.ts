import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export const KATEGORI_SPAREPART = [
  'Mesin',
  'Rem',
  'Kelistrikan',
  'Oli & Cairan',
  'Filter',
  'Ban & Velg',
  'Lainnya',
];

export class CreateSparepartDto {
  @IsString({ message: 'nama harus berupa teks' })
  @MinLength(3, { message: 'nama minimal 3 karakter' })
  @MaxLength(100, { message: 'nama maksimal 100 karakter' })
  nama: string;

  @IsString({ message: 'merek harus berupa teks' })
  @IsNotEmpty({ message: 'merek wajib diisi' })
  merek: string;

  @IsIn(KATEGORI_SPAREPART, {
    message: `kategori harus salah satu dari: ${KATEGORI_SPAREPART.join(', ')}`,
  })
  kategori: string;

  @IsString({ message: 'kendaraan harus berupa teks' })
  @IsNotEmpty({ message: 'kendaraan wajib diisi' })
  kendaraan: string;

  @IsInt({ message: 'harga harus berupa bilangan bulat' })
  @Min(1, { message: 'harga minimal 1' })
  harga: number;

  @IsString({ message: 'toko harus berupa teks' })
  @IsNotEmpty({ message: 'toko wajib diisi' })
  toko: string;

  @IsOptional()
  @IsBoolean({ message: 'tersedia harus true atau false' })
  tersedia?: boolean;
}
