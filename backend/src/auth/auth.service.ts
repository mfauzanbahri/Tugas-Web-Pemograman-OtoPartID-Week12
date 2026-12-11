import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const emailNormal = dto.email.trim().toLowerCase();

    const sudahAda = await this.prisma.user.findUnique({
      where: { email: emailNormal },
    });

    if (sudahAda) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);

    const userBaru = await this.prisma.user.create({
      data: {
        nama: dto.nama.trim(),
        email: emailNormal,
        password: passwordHash,
      },
      select: {
        id: true,
        nama: true,
        email: true,
        dibuatPada: true,
      },
    });

    return {
      pesan: 'Registrasi berhasil. Silakan masuk menggunakan akun Anda.',
      user: userBaru,
    };
  }

  async login(dto: LoginDto) {
    const emailNormal = dto.email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email: emailNormal },
    });

    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const passwordCocok = await bcrypt.compare(dto.password, user.password);
    if (!passwordCocok) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      nama: user.nama,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
      },
    };
  }

  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        nama: true,
        email: true,
        dibuatPada: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Pengguna tidak ditemukan');
    }

    return user;
  }
}
