// src/api/marca/controllers/marca.ts
import { factories } from '@strapi/strapi';
import { Context } from 'koa';

const ModeloRequerido = (data: any) => {
  return (
    data.id_modelos &&
    typeof data.id_modelos.nombre === 'string' &&
    data.id_modelos.nombre.trim() !== ''
  );
};

const VersionRequerido = (data: any) => {
  return (
    data.id_versions &&
    typeof data.id_versions.nombre === 'string' &&
    data.id_versions.nombre.trim() !== ''
  );
};

export default factories.createCoreController('api::marca.marca', ({ strapi }) => ({
  async create(ctx: Context) {
    try {
      const { data } = ctx.request.body;

      const nomModelo = data.id_modelos?.nombre;
      const nomVersion = data.id_versions?.nombre;

      if (!nomModelo) {
        ctx.response.status = 400;
        ctx.response.body = {
          error: {
            status: 400,
            name: 'BadRequestError',
            message: 'Debe especificar el nombre del modelo',
          },
        };
        return;
      }

      if (!nomVersion) {
        ctx.response.status = 400;
        ctx.response.body = {
          error: {
            status: 400,
            name: 'BadRequestError',
            message: 'Debe especificar el nombre de la versión',
          },
        };
        return;
      }

      const modelo = await strapi.entityService.findMany('api::modelo.modelo', {
        filters: { nombre: nomModelo },
        limit: 1,
      });

      const version = await strapi.entityService.findMany('api::version.version', {
        filters: { nombre: nomVersion },
        limit: 1,
      });

      if (!modelo.length) {
        ctx.response.status = 404;
        ctx.response.body = {
          error: {
            status: 404,
            name: 'notFoundError',
            message: 'Modelo no encontrado',
          },
        };
        return;
      }

      if (!version.length) {
        ctx.response.status = 404;
        ctx.response.body = {
          error: {
            status: 404,
            name: 'notFoundError',
            message: 'Version no encontrada',
          },
        };
        return;
      }

      const id_modelos = Number(modelo[0].id);
      const id_versions = Number(version[0].id);

      if (!ModeloRequerido(data)) {
        ctx.response.status = 400;
        ctx.response.body = {
          error: {
            status: 400,
            name: 'BadRequestError',
            message: 'Debe especificar el nombre del modelo',
          },
        };
        return;
      }

      if (!VersionRequerido(data)) {
        ctx.response.status = 400;
        ctx.response.body = {
          error: {
            status: 400,
            name: 'BadRequestError',
            message: 'Debe especificar el nombre de la versión',
          },
        };
        return;
      }

      const nuevaMarca = await strapi.entityService.create('api::marca.marca', {
        data: {
          id_modelos,
          id_versions,
          nombre: data.nombre,
          paisOrigen: data.paisOrigen
        },
      });

      ctx.body = {
        message: 'Marca creada correctamente',
        data: nuevaMarca,
      };
    } catch (error) {
      ctx.throw(500, 'ERROR: No se pudo crear la marca');
    }
  },
}));

