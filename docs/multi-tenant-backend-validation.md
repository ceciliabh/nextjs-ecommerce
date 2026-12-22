# Validaciones multi-tenant requeridas en el backend

La resolución del slug en Next.js y los filtros visibles del cliente sirven para seleccionar y mostrar un storefront. No autorizan operaciones administrativas. FastAPI deberá ejecutar las siguientes comprobaciones en cada petición protegida:

1. Validar la sesión o token en el servidor y cargar el usuario desde una fuente confiable.
2. Resolver el slug o dominio a un tenant activo en el servidor; rechazar tiendas suspendidas o no aprobadas.
3. Para operaciones administrativas, cargar una membresía activa para el usuario y el tenant resuelto, y comprobar el permiso de la acción. El rol de superadministrador debe validarse como rol de plataforma independiente.
4. Derivar el tenant efectivo desde la ruta resuelta y la autorización del servidor. No conceder acceso por un `tenantId` enviado en query, body, header libre o estado del navegador.
5. Limitar cada lectura, alta, cambio y borrado a `tenant_id`; verificar también que productos, categorías, inventario, promociones y pedidos relacionados pertenezcan al mismo tenant.
6. Aplicar restricciones de base de datos con claves foráneas y unicidad compuesta cuando corresponda, por ejemplo `(tenant_id, slug)` o `(tenant_id, sku)`.
7. En checkout, volver a calcular precio, promoción, inventario, entrega, impuestos y total con datos del tenant en servidor; no confiar en precios ni totales del carrito del navegador.
8. En invitados, validar los datos de compra y asociar el pedido exclusivamente al tenant resuelto. No inferir membresías a partir de email o IDs enviados por el cliente.
9. Registrar decisiones y cambios administrativos con usuario, tenant y acción para auditoría.

El frontend actual conserva datos mock y no implementa autenticación real ni un control de acceso. Esta nota define trabajo futuro, no una afirmación de que las rutas actuales estén protegidas.
