import { Controller, Get } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';
import { registrationSchema } from './schemas/registration.schema.js';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern('auth.register')
  register(@Payload() payload: unknown) {
    const result = registrationSchema.safeParse(payload);

    if (!result.success) {
      throw new RpcException({
        code: 'VALIDATION_ERROR',
        message: 'Переданы некорректные email или пароль',
      });
    }

    return this.authService.register(result.data);
  }

  @MessagePattern('auth.ping')
  ping() {
    return this.authService.ping();
  }
}
