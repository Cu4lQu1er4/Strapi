// src/api/vendedor/controllers/vendedor.ts

import { factories } from '@strapi/strapi'
import { Context } from 'koa';

export default factories.createCoreController('api::vendedor.vendedor', ({ strapi }) => ({

    async VendedoresTienda(ctx: Context) {
        try {
          const { nombre_tienda } = ctx.request.body;
    
          if (!nombre_tienda || typeof nombre_tienda !== 'string') {
            return ctx.throw(400, 'ERROR: Debe proporcionar un nombre de tienda válido');
          }
    
          const tiendas = await strapi.entityService.findMany('api::tienda.tienda', {
            filters: { nombre: nombre_tienda },
            populate: {
              id_vendedors: {
                fields: ['nombre', 'apellido', 'fechaContrato']
              }
            },
            limit: 1
          });
    
          const tienda = tiendas[0];
    
          if (!tienda) {
            return ctx.throw(404, 'ERROR: No se encontró una tienda con ese nombre');
          }
    
          ctx.body = {
            message: 'Tienda Encontrada',
            tienda
          };
    
        } catch (error) {
          ctx.throw(500, 'ERROR: Error en la consulta');
        }
      },
    
      // Buscar tienda de un vendedor por nombre del vendedor
      async TiendaVendedor(ctx: Context) {
        try {
          const { nombre_vendedor } = ctx.request.body;
    
          if (!nombre_vendedor || typeof nombre_vendedor !== 'string') {
            return ctx.throw(400, 'ERROR: Debe proporcionar un nombre de vendedor válido');
          }
    
          const vendedores = await strapi.entityService.findMany('api::vendedor.vendedor', {
            filters: { nombre: nombre_vendedor },
            populate: {
              id_tienda: {
                fields: ['nombre', 'direccion', 'telefono', 'correo']
              }
            },
            limit: 1
          });
    
          const vendedor = vendedores[0];
    
          if (!vendedor) {
            return ctx.throw(404, 'ERROR: No se encontró un vendedor con ese nombre');
          }
    
          ctx.body = {
            message: 'Vendedor Encontrado',
            vendedor
          };
    
        } catch (error) {
          ctx.throw(500, 'ERROR: Error en la consulta');
        }
      },
  async Tiendas(ctx: Context){
    try {
        const listaTiendas = await strapi.entityService.findMany('api::tienda.tienda', {
            fields: ['nombre', 'direccion', 'telefono', 'correo']
        });

        const empleados = await Promise.all(listaTiendas.map( async(data) => {
            const numEmpleados = await strapi.entityService.count('api::vendedor.vendedor', {
                filters: {id_tienda:{id: data.id}}
            })

            return {
                nombre_Tienda: data.nombre,
                direccion_Tienda: data.direccion,
                telefono_Tienda: data.telefono,
                correo_Tienda: data.correo,
                numeroVendedores: numEmpleados
            }
        }));

        ctx.body = {message: 'Tiendas:', empleados};
    } catch (error) {
        ctx.throw(500, 'ERROR: Error en la consulta')
    };
    }

  // No se modifica la función Tiendas
}));
