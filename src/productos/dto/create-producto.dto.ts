import {IsString, IsInt, IsPositive, IsOptional, IsIn, Length} from "class-validator";
import type {Categoria} from "../entities/producto.entity";

export class CreateProductoDto {
    @IsString()
    @Length(3, 50)
    sku: string;

    @IsString()
    nombre: string;

    @IsInt()
    @IsPositive()
    precio: number;

    @IsOptional()
    @IsInt()
    @IsPositive()
    precioOferta: number;

    @IsIn(['despensa', 'bebidas', 'carnes', 'navidad'])
    categoria: Categoria;

}
