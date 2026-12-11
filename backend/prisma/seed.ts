import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('rahasia123', 10);

  await prisma.user.upsert({
    where: { email: 'fauzan@otopartid.com' },
    update: {},
    create: {
      nama: 'Muhammad Fauzan Bahri',
      email: 'fauzan@otopartid.com',
      password: passwordHash,
    },
  });

  const jumlahSparepart = await prisma.sparepart.count();
  if (jumlahSparepart === 0) {
    await prisma.sparepart.createMany({
      data: [
        {
          nama: 'Kampas Rem Depan',
          merek: 'Aspira',
          kategori: 'Rem',
          kendaraan: 'Honda Beat, Scoopy',
          harga: 48000,
          toko: 'Bengkel Maju Jaya',
          tersedia: true,
        },
        {
          nama: 'Busi Standar',
          merek: 'NGK',
          kategori: 'Kelistrikan',
          kendaraan: 'Honda Beat, Vario 110',
          harga: 22000,
          toko: 'Toko Sparepart Sinar Motor',
          tersedia: true,
        },
        {
          nama: 'Oli Mesin Matic 0,8 Liter',
          merek: 'Federal',
          kategori: 'Oli & Cairan',
          kendaraan: 'Motor matic 110-150 cc',
          harga: 52000,
          toko: 'Agen Oli Pak Rahmat',
          tersedia: true,
        },
        {
          nama: 'Filter Udara',
          merek: 'Honda Genuine Parts',
          kategori: 'Filter',
          kendaraan: 'Toyota Avanza 1.3',
          harga: 85000,
          toko: 'Auto Part Center',
          tersedia: false,
        },
        {
          nama: 'Aki Kering GTZ5S',
          merek: 'GS Astra',
          kategori: 'Kelistrikan',
          kendaraan: 'Honda Beat, Vario, Scoopy',
          harga: 235000,
          toko: 'Toko Aki Berkah',
          tersedia: true,
        },
      ],
    });
  }

  console.log('Seed awal selesai.');
}

main()
  .catch((error) => {
    console.error('Gagal menjalankan seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
