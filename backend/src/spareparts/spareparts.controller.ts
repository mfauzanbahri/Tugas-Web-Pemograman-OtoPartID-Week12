import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateSparepartDto } from './dto/create-sparepart.dto';
import { UpdateSparepartDto } from './dto/update-sparepart.dto';
import { SparepartsService } from './spareparts.service';

@Controller('spareparts')
export class SparepartsController {
  constructor(private readonly sparepartsService: SparepartsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createSparepartDto: CreateSparepartDto) {
    return this.sparepartsService.create(createSparepartDto);
  }

  @Get()
  findAll() {
    return this.sparepartsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.sparepartsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSparepartDto: UpdateSparepartDto,
  ) {
    return this.sparepartsService.update(id, updateSparepartDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.sparepartsService.remove(id);
  }
}
