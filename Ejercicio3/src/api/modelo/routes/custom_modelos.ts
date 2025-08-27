export default {
    routes: [
      {
        method: 'POST',
        path: '/modelos/ModelosMarca',
        handler: 'api::modelo.modelo.ModelosMarca'
      },
      {
        method: 'POST',
        path: '/modelos/VersionesModelo',
        handler: 'api::modelo.modelo.VersionesModelo'
      },
      {
        method: 'GET',
        path: '/modelos/Informacion/:tipo',
        handler: 'api::modelo.modelo.Informacion'
      }
    ]
  }
  