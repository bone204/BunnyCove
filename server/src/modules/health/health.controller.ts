import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ResponseCodes } from '../../common/constants/response-codes.js';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Service liveness and readiness probe' })
  check() {
    return {
      success: true,
      code: ResponseCodes.SUCCESS,
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
      },
    };
  }
}
