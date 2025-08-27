const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::factura.factura', ({ strapi }) => ({

  // 🧾 Facturas por cajero en un día
  async facturasPorCajeroDia(ctx) {
    const { cajero, fecha } = ctx.request.body;

    const [nombre, apellido] = cajero.split(' ');
    const cajeroEncontrado = await strapi.db.query('api::cajero.cajero').findOne({
      where: { nombre, apellido },
    });

    if (!cajeroEncontrado) return ctx.badRequest('Cajero no encontrado');

    const facturas = await strapi.db.query('api::factura.factura').findMany({
      where: {
        id_cajero: cajeroEncontrado.id,
        fechaEmision: fecha,
      },
      populate: true,
    });

    return facturas;
  },

  // 📦 Productos vendidos en factura
  async productosEnFactura(ctx) {
    const { idFactura } = ctx.request.body;

    const factura = await strapi.db.query('api::factura.factura').findOne({
      where: { id: idFactura },
      populate: { detalle_facturas: { populate: ['id_producto'] } },
    });

    if (!factura) return ctx.badRequest('Factura no encontrada');

    const productos = factura.detalle_facturas.map(det => ({
      producto: det.id_producto.nombre,
      cantidad: det.cantidad,
      precioUnitario: det.precioUnitario,
      subTotal: det.subTotal,
    }));

    return productos;
  },

  // 💰 Total ventas por vendedora en un periodo
  async ventasPorVendedora(ctx) {
    const { vendedora, desde, hasta } = ctx.request.body;
    const [nombre, apellido] = vendedora.split(' ');

    const vendedoraEncontrada = await strapi.db.query('api::vendedor.vendedor').findOne({
      where: { nombre, apellido },
    });

    if (!vendedoraEncontrada) return ctx.badRequest('Vendedora no encontrada');

    const facturas = await strapi.db.query('api::factura.factura').findMany({
      where: {
        id_vendedor: vendedoraEncontrada.id,
        fechaEmision: { $between: [desde, hasta] },
      },
    });

    const totalVentas = facturas.reduce((acc, f) => acc + parseFloat(f.total), 0);

    return { totalVentas, facturas };
  },

  // 🛒 Historial de compras de un cliente
  async historialComprasCliente(ctx) {
    const { cliente } = ctx.request.body;
    const [nombre, apellido] = cliente.split(' ');

    const clienteEncontrado = await strapi.db.query('api::cliente.cliente').findOne({
      where: { nombre, apellido },
    });

    if (!clienteEncontrado) return ctx.badRequest('Cliente no encontrado');

    const facturas = await strapi.db.query('api::factura.factura').findMany({
      where: { id_cliente: clienteEncontrado.id },
      populate: true,
    });

    return facturas;
  },

  // 📦 Verificar stock antes de venta
  async verificarStock(ctx) {
    const { productos } = ctx.request.body;
    const stockStatus = [];

    for (const item of productos) {
      const producto = await strapi.db.query('api::producto.producto').findOne({
        where: { nombre: item.nombre },
      });

      if (!producto) {
        stockStatus.push({ producto: item.nombre, disponible: false, mensaje: 'Producto no encontrado' });
      } else if (producto.cantidad < item.cantidad) {
        stockStatus.push({ producto: item.nombre, disponible: false, mensaje: 'Stock insuficiente' });
      } else {
        stockStatus.push({ producto: item.nombre, disponible: true, mensaje: 'Stock suficiente' });
      }
    }

    return stockStatus;
  },

  async create(ctx) {
    const { data } = ctx.request.body;
  
    const [nombreCajero, apellidoCajero] = data.cajero.split(' ');
    const cajero = await strapi.db.query('api::cajero.cajero').findOne({
      where: { nombre: nombreCajero, apellido: apellidoCajero },
    });
    if (!cajero) return ctx.badRequest(`Cajero "${data.cajero}" no encontrado`);
  
    const [nombreCliente, apellidoCliente] = data.cliente.split(' ');
    const cliente = await strapi.db.query('api::cliente.cliente').findOne({
      where: { nombre: nombreCliente, apellido: apellidoCliente },
    });
    if (!cliente) return ctx.badRequest(`Cliente "${data.cliente}" no encontrado`);
  
    const [nombreVendedora, apellidoVendedora] = data.vendedora.split(' ');
    const vendedora = await strapi.db.query('api::vendedor.vendedor').findOne({
      where: { nombre: nombreVendedora, apellido: apellidoVendedora },
    });
    if (!vendedora) return ctx.badRequest(`Vendedora "${data.vendedora}" no encontrada`);
  
    if (!data.detalle_facturas || data.detalle_facturas.length === 0) {
      return ctx.badRequest('Debe incluir al menos un producto en la factura');
    }
  
    let totalFactura = 0;
    const detalleFacturasProcesado = [];
  
    for (const detalle of data.detalle_facturas) {
      // 🔎 Buscar Producto por nombre
      const producto = await strapi.db.query('api::producto.producto').findOne({
        where: { nombre: detalle.producto },
      });
      if (!producto) return ctx.badRequest(`Producto "${detalle.producto}" no encontrado`);
  
      if (producto.cantidad < detalle.cantidad) {
        return ctx.badRequest(`Stock insuficiente para producto "${producto.nombre}"`);
      }
  
      await strapi.db.query('api::producto.producto').update({
        where: { id: producto.id },
        data: { cantidad: producto.cantidad - detalle.cantidad },
      });
      
      const subTotal = producto.precio * detalle.cantidad;
      totalFactura += subTotal;
  
      detalleFacturasProcesado.push({
        cantidad: detalle.cantidad,
        precioUnitario: producto.precio,
        subTotal,
        id_producto: producto.id,
      });
    }
  
    const createdFactura = await strapi.entityService.create('api::factura.factura', {
      data: {
        fechaEmision: data.fechaEmision,
        total: totalFactura,
        publishedAt: new Date()
      },
    });

    await strapi.entityService.update('api::factura.factura', createdFactura.id, {
      data: {
        id_cajero: cajero.id,
        id_cliente: cliente.id,
        id_vendedor: vendedora.id,
      },
    });

    for (const detalle of detalleFacturasProcesado) {
      await strapi.entityService.create('api::detalle-factura.detalle-factura', {
        data: {
          cantidad: detalle.cantidad,
          precioUnitario: detalle.precioUnitario,
          subTotal: detalle.subTotal,
          id_factura: createdFactura.id,       
          id_producto: detalle.id_producto      
        }
      });
    }
       

    // Traer factura completa con populate
    const facturaCompleta = await strapi.entityService.findOne(
      'api::factura.factura',
      createdFactura.id,
      { populate: '*' }
    );

    return facturaCompleta;
  }
  
  
}));
