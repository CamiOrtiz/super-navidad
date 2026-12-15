import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm'

export type Categoria = 'despensa' | 'bebidas' | 'carnes' | 'carnes' | 'navidad';

@Entity('productos')
    export class Producto {
        @PrimaryGeneratedColumn()
        id: number;

        @Column({ length: 50, unique: true })
        sku: string;

        @Column()
        nombre: string;

        @Column('int')
        precio: number;

        @Column('int', { nullable: true })        
        precioOferta?: number;

        @Column({ type: 'varchar', length: 20})
        categoria: Categoria;
    }



