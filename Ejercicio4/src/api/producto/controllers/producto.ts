import { factories } from '@strapi/strapi'
import { Context } from 'koa'

export default factories.createCoreController('api::producto.producto', ({ strapi }) => ({
  async ProductosProv(ctx: Context) {
    try {
      const id_provedor = parseInt(ctx.params.id_provedor, 10)

      if (isNaN(id_provedor)) {
        ctx.throw(400, 'ERROR: El id ingresado no es un número')
      }

      const listaProductos = await strapi.entityService.findOne('api::proveedor.proveedor', id_provedor, {
        fields: ['nombre', 'direccion', 'telefono', 'correo', 'contacto'],
        populate: {
          id_productos: {
            fields: ['nombre', 'descripcion', 'precio', 'cantidad']
          }
        }
      })

      if (!listaProductos) {
        return ctx.throw(404, 'ERROR: No se encontró un proveedor con ese id')
      }

      ctx.body = { message: 'Proveedor encontrado:', listaProductos }
    } catch (error) {
      ctx.throw(500, 'ERROR: Error en la consulta')
    }
  },

  async CategoProdu(ctx: Context) {
    try {
      const { nombre_producto } = ctx.request.body

      if (!nombre_producto || typeof nombre_producto !== 'string') {
        ctx.throw(400, 'ERROR: Debe enviar un nombre de producto válido en el body')
      }

      const producto = await strapi.entityService.findMany('api::producto.producto', {
        filters: { nombre: nombre_producto },
        populate: {
          id_categorias: {
            fields: ['nombre', 'descripcion']
          }
        },
        fields: ['nombre', 'descripcion', 'precio', 'cantidad'],
        limit: 1
      })

      if (!producto.length) {
        return ctx.throw(404, 'ERROR: No se encontró un producto con ese nombre')
      }

      ctx.body = { message: 'Producto encontrado', data: producto[0] }
    } catch (error) {
      ctx.throw(500, 'ERROR: Error en la consulta')
    }
  },

  async CategoriaEsp(ctx: Context) {
    try {
      const { nombre_categoria } = ctx.request.body

      if (!nombre_categoria || typeof nombre_categoria !== 'string') {
        ctx.throw(400, 'ERROR: Debe enviar un nombre de categoría válido en el body')
      }

      const categoria = await strapi.entityService.findMany('api::categoria.categoria', {
        filters: { nombre: nombre_categoria },
        populate: {
          id_productos: {
            fields: ['nombre', 'descripcion', 'precio', 'cantidad']
          }
        },
        fields: ['nombre', 'descripcion'],
        limit: 1
      })

      if (!categoria.length) {
        return ctx.throw(404, 'ERROR: No se encontró una categoría con ese nombre')
      }

      ctx.body = { message: 'Categoría encontrada', data: categoria[0] }
    } catch (error) {
      ctx.throw(500, 'ERROR: Error en la consulta')
    }
  },

  async MulCategorias(ctx: Context) {
    try {
      const prod = await strapi.entityService.findMany('api::producto.producto', {
        fields: ['nombre', 'descripcion', 'precio', 'cantidad']
      })

      const cate = await Promise.all(
        prod.map(async (data) => {
          const numCate = await strapi.entityService.findMany('api::categoria.categoria', {
            filters: { id_productos: { id: data.id } }
          })

          if (numCate.length > 1) {
            return {
              producto: data.nombre,
              descripcion: data.descripcion,
              precio: data.precio,
              cantidad: data.cantidad,
              categorias: numCate
            }
          }
        })
      )

      ctx.body = { message: 'Productos con múltiples categorías', cate: cate.filter(Boolean) }
    } catch (error) {
      ctx.throw(500, 'ERROR: Error en la consulta')
    }
  },

  async Informacion(ctx: Context) {
    try {
      const { nombre_proveedor } = ctx.request.body

      if (!nombre_proveedor || typeof nombre_proveedor !== 'string') {
        ctx.throw(400, 'ERROR: Debe enviar un nombre de proveedor válido en el body')
      }

      const proveedor = await strapi.entityService.findMany('api::proveedor.proveedor', {
        filters: { nombre: nombre_proveedor },
        fields: ['nombre', 'direccion', 'telefono', 'correo', 'contacto'],
        populate: {
          id_productos: {
            fields: ['nombre', 'descripcion', 'precio', 'cantidad']
          }
        },
        limit: 1
      })

      if (!proveedor.length) {
        return ctx.throw(404, 'ERROR: No se encontró un proveedor con ese nombre')
      }

      ctx.body = { message: 'Detalle del proveedor', data: proveedor[0] }
    } catch (error) {
      ctx.throw(500, 'ERROR: Error en la consulta')
    }
  },

  async create(ctx: Context) {
    try {
      const { data } = ctx.request.body;
  
      const nomProvee = data.id_proveedor?.nombre;
      const nomCate = data.id_categorias?.nombre;
  
      if (!nomProvee) {
        ctx.response.status = 400;
        ctx.response.body = {
          error: {
            status: 400,
            name: 'BadRequestError',
            message: 'Debe especificar el proveedor',
          },
        };
        return;
      }
  
      if (!nomCate) {
        ctx.response.status = 400;
        ctx.response.body = {
          error: {
            status: 400,
            name: 'BadRequestError',
            message: 'Debe especificar una categoría',
          },
        };
        return;
      }
  
      const proveedor = await strapi.entityService.findMany('api::proveedor.proveedor', {
        filters: { nombre: nomProvee },
        limit: 1
      });
  
      const categoria = await strapi.entityService.findMany('api::categoria.categoria', {
        filters: { nombre: nomCate },
        limit: 1
      });
  
      if (!proveedor.length) {
        ctx.response.status = 404;
        ctx.response.body = {
          error: {
            status: 404,
            name: 'NotFoundError',
            message: 'Proveedor no encontrado',
          },
        };
        return;
      }
  
      if (!categoria.length) {
        ctx.response.status = 404;
        ctx.response.body = {
          error: {
            status: 404,
            name: 'NotFoundError',
            message: 'Categoría no encontrada',
          },
        };
        return;
      }
  
      const id_proveedor = proveedor[0].id;
      const id_categorias = categoria[0].id;
  
      const productoExistente = await strapi.entityService.findMany('api::producto.producto', {
        filters: {
          nombre: { $eq: data.nombre }
        },
        limit: 1
      });
      
  
      if (productoExistente.length > 0) {
        ctx.response.status = 400;
        ctx.response.body = {
          error: {
            status: 400,
            name: 'BadRequestError',
            message: 'Ya existe un producto con ese nombre para el otro proveedor',
          },
        };
        return;
      }
  
      const nuevoProducto = await strapi.entityService.create('api::producto.producto', {
        data: {
          id_proveedor,
          id_categorias,
          nombre: data.nombre,
          descripcion: data.descripcion,
          precio: data.precio,
          cantidad: data.cantidad
        }
      });
  
      ctx.body = {
        message: 'Producto creado correctamente',
        data: nuevoProducto
      };
    } catch (error) {
      ctx.throw(500, 'ERROR: No se pudo crear el producto');
    }
  }  
}))

