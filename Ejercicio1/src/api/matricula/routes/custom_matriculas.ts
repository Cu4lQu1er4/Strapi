import path from "path";

export default {
    routes: [
        {
            method: 'POST',
            path: '/matriculas/EstudiantesCurso',
            handler: 'api::matricula.matricula.EstudiantesCurso'
        },
        {
            method: 'POST',
            path: '/matriculas/CantidadCurso',
            handler: 'api::matricula.matricula.CantidadCurso'
        },
        {
            method: 'POST',
            path: '/matriculas/CursosEstudiante',
            handler: 'api::matricula.matricula.CursosEstudiante'
        }
    ]
}