import { PartialType } from '@nestjs/mapped-types';
import { CreateSparepartDto } from './create-sparepart.dto';

// Semua field menjadi opsional, aturan validasinya tetap ikut dari Create DTO
export class UpdateSparepartDto extends PartialType(CreateSparepartDto) {}
