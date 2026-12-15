import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { InjectRepository } from '@nestjs/typeorm';
import {Not, Repository } from 'typeorm'
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { Producto } from './entities/producto.entity';
import type { Categoria } from './entities/producto.entity';


@Injectable()
export class ProductosService {

  constructor(
    @InjectRepository(Producto) private readonly repo: Repository<Producto>,
    @Inject(CACHE_MANAGER) private readonly cache: Cache
  ) {}

  async create(dto: CreateProductoDto): Promise<Producto> {
    const producto = this.repo.create(dto);

    try{
      const guardado = await this.repo.save(producto);
      await this.invalidarCategoria(guardado.categoria);
      return guardado;       
    } catch(error) {
      const codigo = (error as { code?: string }).code;
      if (codigo === '23505'){
        throw new ConflictException(`Ya existe un producto con el SKU ${dto.sku}`)
      }
      throw error;
    }
  }


  findAll(): Promise<Producto[]> {
    return this.repo.find({ order: { id: 'ASC'}});
  }

    async findOne(id: number) : Promise<Producto> {
    const producto = await this.repo.findOneBy( { id });
    if(!producto){
      throw new NotFoundException(`No existe el producto con id ${id}`);
    }    
    return producto;
  }

  async findByCategory(categoria: Categoria): Promise<Producto[]> {
    const clave =`productos:categoria:${categoria}`;

    const enCache = await this.cache.get<Producto[]>(clave);       
    if(enCache){
      console.log(`${clave} desde la CACHÉ`);
      return enCache;
    }

    console.log(`${clave} desde POSTGRESQL`);
    const productos = await this.repo.findBy({ categoria})
    await this.cache.set(clave, productos, 60_000)
    return productos;   
  }


  async update(id: number, dto: UpdateProductoDto): Promise<Producto> {
    const producto = await this.findOne(id);
    const categoriaAnterior = producto.categoria;
    Object.assign(producto, dto);
    const guardado = await this.repo.save(producto);
    await this.invalidarCategoria(guardado.categoria);
    return guardado 
  }

  async remove(id: number) : Promise<void>{
    const producto = await this.findOne(id);
    await this.repo.remove(producto);
    await this.invalidarCategoria(producto.categoria);
  }


  private async invalidarCategoria(categoria: string){
    await this.cache.del(`productos:categoria:${categoria}`);
    console.log(`caché de "{categoria}" invalidada`)

  }

}
