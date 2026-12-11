import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import helmet from 'helmet';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

interface MockUser {
  id: number;
  nama: string;
  email: string;
  password: string;
  dibuatPada: Date;
}

interface MockSparepart {
  id: number;
  nama: string;
  merek: string;
  kategori: string;
  kendaraan: string;
  harga: number;
  toko: string;
  tersedia: boolean;
  dibuatPada: Date;
  diubahPada: Date;
}

describe('OtoPartID JWT Auth & Keamanan Dasar (e2e)', () => {
  let app: INestApplication;
  const users: MockUser[] = [];
  const spareparts: MockSparepart[] = [];
  let userSeq = 1;
  let sparepartSeq = 1;

  const mockPrisma = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    user: {
      findUnique: jest.fn(({ where, select }) => {
        const found = users.find(
          (u) =>
            (where.email && u.email === where.email) ||
            (where.id && u.id === where.id),
        );
        if (!found) return null;
        if (select) {
          const out: Record<string, unknown> = {};
          for (const key of Object.keys(select)) {
            if (select[key]) out[key] = (found as unknown as Record<string, unknown>)[key];
          }
          return out;
        }
        return found;
      }),
      create: jest.fn(({ data, select }) => {
        const baru: MockUser = {
          id: userSeq++,
          nama: data.nama,
          email: data.email,
          password: data.password,
          dibuatPada: new Date(),
        };
        users.push(baru);
        if (select) {
          const out: Record<string, unknown> = {};
          for (const key of Object.keys(select)) {
            if (select[key]) out[key] = (baru as unknown as Record<string, unknown>)[key];
          }
          return out;
        }
        return baru;
      }),
    },
    sparepart: {
      findMany: jest.fn(() => [...spareparts]),
      findUnique: jest.fn(({ where }) => {
        return spareparts.find((s) => s.id === where.id) ?? null;
      }),
      findFirst: jest.fn(({ where }) => {
        return (
          spareparts.find(
            (s) =>
              s.nama.toLowerCase() === where.nama.equals.toLowerCase() &&
              s.merek.toLowerCase() === where.merek.equals.toLowerCase() &&
              s.toko.toLowerCase() === where.toko.equals.toLowerCase() &&
              (where.id?.not === undefined || s.id !== where.id.not),
          ) ?? null
        );
      }),
      create: jest.fn(({ data }) => {
        const now = new Date();
        const baru: MockSparepart = {
          id: sparepartSeq++,
          ...data,
          dibuatPada: now,
          diubahPada: now,
        };
        spareparts.push(baru);
        return baru;
      }),
      update: jest.fn(({ where, data }) => {
        const item = spareparts.find((s) => s.id === where.id);
        if (!item) return null;
        Object.assign(item, data, { diubahPada: new Date() });
        return item;
      }),
      delete: jest.fn(({ where }) => {
        const idx = spareparts.findIndex((s) => s.id === where.id);
        if (idx === -1) return null;
        const [dihapus] = spareparts.splice(idx, 1);
        return dihapus;
      }),
    },
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(helmet());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  let accessToken = '';
  let createdSparepartId = 0;

  it('memasang security header Helmet pada response', async () => {
    const res = await request(app.getHttpServer()).get('/').expect(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(res.headers['content-security-policy']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('menolak akses endpoint privat tanpa token dengan 401', async () => {
    await request(app.getHttpServer()).get('/auth/profile').expect(401);
  });

  it('menolak akses endpoint privat dengan token tidak valid dengan 401', async () => {
    await request(app.getHttpServer())
      .get('/auth/profile')
      .set('Authorization', 'Bearer token-palsu')
      .expect(401);
  });

  it('mendaftarkan user baru dan menyimpan password sebagai hash bcrypt', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        nama: 'Muhammad Fauzan Bahri',
        email: 'fauzan@otopartid.com',
        password: 'rahasia123',
      })
      .expect(201);

    expect(res.body.user.email).toBe('fauzan@otopartid.com');
    expect(res.body.user.password).toBeUndefined();
    expect(users[0].password).not.toBe('rahasia123');
    expect(users[0].password.startsWith('$2b$')).toBe(true);
  });

  it('berhasil login dan menerbitkan accessToken JWT', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'fauzan@otopartid.com',
        password: 'rahasia123',
      })
      .expect(200);

    expect(typeof res.body.accessToken).toBe('string');
    expect(res.body.accessToken.split('.').length).toBe(3);
    accessToken = res.body.accessToken;
  });

  it('mengizinkan CRUD sparepart saat header Authorization Bearer valid', async () => {
    const profil = await request(app.getHttpServer())
      .get('/auth/profile')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect(profil.body.email).toBe('fauzan@otopartid.com');

    const dibuat = await request(app.getHttpServer())
      .post('/spareparts')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        nama: 'Kampas Rem Depan',
        merek: 'Aspira',
        kategori: 'Rem',
        kendaraan: 'Honda Beat',
        harga: 48000,
        toko: 'Bengkel Maju Jaya',
      })
      .expect(201);
    createdSparepartId = dibuat.body.id;

    const semua = await request(app.getHttpServer())
      .get('/spareparts')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect(semua.body.length).toBe(1);

    const diubah = await request(app.getHttpServer())
      .patch(`/spareparts/${createdSparepartId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ harga: 52000, tersedia: false })
      .expect(200);
    expect(diubah.body.harga).toBe(52000);

    await request(app.getHttpServer())
      .delete(`/spareparts/${createdSparepartId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
  });

  it('memblokir percobaan login berlebih dengan 429 Too Many Requests', async () => {
    // 1 login sukses sebelumnya sudah memakai kuota 1; 4 percobaan lagi -> 401
    for (let i = 0; i < 4; i++) {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'fauzan@otopartid.com', password: 'salah' })
        .expect(401);
    }

    // Percobaan ke-6 dalam 60 detik harus ditolak dengan 429
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'fauzan@otopartid.com', password: 'salah' })
      .expect(429);
  });
});
