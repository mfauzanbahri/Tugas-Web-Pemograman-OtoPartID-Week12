import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SparepartsController } from './spareparts.controller';
import { SparepartsService } from './spareparts.service';

@Module({
  imports: [AuthModule],
  controllers: [SparepartsController],
  providers: [SparepartsService],
})
export class SparepartsModule {}
