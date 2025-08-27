module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/factura/facturas-por-cajero-dia',
      handler: 'factura.facturasPorCajeroDia',
    },
    {
      method: 'POST',
      path: '/factura/productos-en-factura',
      handler: 'factura.productosEnFactura',
    },
    {
      method: 'POST',
      path: '/factura/ventas-por-vendedora',
      handler: 'factura.ventasPorVendedora',
    },
    {
      method: 'POST',
      path: '/factura/historial-compras-cliente',
      handler: 'factura.historialComprasCliente',
    },
    {
      method: 'POST',
      path: '/factura/verificar-stock',
      handler: 'factura.verificarStock',
    }
  ]
};
