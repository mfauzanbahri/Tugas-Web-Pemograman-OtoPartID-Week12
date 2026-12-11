import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { SparepartsModule } from './spareparts/spareparts.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Batas percobaan untuk endpoint yang memakai ThrottlerGuard (login & register)
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 5,
      },
    ]),
    PrismaModule,
    AuthModule,
    SparepartsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
