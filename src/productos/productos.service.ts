import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { Producto } from './entities/producto.entity';


@Injectable()
export class ProductosService {

  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  private productos: Producto[] = [
    {id: 1, sku: 'PAN-PASCUA-1KG', nombre: 'Pan de Pascua 1 kg', precio: 5990, precioOferta: 4490, categoria: 'navidad'},
    {id: 2, sku: 'PAVO-ENTERO-KG', nombre: 'Pavo entero congelado (kg)', precio: 4990, categoria: 'carnes'},
    {id: 3, sku: 'PEPSI-ZERO-1LT', nombre: 'Pepsi Zero 1 lt', precio: 2990, precioOferta: 1500, categoria: 'bebidas'},
    {id: 4, sku: 'ARROZ INTEGRAL-1KG', nombre: 'Arroz Integral 1 kg', precio: 1500, categoria: 'navidad'},
 

  ];

  private siguienteId = 5;

  private esperar(ms: number){
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  create(dto: CreateProductoDto) : Producto {
    const nuevo: Producto = { id: this.siguienteId++, ...dto};
    this.productos.push(nuevo)
    return nuevo
  }

  findAll(): Producto[] {
    return this.productos;
  }

  async findByCategory(category: string): Promise<Producto[]> {
    const clave =`productos:categoria:${category}`;

    const enCache = await this.cache.get<Producto[]>(clave);       
    if(enCache){
      console.log(`${clave} desde la CACHÉ`);
      return enCache;
    }

    console.log(`${clave} desde la BASE DE DATOS`);
    await this.esperar(1000)
    const productos = this.productos.filter(p => p.categoria === category);
      
    await this.cache.set(clave, productos, 60_000);
    return productos;
     

  }



  findOne(id: number) : Producto {
    const producto = this.productos.find(p => p.id === id);
    if(!producto){
      throw new NotFoundException(`{No existe el producto con el id ${id}`);
    }
    return producto;
  }

  update(id: number, dto: UpdateProductoDto): Producto {
    const producto = this.findOne(id)
    Object.assign(producto, dto);
    return producto;
  }

  remove(id: number) : void{
    this.findOne(id)
    this.productos = this.productos.filter(p => p.id !== id);
  }
}
