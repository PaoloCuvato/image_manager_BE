import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../entity/user.entity';

@Injectable()
export class UsersRepository {

  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>
  ) {}

  findAll(): Promise<User[]> {
    return this.repository.find();
  }

  findById(id: number): Promise<User | null> {
    return this.repository.findOneBy({ id });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.repository.findOneBy({ email });
  }

  save(user: User): Promise<User> {
    return this.repository.save(user);
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
  return this.repository
    .createQueryBuilder('user')
    .addSelect('user.password')
    .where('user.email = :email', { email })
    .getOne();
}

}