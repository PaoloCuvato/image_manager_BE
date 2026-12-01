
import {
  Injectable,
  NotFoundException
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../entities/customer.entity';
import { CreateCustomerDto } from '../dto/create-customers.dto';

@Injectable()
export class CustomersService {

  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>
  ) {}

  async create(userId: number, createCustomerDto: CreateCustomerDto) {
    const customer = this.customerRepository.create({
      ...createCustomerDto,
      user: { id: userId }
    });

    return this.customerRepository.save(customer);
  }

  async findAll(userId: number) {
    return this.customerRepository.find({
      where: {
        user: { id: userId }
      },
      order: {
        createdAt: 'DESC'
      }
    });
  }

  async findOne(id: number, userId: number) {
    const customer = await this.customerRepository.findOne({
      where: {
        id,
        user: { id: userId }
      }
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  async update(id: number, userId: number, updateData: Partial<CreateCustomerDto>) {
    const customer = await this.findOne(id, userId);

    Object.assign(customer, updateData);

    return this.customerRepository.save(customer);
  }

  async remove(id: number, userId: number) {
    const customer = await this.findOne(id, userId);

    await this.customerRepository.remove(customer);

    return {
      message: 'Customer deleted successfully'
    };
  }

}
