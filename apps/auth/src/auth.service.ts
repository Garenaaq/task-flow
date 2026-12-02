import { Injectable } from '@nestjs/common';
import { Registration } from './schemas/registration.schema.js';
import argon2 from 'argon2';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './users/user.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async register({ email, password }: Registration) {
    const passwordHash = await argon2.hash(password);

    const user = this.users.create({
      email: email,
      passwordHash,
    });

    await this.users.save(user);

    return {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    };
  }

  ping() {
    return {
      service: 'auth',
      status: 'ok',
    };
  }
}
