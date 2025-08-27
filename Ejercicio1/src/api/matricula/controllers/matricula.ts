/**
 * matricula controller
 */

import { factories } from '@strapi/strapi'
import { Context } from 'koa';
import { listenerCount } from 'process';


const MatriculaExsist = async (id_curso: number, id_estudiante: number) => {
    const resultado = await strapi.db.query('api::matricula.matricula').findOne({
      where: {
        id_curso: { id: id_curso },
        id_estudiante: { id: id_estudiante }
      }
    });
    return resultado;
};

export default factories.createCoreController('api::matricula.matricula', ({ strapi }) => ({
    async EstudiantesCurso(ctx: Context){
        try {
            const { nombre_curso } = ctx.request.body;

            if (!nombre_curso || typeof nombre_curso !== 'string') {
                ctx.response.status = 400;
                ctx.response.body = {
                  error: {
                    status: 400,
                    name: 'badRequestError',
                    message: 'Debe especificar un nombre',
                  },
                };
                return;
            }

            const listaEstu = await strapi.entityService.findMany('api::curso.curso', {
                filters: { nombre: nombre_curso },
                fields: ['nombre', 'descripcion', 'fechaInicio', 'fechaFin', 'creditos'],
                populate : {
                    id_matriculas: {
                        populate: {
                            id_estudiante: {
                                fields: ['nombre', 'apellido', 'fechaNacimiento', 'correo', 'telefono']
                            }
                        }
                    }
                }
            });

            if (!listaEstu || listaEstu.length === 0) {
                ctx.response.status = 404;
                ctx.response.body = {
                  error: {
                    status: 404,
                    name: 'notFoundError',
                    message: 'No se encontro un curso con ese nombre',
                  },
                };
                return;
            }

            ctx.body = {message: 'Curso encontrado', listaEstu};

        } catch (error) {
            ctx.throw(500, 'ERROR: Error en la consulta');
        };
    },

    async CantidadCurso(ctx: Context) {
        try {
          const { nombre_curso } = ctx.request.body;
      
          if (!nombre_curso || typeof nombre_curso !== 'string') {
            ctx.response.status = 400;
            ctx.response.body = {
              error: {
                status: 400,
                name: 'badRequestError',
                message: 'Debe especificar un nombre',
              },
            };
            return;
          }
      
          // Buscar el curso por nombre
          const cursos = await strapi.entityService.findMany('api::curso.curso', {
            filters: { nombre: nombre_curso },
            limit: 1
          });
      
          const curso = cursos[0];
      
            if (!cursos || cursos.length === 0) {
                ctx.response.status = 404;
                ctx.response.body = {
                    error: {
                    status: 404,
                    name: 'notFoundError',
                    message: 'No se encontro un curso con ese nombre',
                    },
                };
                 return;
            }
      
          // Contar las matrículas que pertenecen a ese curso
          const cantidad = await strapi.entityService.count('api::matricula.matricula', {
            filters: {
              id_curso :{ id: { $eq: curso.id }} 
            }
          });
      
          // Retornar la cantidad
          ctx.body = {
            curso: nombre_curso,
            estudiantes_matriculados: cantidad
          };
      
        } catch (error) {
          console.error('ERROR en CantidadCurso:', error);
          ctx.throw(500, 'ERROR: Error en la consulta');
        }
      },
    
    async CursosEstudiante(ctx: Context){
        try {
            const { nombre_estudiante } = ctx.request.body; 

            if (!nombre_estudiante || typeof nombre_estudiante !== 'string') {
                ctx.response.status = 400;
                ctx.response.body = {
                  error: {
                    status: 400,
                    name: 'badRequestError',
                    message: 'Debe especificar un nombre',
                  },
                };
                return;
            }

            const estudiante = await strapi.entityService.findMany('api::estudiante.estudiante', {
                filters: { nombre: nombre_estudiante },
                fields: ['nombre', 'apellido', 'fechaNacimiento', 'correo', 'telefono'],
                populate : {
                    id_matriculas : {
                        populate : {
                            id_curso : {
                                fields : ['nombre', 'descripcion', 'fechaInicio', 'fechaFin', 'creditos']
                            }
                        }
                    }
                }
            });

            if (!estudiante || estudiante.length === 0) {
                ctx.response.status = 404;
                ctx.response.body = {
                    error: {
                    status: 404,
                    name: 'notFoundError',
                    message: 'No se encontro un estudiante con ese nombre',
                    },
                };
                 return;
            }

            ctx.body = {message : 'Cursos Mariculados:', estudiante};
        } catch (error) {
            ctx.throw(500, 'ERROR: Error en la consulta');
        };
    },

    async create(ctx: Context) {
        const { data } = ctx.request.body;

        const nombreCurso = data.id_curso?.nombre;
        const nombreEstudiante = data.id_estudiante?.nombre;

        if (!nombreCurso || !nombreEstudiante) {
            ctx.throw(400, 'Debe especificar el nombre del curso y del estudiante');
        }

        const curso = await strapi.entityService.findMany('api::curso.curso', {
            filters: { nombre: nombreCurso },
            limit: 1,
        });

        const estudiante = await strapi.entityService.findMany('api::estudiante.estudiante', {
            filters: { nombre: nombreEstudiante },
            limit: 1,
        });

        if (!curso.length) {
            ctx.throw(404, 'Curso no encontrado');
        }

        if (!estudiante.length) {
            ctx.throw(404, 'Estudiante no encontrado');
        }

        const id_curso = Number(curso[0].id);
        const id_estudiante = Number(estudiante[0].id);

                
        if (await MatriculaExsist(id_curso, id_estudiante)) {
            console.error(400, 'El estudiante ya se encuentra matriculado en este curso')
            return ctx.throw(400, 'El estudiante ya se encuentra matriculado en este curso');
        }

        const cursos = await strapi.entityService.findMany('api::curso.curso', {
            filters: { nombre: nombreCurso },
            fields: ['id', 'capacidad'], 
            limit: 1,
            });
        
        if (!cursos || cursos.length === 0) {
            console.error(404, 'ERROR: No se encontró el curso.');
            return ctx.throw(404, 'ERROR: No se encontró el curso.');
        }
        
        const cursoSeleccionado = curso[0];
        
        const totalMatriculas = await strapi.db.query('api::matricula.matricula').count({
            where: { id_curso: cursoSeleccionado.id },
        });
        
        if (totalMatriculas >= cursoSeleccionado.capacidad) {
            console.error(400, 'ERROR: El curso ya alcanzó su capacidad máxima.');
            return ctx.throw(400, 'ERROR: El curso ya alcanzó su capacidad máxima.');
        }


        const nuevaMatricula = await strapi.entityService.create('api::matricula.matricula', {
            data: {
            id_curso,
            id_estudiante,
            fechaMatricula: data.fechaMatricula,
            },
        });

        ctx.body = {
            message: 'Matrícula exitosa',
            data: nuevaMatricula,
        }
    }
    }
));

