import path from "path";

export default {
  routes: [
    {
      method: 'GET',
      path: '/productos/ProductosProv/:id_provedor',
      handler: 'api::producto.producto.ProductosProv'
    },
    {
      method: 'POST',
      path: '/productos/CategoProdu',
      handler: 'api::producto.producto.CategoProdu'
    },
    {
      method: 'POST',
      path: '/productos/CategoriaEsp',
      handler: 'api::producto.producto.CategoriaEsp'
    },
    {
      method: 'GET',
      path: '/productos/MulCategorias',
      handler: 'api::producto.producto.MulCategorias'
    },
    {
      method: 'POST',
      path: '/productos/Informacion',
      handler: 'api::producto.producto.Informacion'
    }
  ]
}
