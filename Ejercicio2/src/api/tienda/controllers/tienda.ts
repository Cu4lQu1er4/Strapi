import { Context } from 'koa';
import { factories } from '@strapi/strapi';

const VendedorReq = (data: any) => {
  return (
    data.id_vendedors &&
    typeof data.id_vendedors.nombre === 'string' &&
    data.id_vendedors.nombre.trim() !== ''
  );
};

const VendedorExist = async (id_vendedors: number) => {
  const resultado = await strapi.db.query('api::tienda.tienda').findOne({
    where: {
      id_vendedors: { id: id_vendedors },
    }
  });
  return resultado;
}

export default factories.createCoreController('api::tienda.tienda', ({ strapi }) => ({
  async create(ctx: Context) {
    const { data } = ctx.request.body;
    
    const nomVend = data.id_vendedors?.nombre;

    if (!nomVend) {
      ctx.throw(400, 'Debe de especificar el vendedor');
    }

    const vendedor = await strapi.entityService.findMany('api::vendedor.vendedor', {
      filters: { nombre: nomVend },
      limit: 1,
    });

    if(!vendedor.length) {
      ctx.throw(400, 'Vendedor no encontrado')
    }

    const id_vendedors = Number(vendedor[0].id);

    if (!VendedorReq(data)) {
      return ctx.throw(400, 'ERROR: Debe especificar al menos un vendedor');
    }

    if (await VendedorExist(id_vendedors)) {
      console.error(400, 'El vendedor ya esta asignado a otra tienda')
      return ctx.throw(400, 'El vendedor ya esta asignado a otra tienda')
    }

    const nuevoRegistro = await strapi.entityService.create('api::tienda.tienda', {
      data : {
        id_vendedors,
        nombre: data.nombre,
        direccion: data.direccion,
        telefono: data.telefono,
        correo: data.correo
      },
    });

    ctx.body = {
      message: 'Creado correctamente',
      data: nuevoRegistro,
    };
  }
}));

