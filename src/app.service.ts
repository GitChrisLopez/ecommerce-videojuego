import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
    estado(): { status: string } {
        return { status: 'ok' };
    }
}
