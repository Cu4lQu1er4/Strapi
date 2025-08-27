import { factories } from '@strapi/strapi';
import { Context } from 'koa';

const VersionRequerida = (data: any) => {
  return (
    data.id_versions &&
    typeof data.id_versions.nombre === 'string' &&
    data.id_versions.nombre.trim() !== ''
  );
};

export default factories.createCoreController('api::modelo.modelo', ({ strapi }) => ({

  // Buscar modelos por nombre de marca
  async ModelosMarca(ctx: Context) {
    try {
      const { nombre_marca } = ctx.request.body;

      if (!nombre_marca || typeof nombre_marca !== 'string') {
        return ctx.throw(400, 'Debe proporcionar un nombre de marca válido');
      }

      const marcas = await strapi.entityService.findMany('api::marca.marca', {
        filters: { nombre: nombre_marca },
        populate: {
          id_modelos: {
            fields: ['nombre', 'Lanzamiento']
          }
        },
        limit: 1
      });

      const marca = marcas[0];

      if (!marca) {
        return ctx.notFound('Marca no encontrada');
      }

      ctx.body = {
        message: 'Marca encontrada',
        marca
      };

    } catch (error) {
      ctx.throw(500, 'ERROR en la consulta de modelos por marca');
    }
  },

  // Buscar versiones por nombre de modelo
  async VersionesModelo(ctx: Context) {
    try {
      const { nombre_modelo } = ctx.request.body;

      if (!nombre_modelo || typeof nombre_modelo !== 'string') {
        return ctx.throw(400, 'Debe proporcionar un nombre de modelo válido');
      }

      const modelos = await strapi.entityService.findMany('api::modelo.modelo', {
        filters: { nombre: nombre_modelo },
        populate: {
          id_versions: {
            fields: ['nombre', 'motor', 'transmicion']
          }
        },
        limit: 1
      });

      const modelo = modelos[0];

      if (!modelo) {
        return ctx.notFound('Modelo no encontrado');
      }

      ctx.body = {
        message: 'Modelo encontrado',
        modelo
      };

    } catch (error) {
      ctx.throw(500, 'ERROR en la consulta de versiones por modelo');
    }
  },

  // Esta no la modificaste, así que queda igual
  async Informacion(ctx: Context) {
    try {
      const { tipo } = ctx.params;

      let resultado: any = [];

      switch (tipo) {
        case 'marcas':
          resultado = await strapi.entityService.findMany('api::marca.marca', {
            fields: ['nombre', 'paisOrigen'],
          });
          break;

        case 'modelos':
          resultado = await strapi.entityService.findMany('api::modelo.modelo', {
            fields: ['nombre', 'Lanzamiento'],
          });
          break;

        case 'versiones':
          resultado = await strapi.entityService.findMany('api::version.version', {
            fields: ['nombre', 'motor', 'transmicion'],
          });
          break;

        default:
          ctx.throw(400, 'Consulta inválida. Debe ser "marcas", "modelos", "versiones"');
      }

      ctx.body = {
        message: `Información de ${tipo}`,
        data: resultado,
      };
    } catch (error) {
      ctx.throw(500, 'ERROR en la consulta');
    }
  },

  // Ya usaba nombre, lo dejamos igual
  async create(ctx: Context) {
    try {
      const { data } = ctx.request.body;

      const nomVersion = data.id_versions?.nombre;

      if (!nomVersion) {
        ctx.throw(400, 'Debe especificar el nombre de la versión');
      }

      const version = await strapi.entityService.findMany('api::version.version', {
        filters: { nombre: nomVersion },
        limit: 1,
      });

      if (!version.length) {
        ctx.throw(400, 'Versión no encontrada');
      }

      const id_versions = Number(version[0].id);

      if (!VersionRequerida(data)) {
        return ctx.throw(400, 'Debe especificar al menos una versión');
      }

      const nuevoModelo = await strapi.entityService.create('api::modelo.modelo', {
        data: {
          id_versions,
          nombre: data.nombre,
          Lanzamiento: data.Lanzamiento
        },
      });

      ctx.body = {
        message: 'Modelo creado correctamente',
        data: nuevoModelo,
      };
    } catch (error) {
      ctx.throw(500, 'ERROR al crear el modelo');
    }
  }

}));
