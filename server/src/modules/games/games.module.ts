import { Module, Global, OnModuleInit } from '@nestjs/common';
import { GameRegistryService } from './game-registry.service.js';
import { CaroGameEngine } from './engines/caro.engine.js';

@Global()
@Module({
  providers: [GameRegistryService, CaroGameEngine],
  exports: [GameRegistryService, CaroGameEngine],
})
export class GamesModule implements OnModuleInit {
  constructor(
    private readonly gameRegistry: GameRegistryService,
    private readonly caroEngine: CaroGameEngine,
  ) {}

  onModuleInit(): void {
    this.gameRegistry.registerEngine(this.caroEngine);
  }
}
