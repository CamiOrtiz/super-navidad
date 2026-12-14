export type Categoria = 'despensa' | 'bebidas' | 'carnes' | 'carnes' | 'navidad';

    export class Producto {
        id: number;
        sku: string;
        nombre: string;
        precio: number;
        precioOferta?: number;
        categoria: Categoria;
    }



