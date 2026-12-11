import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSparepartDto } from './dto/create-sparepart.dto';
import { UpdateSparepartDto } from './dto/update-sparepart.dto';

@Injectable()
export class SparepartsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSparepartDto) {
    await this.pastikanTidakDuplikat(dto.nama, dto.merek, dto.toko);

    return this.prisma.sparepart.create({
      data: {
        nama: dto.nama.trim(),
        merek: dto.merek.trim(),
        kategori: dto.kategori,
        kendaraan: dto.kendaraan.trim(),
        harga: dto.harga,
        toko: dto.toko.trim(),
        tersedia: dto.tersedia ?? true,
      },
    });
  }

  async findAll() {
    return this.prisma.sparepart.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const sparepart = await this.prisma.sparepart.findUnique({
      where: { id },
    });

    if (!sparepart) {
      throw new NotFoundException(`Sparepart dengan id ${id} tidak ditemukan`);
    }

    return sparepart;
  }

  async update(id: number, dto: UpdateSparepartDto) {
    const sparepart = await this.findOne(id);

    await this.pastikanTidakDuplikat(
      dto.nama ?? sparepart.nama,
      dto.merek ?? sparepart.merek,
      dto.toko ?? sparepart.toko,
      id,
    );

    return this.prisma.sparepart.update({
      where: { id },
      data: {
        ...(dto.nama !== undefined && { nama: dto.nama.trim() }),
        ...(dto.merek !== undefined && { merek: dto.merek.trim() }),
        ...(dto.kategori !== undefined && { kategori: dto.kategori }),
        ...(dto.kendaraan !== undefined && { kendaraan: dto.kendaraan.trim() }),
        ...(dto.harga !== undefined && { harga: dto.harga }),
        ...(dto.toko !== undefined && { toko: dto.toko.trim() }),
        ...(dto.tersedia !== undefined && { tersedia: dto.tersedia }),
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.sparepart.delete({ where: { id } });
  }

  private async pastikanTidakDuplikat(
    nama: string,
    merek: string,
    toko: string,
    idDiabaikan?: number,
  ) {
    const duplikat = await this.prisma.sparepart.findFirst({
      where: {
        nama: { equals: nama.trim(), mode: 'insensitive' },
        merek: { equals: merek.trim(), mode: 'insensitive' },
        toko: { equals: toko.trim(), mode: 'insensitive' },
        ...(idDiabaikan !== undefined && { id: { not: idDiabaikan } }),
      },
    });

    if (duplikat) {
      throw new ConflictException(
        `Sparepart "${nama}" merek ${merek} di toko ${toko} sudah ada`,
      );
    }
  }
}
