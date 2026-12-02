import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';

@Injectable()
export class AppService {
  constructor(
    @Inject('AUTH_CLIENT')
    private readonly authClient: ClientProxy,
  ) {}

  pingAuth() {
    return firstValueFrom(
      this.authClient
        .send<{ service: string; status: string }>('auth.ping', {})
        .pipe(timeout(5000)),
    );
  }

  getHealth() {
    return {
      service: 'api-gateway',
      status: 'ok',
    };
  }
}
