import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { ProductosService } from './productos.service';
import { ProductosController } from './productos.controller';

@Module({
  imports: [CacheModule.register()],
  controllers: [ProductosController],
  providers: [ProductosService],
})
export class ProductosModule {}
