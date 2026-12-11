import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

export interface JwtPayload {
  sub: number;
  email: string;
  nama: string;
}

export interface RequestDenganUser extends Request {
  user: JwtPayload;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestDenganUser>();
    const token = this.ambilBearerToken(request);

    if (!token) {
      throw new UnauthorizedException(
        'Akses ditolak: token Authorization Bearer tidak ditemukan',
      );
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.configService.get<string>(
          'JWT_SECRET',
          'otopartid-rahasia-jwt-ganti-di-produksi-2026',
        ),
      });
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException(
        'Akses ditolak: token tidak valid atau sudah kedaluwarsa',
      );
    }
  }

  private ambilBearerToken(request: Request): string | undefined {
    const [tipe, token] = request.headers.authorization?.split(' ') ?? [];
    return tipe === 'Bearer' ? token : undefined;
  }
}
