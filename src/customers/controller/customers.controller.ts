
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Req
} from '@nestjs/common';

import type { Request } from 'express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CustomersService } from '../service/customers.service';
import { CreateCustomerDto } from '../dto/create-customers.dto';


@Controller('customers')
@UseGuards(JwtAuthGuard)
export class CustomersController {

  constructor(
    private readonly customersService: CustomersService
  ) {}

  @Post()
  create(
    @Req() req: Request,
    @Body() createCustomerDto: CreateCustomerDto
  ) {
    return this.customersService.create(
      (req.user as any).id,
      createCustomerDto
    );
  }

  @Get()
  findAll(@Req() req: Request) {
    return this.customersService.findAll(
      (req.user as any).id
    );
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request
  ) {
    return this.customersService.findOne(
      id,
      (req.user as any).id
    );
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request,
    @Body() updateData: CreateCustomerDto
  ) {
    return this.customersService.update(
      id,
      (req.user as any).id,
      updateData
    );
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request
  ) {
    return this.customersService.remove(
      id,
      (req.user as any).id
    );
  }

}
