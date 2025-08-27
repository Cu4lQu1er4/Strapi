// src/api/vendedor/routes/vendedor.ts

export default {
    routes: [
      {
        method: 'POST',
        path: '/vendedors/VendedoresTienda',
        handler: 'api::vendedor.vendedor.VendedoresTienda'
      },
      {
        method: 'POST',
        path: '/vendedors/TiendaVendedor',
        handler: 'api::vendedor.vendedor.TiendaVendedor'
      },
      {
        method: 'GET',
        path: '/vendedors/Tiendas',
        handler: 'api::vendedor.vendedor.Tiendas'
      }
    ]
  };
  