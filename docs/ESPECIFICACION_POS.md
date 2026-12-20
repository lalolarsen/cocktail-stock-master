# ESPECIFICACIÓN TÉCNICO-FUNCIONAL — POS STOCKIA (Berlín Valdivia)

> Documento generado el 20-12-2026 a partir del código del repositorio y de la base de datos en producción. Sirve como especificación para reconstruir el sistema en otro entorno.
> Todo lo que no pudo verificarse en código o datos está marcado **POR CONFIRMAR**. No se incluyen valores de claves ni secretos, solo nombres de variables.
> Las secciones 5.2 a 5.4 (tablas, columnas, políticas y funciones) se generaron automáticamente desde la base de datos real.

## Índice

1. Resumen
2. Roles y permisos
3. Flujos de operación
4. Pantallas
5. Modelo de datos
6. Reglas de negocio
7. Reportes y métricas
8. Integraciones
9. Inventario de funciones
10. Deuda y problemas conocidos
11. Stack actual

---

## 1. RESUMEN

**Qué es.** STOCKIA es un sistema de punto de venta (POS) web para un local nocturno. Está desplegado como instancia dedicada a un solo local: la discoteca **Berlín Valdivia** (constante `BERLIN_VENUE_ID` en `src/lib/venue.ts`). La columna `venue_id` existe en casi todas las tablas, pero la app siempre usa el mismo local.

**Para quién.** Cajeros de barra y de puerta, personal de guardarropía, administradores y gerencia del local.

**Contexto de uso.** Noche de operación. Un administrador abre una **jornada**; durante ella los cajeros venden desde PC (impresora térmica USB de 80 mm) o tablets Android (impresora Bluetooth vía la app RawBT). Al final el administrador cierra la jornada, cuadra el efectivo por caja y el sistema envía un correo de resumen.

**Qué hace hoy (en uso real, según datos):**

| Módulo | Volumen en base de datos |
|---|---|
| Venta de alcohol (`sales`) | 36.659 ventas, 40.204 líneas |
| Venta de entradas (`ticket_sales`) | 12.614 ventas; 25.973 covers emitidos (`pickup_tokens`) |
| Guardarropía (`coatcheck_tickets`) | 2.735 comprobantes |
| Cortesías (`courtesy_qr`) | 826 emitidas |
| Jornadas | 173 (172 cerradas, 1 activa) |
| Impresiones auditadas (`print_jobs`) | 9.114 |
| Facturas de proveedor leídas (`purchase_imports`) | 9 |

**Modelo de entrega.** El sistema **no** valida nada digitalmente después de la venta. Cada venta imprime un **cover de papel** que el cliente entrega en la barra. No hay lectura de QR, ni mesas, ni VIP como entidad, ni fichas digitales, ni descuentos, ni propinas.

**Historia que explica el código muerto.** El sistema nació como control de inventario con canje por QR en barra ("DiStock"). En 2026 se convirtió en POS puro. La interfaz de inventario, barra y estado de resultados se eliminó, pero **sus tablas, funciones y varios componentes siguen en el repositorio y en la base de datos**. Ver secciones 9 y 10.

---

## 2. ROLES Y PERMISOS

### 2.1 Roles definidos

Enum `app_role`: `admin`, `gerencia`, `vendedor`, `ticket_seller`, `bar`, `developer`.

Los roles se guardan en **dos** tablas y la función `has_role(usuario, rol)` devuelve verdadero si el rol aparece en cualquiera:

- `user_roles (user_id, role)` — 38 filas.
- `worker_roles (worker_id, role, venue_id)` — 58 filas.

Un usuario puede tener varios roles. Distribución actual (`worker_roles`): vendedor 26, ticket_seller 14, bar 10, admin 4, gerencia 4.

| Rol | Quién es | Qué ve y hace | Estado |
|---|---|---|---|
| `admin` | Dueño / encargado | Todo: panel completo, abrir y cerrar jornada, crear trabajadores, POS, carta, tipos de entrada, compras, reportes, anulaciones, cortesías, y además puede vender en cualquier caja. | En uso |
| `gerencia` | Gerente | Mismo panel pero en lectura: Dashboard, Compras, Análisis, Reportes, Catálogo, Trabajadores (ver), Cortesías (vista simple), Anulaciones, Notificaciones, Configuración de comprobantes. No ve Jornadas, Puntos de Venta ni Tickets. Reimpresión sin límite. Puede forzar cierre a nivel de función. | En uso |
| `vendedor` | Cajero de barra | Caja Alcohol (`/sales`), Guardarropía. La ruta `/tickets` lo admite, pero la función de venta de entradas exige `ticket_seller` o `admin` (ver 10). | En uso |
| `ticket_seller` | Cajero de puerta | Caja Entradas (`/tickets`), Guardarropía. | En uso |
| `bar` | Bartender | Sin pantalla. Rol retirado de la interfaz; quedan 10 asignaciones en datos. | Abandonado |
| `developer` | Soporte | Exento del bloqueo por jornada. El panel de desarrollador (`DeveloperPanel.tsx`) no tiene ruta. | Abandonado |

### 2.2 Autenticación

- **Un solo formulario para todos**: RUT + PIN/clave (`src/pages/Auth.tsx`). No hay registro público.
- Paso a paso:
  1. Se normaliza el RUT y se llama `get_worker_by_rut(rut)`. Si no existe: mensaje "RUT no registrado" y **no** cuenta como intento fallido.
  2. `get_lock_status(rut, venue)`: si hay ≥ 8 fallos de PIN en los últimos 10 minutos (posteriores al último éxito), se bloquea y se muestran los minutos restantes.
  3. Si `profiles.is_active = false`: "Tu cuenta está desactivada".
  4. Se inicia sesión en Auth con correo = `profiles.internal_email` (o `email`) y contraseña = PIN. El correo interno es sintético, con dominio `distock.local`.
  5. Solo un error explícito de credenciales inválidas se registra como fallo (`record_login_attempt(..., failure_reason='invalid_pin')`). Timeouts, límites de tasa y errores de red **no** cuentan.
  6. Éxito: se registra el intento exitoso y una fila en `login_history`.
- Todas las llamadas de acceso tienen tiempo máximo de espera (`src/lib/auth-flow.ts`).
- **PIN**: mínimo 6 caracteres; el formulario de login acepta hasta 128; el formulario de restablecimiento en el panel limita a 6 (inconsistencia, ver 10). La protección contra contraseñas filtradas está **desactivada** a propósito porque rechaza casi todos los PIN numéricos.
- **Selección de modo** tras iniciar sesión: se muestran solo los modos que el usuario tiene: Administración (admin/gerencia) → `/admin`; Caja Alcohol → `/sales`; Caja Entradas → `/tickets`; Guardarropía → `/guardarropia`. La elección se guarda en `localStorage`.
- **Sesión** (`src/contexts/AppSessionContext.tsx`): valida al usuario con `getUser()` fuera de los callbacks de Auth, descarta respuestas de revisiones anteriores, carga roles desde `user_roles` y `worker_roles`, y expone `hasActiveJornada`. Pensado para equipos compartidos donde un trabajador reemplaza a otro.
- **Bloqueo por jornada** (`ProtectedRoute`): los roles que no son `admin`, `gerencia` o `developer` son enviados a `/no-jornada` si no hay jornada activa.
- `/dev-auth`: pantalla de acceso por correo y contraseña para desarrollo; sin enlace en la interfaz. **POR CONFIRMAR** si debe existir en producción.

### 2.3 Gestión de trabajadores

- Crear: función del servidor `create-worker-user` (crea usuario de Auth, perfil y roles; admite varios roles).
- Cambiar PIN: función del servidor `reset-worker-pin` (verifica que quien llama sea admin y del mismo local).
- Activar/desactivar: `profiles.is_active`.
- Cuentas bloqueadas: `get_locked_workers`, `unlock_worker_account`.
- Historial de accesos por trabajador: `login_history`.

### 2.4 Seguridad a nivel de datos

Todas las tablas tienen RLS. El patrón general es `venue_id = get_user_venue_id()` combinado con `has_role(auth.uid(), '<rol>')`. El detalle por tabla está en 5.3. Las operaciones sensibles se hacen con funciones `SECURITY DEFINER` (venta de entradas, guardarropía, reimpresión, apertura y cierre de jornada, anulaciones).

---

## 3. FLUJOS DE OPERACIÓN

### 3.1 Apertura de jornada (y de caja)

Quién: `admin`. Dónde: Panel → Jornadas → "Abrir jornada" (`JornadaCashOpeningDialog`).

1. El diálogo consulta `check_pending_shift_counts`; si hay conteos ciegos pendientes, no deja abrir.
2. El admin escribe el nombre de la jornada (opcional; por defecto "Jornada N").
3. Ingresa el **efectivo inicial por cada POS** activo.
4. Se llama `open_jornada_manual(p_cash_amounts, p_nombre)`:
   - Rechaza si ya existe una jornada `activa` en el local (además hay un trigger que lo impide).
   - `numero_jornada` = máximo anterior + 1.
   - Inserta la jornada con `estado = 'activa'`, fecha y hora de apertura.
   - Inserta una fila en `jornada_cash_openings` por POS.
   - Registra `opened` en `jornada_audit_log`.
5. Desde ese momento las cajas pueden vender. No existe una "apertura de caja" individual por cajero: la apertura es por jornada y cubre todos los POS.

### 3.2 Venta de alcohol (`/sales`)

Quién: `vendedor`, `admin`.

1. **Elegir caja**: lista de `pos_terminals` activos de tipo alcohol. Hay botón "Volver".
2. **Armar carrito**: grilla por categoría de la carta (`cocktails`). Categorías actuales: destilados, botellas, promociones, cocteleria, sin_alcohol, botellines, shots, espumantes, otros, cervezas. Al tocar un producto se suma 1; se puede subir, bajar o quitar. Si el producto tiene agregados, se eligen y suman al precio. El carrito se guarda en `localStorage` (`usePersistedCart`).
3. **Medio de pago**: Efectivo o Tarjeta. No hay pago mixto, transferencia, descuento ni propina.
4. **Cobrar** (todo desde el navegador, en este orden):
   1. Verifica jornada activa y sesión.
   2. `generate_sale_number(prefijo)` — prefijo = 3 primeras letras del nombre del POS.
   3. `INSERT sales` (total, medio de pago, `payment_status='paid'`, POS, jornada, `sale_category='alcohol'`, `receipt_source` = `external` si tarjeta en modo híbrido, `internal` si efectivo).
   4. `INSERT sale_items` (una fila por producto: cantidad, precio unitario, subtotal = (precio + agregados) × cantidad).
   5. `INSERT sale_item_addons` si hay agregados (si falla, la venta continúa).
   6. `INSERT gross_income_entries` (si total > 0; si falla, la venta se aborta con error aunque ya esté guardada).
   7. **Impresión inmediata**: cover para el cliente + comprobante del vendedor (ver 8.1).
   8. Si el pago es en **efectivo**: se llama a la función `issue-document` para emitir boleta. Con tarjeta no se emite (el voucher lo da el terminal de pago externo).
   9. Pantalla de venta exitosa; el carrito y el medio de pago se reinician.
5. **Ventas recientes**: últimas 5 de la caja, con reimpresión y botón para solicitar anulación.
6. **Resultados**: resumen de la caja para la jornada (imprimible / descargable con espacio para nombre, fecha y firma).

### 3.3 Venta de entradas (`/tickets`)

Quién: `ticket_seller`, `admin` (ver nota sobre `vendedor` en 10).

1. Elegir caja de tipo entradas.
2. Agregar tipos de entrada (`ticket_types` activos) al carrito.
3. **Covers**: si el tipo incluye cover (`includes_cover`, `cover_quantity`), por cada cover hay que elegir el trago entre las opciones del tipo (`ticket_type_cover_options`). Con una sola opción se asigna sola. "Cobrar" está deshabilitado mientras falten covers por elegir.
4. Medio de pago obligatorio, sin preselección (Efectivo / Tarjeta).
5. `create_ticket_sale_with_covers(...)` en una sola transacción: valida rol, jornada activa y tipos; **calcula el total en el servidor**; crea `ticket_sales`, `ticket_sale_items` y un `pickup_tokens` por cover (`source_type='ticket'`, `metadata.kind='cover'`, expira a las 24 h).
6. Impresión inmediata:
   - **PC**: un comprobante de entrada por unidad + un cover por cada cover.
   - **Tablet Android**: solo covers. Si la entrada no incluye cover, no se imprime nada.
7. Historial de la caja en la jornada, con conteo de covers por venta, reimpresión y "Resultados".

No existe anulación de entradas (ver 3.6).

### 3.4 Guardarropía (`/guardarropia`)

Quién: `admin`, `gerencia`, `vendedor`, `ticket_seller`.

1. Elegir caja de tipo guardarropía.
2. Elegir ítem: **Mochila** (por defecto $2.000) o **Prenda** (por defecto $1.000). Precios en `coatcheck_settings`, editables por admin.
3. Elegir cantidad y medio de pago.
4. `issue_coatcheck_ticket_v2(...)`: asigna número correlativo dentro de la jornada, monto = precio × cantidad.
5. Imprime **un solo comprobante interno para el trabajador**. El cliente no recibe papel: el local usa sus propias fichas físicas.
6. No hay flujo de retiro ni de devolución (las columnas `status`, `retrieved_by`, `retrieved_at` quedaron sin uso).
7. "Resumen" de jornada: efectivo, tarjeta, total, cantidad de mochilas y prendas, rango de números, y formulario de nombre, RUT opcional y firma.

### 3.5 Cortesías (`/cortesias`)

Quién: solo `admin`. Pensado para una tablet.

1. Elegir producto de la carta (se sugieren los 8 más vendidos de los últimos 30 días; hay buscador).
2. Elegir cantidad.
3. Elegir motivo: **Socio, Embajador, Cumpleaños, DJ, Devoluciones, Otros**. Con "Socio" el nombre es obligatorio y se guarda como `note = "Socio: <nombre>"`.
4. "Emitir e imprimir":
   - `INSERT courtesy_qr` ya en estado `redeemed` (`max_uses=1`, `used_count=1`, vence al final del día).
   - Si hay jornada activa: `INSERT courtesy_redemptions` ligado a la jornada.
   - Imprime cover físico de cortesía ($0).
5. Lista de cortesías emitidas en la jornada, con reimpresión controlada.
6. Botón "Bloquear": cierra sesión para volver a pedir RUT + PIN.

En el panel (Avanzado → Tablet Cortesías) hay otra vista (`CourtesyQR.tsx` / `CourtesyQRSimple.tsx`) heredada del modelo con QR. **POR CONFIRMAR** cuál de las dos se quiere conservar.

### 3.6 Anulaciones, devoluciones y correcciones

Solo existe para **ventas de alcohol**.

1. El cajero abre una venta reciente → "Solicitar anulación" → escribe motivo → `request_sale_void(sale_id, reason, notes)`. Se rechaza si ya hay una solicitud pendiente o aprobada para esa venta. Queda en `void_requests` con `status='pending'`.
2. Admin/gerencia entra a Panel → Anulaciones (`VoidRequestsPanel`): aprueba o rechaza con `review_void_request`, eligiendo el modo de ejecución.
3. Para concretarla: `execute_void_request` → marca `sales.is_cancelled = true`, cancela tokens pendientes y crea `void_events`.
4. Las ventas canceladas se excluyen de los totales y del arqueo.

Estado real: 4 solicitudes, todas `pending`; 0 ventas canceladas; 0 `void_events`. **El flujo existe pero nunca se ha completado en producción.**

No existe: anulación de entradas, anulación de guardarropía, devolución parcial, nota de crédito, edición de una venta ya cobrada, devolución de dinero registrada. "Devoluciones" aparece solo como motivo de cortesía.

### 3.7 Cierre de jornada y cuadratura

Quién: `admin`. Dónde: Panel → Jornadas.

**Cierre normal** (`CashReconciliationDialog` → `close_jornada_manual`):

1. Por cada POS el admin ingresa el efectivo contado y, opcionalmente, nombre del responsable y notas. Hay una observación general opcional.
2. Para cada POS el servidor calcula:
   - `efectivo esperado = efectivo inicial + ventas en efectivo de alcohol (no canceladas) + ventas en efectivo de entradas (pagadas) − gastos en efectivo`
   - `diferencia = contado − esperado` (nula si no se ingresó contado)
   - Guarda en `jornada_cash_closings` (una fila por jornada y POS).
3. Marca la jornada `cerrada`, guarda hora de cierre (zona Chile), observación y quién cerró. Registra `closed` en la bitácora.
4. Un trigger dispara el correo de cierre una sola vez (ver 7 y 8.3).
5. Después de cerrada, un trigger impide insertar ventas, entradas, gastos o ingresos en esa jornada.

Nota: el efectivo de **Guardarropía no entra en el efectivo esperado** del arqueo; se informa aparte en el correo y en su propio resumen.

**Cierre forzado** (`force_close_jornada`): solo admin o gerencia; exige motivo de al menos 30 caracteres; crea un gasto de tipo ajuste de caja por la diferencia; marca `forced_close` y `requires_review`.

**Resumen por cajero**: cada caja puede imprimir/descargar su resumen del turno con formulario de firma.

### 3.8 Compras: lector de facturas

Quién: `admin`. Dónde: Panel → Compras.

1. "Nueva factura": tomar foto o subir imagen/PDF. El archivo se guarda en Storage.
2. La función `extract-invoice` envía el documento a un modelo de IA y devuelve proveedor y líneas (producto, cantidad, valor).
3. Revisión línea por línea con visor interno del documento y botones para volver: se vincula cada línea a un insumo existente del catálogo (se puede re-vincular).
4. Confirmar: se guardan `purchase_imports` y `purchase_import_lines`. Los vínculos se recuerdan en `learning_product_mappings`.
5. Análisis en cinco pestañas (ver 7.3).

Regla: el insumo debe existir en el catálogo antes de vincularlo. Este módulo **no** mueve stock.

### 3.9 Flujos que NO existen (aunque haya tablas)

Mesas, reservas, VIP como entidad (solo son nombres de caja), fichas digitales, lectura de QR en barra, descuentos, promociones calculadas (las "promociones" son productos de carta con precio propio), propinas, pago mixto, cuentas abiertas, clientes, fidelización, inventario físico, estado de resultados, asistencia, nómina, tótem de autoatención (solo conversado).

---

## 4. PANTALLAS

### 4.1 Rutas

| Ruta | Archivo | Roles | Qué muestra / permite | Enlace en la interfaz |
|---|---|---|---|---|
| `/` | `App.tsx` | — | Redirige a `/admin` si hay sesión, si no a `/auth` | — |
| `/auth` | `pages/Auth.tsx` | público | Login RUT + PIN, bloqueo, selección de modo | Sí |
| `/no-jornada` | `pages/NoJornada.tsx` | — | Aviso "no hay jornada activa" | Automático |
| `/sales` | `pages/Sales.tsx` | vendedor, admin | Caja Alcohol | Sí |
| `/tickets` | `pages/Tickets.tsx` | ticket_seller, vendedor, admin | Caja Entradas | Sí |
| `/guardarropia` | `pages/Guardarropia.tsx` | admin, gerencia, vendedor, ticket_seller | Caja Guardarropía y resumen | Sí |
| `/cortesias` | `pages/Cortesias.tsx` | admin | Emisión de cortesías en tablet | Sí (Avanzado) |
| `/admin` | `pages/Admin.tsx` | admin | Panel con menú lateral | Sí |
| `/gerencia` | `pages/Admin.tsx` | gerencia | Mismo panel en lectura | Sí |
| `/admin/documents` | `pages/Documents.tsx` | admin, gerencia | Boletas/facturas emitidas, reintentos | **POR CONFIRMAR** (sin datos: 0 documentos) |
| `/admin/proveedores` | `pages/Proveedores.tsx` | admin | Panel de proveedores antiguo | Sin enlace encontrado |
| `/admin/proveedores/import/:id` | `pages/ProveedoresImportDetail.tsx` | admin | Detalle de una factura importada | Desde Compras |
| `/admin/catalog/pending` | `pages/PendingCatalog.tsx` | admin | Productos pendientes de catálogo | POR CONFIRMAR |
| `/admin/pickup-tokens` | `pages/PickupTokens.tsx` | admin, gerencia | Listado de tokens QR | Legado |
| `/admin/pickups` | `pages/PickupRedemptions.tsx` | admin, gerencia | Historial de canjes en barra | Legado |
| `/admin/income` | `pages/Income.tsx` | admin, gerencia | Ingresos brutos declarados | Legado / POR CONFIRMAR |
| `/admin/system` | `pages/SystemSettings.tsx` | admin | Ajustes de impresión | POR CONFIRMAR |
| `/admin/feature-flags` | `pages/FeatureFlagsAdmin.tsx` | admin | Banderas | Sin enlace |
| `/admin/monitoring` | `pages/SystemMonitoring.tsx` | admin, gerencia | Errores y eventos | Sin enlace |
| `/debug/products` | `pages/DebugProducts.tsx` | admin | Depuración de productos | Sin enlace |
| `/dev-auth` | `pages/DevAuth.tsx` | público | Login por correo (desarrollo) | Sin enlace |
| `/help` | `pages/Help.tsx` | público | Ayuda general | POR CONFIRMAR |
| `/.lovable/oauth/consent` | `pages/OAuthConsent.tsx` | — | Consentimiento para agentes (MCP) | Automático |
| `*` | `pages/NotFound.tsx` | — | 404 | — |

Páginas sin ruta: `pages/Index.tsx` (dashboard antiguo), `pages/DeveloperPanel.tsx`.

### 4.2 Secciones del panel `/admin` (menú lateral, `AppSidebar.tsx`)

| Grupo | Sección | Componente | Admin | Gerencia | Qué hace |
|---|---|---|:-:|:-:|---|
| Operación | Dashboard | `AdminOverview`, `JornadaKPIPanel` | ✔ | ✔ | Indicadores en vivo de la jornada activa |
| Operación | Jornadas | `JornadaManagement` | ✔ | — | Abrir, cerrar, forzar cierre, historial, detalle, exportar cierre |
| Operación | Compras | `ComprasPanel`, `InvoiceAnalytics`, `InvoiceCaptureDialog` | ✔ | menú visible, contenido oculto | Lector de facturas y análisis |
| Negocio | Análisis | `AnalyticsPanel` | ✔ | ✔ | Tendencias mensuales |
| Negocio | Reportes | `ReportsPanel`, `JornadaDownloadMenu` | ✔ | ✔ | Reportes por jornada y descargas |
| Negocio | Catálogo | `CatalogWrapper` (`ProductsList`, `CocktailsMenu`, `AddonsManagement`) | ✔ | lectura | Insumos, carta, recetas, agregados, importación Excel |
| Avanzado | Tablet Cortesías | `CourtesyQR` / `CourtesyQRSimple` | ✔ | simple | Cortesías desde el panel |
| Avanzado | Puntos de Venta | `POSBarsManagement` | ✔ | — | Crear y editar cajas |
| Avanzado | Trabajadores | `WorkersManagementNew`, `ActivityPanel` | ✔ | lectura | Alta, roles, PIN, bloqueo, historial |
| Avanzado | Tickets | `TicketTypesManagement` | ✔ | — | Tipos de entrada y opciones de cover |
| Avanzado | Anulaciones | `VoidRequestsPanel` | ✔ | ✔ | Revisar solicitudes |
| Avanzado | Notificaciones | `NotificationsManagement` | ✔ | ✔ | Destinatarios del correo de cierre |
| Avanzado | Configuración | `ReceiptSettingsCard`, `CoatcheckSettingsCard` | ✔ | solo comprobantes | Modo de boleta y precios de guardarropía |

### 4.3 Elementos comunes de las cajas

- Encabezado con nombre de caja, trabajador y jornada.
- Botón **Ayuda** (`TabletHelpButton`): guía para revisar Bluetooth, impresora "SD-…", energía, papel y tapa; distinta en PC y Android; incluye **"Imprimir prueba sin venta"**.
- **Aviso amarillo de impresión pendiente** (`PrintFallbackBanner`) con botón "IMPRIMIR AHORA"; uno por comprobante pendiente.
- **Reimprimir** (`ReprintButton`) en el detalle de cada comprobante.
- Botón "Volver" en selectores de caja y paneles secundarios.

---

## 5. MODELO DE DATOS

### 5.1 Enums y valores fijos

**Enums de base de datos**

| Enum | Valores | Uso real |
|---|---|---|
| `app_role` | admin, vendedor, gerencia, bar, ticket_seller, developer | Roles |
| `payment_method` | cash, debit, credit, transfer, card | La interfaz solo usa **cash** y **card**. En datos: alcohol 4.103 cash / 32.556 card; entradas 1.564 cash / 11.050 card |
| `document_type` | boleta, factura | Boleta electrónica |
| `document_status` | pending, issued, failed, cancelled | Boleta electrónica |
| `pickup_token_status` | issued, redeemed, expired, cancelled, pending | Covers de entradas (nacen `issued`) |
| `void_request_status` | pending, approved, rejected, executed, cancelled | Anulaciones |
| `void_request_type` | pre_redeem, post_redeem, unknown | Anulaciones |
| `void_event_type` | void_pre_redeem, refund_post_redeem | Anulaciones |
| `void_execution_mode` | void_only, refund_with_inventory_return, refund_with_loss | Anulaciones |
| `void_inventory_resolution` | none, returned_to_stock, recognized_as_loss | Anulaciones |
| `location_type` | warehouse, bar | Ubicaciones (legado; requisito para POS de alcohol) |
| `movement_type` | entrada, salida, ajuste, compra, transfer_out, transfer_in, waste, reconciliation | Inventario (legado) |
| `product_category` | ml, gramos, unidades, mixers_tradicionales, redbull, mixers_redbull, botellas_1500, botellas_1000, botellas_750, botellas_700, botellines, latas_redbull | Categoría de insumo |
| `redemption_result` | success, already_redeemed, expired, invalid, unpaid, cancelled, not_found, stock_error, timeout | Canje QR (legado) |
| `replenishment_plan_status` | draft, applied, cancelled | Inventario (legado) |
| `ext_consumption_source` / `ext_consumption_status` | cover_manual, totem_manual / draft, confirmed, applied, cancelled | Inventario (legado) |

**Valores fijos guardados como texto**

| Campo | Valores |
|---|---|
| `jornadas.estado` | `activa`, `cerrada` |
| `sales.payment_status` / `ticket_sales.payment_status` | `paid` |
| `sales.sale_category` | `alcohol` (todas), `courtesy` (rama sin uso) |
| `sales.receipt_source` | `internal` (efectivo), `external` (tarjeta) |
| `pos_terminals.pos_type` | `alcohol_sales`, `ticket_sales`, `coatcheck`, `bar_redemption` (legado) |
| `pos_terminals.business_type` | `alcohol`, `tickets`, `cloakroom` |
| `pos_terminals.pos_kind` | `cashier` |
| `coatcheck_tickets.item_type` | `backpack`, `garment` |
| `coatcheck_tickets.payment_method` | `cash`, `card` (texto, no enum) |
| `coatcheck_tickets.status` | `issued` (los demás sin uso) |
| `print_jobs.source` | `ticket`, `coatcheck`, `courtesy`, y vacío para Alcohol |
| `print_jobs.kind` | `auto`, `manual`, `reprint`, `reprint_attempt` |
| `print_jobs.print_status` | `sent`, `not_sent`, `browser` |
| `invoicing_config.receipt_mode` | `hybrid`, `unified`, `external` (actual: `hybrid`) |
| `invoicing_config.active_provider` | `mock`, `bsale`, `nubox`, `sii` (actual: `mock`) |
| Motivos de cortesía | Socio, Embajador, Cumpleaños, DJ, Devoluciones, Otros |
| Categorías de carta (`cocktails.category`) | destilados, botellas, promociones, cocteleria, sin_alcohol, botellines, shots, espumantes, otros, cervezas |
| `jornada_audit_log.action` | opened, closed, forced_close, closed_email_dispatched |

**Cajas configuradas (activas)**: Caja Club, Caja Pista Principal, Caja Principal Terraza, Caja Remota (Pista), Caja VIP (Pista), Caja VIP Terraza (alcohol); Caja Principal (Entrada), Caja Embajadores (Entrada) (entradas); Caja Guardarropía. Inactivas: Caja 1, Caja 2, Caja Ultra VIP (Pista), Tickets.

**Secuencias**: `sale_number_seq` (número de venta). **Vistas**: ninguna. **Extensiones**: `pgcrypto`, `uuid-ossp`, `pg_net`, `pg_cron`, `pgmq`, `supabase_vault`.

**Almacenamiento de archivos**: buckets privados `purchase-documents` y `purchase-invoices` (facturas de proveedor).


### 5.2 Resumen de tablas

106 tablas en el esquema `public`, todas con RLS activado. Filas contadas al generar este documento.

| Tabla | Filas | Para qué | Estado |
|---|---:|---|---|
| `active_worker_sessions` | 0 | Sesiones activas de trabajador por módulo/ubicación (control de barra). | Abandonada (vacía, sin referencias) |
| `admin_audit_logs` | 1 | Bitácora de acciones administrativas. | Uso parcial / POR CONFIRMAR |
| `app_audit_events` | 9544 | Eventos de auditoría generales de la app (logins, acciones). | En uso |
| `app_error_logs` | 44 | Errores de la app reportados desde el cliente. | En uso |
| `app_secrets` | 2 | Secretos internos leídos solo por funciones SQL (p. ej. clave para invocar funciones del servidor). Sin políticas: inaccesible desde el cliente. | En uso |
| `blind_shift_counts` | 0 | Conteos ciegos de caja al cierre; si hay pendientes, bloquean abrir una nueva jornada. | Abandonada (vacía) |
| `cash_registers` | 0 | Cajas registradoras (modelo antiguo, previo a pos_terminals). | Sin datos; referenciada en código — probablemente abandonada |
| `coatcheck_settings` | 1 | Precios de Guardarropía por local (mochila / prenda). | En uso |
| `coatcheck_tickets` | 2735 | Comprobantes de Guardarropía: número correlativo por jornada, tipo, cantidad, monto y medio de pago. | En uso |
| `cocktail_addons` | 7 | Relación carta ↔ agregados permitidos. | En uso |
| `cocktail_ingredients` | 167 | Receta: insumo y cantidad por producto de carta. | En uso |
| `cocktails` | 103 | Carta: productos vendibles con precio y categoría. | En uso |
| `courtesy_qr` | 826 | Cortesías emitidas (hoy se imprimen como cover físico y nacen ya canjeadas). | En uso |
| `courtesy_redemptions` | 794 | Registro de canje de cada cortesía, ligado a la jornada. | En uso |
| `demo_event_logs` | 5 | Eventos del modo demo. | Uso parcial / POR CONFIRMAR |
| `developer_feature_flags` | 11 | Banderas del panel de desarrollador. | Uso parcial / POR CONFIRMAR |
| `developer_flag_audit` | 18 | Auditoría de cambios de banderas. | Uso parcial / POR CONFIRMAR |
| `developer_reset_audit` | 0 | Auditoría de reinicios de datos. | Sin datos; referenciada en código — probablemente abandonada |
| `email_send_log` | 558 | Registro idempotente de correos enviados y su estado. | En uso |
| `email_send_state` | 1 | Estado/cola del envío de correos. | Solo datos históricos; sin referencias en código |
| `email_unsubscribe_tokens` | 4 | Tokens de baja de correo. | Solo datos históricos; sin referencias en código |
| `expense_lines` | 2 | Líneas de gasto ligadas a compras. | Uso parcial / POR CONFIRMAR |
| `expenses` | 0 | Gastos de jornada; el cierre resta los gastos en efectivo del efectivo esperado. | Sin datos; referenciada en código — probablemente abandonada |
| `external_consumption_batches` | 1 | Lotes de consumo externo (tótems/covers Passline). | Legado inventario (sin pantalla) |
| `external_consumption_lines` | 0 | Líneas de consumo externo. | Abandonada (vacía) |
| `feature_flags` | 16 | Banderas de funcionalidad por local (modelo 1). | Uso parcial / POR CONFIRMAR |
| `feature_flags_master` | 36 | Catálogo maestro de banderas. | Uso parcial / POR CONFIRMAR |
| `gross_income_entries` | 36655 | Ingreso bruto: una fila por venta de alcohol con monto > 0. | En uso |
| `invoicing_config` | 2 | Configuración de boleta electrónica: proveedor activo y modo de emisión. | En uso |
| `jornada_audit_log` | 345 | Bitácora de la jornada: apertura, cierre, cierre forzado, envío de correo. | En uso |
| `jornada_bar_assignments` | 0 | Asignación de bartenders a barras por jornada. | Sin datos; referenciada en código — probablemente abandonada |
| `jornada_cash_closings` | 216 | Arqueo de cierre por POS: efectivo inicial, ventas en efectivo, esperado, contado, diferencia. | En uso |
| `jornada_cash_openings` | 1030 | Efectivo inicial por POS al abrir la jornada. | En uso |
| `jornada_cash_pos_defaults` | 0 | Monto inicial por defecto por POS. | Sin datos; referenciada en código — probablemente abandonada |
| `jornada_cash_settings` | 0 | Ajustes de caja de jornada. | Sin datos; referenciada en código — probablemente abandonada |
| `jornada_config` | 3 | Configuración de jornadas (horarios automáticos antiguos). | Uso parcial / POR CONFIRMAR |
| `jornada_financial_summary` | 22 | Resumen financiero calculado por jornada/POS. | Uso parcial / POR CONFIRMAR |
| `jornada_notification_emails` | 1 | Destinatarios del correo de cierre. | En uso |
| `jornadas` | 173 | Jornadas (turno/noche). Una sola activa por local. | En uso |
| `learning_product_mappings` | 76 | Aprendizaje del lector de facturas: texto de proveedor → insumo. | En uso |
| `login_attempts` | 1398 | Intentos de login por RUT; base del bloqueo. | En uso |
| `login_history` | 1857 | Historial de accesos exitosos. | En uso |
| `notification_logs` | 1 | Registro de notificaciones (modelo antiguo). | Uso parcial / POR CONFIRMAR |
| `notification_preferences` | 0 | Preferencias de notificación por usuario. | Sin datos; referenciada en código — probablemente abandonada |
| `open_bottle_events` | 1433 | Eventos de botellas abiertas (inventario). | Legado inventario (sin pantalla) |
| `open_bottles` | 207 | Botellas abiertas en barra (inventario). | Legado inventario (sin pantalla) |
| `operational_expenses` | 1 | Gastos operacionales (estado de resultados). | Uso parcial / POR CONFIRMAR |
| `passline_audit_items` | 1 | Ítems de auditoría Passline. | Legado inventario (sin pantalla) |
| `passline_audit_sessions` | 1 | Sesiones de auditoría Passline. | Legado inventario (sin pantalla) |
| `pickup_redemptions_log` | 11829 | Bitácora de canjes de QR en barra. | Uso parcial / POR CONFIRMAR |
| `pickup_tokens` | 25973 | Tokens de retiro. Hoy solo se usan para los covers de entradas (uno por cover). | En uso |
| `pos_terminals` | 13 | Puntos de venta/cajas y su tipo. | En uso |
| `print_jobs` | 9114 | Auditoría de impresiones: automáticas, manuales y reimpresiones. | En uso |
| `product_addons` | 1 | Agregados (add-ons) con modificador de precio. | En uso |
| `product_name_mappings` | 0 | Mapeo de nombres de producto para importaciones. | Sin datos; referenciada en código — probablemente abandonada |
| `products` | 207 | Insumos del catálogo (con costo, unidad, capacidad). | En uso |
| `profiles` | 48 | Perfil de cada usuario: nombre, RUT, correo interno, local, activo. | En uso |
| `provider_product_mappings` | 0 | Mapeo proveedor → producto (modelo antiguo). | Sin datos; referenciada en código — probablemente abandonada |
| `purchase_documents` | 19 | Documentos de compra (lector antiguo). | Uso parcial / POR CONFIRMAR |
| `purchase_import_audit` | 0 | Auditoría de importaciones de compra. | Abandonada (vacía, sin referencias) |
| `purchase_import_drafts` | 4 | Borradores de importación de factura. | Uso parcial / POR CONFIRMAR |
| `purchase_import_lines` | 31 | Líneas de factura importada, con insumo vinculado. | En uso |
| `purchase_import_taxes` | 4 | Impuestos de la factura importada. | Uso parcial / POR CONFIRMAR |
| `purchase_imports` | 9 | Cabecera de factura importada por el lector. | En uso |
| `purchase_items` | 92 | Ítems de compra (lector antiguo). | Uso parcial / POR CONFIRMAR |
| `purchase_lines` | 0 | Líneas de compra confirmada. | Sin datos; referenciada en código — probablemente abandonada |
| `purchases` | 1 | Compras confirmadas. | Uso parcial / POR CONFIRMAR |
| `replenishment_plan_items` | 1 | Ítems de plan de reposición. | Legado inventario (sin pantalla) |
| `replenishment_plans` | 1 | Planes de reposición bodega → barra. | Legado inventario (sin pantalla) |
| `replenishment_requests` | 1 | Solicitudes de reposición desde el POS. | Legado inventario (sin pantalla) |
| `resettable_tables` | 45 | Lista de tablas que el panel de desarrollador puede vaciar. | Uso parcial / POR CONFIRMAR |
| `sale_item_addons` | 0 | Agregados aplicados a cada línea de venta. | Sin datos; referenciada en código — probablemente abandonada |
| `sale_items` | 40204 | Líneas de venta de alcohol. | En uso |
| `sales` | 36659 | Ventas de alcohol. | En uso |
| `sales_documents` | 0 | Boletas/facturas emitidas por venta. | Sin datos; referenciada en código — probablemente abandonada |
| `shift_count_lines` | 0 | Líneas de conteo de turno (inventario). | Abandonada (vacía) |
| `shift_counts` | 0 | Conteos de turno (inventario). | Abandonada (vacía) |
| `sidebar_config` | 11 | Configuración del menú lateral por rol. | Uso parcial / POR CONFIRMAR |
| `specific_tax_categories` | 10 | Categorías de impuestos específicos (ILA, IABA). | Uso parcial / POR CONFIRMAR |
| `stock_alerts` | 263 | Alertas de stock bajo. | Legado inventario (sin pantalla) |
| `stock_balances` | 761 | Saldo de stock por producto y ubicación. | Legado inventario (sin pantalla) |
| `stock_import_batches` | 9 | Lotes de importación de stock por Excel. | Legado inventario (sin pantalla) |
| `stock_import_rows` | 1972 | Filas de importación de stock. | Legado inventario (sin pantalla) |
| `stock_intake_batches` | 10 | Lotes de ingreso de stock. | Legado inventario (sin pantalla) |
| `stock_intake_items` | 20 | Ítems de ingreso de stock. | Legado inventario (sin pantalla) |
| `stock_location_minimums` | 1 | Mínimos de stock por ubicación. | Legado inventario (sin pantalla) |
| `stock_locations` | 12 | Ubicaciones (bodega, barras). Sigue siendo requisito para crear un POS de alcohol. | Legado inventario (sin pantalla) |
| `stock_lots` | 88 | Lotes de stock con vencimiento. | Legado inventario (sin pantalla) |
| `stock_movements` | 4427 | Movimientos de stock. | Legado inventario (sin pantalla) |
| `stock_predictions` | 0 | Predicciones de consumo. | Abandonada (vacía) |
| `stock_transfer_items` | 0 | Ítems de transferencia. | Abandonada (vacía) |
| `stock_transfers` | 0 | Transferencias entre ubicaciones. | Abandonada (vacía) |
| `supplier_product_aliases` | 0 | Alias de producto por proveedor. | Abandonada (vacía, sin referencias) |
| `suppressed_emails` | 1 | Correos suprimidos por rebote, queja o baja. | En uso |
| `ticket_sale_items` | 12741 | Líneas de venta de entradas. | En uso |
| `ticket_sales` | 12614 | Ventas de entradas. | En uso |
| `ticket_type_cover_options` | 131 | Tragos elegibles como cover por tipo de entrada. | En uso |
| `ticket_types` | 25 | Tipos de entrada con precio y si incluyen cover. | En uso |
| `user_roles` | 38 | Roles por usuario (fuente 1 de has_role). | En uso |
| `user_venue_roles` | 0 | Roles por usuario y local (multi-local, sin uso). | Abandonada (vacía, sin referencias) |
| `venue_feature_flags` | 1 | Banderas por local (modelo 2). | Uso parcial / POR CONFIRMAR |
| `venues` | 3 | Locales. | En uso |
| `void_events` | 0 | Evento de anulación ejecutada. | Sin datos; referenciada en código — probablemente abandonada |
| `void_requests` | 4 | Solicitudes de anulación de venta. | En uso |
| `waste_requests` | 2 | Solicitudes de merma. | Legado inventario (sin pantalla) |
| `worker_roles` | 58 | Roles por trabajador y local (fuente 2 de has_role). | En uso |

### 5.3 Detalle por tabla (columnas, relaciones, restricciones, políticas RLS)

Notación: `*` = obligatorio (NOT NULL). En políticas: **U** = condición USING, **C** = condición WITH CHECK.

#### `active_worker_sessions`

Sesiones activas de trabajador por módulo/ubicación (control de barra). — **Abandonada (vacía, sin referencias)** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  |  |
| `location_id`* | uuid |  |  |
| `worker_id`* | uuid |  |  |
| `module`* | text |  |  |
| `is_active`* | boolean | `true` |  |
| `started_at`* | timestamp with time zone | `now()` |  |
| `ended_at` | timestamp with time zone |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((module = ANY (ARRAY['sales'::text, 'bar'::text])))`

Políticas RLS:

- **DELETE** · aws_delete_admin · authenticated · U: `((venue_id = get_user_venue_id()) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role)))`
- **INSERT** · aws_insert_own_in_venue · authenticated · C: `((venue_id = get_user_venue_id()) AND (worker_id = auth.uid()))`
- **SELECT** · aws_select_same_venue · authenticated · U: `(venue_id = get_user_venue_id())`
- **UPDATE** · aws_update_own_or_admin · authenticated · U: `((venue_id = get_user_venue_id()) AND ((worker_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role)))` · C: `(venue_id = get_user_venue_id())`

#### `admin_audit_logs`

Bitácora de acciones administrativas. — **Uso parcial / POR CONFIRMAR** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `admin_id`* | uuid |  | → `profiles.id` |
| `action`* | text |  |  |
| `target_worker_id` | uuid |  | → `profiles.id` |
| `details` | jsonb | `'{}'::jsonb` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Políticas RLS:

- **DELETE** · Admins can delete audit logs · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **INSERT** · Admins can insert admin audit logs for their venue · public · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **ALL** · Admins can manage audit logs · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · Users can view admin audit logs for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `app_audit_events`

Eventos de auditoría generales de la app (logins, acciones). — **En uso** — 9544 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `user_id` | uuid |  | → `auth.users.id` |
| `action`* | text |  |  |
| `status`* | text |  |  |
| `metadata` | jsonb | `'{}'::jsonb` |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((status = ANY (ARRAY['success'::text, 'fail'::text])))`

Políticas RLS:

- **SELECT** · Admins can view audit events · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · Gerencia can view audit events · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **INSERT** · authenticated_insert_app_audit_events · authenticated · C: `((user_id IS NULL) OR (user_id = auth.uid()))`

#### `app_error_logs`

Errores de la app reportados desde el cliente. — **En uso** — 44 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `user_id` | uuid |  | → `auth.users.id` |
| `route`* | text |  |  |
| `error_message`* | text |  |  |
| `stack` | text |  |  |
| `meta` | jsonb | `'{}'::jsonb` |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **SELECT** · Admins can view error logs · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · Gerencia can view error logs · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **INSERT** · authenticated_insert_app_error_logs · authenticated · C: `((user_id IS NULL) OR (user_id = auth.uid()))`

#### `app_secrets`

Secretos internos leídos solo por funciones SQL (p. ej. clave para invocar funciones del servidor). Sin políticas: inaccesible desde el cliente. — **En uso** — 2 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `name`* | text |  |  |
| `value`* | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Políticas RLS: ninguna (con RLS activo, la tabla queda inaccesible desde el cliente; solo funciones SECURITY DEFINER o el servidor).

#### `blind_shift_counts`

Conteos ciegos de caja al cierre; si hay pendientes, bloquean abrir una nueva jornada. — **Abandonada (vacía)** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `jornada_id`* | uuid |  | → `jornadas.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `product_id`* | uuid |  | → `products.id` |
| `theoretical_qty`* | numeric | `0` |  |
| `declared_qty`* | numeric | `0` |  |
| `variance_qty`* | numeric | `0` |  |
| `variance_pct`* | numeric | `0` |  |
| `alerted`* | boolean | `false` |  |
| `signed_by_user_id`* | uuid |  |  |
| `signed_at`* | timestamp with time zone | `now()` |  |
| `admin_decision`* | text | `'pending'::text` |  |
| `admin_decision_by` | uuid |  |  |
| `admin_decision_at` | timestamp with time zone |  |  |
| `admin_notes` | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((admin_decision = ANY (ARRAY['pending'::text, 'approved_waste'::text, 'rejected'::text, 'manual_adjust'::text, 'accepted_no_adjust'::text])))`; `UNIQUE (jornada_id, location_id, product_id)`

Políticas RLS:

- **UPDATE** · blind_shift_counts_admin_update · authenticated · U: `((venue_id = get_user_venue_id()) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role)))`
- **INSERT** · blind_shift_counts_no_direct_insert · authenticated · C: `false`
- **SELECT** · blind_shift_counts_select · authenticated · U: `((venue_id = get_user_venue_id()) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role) OR (signed_by_user_id = auth.uid())))`

#### `cash_registers`

Cajas registradoras (modelo antiguo, previo a pos_terminals). — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `jornada_id`* | uuid |  | → `jornadas.id` |
| `opening_cash`* | numeric | `0` |  |
| `closing_cash` | numeric |  |  |
| `expected_cash` | numeric |  |  |
| `difference` | numeric |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Restricciones: `UNIQUE (jornada_id)`

Políticas RLS:

- **ALL** · Admins can manage cash registers for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Gerencia can view cash registers · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **SELECT** · Users can view cash registers for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `coatcheck_settings`

Precios de Guardarropía por local (mochila / prenda). — **En uso** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `venue_id`* | uuid |  |  |
| `price_per_garment`* | integer | `2000` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `price_backpack` | integer |  |  |
| `price_garment` | integer |  |  |

Políticas RLS:

- **SELECT** · coatcheck_settings_select · authenticated · U: `(venue_id = get_user_venue_id())`
- **UPDATE** · coatcheck_settings_update · authenticated · U: `has_role(auth.uid(), 'admin'::app_role)`
- **INSERT** · coatcheck_settings_upsert · authenticated · C: `has_role(auth.uid(), 'admin'::app_role)`

#### `coatcheck_tickets`

Comprobantes de Guardarropía: número correlativo por jornada, tipo, cantidad, monto y medio de pago. — **En uso** — 2735 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  |  |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `ticket_number`* | integer |  |  |
| `garment_count`* | integer | `1` |  |
| `unit_price`* | integer | `0` |  |
| `amount`* | integer | `0` |  |
| `payment_method`* | text | `'cash'::text` |  |
| `status`* | text | `'issued'::text` |  |
| `note` | text |  |  |
| `issued_by` | uuid |  |  |
| `issued_at`* | timestamp with time zone | `now()` |  |
| `retrieved_by` | uuid |  |  |
| `retrieved_at` | timestamp with time zone |  |  |
| `item_type` | text |  |  |

Restricciones: `CHECK ((payment_method = ANY (ARRAY['cash'::text, 'debit'::text, 'credit'::text, 'card'::text, 'transfer'::text])))`; `CHECK ((status = ANY (ARRAY['issued'::text, 'retrieved'::text, 'cancelled'::text])))`

Políticas RLS:

- **INSERT** · coatcheck_tickets_insert · authenticated · C: `(issued_by = auth.uid())`
- **SELECT** · coatcheck_tickets_select · authenticated · U: `(venue_id = get_user_venue_id())`
- **UPDATE** · coatcheck_tickets_update · authenticated · U: `(venue_id = get_user_venue_id())` · C: `(venue_id = get_user_venue_id())`

#### `cocktail_addons`

Relación carta ↔ agregados permitidos. — **En uso** — 7 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `cocktail_id`* | uuid |  | → `cocktails.id` |
| `addon_id`* | uuid |  | → `product_addons.id` |

Políticas RLS:

- **DELETE** · Users can delete cocktail_addons from their venue · public · U: `(addon_id IN ( SELECT product_addons.id FROM product_addons WHERE (product_addons.venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))))`
- **INSERT** · Users can insert cocktail_addons for their venue · public · C: `(addon_id IN ( SELECT product_addons.id FROM product_addons WHERE (product_addons.venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))))`
- **SELECT** · Users can view cocktail_addons from their venue · public · U: `(addon_id IN ( SELECT product_addons.id FROM product_addons WHERE (product_addons.venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))))`

#### `cocktail_ingredients`

Receta: insumo y cantidad por producto de carta. — **En uso** — 167 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `cocktail_id`* | uuid |  | → `cocktails.id` |
| `product_id` | uuid |  | → `products.id` |
| `quantity`* | numeric |  |  |
| `created_at` | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `is_mixer_slot`* | boolean | `false` |  |
| `mixer_category` | text |  |  |

Restricciones: `CHECK ((((is_mixer_slot = false) AND (mixer_category IS NULL)) OR ((is_mixer_slot = true) AND (product_id IS NULL))))`; `CHECK (((mixer_category IS NULL) OR (mixer_category = ANY (ARRAY['latas'::text, 'redbull'::text]))))`

Políticas RLS:

- **ALL** · Admins can manage ingredients for their venue · public · U: `(has_role(auth.uid(), 'admin'::app_role) AND (venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid()))))`
- **SELECT** · Users can view ingredients for their venue · public · U: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`

#### `cocktails`

Carta: productos vendibles con precio y categoría. — **En uso** — 103 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `name`* | text |  |  |
| `description` | text |  |  |
| `price`* | numeric | `0` |  |
| `category`* | text | `'otros'::text` |  |
| `created_at` | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `waste_ml_per_serving` | numeric | `3` |  |

Políticas RLS:

- **ALL** · Admins can manage cocktails for their venue · public · U: `(has_role(auth.uid(), 'admin'::app_role) AND (venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid()))))`
- **SELECT** · Users can view cocktails for their venue · public · U: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`

#### `courtesy_qr`

Cortesías emitidas (hoy se imprimen como cover físico y nacen ya canjeadas). — **En uso** — 826 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `code`* | text | `substr(encode(uuid_send(gen_random_uuid()), 'hex'::text), 1,…` |  |
| `product_id`* | uuid |  | → `cocktails.id` |
| `product_name`* | text | `''::text` |  |
| `qty`* | integer | `1` |  |
| `expires_at`* | timestamp with time zone | `(now() + '24:00:00'::interval)` |  |
| `max_uses`* | integer | `1` |  |
| `used_count`* | integer | `0` |  |
| `status`* | text | `'active'::text` |  |
| `note` | text |  |  |
| `created_by`* | uuid |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Restricciones: `UNIQUE (code)`; `CHECK ((status = ANY (ARRAY['active'::text, 'redeemed'::text, 'expired'::text, 'cancelled'::text])))`

Políticas RLS:

- **ALL** · Admin can manage courtesy_qr · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))` · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **ALL** · Gerencia can manage courtesy_qr · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'gerencia'::app_role))` · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'gerencia'::app_role))`
- **UPDATE** · Vendedores can update courtesy_qr on redeem · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'vendedor'::app_role))` · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'vendedor'::app_role))`
- **SELECT** · Vendedores can view courtesy_qr · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'vendedor'::app_role))`

#### `courtesy_redemptions`

Registro de canje de cada cortesía, ligado a la jornada. — **En uso** — 794 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `courtesy_id` | uuid |  | → `courtesy_qr.id` |
| `redeemed_by`* | uuid |  |  |
| `redeemed_at`* | timestamp with time zone | `now()` |  |
| `pos_id` | uuid |  | → `pos_terminals.id` |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `sale_id` | uuid |  | → `sales.id` |
| `result`* | text | `'success'::text` |  |
| `reason` | text |  |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `pos_source` | text |  |  |

Restricciones: `CHECK ((result = ANY (ARRAY['success'::text, 'fail'::text])))`

Políticas RLS:

- **ALL** · Admin can manage courtesy_redemptions · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Gerencia can view courtesy_redemptions · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'gerencia'::app_role))`
- **INSERT** · Vendedores can insert courtesy_redemptions · public · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'vendedor'::app_role))`
- **SELECT** · Vendedores can view courtesy_redemptions · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'vendedor'::app_role))`

#### `demo_event_logs`

Eventos del modo demo. — **Uso parcial / POR CONFIRMAR** — 5 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `event_type`* | text |  |  |
| `user_role` | text |  |  |
| `user_id` | uuid |  |  |
| `payload` | jsonb | `'{}'::jsonb` |  |
| `created_at` | timestamp with time zone | `now()` |  |

Políticas RLS:

- **ALL** · Demo venue members can manage demo logs · public · U: `(EXISTS ( SELECT 1 FROM profiles p WHERE ((p.id = auth.uid()) AND (p.venue_id = demo_event_logs.venue_id))))`

#### `developer_feature_flags`

Banderas del panel de desarrollador. — **Uso parcial / POR CONFIRMAR** — 11 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `key`* | text |  |  |
| `is_enabled`* | boolean | `false` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `updated_by` | uuid |  | → `auth.users.id` |

Restricciones: `UNIQUE (venue_id, key)`

Políticas RLS:

- **INSERT** · Developers can insert feature flags · public · C: `has_role(auth.uid(), 'developer'::app_role)`
- **SELECT** · Developers can read feature flags · public · U: `has_role(auth.uid(), 'developer'::app_role)`
- **UPDATE** · Developers can update feature flags · public · U: `has_role(auth.uid(), 'developer'::app_role)`

#### `developer_flag_audit`

Auditoría de cambios de banderas. — **Uso parcial / POR CONFIRMAR** — 18 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `key`* | text |  |  |
| `from_enabled` | boolean |  |  |
| `to_enabled`* | boolean |  |  |
| `changed_at`* | timestamp with time zone | `now()` |  |
| `changed_by` | uuid |  | → `auth.users.id` |

Políticas RLS:

- **INSERT** · Developers can insert flag audit · public · C: `has_role(auth.uid(), 'developer'::app_role)`
- **SELECT** · Developers can read flag audit · public · U: `has_role(auth.uid(), 'developer'::app_role)`

#### `developer_reset_audit`

Auditoría de reinicios de datos. — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | bigint | `nextval('developer_reset_audit_id_seq'::regclass)` |  |
| `developer_user_id`* | uuid |  |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `table_key`* | text |  |  |
| `table_name`* | text |  |  |
| `deleted_rows`* | bigint |  |  |
| `executed_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **SELECT** · Developers can read reset audit · public · U: `has_role(auth.uid(), 'developer'::app_role)`
- **INSERT** · authenticated_insert_developer_reset_audit · authenticated · C: `(has_role(auth.uid(), 'developer'::app_role) OR has_role(auth.uid(), 'admin'::app_role))`

#### `email_send_log`

Registro idempotente de correos enviados y su estado. — **En uso** — 558 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `message_id` | text |  |  |
| `template_name`* | text |  |  |
| `recipient_email`* | text |  |  |
| `status`* | text |  |  |
| `error_message` | text |  |  |
| `metadata` | jsonb |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((status = ANY (ARRAY['pending'::text, 'sent'::text, 'suppressed'::text, 'failed'::text, 'bounced'::text, 'complained'::text, 'dlq'::text])))`

Políticas RLS:

- **INSERT** · Service role can insert send log · public · C: `(auth.role() = 'service_role'::text)`
- **SELECT** · Service role can read send log · public · U: `(auth.role() = 'service_role'::text)`
- **UPDATE** · Service role can update send log · public · U: `(auth.role() = 'service_role'::text)` · C: `(auth.role() = 'service_role'::text)`

#### `email_send_state`

Estado/cola del envío de correos. — **Solo datos históricos; sin referencias en código** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | integer | `1` |  |
| `retry_after_until` | timestamp with time zone |  |  |
| `batch_size`* | integer | `10` |  |
| `send_delay_ms`* | integer | `200` |  |
| `auth_email_ttl_minutes`* | integer | `15` |  |
| `transactional_email_ttl_minutes`* | integer | `60` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((id = 1))`

Políticas RLS:

- **ALL** · Service role can manage send state · public · U: `(auth.role() = 'service_role'::text)` · C: `(auth.role() = 'service_role'::text)`

#### `email_unsubscribe_tokens`

Tokens de baja de correo. — **Solo datos históricos; sin referencias en código** — 4 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `token`* | text |  |  |
| `email`* | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `used_at` | timestamp with time zone |  |  |

Restricciones: `UNIQUE (email)`; `UNIQUE (token)`

Políticas RLS:

- **INSERT** · Service role can insert tokens · public · C: `(auth.role() = 'service_role'::text)`
- **UPDATE** · Service role can mark tokens as used · public · U: `(auth.role() = 'service_role'::text)` · C: `(auth.role() = 'service_role'::text)`
- **SELECT** · Service role can read tokens · public · U: `(auth.role() = 'service_role'::text)`

#### `expense_lines`

Líneas de gasto ligadas a compras. — **Uso parcial / POR CONFIRMAR** — 2 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `purchase_id`* | uuid |  | → `purchases.id` |
| `expense_type`* | text | `'freight'::text` |  |
| `description` | text |  |  |
| `amount_net`* | numeric | `0` |  |
| `vat_amount`* | numeric | `0` |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **ALL** · Admin can manage expense_lines · public · U: `(EXISTS ( SELECT 1 FROM purchases p WHERE ((p.id = expense_lines.purchase_id) AND (p.venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))))` · C: `(EXISTS ( SELECT 1 FROM purchases p WHERE ((p.id = expense_lines.purchase_id) AND (p.venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))))`
- **ALL** · Developer can manage expense_lines · public · U: `has_role(auth.uid(), 'developer'::app_role)` · C: `has_role(auth.uid(), 'developer'::app_role)`

#### `expenses`

Gastos de jornada; el cierre resta los gastos en efectivo del efectivo esperado. — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `description`* | text |  |  |
| `amount`* | numeric |  |  |
| `expense_type`* | text |  |  |
| `category` | text |  |  |
| `jornada_id`* | uuid |  | → `jornadas.id` |
| `created_by`* | uuid |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `notes` | text |  |  |
| `venue_id` | uuid |  | → `venues.id` |
| `source_type` | text |  |  |
| `source_id` | uuid |  |  |
| `payment_method`* | text | `'cash'::text` |  |
| `pos_id` | uuid |  | → `pos_terminals.id` |
| `expense_category` | text |  |  |
| `tax_type` | text |  |  |

Restricciones: `CHECK ((expense_type = ANY (ARRAY['operacional'::text, 'no_operacional'::text])))`; `CHECK ((payment_method = ANY (ARRAY['cash'::text, 'card'::text])))`

Políticas RLS:

- **ALL** · Admins can manage expenses for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view expenses for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `external_consumption_batches`

Lotes de consumo externo (tótems/covers Passline). — **Legado inventario (sin pantalla)** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `period_start`* | date |  |  |
| `period_end`* | date |  |  |
| `source_type`* | ext_consumption_source |  |  |
| `status`* | ext_consumption_status | `'draft'::ext_consumption_status` |  |
| `created_by`* | uuid |  | → `profiles.id` |
| `reviewed_by` | uuid |  | → `profiles.id` |
| `reviewed_at` | timestamp with time zone |  |  |
| `applied_at` | timestamp with time zone |  |  |
| `applied_by` | uuid |  | → `profiles.id` |
| `notes` | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **INSERT** · Users can insert batches in their venue · authenticated · C: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`
- **UPDATE** · Users can update batches in their venue · authenticated · U: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`
- **SELECT** · Users can view batches in their venue · authenticated · U: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`

#### `external_consumption_lines`

Líneas de consumo externo. — **Abandonada (vacía)** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `batch_id`* | uuid |  | → `external_consumption_batches.id` |
| `product_id` | uuid |  | → `products.id` |
| `cocktail_id` | uuid |  | → `cocktails.id` |
| `quantity`* | integer |  |  |
| `recipe_snapshot` | jsonb |  |  |
| `cost_snapshot` | numeric |  |  |
| `notes` | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((quantity > 0))`

Políticas RLS:

- **DELETE** · Users can delete lines via batch · authenticated · U: `(batch_id IN ( SELECT external_consumption_batches.id FROM external_consumption_batches WHERE (external_consumption_batches.venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))))`
- **INSERT** · Users can insert lines via batch · authenticated · C: `(batch_id IN ( SELECT external_consumption_batches.id FROM external_consumption_batches WHERE (external_consumption_batches.venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))))`
- **UPDATE** · Users can update lines via batch · authenticated · U: `(batch_id IN ( SELECT external_consumption_batches.id FROM external_consumption_batches WHERE (external_consumption_batches.venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))))`
- **SELECT** · Users can view lines via batch · authenticated · U: `(batch_id IN ( SELECT external_consumption_batches.id FROM external_consumption_batches WHERE (external_consumption_batches.venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))))`

#### `feature_flags`

Banderas de funcionalidad por local (modelo 1). — **Uso parcial / POR CONFIRMAR** — 16 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `feature_key`* | text |  |  |
| `enabled`* | boolean | `false` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at` | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (venue_id, feature_key)`

Políticas RLS:

- **ALL** · Admins can manage feature flags · public · U: `(EXISTS ( SELECT 1 FROM worker_roles wr WHERE ((wr.worker_id = auth.uid()) AND (wr.role = 'admin'::app_role) AND (wr.venue_id = feature_flags.venue_id))))`
- **ALL** · Developers can manage all feature flags · authenticated · U: `has_role(auth.uid(), 'developer'::app_role)` · C: `has_role(auth.uid(), 'developer'::app_role)`
- **SELECT** · Workers can read feature flags for their venue · public · U: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`

#### `feature_flags_master`

Catálogo maestro de banderas. — **Uso parcial / POR CONFIRMAR** — 36 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `key`* | text |  |  |
| `name`* | text |  |  |
| `description` | text |  |  |
| `default_enabled`* | boolean | `false` |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **SELECT** · Developers can read feature flags master · public · U: `has_role(auth.uid(), 'developer'::app_role)`

#### `gross_income_entries`

Ingreso bruto: una fila por venta de alcohol con monto > 0. — **En uso** — 36655 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `source_type`* | text |  |  |
| `source_id` | uuid |  |  |
| `amount`* | integer |  |  |
| `description` | text |  |  |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `created_by`* | uuid |  | → `profiles.id` |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((source_type = ANY (ARRAY['sale'::text, 'ticket'::text, 'manual'::text])))`

Políticas RLS:

- **ALL** · Admins can manage gross income entries · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **INSERT** · Gerencia can create manual income entries · public · C: `(has_role(auth.uid(), 'gerencia'::app_role) AND (source_type = 'manual'::text))`
- **SELECT** · Gerencia can view gross income entries · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **INSERT** · Sellers can create sale income entries · public · C: `(has_role(auth.uid(), 'vendedor'::app_role) AND (source_type = 'sale'::text) AND (created_by = auth.uid()))`
- **INSERT** · Ticket sellers can create ticket income entries · public · C: `(has_role(auth.uid(), 'ticket_seller'::app_role) AND (source_type = 'ticket'::text) AND (created_by = auth.uid()))`

#### `invoicing_config`

Configuración de boleta electrónica: proveedor activo y modo de emisión. — **En uso** — 2 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `active_provider`* | text | `'mock'::text` |  |
| `config` | jsonb | `'{}'::jsonb` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `receipt_mode`* | text | `'hybrid'::text` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Restricciones: `CHECK ((receipt_mode = ANY (ARRAY['hybrid'::text, 'unified'::text])))`

Políticas RLS:

- **ALL** · Admins can manage invoicing config for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view invoicing config for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `jornada_audit_log`

Bitácora de la jornada: apertura, cierre, cierre forzado, envío de correo. — **En uso** — 345 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `jornada_id`* | uuid |  | → `jornadas.id` |
| `action`* | text |  |  |
| `actor_user_id` | uuid |  |  |
| `actor_source`* | text |  |  |
| `reason` | text |  |  |
| `meta` | jsonb | `'{}'::jsonb` |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((action = ANY (ARRAY['opened'::text, 'closed'::text, 'auto_closed'::text, 'closed_by_new_open'::text, 'forced_close'::text, 'created_pending'::text])))`

Políticas RLS:

- **SELECT** · Admins can read jornada audit logs · public · U: `(EXISTS ( SELECT 1 FROM user_roles ur WHERE ((ur.user_id = auth.uid()) AND (ur.role = ANY (ARRAY['admin'::app_role, 'gerencia'::app_role])))))`
- **INSERT** · authenticated_insert_jornada_audit_log · authenticated · C: `((actor_user_id IS NULL) OR (actor_user_id = auth.uid()))`

#### `jornada_bar_assignments`

Asignación de bartenders a barras por jornada. — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `jornada_id`* | uuid |  | → `jornadas.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `bartender_1_id`* | uuid |  | → `profiles.id` |
| `bartender_2_id`* | uuid |  | → `profiles.id` |
| `created_by_admin_id`* | uuid |  | → `profiles.id` |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (jornada_id, location_id)`

Políticas RLS:

- **DELETE** · jornada_bar_assignments_delete · authenticated · U: `((has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role)) AND (EXISTS ( SELECT 1 FROM jornadas j WHERE ((j.id = jornada_bar_assignments.jornada_id) AND (j.venue_id = get_user_venue_id())))))`
- **INSERT** · jornada_bar_assignments_insert · authenticated · C: `((has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role)) AND (EXISTS ( SELECT 1 FROM jornadas j WHERE ((j.id = jornada_bar_assignments.jornada_id) AND (j.venue_id = get_user_venue_id())))))`
- **SELECT** · jornada_bar_assignments_select · authenticated · U: `(EXISTS ( SELECT 1 FROM jornadas j WHERE ((j.id = jornada_bar_assignments.jornada_id) AND (j.venue_id = get_user_venue_id()))))`
- **UPDATE** · jornada_bar_assignments_update · authenticated · U: `((has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role)) AND (EXISTS ( SELECT 1 FROM jornadas j WHERE ((j.id = jornada_bar_assignments.jornada_id) AND (j.venue_id = get_user_venue_id())))))` · C: `(EXISTS ( SELECT 1 FROM jornadas j WHERE ((j.id = jornada_bar_assignments.jornada_id) AND (j.venue_id = get_user_venue_id()))))`

#### `jornada_cash_closings`

Arqueo de cierre por POS: efectivo inicial, ventas en efectivo, esperado, contado, diferencia. — **En uso** — 216 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `jornada_id`* | uuid |  | → `jornadas.id` |
| `pos_id`* | uuid |  | → `pos_terminals.id` |
| `opening_cash_amount`* | numeric | `0` |  |
| `cash_sales_total`* | numeric | `0` |  |
| `expected_cash`* | numeric | `0` |  |
| `closing_cash_counted` | numeric | `0` |  |
| `difference` | numeric | `0` |  |
| `notes` | text |  |  |
| `created_by` | uuid |  | → `auth.users.id` |
| `created_at`* | timestamp with time zone | `now()` |  |
| `bartender_name` | text |  |  |
| `physical_reconciliation_confirmed`* | boolean | `false` |  |

Políticas RLS:

- **ALL** · Admins can manage cash closings · public · U: `has_role(auth.uid(), 'admin'::app_role)` · C: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · jcc_select_same_venue · authenticated · U: `(venue_id = get_user_venue_id())`

#### `jornada_cash_openings`

Efectivo inicial por POS al abrir la jornada. — **En uso** — 1030 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `jornada_id`* | uuid |  | → `jornadas.id` |
| `pos_id`* | uuid |  | → `pos_terminals.id` |
| `opening_cash_amount`* | numeric | `0` |  |
| `created_by` | uuid |  | → `auth.users.id` |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (jornada_id, pos_id)`

Políticas RLS:

- **ALL** · Admins can manage cash openings · public · U: `has_role(auth.uid(), 'admin'::app_role)` · C: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · jco_select_same_venue · authenticated · U: `(venue_id = get_user_venue_id())`

#### `jornada_cash_pos_defaults`

Monto inicial por defecto por POS. — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `pos_id`* | uuid |  | → `pos_terminals.id` |
| `default_amount`* | numeric | `0` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (venue_id, pos_id)`

Políticas RLS:

- **ALL** · Admins can manage pos defaults · public · U: `has_role(auth.uid(), 'admin'::app_role)` · C: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · jcpd_select_same_venue · authenticated · U: `(venue_id = get_user_venue_id())`

#### `jornada_cash_settings`

Ajustes de caja de jornada. — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `cash_opening_mode`* | text | `'prompt'::text` |  |
| `default_opening_amount`* | numeric | `0` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `auto_close_enabled`* | boolean | `false` |  |

Restricciones: `CHECK ((cash_opening_mode = ANY (ARRAY['prompt'::text, 'auto'::text])))`; `UNIQUE (venue_id)`

Políticas RLS:

- **ALL** · Admins can manage cash settings · public · U: `has_role(auth.uid(), 'admin'::app_role)` · C: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · jcs_select_same_venue · authenticated · U: `(venue_id = get_user_venue_id())`

#### `jornada_config`

Configuración de jornadas (horarios automáticos antiguos). — **Uso parcial / POR CONFIRMAR** — 3 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `dia_semana`* | integer |  |  |
| `hora_apertura`* | time without time zone |  |  |
| `hora_cierre`* | time without time zone |  |  |
| `activo`* | boolean | `true` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Restricciones: `CHECK (((dia_semana >= 0) AND (dia_semana <= 6)))`; `UNIQUE (dia_semana)`

Políticas RLS:

- **ALL** · Admins can manage jornada config for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view jornada config for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `jornada_financial_summary`

Resumen financiero calculado por jornada/POS. — **Uso parcial / POR CONFIRMAR** — 22 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `jornada_id`* | uuid |  | → `jornadas.id` |
| `pos_id` | uuid |  | → `pos_terminals.id` |
| `gross_sales_total`* | numeric | `0` |  |
| `sales_by_payment`* | jsonb | `'{}'::jsonb` |  |
| `transactions_count`* | integer | `0` |  |
| `cancelled_sales_total`* | numeric | `0` |  |
| `cancelled_transactions_count`* | integer | `0` |  |
| `net_sales_total`* | numeric | `0` |  |
| `expenses_total`* | numeric | `0` |  |
| `expenses_by_type`* | jsonb | `'{}'::jsonb` |  |
| `opening_cash` | numeric | `0` |  |
| `cash_sales` | numeric | `0` |  |
| `cash_expenses` | numeric | `0` |  |
| `expected_cash` | numeric | `0` |  |
| `counted_cash` | numeric | `0` |  |
| `cash_difference` | numeric | `0` |  |
| `net_operational_result`* | numeric | `0` |  |
| `closed_by`* | uuid |  | → `profiles.id` |
| `closed_at`* | timestamp with time zone | `now()` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `pos_type` | text |  |  |
| `tokens_issued_count` | integer | `0` |  |
| `tokens_redeemed_count` | integer | `0` |  |
| `tokens_pending_count` | integer | `0` |  |
| `tokens_expired_count` | integer | `0` |  |
| `tokens_cancelled_count` | integer | `0` |  |
| `cogs_total` | numeric | `0` |  |
| `gross_margin` | numeric | `0` |  |
| `gross_margin_pct` | numeric | `0` |  |
| `cost_data_complete` | boolean | `true` |  |
| `missing_cost_items` | jsonb | `'[]'::jsonb` |  |

Restricciones: `UNIQUE (jornada_id, pos_id, pos_type)`

Políticas RLS:

- **INSERT** · Users can insert summaries for their venue · public · C: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`
- **SELECT** · Users can read summaries for their venue · public · U: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`

#### `jornada_notification_emails`

Destinatarios del correo de cierre. — **En uso** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `email`* | text |  |  |
| `label` | text |  |  |
| `is_enabled`* | boolean | `true` |  |
| `created_by` | uuid |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'::text))`; `UNIQUE (venue_id, email)`

Políticas RLS:

- **ALL** · Admin/Gerencia gestionan destinatarios · authenticated · U: `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role) OR has_role(auth.uid(), 'developer'::app_role))` · C: `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role) OR has_role(auth.uid(), 'developer'::app_role))`

#### `jornadas`

Jornadas (turno/noche). Una sola activa por local. — **En uso** — 173 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `numero_jornada`* | integer |  |  |
| `semana_inicio`* | date |  |  |
| `fecha`* | date |  |  |
| `hora_apertura` | time without time zone |  |  |
| `hora_cierre` | time without time zone |  |  |
| `estado`* | text | `'pendiente'::text` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `nombre`* | text | `''::text` |  |
| `forced_close`* | boolean | `false` |  |
| `forced_reason` | text |  |  |
| `forced_by_user_id` | uuid |  |  |
| `forced_at` | timestamp with time zone |  |  |
| `requires_review`* | boolean | `false` |  |
| `observacion_cierre` | text |  |  |
| `closed_by_user_id` | uuid |  | → `auth.users.id` |

Restricciones: `CHECK ((estado = ANY (ARRAY['pendiente'::text, 'activa'::text, 'cerrada'::text])))`; `CHECK ((numero_jornada >= 1))`; `UNIQUE (venue_id, numero_jornada)`

Políticas RLS:

- **ALL** · Admins can manage jornadas for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view jornadas for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `learning_product_mappings`

Aprendizaje del lector de facturas: texto de proveedor → insumo. — **En uso** — 76 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `supplier_rut` | text |  |  |
| `raw_text`* | text |  |  |
| `product_id`* | uuid |  | → `products.id` |
| `detected_multiplier`* | integer | `1` |  |
| `confidence`* | numeric | `0.8` |  |
| `times_used`* | integer | `1` |  |
| `last_used_at`* | timestamp with time zone | `now()` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `supplier_sku` | text |  |  |

Políticas RLS:

- **ALL** · Admin can manage learning_product_mappings · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))` · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **ALL** · Developer can manage learning_product_mappings · public · U: `has_role(auth.uid(), 'developer'::app_role)` · C: `has_role(auth.uid(), 'developer'::app_role)`

#### `login_attempts`

Intentos de login por RUT; base del bloqueo. — **En uso** — 1398 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `rut_code`* | text |  |  |
| `venue_id` | uuid |  | → `venues.id` |
| `success`* | boolean | `false` |  |
| `ip_address` | text |  |  |
| `user_agent` | text |  |  |
| `attempted_at`* | timestamp with time zone | `now()` |  |
| `failure_reason` | text |  |  |

Políticas RLS:

- **SELECT** · Admins can view login attempts · public · U: `has_role(auth.uid(), 'admin'::app_role)`

#### `login_history`

Historial de accesos exitosos. — **En uso** — 1857 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `user_id`* | uuid |  |  |
| `login_at`* | timestamp with time zone | `now()` |  |
| `ip_address` | text |  |  |
| `user_agent` | text |  |  |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `venue_id`* | uuid |  | → `venues.id` |

Políticas RLS:

- **DELETE** · Admins can delete login history · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · Users can view login history for their venue · public · U: `(venue_id = get_user_venue_id())`
- **INSERT** · Users insert own login history · authenticated · C: `(user_id = auth.uid())`

#### `notification_logs`

Registro de notificaciones (modelo antiguo). — **Uso parcial / POR CONFIRMAR** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `event_type`* | text |  |  |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `recipient_email`* | text |  |  |
| `recipient_worker_id` | uuid |  | → `profiles.id` |
| `status`* | text | `'queued'::text` |  |
| `error_message` | text |  |  |
| `idempotency_key`* | text |  |  |
| `email_subject` | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `sent_at` | timestamp with time zone |  |  |

Restricciones: `UNIQUE (idempotency_key)`

Políticas RLS:

- **DELETE** · Admins can delete notification logs · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **INSERT** · Admins can insert notification logs · authenticated · C: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · Admins can view notification logs · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · Gerencia can view notification logs · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **UPDATE** · notification_logs_admin_update · authenticated · U: `(has_role(auth.uid(), 'admin'::app_role) AND ((venue_id IS NULL) OR (venue_id = get_user_venue_id())))` · C: `(has_role(auth.uid(), 'admin'::app_role) AND ((venue_id IS NULL) OR (venue_id = get_user_venue_id())))`

#### `notification_preferences`

Preferencias de notificación por usuario. — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `worker_id`* | uuid |  | → `profiles.id` |
| `event_type`* | text |  |  |
| `channel`* | text | `'email'::text` |  |
| `is_enabled`* | boolean | `true` |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (worker_id, event_type, channel)`

Políticas RLS:

- **DELETE** · Admins can delete notification preferences · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **ALL** · Admins can manage notification preferences · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **UPDATE** · Gerencia can update own preferences · public · U: `((worker_id = auth.uid()) AND has_role(auth.uid(), 'gerencia'::app_role))`
- **SELECT** · Gerencia can view own preferences · public · U: `((worker_id = auth.uid()) AND has_role(auth.uid(), 'gerencia'::app_role))`

#### `open_bottle_events`

Eventos de botellas abiertas (inventario). — **Legado inventario (sin pantalla)** — 1433 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `open_bottle_id`* | uuid |  | → `open_bottles.id` |
| `event_type`* | text |  |  |
| `related_token_id` | uuid |  |  |
| `delta_ml`* | numeric |  |  |
| `before_ml`* | numeric |  |  |
| `after_ml`* | numeric |  |  |
| `actor_user_id`* | uuid |  |  |
| `reason` | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((event_type = ANY (ARRAY['OPENED'::text, 'REDEEM_DEDUCT'::text, 'MANUAL_ADJUST'::text, 'COUNT'::text, 'CLOSE_BOTTLE'::text])))`

Políticas RLS:

- **INSERT** · open_bottle_events_insert · authenticated · C: `(EXISTS ( SELECT 1 FROM open_bottles ob WHERE ((ob.id = open_bottle_events.open_bottle_id) AND (ob.venue_id = get_user_venue_id()))))`
- **SELECT** · open_bottle_events_select · authenticated · U: `(EXISTS ( SELECT 1 FROM open_bottles ob WHERE ((ob.id = open_bottle_events.open_bottle_id) AND (ob.venue_id = get_user_venue_id()))))`

#### `open_bottles`

Botellas abiertas en barra (inventario). — **Legado inventario (sin pantalla)** — 207 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `product_id`* | uuid |  | → `products.id` |
| `status`* | text | `'OPEN'::text` |  |
| `opened_at`* | timestamp with time zone | `now()` |  |
| `opened_by_user_id`* | uuid |  |  |
| `label_code` | text |  |  |
| `initial_ml`* | numeric |  |  |
| `remaining_ml`* | numeric |  |  |
| `last_counted_ml` | numeric |  |  |
| `last_counted_at` | timestamp with time zone |  |  |
| `notes` | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((remaining_ml >= (0)::numeric))`; `CHECK ((status = ANY (ARRAY['OPEN'::text, 'CLOSED'::text])))`

Políticas RLS:

- **INSERT** · open_bottles_insert · authenticated · C: `(venue_id = get_user_venue_id())`
- **SELECT** · open_bottles_select · authenticated · U: `(venue_id = get_user_venue_id())`
- **UPDATE** · open_bottles_update · authenticated · U: `(venue_id = get_user_venue_id())` · C: `(venue_id = get_user_venue_id())`

#### `operational_expenses`

Gastos operacionales (estado de resultados). — **Uso parcial / POR CONFIRMAR** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `expense_date`* | date |  |  |
| `amount`* | numeric |  |  |
| `category`* | text |  |  |
| `description` | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `created_by`* | uuid |  |  |
| `net_amount`* | numeric | `0` |  |
| `vat_rate`* | numeric | `19` |  |
| `vat_amount`* | numeric | `0` |  |
| `specific_tax_amount`* | numeric | `0` |  |
| `total_amount`* | numeric | `0` |  |
| `supplier_source`* | text | `'manual'::text` |  |
| `tax_notes` | text |  |  |

Restricciones: `CHECK ((amount >= (0)::numeric))`

Políticas RLS:

- **ALL** · Admins can manage operational expenses · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **INSERT** · Gerencia can insert operational expenses · public · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'gerencia'::app_role))`
- **SELECT** · Gerencia can view operational expenses · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'gerencia'::app_role))`

#### `passline_audit_items`

Ítems de auditoría Passline. — **Legado inventario (sin pantalla)** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `session_id`* | uuid |  | → `passline_audit_sessions.id` |
| `venue_id`* | uuid |  | → `venues.id` |
| `product_name`* | text |  |  |
| `quantity`* | integer | `1` |  |
| `unit_price`* | integer | `0` |  |
| `total_amount`* | integer | `0` |  |
| `cocktail_id` | uuid |  | → `cocktails.id` |
| `stock_applied`* | boolean | `false` |  |
| `income_applied`* | boolean | `false` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `product_id` | uuid |  | → `products.id` |

Políticas RLS:

- **DELETE** · passline_items_delete_admin_same_venue · authenticated · U: `((venue_id = get_user_venue_id()) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role)))`
- **INSERT** · passline_items_insert_same_venue · authenticated · C: `(venue_id = get_user_venue_id())`
- **SELECT** · passline_items_select_same_venue · authenticated · U: `(venue_id = get_user_venue_id())`
- **UPDATE** · passline_items_update_same_venue · authenticated · U: `(venue_id = get_user_venue_id())` · C: `(venue_id = get_user_venue_id())`

#### `passline_audit_sessions`

Sesiones de auditoría Passline. — **Legado inventario (sin pantalla)** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `totem_number`* | text |  |  |
| `report_number`* | text |  |  |
| `session_date`* | date | `CURRENT_DATE` |  |
| `period_start` | timestamp with time zone |  |  |
| `period_end` | timestamp with time zone |  |  |
| `total_amount`* | integer | `0` |  |
| `total_txns`* | integer | `0` |  |
| `payment_debito`* | integer | `0` |  |
| `payment_visa`* | integer | `0` |  |
| `payment_amex`* | integer | `0` |  |
| `payment_diners`* | integer | `0` |  |
| `payment_mastercard`* | integer | `0` |  |
| `payment_otras`* | integer | `0` |  |
| `status`* | text | `'pending'::text` |  |
| `notes` | text |  |  |
| `created_by`* | uuid |  | → `auth.users.id` |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `cogs_total`* | integer | `0` |  |
| `net_amount`* | integer | `0` |  |
| `iva_amount`* | integer | `0` |  |

Restricciones: `CHECK ((status = ANY (ARRAY['pending'::text, 'reconciled'::text, 'discrepancy'::text])))`; `UNIQUE (venue_id, totem_number, report_number)`

Políticas RLS:

- **DELETE** · passline_sessions_delete_admin_same_venue · authenticated · U: `((venue_id = get_user_venue_id()) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role)))`
- **INSERT** · passline_sessions_insert_same_venue · authenticated · C: `(venue_id = get_user_venue_id())`
- **SELECT** · passline_sessions_select_same_venue · authenticated · U: `(venue_id = get_user_venue_id())`
- **UPDATE** · passline_sessions_update_same_venue · authenticated · U: `(venue_id = get_user_venue_id())` · C: `(venue_id = get_user_venue_id())`

#### `pickup_redemptions_log`

Bitácora de canjes de QR en barra. — **Uso parcial / POR CONFIRMAR** — 11829 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `pickup_token_id` | uuid |  | → `pickup_tokens.id` |
| `sale_id` | uuid |  | → `sales.id` |
| `bartender_id`* | uuid |  |  |
| `pos_id` | text |  |  |
| `result`* | redemption_result |  |  |
| `redeemed_at`* | timestamp with time zone | `now()` |  |
| `metadata` | jsonb | `'{}'::jsonb` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `delivered_by_worker_id` | uuid |  |  |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `theoretical_consumption` | jsonb |  |  |
| `items_snapshot` | jsonb |  |  |
| `bar_location_id` | uuid |  | → `stock_locations.id` |

Políticas RLS:

- **SELECT** · Users can view redemption logs for their venue · public · U: `(venue_id = get_user_venue_id())`
- **INSERT** · authenticated_insert_pickup_redemptions_log · authenticated · C: `((venue_id IS NULL) OR (venue_id = get_user_venue_id()))`

#### `pickup_tokens`

Tokens de retiro. Hoy solo se usan para los covers de entradas (uno por cover). — **En uso** — 25973 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `sale_id` | uuid |  | → `sales.id` |
| `token`* | text | `substr(encode(uuid_send(gen_random_uuid()), 'hex'::text), 1,…` |  |
| `status`* | pickup_token_status | `'issued'::pickup_token_status` |  |
| `issued_at`* | timestamp with time zone | `now()` |  |
| `expires_at`* | timestamp with time zone | `(now() + '72:00:00'::interval)` |  |
| `redeemed_at` | timestamp with time zone |  |  |
| `redeemed_by` | uuid |  | → `auth.users.id` |
| `metadata` | jsonb |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `bar_location_id` | uuid |  | → `stock_locations.id` |
| `source_type` | text | `'sale'::text` |  |
| `ticket_sale_id` | uuid |  | → `ticket_sales.id` |
| `cover_cocktail_id` | uuid |  | → `cocktails.id` |
| `cover_quantity` | integer | `1` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `short_code`* | text | `lpad(((floor((random() * (1000000)::double precision)))::int…` |  |

Restricciones: `CHECK (((sale_id IS NOT NULL) OR (ticket_sale_id IS NOT NULL)))`; `UNIQUE (token)`

Políticas RLS:

- **ALL** · Admins can manage pickup tokens for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **INSERT** · Sellers can create tokens for their venue · public · C: `((venue_id = get_user_venue_id()) AND (has_role(auth.uid(), 'vendedor'::app_role) OR has_role(auth.uid(), 'ticket_seller'::app_role)))`
- **SELECT** · Users can view pickup tokens for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `pos_terminals`

Puntos de venta/cajas y su tipo. — **En uso** — 13 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `name`* | text |  |  |
| `location_id` | uuid |  | → `stock_locations.id` |
| `is_active`* | boolean | `true` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `venue_id` | uuid | `get_user_venue_id()` | → `venues.id` |
| `pos_type`* | text | `'alcohol_sales'::text` |  |
| `is_cash_register`* | boolean | `true` |  |
| `code` | text |  |  |
| `zone` | text |  |  |
| `pos_kind` | text |  |  |
| `business_type` | text |  |  |
| `bar_location_id` | uuid |  | → `stock_locations.id` |
| `auto_redeem`* | boolean | `false` |  |
| `auto_print_enabled`* | boolean | `false` |  |
| `printer_name` | text |  |  |

Restricciones: `CHECK ((business_type = ANY (ARRAY['tickets'::text, 'alcohol'::text, 'cloakroom'::text])))`; `CHECK ((pos_kind = ANY (ARRAY['cashier'::text, 'scanner'::text])))`; `CHECK ((pos_type = ANY (ARRAY['alcohol_sales'::text, 'ticket_sales'::text, 'bar_redemption'::text, 'coatcheck'::text])))`

Políticas RLS:

- **ALL** · Admins can manage POS terminals for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view POS terminals for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `print_jobs`

Auditoría de impresiones: automáticas, manuales y reimpresiones. — **En uso** — 9114 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `pos_id` | uuid |  | → `pos_terminals.id` |
| `sale_id` | uuid |  | → `sales.id` |
| `pickup_token_id` | uuid |  | → `pickup_tokens.id` |
| `user_id`* | uuid |  |  |
| `job_type`* | text | `'receipt_qr'::text` |  |
| `print_status`* | text | `'pending'::text` |  |
| `printer_name` | text |  |  |
| `payload`* | jsonb | `'{}'::jsonb` |  |
| `error_message` | text |  |  |
| `attempts`* | integer | `0` |  |
| `printed_at` | timestamp with time zone |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `source` | text |  |  |
| `ref_key` | text |  |  |
| `kind`* | text | `'auto'::text` |  |
| `jornada_id` | uuid |  |  |
| `user_name` | text |  |  |

Políticas RLS:

- **INSERT** · Workers can insert print jobs · authenticated · C: `((user_id = auth.uid()) AND (venue_id = ( SELECT p.venue_id FROM profiles p WHERE (p.id = auth.uid()))))`
- **UPDATE** · Workers can update their own print jobs · public · U: `(user_id = auth.uid())`
- **SELECT** · Workers can view print jobs in their venue · authenticated · U: `(venue_id = ( SELECT p.venue_id FROM profiles p WHERE (p.id = auth.uid())))`

#### `product_addons`

Agregados (add-ons) con modificador de precio. — **En uso** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `name`* | text |  |  |
| `description` | text |  |  |
| `price_modifier`* | numeric | `0` |  |
| `is_active` | boolean | `true` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `created_at` | timestamp with time zone | `now()` |  |
| `updated_at` | timestamp with time zone | `now()` |  |
| `product_id` | uuid |  |  |
| `quantity_ml` | numeric |  |  |

Políticas RLS:

- **DELETE** · Users can delete addons from their venue · public · U: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`
- **INSERT** · Users can insert addons for their venue · public · C: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`
- **UPDATE** · Users can update addons from their venue · public · U: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`
- **SELECT** · Users can view addons from their venue · public · U: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`

#### `product_name_mappings`

Mapeo de nombres de producto para importaciones. — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `raw_name`* | text |  |  |
| `normalized_name`* | text |  |  |
| `product_id`* | uuid |  | → `products.id` |
| `usage_count` | integer | `1` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (raw_name, venue_id)`

Políticas RLS:

- **ALL** · Admin can manage product mappings · public · U: `(EXISTS ( SELECT 1 FROM worker_roles WHERE ((worker_roles.worker_id = auth.uid()) AND (worker_roles.role = 'admin'::app_role))))`

#### `products`

Insumos del catálogo (con costo, unidad, capacidad). — **En uso** — 207 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `extensions.uuid_generate_v4()` |  |
| `name`* | text |  |  |
| `current_stock`* | numeric | `0` |  |
| `minimum_stock`* | numeric | `10` |  |
| `unit`* | text | `'ml'::text` |  |
| `cost_per_unit`* | numeric | `0` |  |
| `created_at` | timestamp with time zone | `now()` |  |
| `updated_at` | timestamp with time zone | `now()` |  |
| `code`* | text |  |  |
| `category`* | product_category |  |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `is_active_in_sales` | boolean | `true` |  |
| `is_mixer` | boolean | `false` |  |
| `subcategory` | text |  |  |
| `capacity_ml` | integer |  |  |

Restricciones: `UNIQUE (code)`; `CHECK ((cost_per_unit >= (0)::numeric))`

Políticas RLS:

- **ALL** · Authenticated venue users can manage products · authenticated · U: `(venue_id = get_user_venue_id())` · C: `(venue_id = get_user_venue_id())`
- **SELECT** · Users can view products for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `profiles`

Perfil de cada usuario: nombre, RUT, correo interno, local, activo. — **En uso** — 48 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid |  | → `auth.users.id` |
| `email`* | text |  |  |
| `full_name` | text |  |  |
| `created_at` | timestamp with time zone | `now()` |  |
| `point_of_sale` | text |  |  |
| `rut_code` | text |  |  |
| `venue_id` | uuid |  | → `venues.id` |
| `internal_email` | text |  |  |
| `is_active` | boolean | `true` |  |
| `notification_email` | text |  |  |
| `pin_hash` | text |  |  |
| `pin_updated_at` | timestamp with time zone |  |  |

Políticas RLS:

- **DELETE** · Admins can delete profiles · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **UPDATE** · Admins can update profiles in their venue · authenticated · U: `(has_role(auth.uid(), 'admin'::app_role) AND (venue_id = get_user_venue_id()))` · C: `(has_role(auth.uid(), 'admin'::app_role) AND (venue_id = get_user_venue_id()))`
- **SELECT** · Admins can view profiles in their venue · authenticated · U: `(has_role(auth.uid(), 'admin'::app_role) AND (venue_id = get_user_venue_id()))`
- **SELECT** · Gerencia can view all profiles · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **UPDATE** · Users can update their own profile · authenticated · U: `(auth.uid() = id)`
- **SELECT** · Users can view their own profile · authenticated · U: `(auth.uid() = id)`

#### `provider_product_mappings`

Mapeo proveedor → producto (modelo antiguo). — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `provider_name`* | text |  |  |
| `raw_product_name`* | text |  |  |
| `product_id`* | uuid |  | → `products.id` |
| `confidence_score` | numeric | `1.0` |  |
| `last_used_at` | timestamp with time zone | `now()` |  |
| `created_at` | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (venue_id, provider_name, raw_product_name)`

Políticas RLS:

- **DELETE** · Users can delete mappings for their venue · public · U: `(venue_id = get_user_venue_id())`
- **INSERT** · Users can insert mappings for their venue · public · C: `(venue_id = get_user_venue_id())`
- **UPDATE** · Users can update mappings for their venue · public · U: `(venue_id = get_user_venue_id())`
- **SELECT** · Users can view mappings for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `purchase_documents`

Documentos de compra (lector antiguo). — **Uso parcial / POR CONFIRMAR** — 19 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `provider_name` | text |  |  |
| `provider_rut` | text |  |  |
| `document_number` | text |  |  |
| `document_date` | date |  |  |
| `total_amount` | numeric | `0` |  |
| `file_path`* | text |  |  |
| `file_type`* | text |  |  |
| `raw_text` | text |  |  |
| `extracted_data` | jsonb |  |  |
| `status`* | text | `'pending'::text` |  |
| `confirmed_at` | timestamp with time zone |  |  |
| `confirmed_by` | uuid |  | → `profiles.id` |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `net_amount` | numeric |  |  |
| `iva_amount` | numeric |  |  |
| `total_amount_gross` | numeric |  |  |
| `audit_trail` | jsonb | `'[]'::jsonb` |  |
| `specific_tax_amount` | numeric | `0` |  |

Restricciones: `CHECK ((status = ANY (ARRAY['pending'::text, 'processing'::text, 'ready'::text, 'confirmed'::text, 'error'::text])))`

Políticas RLS:

- **INSERT** · Admin can create purchase documents · public · C: `(EXISTS ( SELECT 1 FROM worker_roles WHERE ((worker_roles.worker_id = auth.uid()) AND (worker_roles.role = 'admin'::app_role))))`
- **UPDATE** · Admin can update purchase documents · public · U: `(EXISTS ( SELECT 1 FROM worker_roles WHERE ((worker_roles.worker_id = auth.uid()) AND (worker_roles.role = 'admin'::app_role))))`
- **SELECT** · Admin can view purchase documents · public · U: `(EXISTS ( SELECT 1 FROM worker_roles WHERE ((worker_roles.worker_id = auth.uid()) AND (worker_roles.role = 'admin'::app_role))))`

#### `purchase_import_audit`

Auditoría de importaciones de compra. — **Abandonada (vacía, sin referencias)** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `purchase_document_id`* | uuid |  | → `purchase_documents.id` |
| `action`* | text |  |  |
| `user_id` | uuid |  |  |
| `previous_state` | jsonb |  |  |
| `new_state` | jsonb |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **INSERT** · Admins can insert audit logs · public · C: `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role))`
- **SELECT** · Users can view audit for their venue docs · public · U: `(EXISTS ( SELECT 1 FROM purchase_documents pd WHERE ((pd.id = purchase_import_audit.purchase_document_id) AND (pd.venue_id = get_user_venue_id()))))`

#### `purchase_import_drafts`

Borradores de importación de factura. — **Uso parcial / POR CONFIRMAR** — 4 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `user_id`* | uuid |  | → `auth.users.id` |
| `purchase_document_id` | uuid |  | → `purchase_documents.id` |
| `provider_name` | text |  |  |
| `provider_rut` | text |  |  |
| `document_number` | text |  |  |
| `document_date` | text |  |  |
| `net_amount` | numeric | `0` |  |
| `iva_amount` | numeric | `0` |  |
| `total_amount_gross` | numeric | `0` |  |
| `raw_extraction` | jsonb |  |  |
| `computed_lines`* | jsonb | `'[]'::jsonb` |  |
| `discount_mode` | text | `'APPLY_TO_GROSS'::text` |  |
| `status` | text | `'draft'::text` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((status = ANY (ARRAY['draft'::text, 'confirmed'::text, 'abandoned'::text])))`

Políticas RLS:

- **INSERT** · Users can create drafts · public · C: `(auth.uid() = user_id)`
- **DELETE** · Users can delete their own drafts · public · U: `(auth.uid() = user_id)`
- **UPDATE** · Users can update their own drafts · public · U: `(auth.uid() = user_id)`
- **SELECT** · Users can view their own drafts · public · U: `(auth.uid() = user_id)`

#### `purchase_import_lines`

Líneas de factura importada, con insumo vinculado. — **En uso** — 31 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `purchase_import_id`* | uuid |  | → `purchase_imports.id` |
| `line_index`* | integer | `0` |  |
| `raw_text` | text |  |  |
| `qty_invoiced` | numeric |  |  |
| `unit_price_net` | numeric |  |  |
| `line_total_net` | numeric |  |  |
| `discount_pct` | numeric |  |  |
| `detected_multiplier`* | integer | `1` |  |
| `units_real`* | numeric | `0` |  |
| `cost_unit_net`* | numeric | `0` |  |
| `product_id` | uuid |  | → `products.id` |
| `classification`* | text | `'inventory'::text` |  |
| `tax_category_id` | uuid |  |  |
| `status`* | text | `'REVIEW'::text` |  |
| `notes` | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `tax_rate` | numeric |  |  |
| `net_line_amount`* | numeric | `0` |  |
| `tax_amount`* | numeric | `0` |  |
| `supplier_sku` | text |  |  |

Políticas RLS:

- **ALL** · Admin can manage purchase_import_lines · public · U: `(EXISTS ( SELECT 1 FROM purchase_imports pi WHERE ((pi.id = purchase_import_lines.purchase_import_id) AND (pi.venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))))` · C: `(EXISTS ( SELECT 1 FROM purchase_imports pi WHERE ((pi.id = purchase_import_lines.purchase_import_id) AND (pi.venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))))`
- **ALL** · Developer can manage purchase_import_lines · public · U: `has_role(auth.uid(), 'developer'::app_role)` · C: `has_role(auth.uid(), 'developer'::app_role)`
- **SELECT** · Gerencia can view purchase_import_lines · public · U: `(EXISTS ( SELECT 1 FROM purchase_imports pi WHERE ((pi.id = purchase_import_lines.purchase_import_id) AND (pi.venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'gerencia'::app_role))))`

#### `purchase_import_taxes`

Impuestos de la factura importada. — **Uso parcial / POR CONFIRMAR** — 4 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `purchase_import_id`* | uuid |  | → `purchase_imports.id` |
| `tax_type`* | text |  |  |
| `tax_label`* | text |  |  |
| `tax_amount`* | numeric | `0` |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **ALL** · Admin can manage purchase_import_taxes · public · U: `(EXISTS ( SELECT 1 FROM purchase_imports pi WHERE ((pi.id = purchase_import_taxes.purchase_import_id) AND (pi.venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))))` · C: `(EXISTS ( SELECT 1 FROM purchase_imports pi WHERE ((pi.id = purchase_import_taxes.purchase_import_id) AND (pi.venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))))`
- **ALL** · Developer can manage purchase_import_taxes · public · U: `has_role(auth.uid(), 'developer'::app_role)` · C: `has_role(auth.uid(), 'developer'::app_role)`

#### `purchase_imports`

Cabecera de factura importada por el lector. — **En uso** — 9 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `supplier_name` | text |  |  |
| `supplier_rut` | text |  |  |
| `document_number` | text |  |  |
| `document_date` | date |  |  |
| `net_subtotal` | numeric |  |  |
| `vat_amount` | numeric |  |  |
| `total_amount` | numeric |  |  |
| `currency`* | text | `'CLP'::text` |  |
| `raw_file_url` | text |  |  |
| `raw_extraction_json` | jsonb |  |  |
| `status`* | text | `'UPLOADED'::text` |  |
| `issues_count`* | integer | `0` |  |
| `created_by` | uuid |  | → `auth.users.id` |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `iaba_10_total`* | numeric | `0` |  |
| `iaba_18_total`* | numeric | `0` |  |
| `ila_vino_total`* | numeric | `0` |  |
| `ila_cerveza_total`* | numeric | `0` |  |
| `ila_destilados_total`* | numeric | `0` |  |
| `specific_taxes_total`* | numeric | `0` |  |
| `financial_summary` | jsonb |  |  |

Políticas RLS:

- **ALL** · Admin can manage purchase_imports for venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))` · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **ALL** · Developer can manage purchase_imports · public · U: `has_role(auth.uid(), 'developer'::app_role)` · C: `has_role(auth.uid(), 'developer'::app_role)`
- **SELECT** · Gerencia can view purchase_imports for venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'gerencia'::app_role))`

#### `purchase_items`

Ítems de compra (lector antiguo). — **Uso parcial / POR CONFIRMAR** — 92 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `purchase_document_id`* | uuid |  | → `purchase_documents.id` |
| `raw_product_name`* | text |  |  |
| `extracted_quantity` | numeric |  |  |
| `extracted_unit_price` | numeric |  |  |
| `extracted_total` | numeric |  |  |
| `matched_product_id` | uuid |  | → `products.id` |
| `confirmed_quantity` | numeric |  |  |
| `confirmed_unit_price` | numeric |  |  |
| `match_confidence` | numeric | `0` |  |
| `is_confirmed` | boolean | `false` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `extracted_uom` | text | `'Unidad'::text` |  |
| `conversion_factor` | numeric | `1.0` |  |
| `normalized_quantity` | numeric |  |  |
| `normalized_unit_cost` | numeric |  |  |
| `classification` | text | `'inventory'::text` |  |
| `item_status` | text | `'pending_match'::text` |  |
| `expense_category` | text |  |  |
| `discount_percent` | numeric | `0` |  |
| `discount_amount` | numeric | `0` |  |
| `subtotal_before_discount` | numeric |  |  |
| `tax_iaba_10` | numeric | `0` |  |
| `tax_iaba_18` | numeric | `0` |  |
| `tax_ila_vin` | numeric | `0` |  |
| `tax_ila_cer` | numeric | `0` |  |
| `tax_ila_lic` | numeric | `0` |  |
| `tax_category` | text |  |  |

Políticas RLS:

- **ALL** · Admin can manage purchase items · public · U: `(EXISTS ( SELECT 1 FROM worker_roles WHERE ((worker_roles.worker_id = auth.uid()) AND (worker_roles.role = 'admin'::app_role))))`

#### `purchase_lines`

Líneas de compra confirmada. — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `purchase_id`* | uuid |  | → `purchases.id` |
| `product_id`* | uuid |  | → `products.id` |
| `units_real`* | numeric |  |  |
| `cost_unit_net`* | numeric |  |  |
| `line_total_net`* | numeric |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **ALL** · Admin can manage purchase_lines · public · U: `(EXISTS ( SELECT 1 FROM purchases p WHERE ((p.id = purchase_lines.purchase_id) AND (p.venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))))` · C: `(EXISTS ( SELECT 1 FROM purchases p WHERE ((p.id = purchase_lines.purchase_id) AND (p.venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))))`
- **ALL** · Developer can manage purchase_lines · public · U: `has_role(auth.uid(), 'developer'::app_role)` · C: `has_role(auth.uid(), 'developer'::app_role)`
- **SELECT** · Gerencia can view purchase_lines · public · U: `(EXISTS ( SELECT 1 FROM purchases p WHERE ((p.id = purchase_lines.purchase_id) AND (p.venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'gerencia'::app_role))))`

#### `purchases`

Compras confirmadas. — **Uso parcial / POR CONFIRMAR** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `purchase_import_id` | uuid |  | → `purchase_imports.id` |
| `venue_id`* | uuid |  | → `venues.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `supplier_name` | text |  |  |
| `supplier_rut` | text |  |  |
| `document_number` | text |  |  |
| `document_date` | date |  |  |
| `net_subtotal` | numeric |  |  |
| `vat_credit` | numeric |  |  |
| `total_amount` | numeric |  |  |
| `confirmed_by` | uuid |  | → `auth.users.id` |
| `confirmed_at` | timestamp with time zone |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (purchase_import_id)`

Políticas RLS:

- **ALL** · Admin can manage purchases for venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))` · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **ALL** · Developer can manage purchases · public · U: `has_role(auth.uid(), 'developer'::app_role)` · C: `has_role(auth.uid(), 'developer'::app_role)`
- **SELECT** · Gerencia can view purchases for venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'gerencia'::app_role))`

#### `replenishment_plan_items`

Ítems de plan de reposición. — **Legado inventario (sin pantalla)** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `replenishment_plan_id`* | uuid |  | → `replenishment_plans.id` |
| `to_location_id`* | uuid |  | → `stock_locations.id` |
| `product_id`* | uuid |  | → `products.id` |
| `quantity`* | numeric |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Restricciones: `CHECK ((quantity > (0)::numeric))`

Políticas RLS:

- **ALL** · Admins can manage replenishment plan items · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **ALL** · Admins can manage replenishment plan items for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Gerencia can view replenishment plan items · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **SELECT** · Users can view replenishment plan items for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `replenishment_plans`

Planes de reposición bodega → barra. — **Legado inventario (sin pantalla)** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `plan_date`* | date | `CURRENT_DATE` |  |
| `name`* | text |  |  |
| `status`* | replenishment_plan_status | `'draft'::replenishment_plan_status` |  |
| `created_by`* | uuid |  |  |
| `applied_at` | timestamp with time zone |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Políticas RLS:

- **ALL** · Admins can manage replenishment plans for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view replenishment plans for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `replenishment_requests`

Solicitudes de reposición desde el POS. — **Legado inventario (sin pantalla)** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `product_id`* | uuid |  | → `products.id` |
| `requested_quantity`* | numeric |  |  |
| `requested_by_user_id`* | uuid |  |  |
| `status`* | text | `'pending'::text` |  |
| `notes` | text |  |  |
| `reviewed_by_user_id` | uuid |  |  |
| `reviewed_at` | timestamp with time zone |  |  |
| `review_notes` | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `is_emergency`* | boolean | `false` |  |

Políticas RLS:

- **UPDATE** · Admins can update replenishment requests · authenticated · U: `has_role(auth.uid(), 'admin'::app_role)`
- **INSERT** · Authenticated users can create replenishment requests · authenticated · C: `(auth.uid() = requested_by_user_id)`
- **SELECT** · replenishment_requests_select_same_venue · authenticated · U: `(venue_id = get_user_venue_id())`

#### `resettable_tables`

Lista de tablas que el panel de desarrollador puede vaciar. — **Uso parcial / POR CONFIRMAR** — 45 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `key`* | text |  |  |
| `table_name`* | text |  |  |
| `description` | text |  |  |
| `is_enabled`* | boolean | `true` |  |
| `danger_level`* | smallint | `1` |  |
| `sort_order`* | integer | `100` |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **SELECT** · Developers can read resettable_tables · public · U: `has_role(auth.uid(), 'developer'::app_role)`

#### `sale_item_addons`

Agregados aplicados a cada línea de venta. — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `sale_item_id`* | uuid |  | → `sale_items.id` |
| `addon_id` | uuid |  | → `product_addons.id` |
| `addon_name`* | text |  |  |
| `price_modifier`* | numeric | `0` |  |
| `created_at` | timestamp with time zone | `now()` |  |

Políticas RLS:

- **INSERT** · Users can insert sale_item_addons for their venue · public · C: `(sale_item_id IN ( SELECT si.id FROM (sale_items si JOIN sales s ON ((s.id = si.sale_id))) WHERE (s.venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))))`
- **SELECT** · Users can view sale_item_addons from their venue · public · U: `(sale_item_id IN ( SELECT si.id FROM (sale_items si JOIN sales s ON ((s.id = si.sale_id))) WHERE (s.venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))))`

#### `sale_items`

Líneas de venta de alcohol. — **En uso** — 40204 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `sale_id`* | uuid |  | → `sales.id` |
| `cocktail_id`* | uuid |  | → `cocktails.id` |
| `quantity`* | integer |  |  |
| `unit_price`* | numeric |  |  |
| `subtotal`* | numeric |  |  |
| `created_at` | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Políticas RLS:

- **ALL** · Admins can manage sale items for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **INSERT** · Sellers can create sale items for their venue · public · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'vendedor'::app_role))`
- **SELECT** · Users can view sale items for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `sales`

Ventas de alcohol. — **En uso** — 36659 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `sale_number`* | text |  |  |
| `seller_id`* | uuid |  | → `auth.users.id` |
| `total_amount`* | numeric | `0` |  |
| `point_of_sale`* | text |  |  |
| `is_cancelled` | boolean | `false` |  |
| `created_at` | timestamp with time zone | `now()` |  |
| `jornada_id`* | uuid |  | → `jornadas.id` |
| `payment_method`* | payment_method | `'cash'::payment_method` |  |
| `payment_status`* | text | `'paid'::text` |  |
| `pos_id`* | uuid |  | → `pos_terminals.id` |
| `bar_location_id` | uuid |  | → `stock_locations.id` |
| `venue_id`* | uuid |  | → `venues.id` |
| `receipt_source` | text | `'internal'::text` |  |
| `sale_category`* | text | `'alcohol'::text` |  |
| `net_amount` | numeric |  |  |
| `iva_debit_amount` | numeric |  |  |
| `vat_rate` | numeric | `0.19` |  |

Restricciones: `CHECK ((sale_category = ANY (ARRAY['alcohol'::text, 'ticket'::text])))`

Políticas RLS:

- **ALL** · Admins can manage sales for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **INSERT** · Sellers can create sales for their venue · public · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'vendedor'::app_role))`
- **UPDATE** · Sellers can update their own sales · public · U: `((venue_id = get_user_venue_id()) AND (seller_id = auth.uid()))`
- **SELECT** · Users can view sales for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `sales_documents`

Boletas/facturas emitidas por venta. — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `sale_id`* | uuid |  | → `sales.id` |
| `document_type`* | document_type | `'boleta'::document_type` |  |
| `folio` | text |  |  |
| `status`* | document_status | `'pending'::document_status` |  |
| `pdf_url` | text |  |  |
| `issued_at` | timestamp with time zone |  |  |
| `error_message` | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `provider`* | text | `'mock'::text` |  |
| `provider_ref` | text |  |  |
| `idempotency_key` | text |  |  |
| `retry_count`* | integer | `0` |  |
| `last_attempt_at` | timestamp with time zone |  |  |
| `next_retry_at` | timestamp with time zone |  |  |
| `venue_id`* | uuid |  | → `venues.id` |

Restricciones: `UNIQUE (sale_id)`

Políticas RLS:

- **ALL** · Admins can manage sales documents for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **UPDATE** · Admins can update sales documents · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · Admins can view all sales documents · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **INSERT** · Authenticated users can insert for own sales · public · C: `(EXISTS ( SELECT 1 FROM sales WHERE ((sales.id = sales_documents.sale_id) AND (sales.seller_id = auth.uid()))))`
- **UPDATE** · Gerencia can update sales documents · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **SELECT** · Gerencia can view all sales documents · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **SELECT** · Sellers can view own sales documents · public · U: `(EXISTS ( SELECT 1 FROM sales WHERE ((sales.id = sales_documents.sale_id) AND (sales.seller_id = auth.uid()))))`
- **SELECT** · Users can view sales documents for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `shift_count_lines`

Líneas de conteo de turno (inventario). — **Abandonada (vacía)** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `count_id`* | uuid |  | → `shift_counts.id` |
| `product_id`* | uuid |  | → `products.id` |
| `theoretical`* | numeric |  |  |
| `real_qty`* | numeric |  |  |
| `delta`* | numeric |  |  |
| `pct_diff`* | numeric |  |  |
| `alerted`* | boolean | `false` |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **SELECT** · Venue members can view shift count lines · authenticated · U: `(EXISTS ( SELECT 1 FROM shift_counts sc WHERE ((sc.id = shift_count_lines.count_id) AND (sc.venue_id = get_user_venue_id()))))`

#### `shift_counts`

Conteos de turno (inventario). — **Abandonada (vacía)** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `user_id` | uuid |  | → `auth.users.id` |
| `notes` | text |  |  |
| `threshold_pct`* | numeric | `10` |  |
| `total_lines`* | integer | `0` |  |
| `alerted_lines`* | integer | `0` |  |
| `max_variance_pct`* | numeric | `0` |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **SELECT** · Venue members can view shift counts · authenticated · U: `(venue_id = get_user_venue_id())`

#### `sidebar_config`

Configuración del menú lateral por rol. — **Uso parcial / POR CONFIRMAR** — 11 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `role`* | text |  |  |
| `menu_key`* | text |  |  |
| `menu_label`* | text |  |  |
| `icon_name`* | text | `'Wine'::text` |  |
| `view_type`* | text |  |  |
| `feature_flag` | text |  |  |
| `external_path` | text |  |  |
| `sort_order`* | integer | `0` |  |
| `is_enabled`* | boolean | `true` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((role = ANY (ARRAY['admin'::text, 'gerencia'::text, 'vendedor'::text, 'bar'::text, 'ticket_seller'::text])))`; `UNIQUE (venue_id, role, menu_key)`

Políticas RLS:

- **ALL** · Developers can manage sidebar config · authenticated · U: `(EXISTS ( SELECT 1 FROM user_roles WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'developer'::app_role))))`
- **SELECT** · Users can read their venue sidebar config · authenticated · U: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`

#### `specific_tax_categories`

Categorías de impuestos específicos (ILA, IABA). — **Uso parcial / POR CONFIRMAR** — 10 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `name`* | text |  |  |
| `rate_pct`* | numeric | `0` |  |
| `is_active`* | boolean | `true` |  |
| `venue_id` | uuid |  | → `venues.id` |
| `created_at`* | timestamp with time zone | `now()` |  |
| `code` | text |  |  |
| `label` | text |  |  |

Restricciones: `UNIQUE (code)`

Políticas RLS:

- **ALL** · Admins can manage tax categories · public · U: `has_role(auth.uid(), 'admin'::app_role)` · C: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · Users can view tax categories for their venue · public · U: `((venue_id = get_user_venue_id()) OR (venue_id IS NULL))`

#### `stock_alerts`

Alertas de stock bajo. — **Legado inventario (sin pantalla)** — 263 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `extensions.uuid_generate_v4()` |  |
| `product_id` | uuid |  | → `products.id` |
| `alert_type`* | text | `'low_stock'::text` |  |
| `message`* | text |  |  |
| `is_read` | boolean | `false` |  |
| `created_at` | timestamp with time zone | `now()` |  |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `venue_id`* | uuid |  | → `venues.id` |

Políticas RLS:

- **ALL** · Admins can manage stock alerts for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view stock alerts for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `stock_balances`

Saldo de stock por producto y ubicación. — **Legado inventario (sin pantalla)** — 761 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `product_id`* | uuid |  | → `products.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `quantity`* | numeric | `0` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Restricciones: `UNIQUE (product_id, location_id)`

Políticas RLS:

- **ALL** · Admins can manage stock balances for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view stock balances for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `stock_import_batches`

Lotes de importación de stock por Excel. — **Legado inventario (sin pantalla)** — 9 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `batch_type`* | text |  |  |
| `status`* | text | `'pendiente_aprobacion'::text` |  |
| `uploaded_by`* | uuid |  |  |
| `uploaded_at`* | timestamp with time zone | `now()` |  |
| `approved_by` | uuid |  |  |
| `approved_at` | timestamp with time zone |  |  |
| `file_name` | text |  |  |
| `summary_json`* | jsonb | `'{}'::jsonb` |  |
| `row_count`* | integer | `0` |  |
| `valid_count`* | integer | `0` |  |
| `invalid_count`* | integer | `0` |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((batch_type = ANY (ARRAY['COMPRA'::text, 'TRANSFERENCIA'::text, 'CONTEO'::text])))`; `CHECK ((status = ANY (ARRAY['pendiente_aprobacion'::text, 'aprobado'::text, 'rechazado'::text])))`

Políticas RLS:

- **INSERT** · Users can insert batches · authenticated · C: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`
- **UPDATE** · Users can update own venue batches · authenticated · U: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`
- **SELECT** · Users can view own venue batches · authenticated · U: `(venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))`

#### `stock_import_rows`

Filas de importación de stock. — **Legado inventario (sin pantalla)** — 1972 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `batch_id`* | uuid |  | → `stock_import_batches.id` |
| `row_index`* | integer |  |  |
| `raw_data`* | jsonb | `'{}'::jsonb` |  |
| `product_id` | uuid |  | → `products.id` |
| `product_name_excel` | text |  |  |
| `product_name_matched` | text |  |  |
| `match_confidence` | text |  |  |
| `tipo_consumo` | text |  |  |
| `unidad_detectada` | text |  |  |
| `location_destino_id` | uuid |  |  |
| `location_origen_id` | uuid |  |  |
| `quantity` | numeric |  |  |
| `unit_cost` | numeric |  |  |
| `computed_base_qty` | numeric |  |  |
| `stock_teorico` | numeric |  |  |
| `stock_real` | numeric |  |  |
| `errors` | _text | `'{}'::text[]` |  |
| `is_valid`* | boolean | `false` |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((match_confidence = ANY (ARRAY['alta'::text, 'media'::text, 'baja'::text, 'sin_match'::text])))`

Políticas RLS:

- **INSERT** · Users can insert batch rows · authenticated · C: `(batch_id IN ( SELECT stock_import_batches.id FROM stock_import_batches WHERE (stock_import_batches.venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))))`
- **SELECT** · Users can view own venue batch rows · authenticated · U: `(batch_id IN ( SELECT stock_import_batches.id FROM stock_import_batches WHERE (stock_import_batches.venue_id IN ( SELECT profiles.venue_id FROM profiles WHERE (profiles.id = auth.uid())))))`

#### `stock_intake_batches`

Lotes de ingreso de stock. — **Legado inventario (sin pantalla)** — 10 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `created_by`* | uuid |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `default_location_id` | uuid |  | → `stock_locations.id` |
| `total_net`* | numeric | `0` |  |
| `total_vat`* | numeric | `0` |  |
| `total_specific_tax`* | numeric | `0` |  |
| `total_other_tax`* | numeric | `0` |  |
| `total_amount`* | numeric | `0` |  |
| `items_count`* | integer | `0` |  |
| `notes` | text |  |  |

Políticas RLS:

- **ALL** · Admins can manage intake batches · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))` · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view intake batches for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `stock_intake_items`

Ítems de ingreso de stock. — **Legado inventario (sin pantalla)** — 20 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `batch_id`* | uuid |  | → `stock_intake_batches.id` |
| `product_id`* | uuid |  | → `products.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `quantity`* | numeric |  |  |
| `net_unit_cost`* | numeric |  |  |
| `vat_unit`* | numeric | `0` |  |
| `specific_tax_unit`* | numeric | `0` |  |
| `other_tax_unit`* | numeric | `0` |  |
| `total_unit`* | numeric | `0` |  |
| `total_line`* | numeric | `0` |  |
| `tax_category_id` | uuid |  | → `specific_tax_categories.id` |
| `venue_id`* | uuid |  | → `venues.id` |
| `created_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **ALL** · Admins can manage intake items · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))` · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view intake items for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `stock_location_minimums`

Mínimos de stock por ubicación. — **Legado inventario (sin pantalla)** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `product_id`* | uuid |  | → `products.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `minimum_stock`* | numeric | `0` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (product_id, location_id)`

Políticas RLS:

- **ALL** · Admins can manage minimums for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **ALL** · Gerencia can manage minimums for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'gerencia'::app_role))`
- **SELECT** · Users can view minimums for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `stock_locations`

Ubicaciones (bodega, barras). Sigue siendo requisito para crear un POS de alcohol. — **Legado inventario (sin pantalla)** — 12 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `name`* | text |  |  |
| `type`* | location_type |  |  |
| `is_active`* | boolean | `true` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |
| `venue_id` | uuid |  | → `venues.id` |

Políticas RLS:

- **ALL** · Admins can manage stock locations for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view stock locations for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `stock_lots`

Lotes de stock con vencimiento. — **Legado inventario (sin pantalla)** — 88 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `product_id`* | uuid |  | → `products.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `quantity`* | numeric | `0` |  |
| `expires_at`* | date |  |  |
| `received_at`* | timestamp with time zone | `now()` |  |
| `source`* | text | `'manual'::text` |  |
| `is_depleted`* | boolean | `false` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((quantity >= (0)::numeric))`; `CHECK ((source = ANY (ARRAY['manual'::text, 'excel'::text, 'transfer'::text, 'invoice'::text, 'demo'::text, 'legacy_migration'::text])))`

Políticas RLS:

- **ALL** · Admins can manage stock lots · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · Gerencia can view stock lots · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **SELECT** · Users can view stock lots for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `stock_movements`

Movimientos de stock. — **Legado inventario (sin pantalla)** — 4427 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `extensions.uuid_generate_v4()` |  |
| `product_id` | uuid |  | → `products.id` |
| `movement_type`* | movement_type |  |  |
| `quantity`* | numeric |  |  |
| `notes` | text |  |  |
| `created_at` | timestamp with time zone | `now()` |  |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `pickup_token_id` | uuid |  | → `pickup_tokens.id` |
| `from_location_id` | uuid |  | → `stock_locations.id` |
| `to_location_id` | uuid |  | → `stock_locations.id` |
| `transfer_id` | uuid |  | → `stock_transfers.id` |
| `stock_lot_id` | uuid |  | → `stock_lots.id` |
| `unit_cost` | numeric |  |  |
| `source_type` | text |  |  |
| `unit_cost_snapshot` | numeric |  |  |
| `total_cost_snapshot` | numeric |  |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `vat_amount` | numeric | `0` |  |
| `specific_tax_amount` | numeric | `0` |  |
| `percent_visual` | smallint |  |  |

Restricciones: `CHECK (((percent_visual IS NULL) OR ((percent_visual >= 0) AND (percent_visual <= 100))))`

Políticas RLS:

- **ALL** · Admins can manage stock movements for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view stock movements for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `stock_predictions`

Predicciones de consumo. — **Abandonada (vacía)** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `extensions.uuid_generate_v4()` |  |
| `product_id` | uuid |  | → `products.id` |
| `predicted_consumption`* | numeric |  |  |
| `prediction_period`* | text |  |  |
| `confidence_score` | numeric |  |  |
| `created_at` | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Políticas RLS:

- **ALL** · Admins can manage stock predictions for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view stock predictions for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `stock_transfer_items`

Ítems de transferencia. — **Abandonada (vacía)** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `transfer_id`* | uuid |  | → `stock_transfers.id` |
| `product_id`* | uuid |  | → `products.id` |
| `quantity`* | numeric |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Políticas RLS:

- **ALL** · Admins can manage stock transfer items for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view stock transfer items for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `stock_transfers`

Transferencias entre ubicaciones. — **Abandonada (vacía)** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `from_location_id`* | uuid |  | → `stock_locations.id` |
| `to_location_id`* | uuid |  | → `stock_locations.id` |
| `transferred_by`* | uuid |  |  |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `notes` | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Políticas RLS:

- **ALL** · Admins can manage stock transfers for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **SELECT** · Users can view stock transfers for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `supplier_product_aliases`

Alias de producto por proveedor. — **Abandonada (vacía, sin referencias)** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `supplier_name`* | text |  |  |
| `normalized_text`* | text |  |  |
| `raw_examples` | jsonb | `'[]'::jsonb` |  |
| `product_id` | uuid |  | → `products.id` |
| `pack_multiplier` | integer | `1` |  |
| `pack_priced` | boolean | `false` |  |
| `tax_category` | text | `'NONE'::text` |  |
| `confidence` | numeric | `0.5` |  |
| `times_seen` | integer | `1` |  |
| `last_seen` | timestamp with time zone | `now()` |  |
| `created_at` | timestamp with time zone | `now()` |  |
| `updated_at` | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (venue_id, supplier_name, normalized_text)`

Políticas RLS:

- **DELETE** · Users can delete aliases for their venue · public · U: `(venue_id = get_user_venue_id())`
- **INSERT** · Users can insert aliases for their venue · public · C: `(venue_id = get_user_venue_id())`
- **UPDATE** · Users can update aliases for their venue · public · U: `(venue_id = get_user_venue_id())`
- **SELECT** · Users can view aliases for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `suppressed_emails`

Correos suprimidos por rebote, queja o baja. — **En uso** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `email`* | text |  |  |
| `reason`* | text |  |  |
| `metadata` | jsonb |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (email)`; `CHECK ((reason = ANY (ARRAY['unsubscribe'::text, 'bounce'::text, 'complaint'::text])))`

Políticas RLS:

- **INSERT** · Service role can insert suppressed emails · public · C: `(auth.role() = 'service_role'::text)`
- **SELECT** · Service role can read suppressed emails · public · U: `(auth.role() = 'service_role'::text)`

#### `ticket_sale_items`

Líneas de venta de entradas. — **En uso** — 12741 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `ticket_sale_id`* | uuid |  | → `ticket_sales.id` |
| `ticket_type_id`* | uuid |  | → `ticket_types.id` |
| `quantity`* | integer |  |  |
| `unit_price`* | integer |  |  |
| `line_total`* | integer |  |  |
| `created_at` | timestamp with time zone | `now()` |  |
| `venue_id`* | uuid |  | → `venues.id` |

Políticas RLS:

- **ALL** · Admins can manage ticket sale items for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **INSERT** · Ticket sellers can create ticket sale items for their venue · public · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'ticket_seller'::app_role))`
- **SELECT** · Users can view ticket sale items for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `ticket_sales`

Ventas de entradas. — **En uso** — 12614 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `ticket_number`* | text |  |  |
| `sold_by_worker_id`* | uuid |  | → `profiles.id` |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `total`* | integer |  |  |
| `payment_method` | payment_method | `'cash'::payment_method` |  |
| `payment_status`* | text | `'paid'::text` |  |
| `created_at` | timestamp with time zone | `now()` |  |
| `pos_id` | uuid |  | → `pos_terminals.id` |

Restricciones: `UNIQUE (ticket_number)`

Políticas RLS:

- **ALL** · Admins can manage ticket sales for their venue · public · U: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'admin'::app_role))`
- **INSERT** · Ticket sellers can create ticket sales for their venue · public · C: `((venue_id = get_user_venue_id()) AND has_role(auth.uid(), 'ticket_seller'::app_role))`
- **SELECT** · Users can view ticket sales for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `ticket_type_cover_options`

Tragos elegibles como cover por tipo de entrada. — **En uso** — 131 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `ticket_type_id`* | uuid |  | → `ticket_types.id` |
| `cocktail_id`* | uuid |  | → `cocktails.id` |
| `display_order`* | integer | `0` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (ticket_type_id, cocktail_id)`

Políticas RLS:

- **ALL** · admin gerencia manage cover options · authenticated · U: `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role))` · C: `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role))`
- **SELECT** · ttco_select_same_venue · authenticated · U: `(EXISTS ( SELECT 1 FROM ticket_types tt WHERE ((tt.id = ticket_type_cover_options.ticket_type_id) AND (tt.venue_id = get_user_venue_id()))))`

#### `ticket_types`

Tipos de entrada con precio y si incluyen cover. — **En uso** — 25 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `name`* | text |  |  |
| `price`* | integer |  |  |
| `includes_cover` | boolean | `false` |  |
| `cover_cocktail_id` | uuid |  | → `cocktails.id` |
| `cover_quantity` | integer | `1` |  |
| `is_active` | boolean | `true` |  |
| `created_at` | timestamp with time zone | `now()` |  |

Políticas RLS:

- **ALL** · Admins manage ticket types · authenticated · U: `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role))` · C: `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role))`
- **SELECT** · Gerencia can view ticket types · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **SELECT** · Ticket sellers can view active ticket types · public · U: `(has_role(auth.uid(), 'ticket_seller'::app_role) AND (is_active = true))`
- **SELECT** · Users can view ticket types for their venue · public · U: `(venue_id = get_user_venue_id())`

#### `user_roles`

Roles por usuario (fuente 1 de has_role). — **En uso** — 38 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `user_id`* | uuid |  | → `auth.users.id` |
| `role`* | app_role |  |  |

Restricciones: `UNIQUE (user_id, role)`

Políticas RLS:

- **DELETE** · Admins can delete non-elevated roles · authenticated · U: `(has_role(auth.uid(), 'admin'::app_role) AND (role <> ALL (ARRAY['admin'::app_role, 'developer'::app_role])))`
- **INSERT** · Admins can insert non-elevated roles · authenticated · C: `(has_role(auth.uid(), 'admin'::app_role) AND (role <> ALL (ARRAY['admin'::app_role, 'developer'::app_role])))`
- **UPDATE** · Admins can update non-elevated roles · authenticated · U: `(has_role(auth.uid(), 'admin'::app_role) AND (role <> ALL (ARRAY['admin'::app_role, 'developer'::app_role])))` · C: `(has_role(auth.uid(), 'admin'::app_role) AND (role <> ALL (ARRAY['admin'::app_role, 'developer'::app_role])))`
- **SELECT** · Admins can view all roles · authenticated · U: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · Gerencia can view all roles · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **SELECT** · Users can view their own roles · authenticated · U: `(auth.uid() = user_id)`

#### `user_venue_roles`

Roles por usuario y local (multi-local, sin uso). — **Abandonada (vacía, sin referencias)** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `user_id`* | uuid |  | → `auth.users.id` |
| `venue_id`* | uuid |  | → `venues.id` |
| `role`* | text |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **SELECT** · uvr_select_own_rows · authenticated · U: `(user_id = auth.uid())`

#### `venue_feature_flags`

Banderas por local (modelo 2). — **Uso parcial / POR CONFIRMAR** — 1 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `venue_id`* | uuid |  | → `venues.id` |
| `flag_key`* | text |  | → `feature_flags_master.key` |
| `enabled`* | boolean |  |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **ALL** · Developers can manage venue feature flags · public · U: `has_role(auth.uid(), 'developer'::app_role)` · C: `has_role(auth.uid(), 'developer'::app_role)`

#### `venues`

Locales. — **En uso** — 3 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `name`* | text |  |  |
| `slug` | text |  |  |
| `plan_type`* | text | `'trial'::text` |  |
| `max_pos`* | integer | `2` |  |
| `max_bars`* | integer | `2` |  |
| `trial_ends_at` | timestamp with time zone | `(now() + '14 days'::interval)` |  |
| `is_active`* | boolean | `true` |  |
| `is_demo`* | boolean | `false` |  |
| `onboarding_completed`* | boolean | `false` |  |
| `onboarding_step`* | integer | `0` |  |
| `settings` | jsonb | `'{}'::jsonb` |  |
| `created_at`* | timestamp with time zone | `now()` |  |
| `updated_at`* | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (slug)`

Políticas RLS:

- **ALL** · Admins can manage venues · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · Developers can read all venues · authenticated · U: `has_role(auth.uid(), 'developer'::app_role)`
- **SELECT** · Users can view their own venue · public · U: `(id = get_user_venue_id())`

#### `void_events`

Evento de anulación ejecutada. — **Sin datos; referenciada en código — probablemente abandonada** — 0 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `sale_id`* | uuid |  | → `sales.id` |
| `void_request_id`* | uuid |  | → `void_requests.id` |
| `event_type`* | void_event_type |  |  |
| `inventory_resolution`* | void_inventory_resolution | `'none'::void_inventory_resolution` |  |
| `reason` | text |  |  |
| `created_by`* | uuid |  | → `profiles.id` |
| `approved_by` | uuid |  | → `profiles.id` |
| `created_at`* | timestamp with time zone | `now()` |  |

Políticas RLS:

- **INSERT** · Authenticated users can insert void_events · authenticated · C: `(venue_id = get_user_venue_id())`
- **SELECT** · Users can read void_events for their venue · authenticated · U: `(venue_id = get_user_venue_id())`

#### `void_requests`

Solicitudes de anulación de venta. — **En uso** — 4 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `sale_id`* | uuid |  | → `sales.id` |
| `request_type`* | void_request_type | `'unknown'::void_request_type` |  |
| `reason`* | text |  |  |
| `notes` | text |  |  |
| `requested_by`* | uuid |  | → `profiles.id` |
| `requested_at`* | timestamp with time zone | `now()` |  |
| `status`* | void_request_status | `'pending'::void_request_status` |  |
| `reviewed_by` | uuid |  | → `profiles.id` |
| `reviewed_at` | timestamp with time zone |  |  |
| `review_notes` | text |  |  |
| `execution_mode` | void_execution_mode |  |  |
| `executed_at` | timestamp with time zone |  |  |

Políticas RLS:

- **UPDATE** · Admin can update void_requests · authenticated · U: `((venue_id = get_user_venue_id()) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role)))` · C: `(venue_id = get_user_venue_id())`
- **INSERT** · Authenticated users can insert void_requests · authenticated · C: `((venue_id = get_user_venue_id()) AND (requested_by = auth.uid()))`
- **SELECT** · Users can read void_requests for their venue · authenticated · U: `(venue_id = get_user_venue_id())`

#### `waste_requests`

Solicitudes de merma. — **Legado inventario (sin pantalla)** — 2 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `venue_id`* | uuid |  | → `venues.id` |
| `location_id`* | uuid |  | → `stock_locations.id` |
| `product_id`* | uuid |  | → `products.id` |
| `quantity`* | numeric |  |  |
| `unit_type`* | text | `'unit'::text` |  |
| `reason`* | text |  |  |
| `notes` | text |  |  |
| `evidence_url` | text |  |  |
| `status`* | text | `'PENDING_APPROVAL'::text` |  |
| `requested_by_user_id`* | uuid |  |  |
| `approved_by_user_id` | uuid |  |  |
| `approved_at` | timestamp with time zone |  |  |
| `rejection_reason` | text |  |  |
| `bottle_type` | text |  |  |
| `percent_visual` | smallint |  |  |
| `estimated_cost` | numeric | `0` |  |
| `jornada_id` | uuid |  | → `jornadas.id` |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `CHECK ((bottle_type = ANY (ARRAY['cerrada'::text, 'abierta'::text])))`; `CHECK (((percent_visual IS NULL) OR ((percent_visual >= 0) AND (percent_visual <= 100))))`; `CHECK ((quantity > (0)::numeric))`; `CHECK ((status = ANY (ARRAY['PENDING_APPROVAL'::text, 'APPROVED'::text, 'REJECTED'::text])))`; `CHECK ((unit_type = ANY (ARRAY['ml'::text, 'unit'::text])))`

Políticas RLS:

- **UPDATE** · Admins and gerencia can update waste requests · authenticated · U: `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'gerencia'::app_role))`
- **INSERT** · Authenticated users can create waste requests · authenticated · C: `(auth.uid() = requested_by_user_id)`
- **SELECT** · waste_requests_select_same_venue · authenticated · U: `(venue_id = get_user_venue_id())`

#### `worker_roles`

Roles por trabajador y local (fuente 2 de has_role). — **En uso** — 58 filas.

| Columna | Tipo | Por defecto | Relación |
|---|---|---|---|
| `id`* | uuid | `gen_random_uuid()` |  |
| `worker_id`* | uuid |  | → `profiles.id` |
| `venue_id` | uuid |  | → `venues.id` |
| `role`* | app_role |  |  |
| `created_at`* | timestamp with time zone | `now()` |  |

Restricciones: `UNIQUE (worker_id, role)`

Políticas RLS:

- **DELETE** · Admins can delete worker roles · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **ALL** · Admins can manage worker roles · public · U: `has_role(auth.uid(), 'admin'::app_role)`
- **SELECT** · Gerencia can view worker roles · public · U: `has_role(auth.uid(), 'gerencia'::app_role)`
- **SELECT** · Users can view their own worker roles · public · U: `(worker_id = auth.uid())`

### 5.4 Funciones de base de datos

129 funciones en `public` (incluye sobrecargas). "Usada desde" se obtuvo buscando el nombre en el código de la app, en las funciones del servidor, en triggers, en políticas y en el cuerpo de otras funciones. Vacío = sin llamadas encontradas (candidata a descartar). Las descripciones marcadas *(inferido del nombre)* están **POR CONFIRMAR**.

| Función | Parámetros | Devuelve | SEC. DEFINER | Usada desde | Qué hace |
|---|---|---|:-:|---|---|
| `add_stock_lot` | p_venue_id uuid, p_product_id uuid, p_location_id uuid, p_quantity numeric, p_expires_at date, p_source text | jsonb | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `admin_resolve_blind_shift_count` | p_count_id uuid, p_decision text, p_notes text, p_manual_qty numeric | jsonb | sí | app | *(inferido del nombre)* POR CONFIRMAR |
| `apply_compra_batch` | p_venue_id uuid, p_user_id uuid, p_rows jsonb | jsonb | sí | — | Aplica un lote de inventario *(inferido del nombre)* |
| `apply_conteo_batch` | p_venue_id uuid, p_user_id uuid, p_rows jsonb | jsonb | sí | — | Aplica un lote de inventario *(inferido del nombre)* |
| `apply_external_consumption_batch` | p_batch_id uuid | jsonb | sí | — | Aplica un lote de inventario *(inferido del nombre)* |
| `apply_replenishment_plan` | p_plan_id uuid | jsonb | sí | — | Aplica un lote de inventario *(inferido del nombre)* |
| `apply_shift_count` | p_venue_id uuid, p_location_id uuid, p_jornada_id uuid, p_counts jsonb, p_notes text, p_threshold_pct numeric | TABLE(product_id uuid, theoretical numer… | sí | app | Aplica un lote de inventario *(inferido del nombre)* |
| `apply_transferencia_batch` | p_venue_id uuid, p_user_id uuid, p_rows jsonb | jsonb | sí | — | Aplica un lote de inventario *(inferido del nombre)* |
| `approve_emergency_request` | p_request_id uuid, p_review_notes text | jsonb | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `auto_redeem_sale_token` | p_sale_id uuid, p_bar_location_id uuid, p_seller_id uuid | jsonb | sí | — | Canje automático de token al vender (legado). |
| `auto_redeem_sale_token` | p_sale_id uuid, p_bar_location_id uuid, p_seller_id uuid, p_mixer_overrides jsonb | jsonb | sí | — | Canje automático de token al vender (legado). |
| `cancel_sale_stock` |  | trigger | sí | trigger | Trigger al cancelar venta: devuelve stock (legado). |
| `check_jornada_cost_completeness` | p_jornada_id uuid | TABLE(is_complete boolean, missing_items… | sí | otra función SQL | Validación *(inferido del nombre)* |
| `check_jornada_not_closed` |  | trigger | no | trigger | Trigger: impide insertar ventas, entradas, gastos, ingresos o movimientos en una jornada cerrada. |
| `check_low_stock` |  | trigger | sí | trigger | Trigger: genera alerta de stock bajo (legado). |
| `check_pending_shift_counts` | p_venue_id uuid | jsonb | sí | app | Validación *(inferido del nombre)* |
| `check_pos_location_type` |  | trigger | sí | trigger | Trigger: un POS de tipo alcohol_sales o bar_redemption debe apuntar a una ubicación de tipo barra. |
| `check_sale_mixer_requirements` | p_sale_id uuid | jsonb | sí | — | Validación *(inferido del nombre)* |
| `check_single_open_jornada` |  | trigger | sí | trigger | Trigger: impide más de una jornada activa por local. |
| `check_venue_limits` | p_venue_id uuid | jsonb | sí | — | Validación *(inferido del nombre)* |
| `clean_berlin_demo_data` |  | jsonb | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `close_jornada_manual` | p_jornada_id uuid, p_cash_closings jsonb, p_observacion text | jsonb | sí | app | Cierra jornada: por cada POS calcula esperado = inicial + ventas efectivo (alcohol + entradas) − gastos efectivo, guarda contado y diferencia, marca cerrada y audita. |
| `close_jornada_with_summary` | p_jornada_id uuid | json | sí | — | Cierre antiguo con resumen financiero. |
| `confirm_purchase_intake` | p_purchase_document_id uuid, p_items jsonb | jsonb | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `consume_stock_fefo` | p_product_id uuid, p_location_id uuid, p_quantity numeric, p_allow_expired boolean, p_jornada_id uuid, p_notes… | jsonb | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `create_ticket_sale_with_covers` | p_items jsonb, p_payment_method text, p_jornada_id uuid, p_venue_id uuid, p_pos_id uuid, p_cover_selections js… | jsonb | sí | app | Venta atómica de entradas: valida rol, jornada activa y tipos; calcula total en servidor; crea venta, líneas y un pickup_token por cover (expira en 24 h). |
| `deduct_open_bottles` | p_location_id uuid, p_product_id uuid, p_venue_id uuid, p_ml_to_deduct numeric, p_actor_user_id uuid, p_token_… | jsonb | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `dev_clean_venue_data` | p_venue_id uuid | jsonb | sí | app | Utilidad del panel de desarrollador *(inferido del nombre)* |
| `dev_expire_old_tokens` |  | jsonb | sí | app | Utilidad del panel de desarrollador *(inferido del nombre)* |
| `dev_get_all_tables` |  | TABLE(table_name text) | sí | app | Utilidad del panel de desarrollador *(inferido del nombre)* |
| `dev_recalculate_jornada_summaries` | p_jornada_id uuid | jsonb | sí | app | Utilidad del panel de desarrollador *(inferido del nombre)* |
| `dev_reset_flags_to_stable` | p_venue_id uuid | jsonb | sí | app | Utilidad del panel de desarrollador *(inferido del nombre)* |
| `dev_save_sidebar_config` | p_venue_id uuid, p_role text, p_items jsonb | jsonb | sí | app | Utilidad del panel de desarrollador *(inferido del nombre)* |
| `dev_set_feature_flag` | p_venue_id uuid, p_key text, p_is_enabled boolean | jsonb | sí | app | Utilidad del panel de desarrollador *(inferido del nombre)* |
| `developer_get_table_counts` | p_venue_id uuid | jsonb | sí | app | Utilidad del panel de desarrollador *(inferido del nombre)* |
| `developer_reset_table` | p_venue_id uuid, p_table_key text | bigint | sí | app, otra función SQL | Utilidad del panel de desarrollador *(inferido del nombre)* |
| `developer_reset_venue_operational` | p_venue_id uuid | jsonb | sí | app | Utilidad del panel de desarrollador *(inferido del nombre)* |
| `dispatch_jornada_closed_email` | p_jornada_id uuid | void | sí | app, otra función SQL | Arma el contenido del correo de cierre (medios de pago, desglose por POS, productos, consumo teórico, cortesías, guardarropía) y llama por HTTP (pg_net) a la función send-jornada-summary, una vez por destinatario con clave de idempotencia. |
| `end_worker_session` | p_session_id uuid | active_worker_sessions | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `enqueue_financial_summary_notifications` |  | trigger | sí | — | Encola notificaciones (modelo antiguo) *(inferido del nombre)* |
| `enqueue_jornada_closed_notifications` | p_jornada_id uuid | jsonb | sí | — | Encola notificaciones (modelo antiguo) *(inferido del nombre)* |
| `execute_void_request` | p_void_request_id uuid | void | sí | app | Ejecuta una solicitud aprobada: cancela tokens pendientes, marca la venta is_cancelled y crea void_event. |
| `factory_reset_non_demo` |  | jsonb | sí | app | *(inferido del nombre)* POR CONFIRMAR |
| `fill_stock_alerts_venue_id` |  | trigger | no | trigger | *(inferido del nombre)* POR CONFIRMAR |
| `force_close_jornada` | p_jornada_id uuid, p_reason text | jsonb | sí | app | Cierre forzado (admin/gerencia): motivo ≥ 30 caracteres, crea gasto de ajuste de caja, marca requires_review. |
| `generate_jornada_financial_summaries` | p_jornada_id uuid, p_closed_by uuid | void | sí | otra función SQL | Calcula y guarda jornada_financial_summary. |
| `generate_pickup_token` | p_sale_id uuid | jsonb | sí | — | Generador de código/número *(inferido del nombre)* |
| `generate_product_code` |  | text | sí | app | Generador de código/número *(inferido del nombre)* |
| `generate_qr_token` |  | text | sí | otra función SQL | Generador de código/número *(inferido del nombre)* |
| `generate_sale_number` | p_pos_prefix text | text | sí | app | Número de venta: PREFIJO-AAMMDD-secuencia de 6 dígitos (secuencia global sale_number_seq). |
| `generate_ticket_number` |  | text | no | otra función SQL | Número de entrada: T-AAMMDD-HHMMSS-4 caracteres aleatorios. |
| `get_active_jornada` |  | uuid | sí | app, función del servidor, otra función SQL | Devuelve la jornada activa. |
| `get_active_jornada_for_venue` | p_venue_id uuid | uuid | sí | — | Consulta *(inferido del nombre)* |
| `get_berlin_venue_id` |  | uuid | no | — | Consulta *(inferido del nombre)* |
| `get_cost_of_sales_by_date_range` | p_from_date date, p_to_date date | TABLE(total_cost numeric, items_count bi… | sí | — | Calculate cost of sales for a date range based on actual stock consumption |
| `get_cost_of_sales_by_jornada` | p_jornada_id uuid | TABLE(total_cost numeric, items_count bi… | sí | — | Calculate cost of sales for a specific jornada based on actual stock consumption |
| `get_cost_of_sales_by_product` | p_jornada_id uuid, p_from_date date, p_to_date date | TABLE(product_id uuid, product_name text… | sí | — | Get cost of sales breakdown by product for analysis |
| `get_effective_flags` | p_venue_id uuid | TABLE(flag_key text, flag_name text, des… | sí | app | Banderas efectivas del local (maestro + override). |
| `get_expiring_lots` | p_venue_id uuid, p_days_ahead integer | TABLE(lot_id uuid, product_id uuid, prod… | sí | — | Consulta *(inferido del nombre)* |
| `get_jornadas_stats_bulk` | p_jornada_ids uuid[] | TABLE(jornada_id uuid, total_ventas nume… | sí | app | Totales por jornada para el historial (evita una consulta por jornada). |
| `get_lock_status` | p_rut_code text, p_venue_id uuid | TABLE(failed_count integer, minutes_rema… | sí | app | Cuenta fallos con motivo invalid_pin en los últimos 10 min posteriores al último éxito; bloqueado si ≥ 8. |
| `get_locked_workers` |  | TABLE(worker_id uuid, full_name text, ru… | sí | app | Lista de cuentas bloqueadas para el panel. |
| `get_monthly_jornadas_summary` | p_year integer, p_month integer | TABLE(jornada_id uuid, numero_jornada in… | sí | app | Resumen mensual de jornadas para Análisis. |
| `get_open_jornada` |  | jsonb | sí | — | Consulta *(inferido del nombre)* |
| `get_qz_secret` | secret_name text | text | sí | — | Lee la clave de firma de QZ Tray (impresión antigua). |
| `get_realtime_inventory_snapshot` | p_venue_id uuid | TABLE(product_id uuid, product_name text… | sí | — | Consulta *(inferido del nombre)* |
| `get_shift_consumed_products` | p_jornada_id uuid, p_location_id uuid | TABLE(product_id uuid, product_name text… | sí | — | Consulta *(inferido del nombre)* |
| `get_sidebar_config` | p_venue_id uuid, p_role text | jsonb | sí | app | Configuración del menú lateral. |
| `get_user_venue_id` |  | uuid | sí | otra función SQL | Local del usuario autenticado (profiles.venue_id). Base de las políticas por local. |
| `get_venue_flags` | p_venue_id uuid | TABLE(flag_key text, flag_name text, des… | sí | app | Consulta *(inferido del nombre)* |
| `get_worker_by_rut` | p_rut_code text, p_venue_id uuid | TABLE(id uuid, email text, full_name tex… | sí | app | Busca al trabajador por RUT y devuelve su correo interno y estado; usada antes de iniciar sesión. |
| `get_worker_roles` | p_worker_id uuid | app_role[] | sí | — | Consulta *(inferido del nombre)* |
| `handle_new_user` |  | trigger | sí | trigger | Trigger en auth.users: crea la fila en profiles. |
| `has_role` | _user_id uuid, _role app_role | boolean | sí | otra función SQL | Devuelve si el usuario tiene el rol; busca en user_roles O worker_roles. Base de casi todas las políticas. |
| `initialize_warehouse_stock` |  | void | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `inspect_jornada_payment_methods` | p_jornada_id uuid | jsonb | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `is_account_locked` | p_rut_code text, p_venue_id uuid | boolean | sí | — | Versión anterior del chequeo de bloqueo. |
| `is_feature_enabled` | flag_key text | boolean | sí | — | Consulta booleana *(inferido del nombre)* |
| `is_inventory_frozen` | p_venue_id uuid | boolean | sí | otra función SQL | Consulta booleana *(inferido del nombre)* |
| `is_product_sellable` | p_product_id uuid | boolean | sí | — | Verifica si un producto puede venderse (costo >= $1 y activo) |
| `issue_coatcheck_ticket` | _venue_id uuid, _jornada_id uuid, _garment_count integer, _unit_price integer, _payment_method text, _note tex… | coatcheck_tickets | sí | — | Versión anterior (precio único por prenda). |
| `issue_coatcheck_ticket_v2` | _venue_id uuid, _jornada_id uuid, _item_type text, _garment_count integer, _unit_price integer, _payment_metho… | coatcheck_tickets | sí | app | Emite comprobante de Guardarropía con número = máximo de la jornada + 1; monto = precio × cantidad. |
| `list_bar_workers` | p_venue_id uuid | TABLE(id uuid, full_name text, role text… | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `log_admin_action` | p_action text, p_target_worker_id uuid, p_details jsonb | uuid | sí | app | Inserta en admin_audit_logs. |
| `log_audit_event` | p_action text, p_status text, p_metadata jsonb, p_venue_id uuid, p_user_id uuid | uuid | sí | — | Registro de auditoría *(inferido del nombre)* |
| `log_purchase_audit` | p_document_id uuid, p_action text, p_previous_state jsonb, p_new_state jsonb | uuid | sí | otra función SQL | Registro de auditoría *(inferido del nombre)* |
| `migrate_stock_to_lots` |  | jsonb | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `normalize_invoice_text` | input_text text | text | no | — | Normaliza texto de factura para comparar. |
| `open_jornada_manual` | p_cash_amounts jsonb, p_nombre text | jsonb | sí | app | Abre jornada: valida usuario y local, bloquea si hay conteos ciegos pendientes o ya hay una activa, numera, guarda efectivo inicial por POS y audita. |
| `record_login_attempt` | p_rut_code text, p_venue_id uuid, p_success boolean, p_ip_address text, p_user_agent text, p_failure_reason te… | void | sí | app | Inserta un intento de login (éxito/fallo y motivo). Existen 2 sobrecargas (5 y 6 parámetros). |
| `record_login_attempt` | p_rut_code text, p_venue_id uuid, p_success boolean, p_ip_address text, p_user_agent text | void | sí | app | Inserta un intento de login (éxito/fallo y motivo). Existen 2 sobrecargas (5 y 6 parámetros). |
| `redeem_courtesy_qr` | p_code text, p_jornada_id uuid, p_pos_source text | jsonb | sí | — | Canje de cortesía por QR (legado). |
| `redeem_courtesy_qr` | p_code text, p_jornada_id uuid | jsonb | sí | — | Canje de cortesía por QR (legado). |
| `redeem_pickup_token` | p_token text, p_bartender_bar_id uuid, p_mixer_overrides jsonb, p_delivered_by_worker_id uuid | jsonb | sí | — | Canje de QR en barra (legado). |
| `register_reprint` | _venue_id uuid, _source text, _ref_key text, _jornada_id uuid, _pos_id uuid, _payload jsonb | uuid | sí | app | Autoriza y registra una reimpresión: máximo 1 por comprobante salvo admin/gerencia; usa bloqueo de transacción por comprobante. |
| `reject_emergency_request` | p_request_id uuid, p_review_notes text | jsonb | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `request_sale_void` | p_sale_id uuid, p_reason text, p_notes text | uuid | sí | app | Crea solicitud de anulación; rechaza si ya hay una pendiente/aprobada; clasifica según estado de tokens. |
| `reset_demo_data` |  | jsonb | sí | app | Reinicio de datos *(inferido del nombre)* |
| `reset_venue_data` | p_venue_id uuid, p_keep_user_ids uuid[] | jsonb | sí | app | Reinicio de datos *(inferido del nombre)* |
| `reset_venue_flags` | p_venue_id uuid | void | sí | app | Reinicio de datos *(inferido del nombre)* |
| `review_void_request` | p_request_id uuid, p_action text, p_review_notes text, p_execution_mode text | void | sí | app | Aprueba o rechaza una solicitud pendiente. No valida rol dentro de la función. |
| `safe_log_pickup_redemption` | p_pickup_token_id uuid, p_sale_id uuid, p_bartender_id uuid, p_pos_id text, p_result text, p_metadata jsonb | void | sí | — | Safe helper to log redemptions from external callers. venue_id always sourced from pickup_tokens table. |
| `save_learning_mappings_batch` | p_venue_id uuid, p_rows jsonb | jsonb | sí | — | Guarda en lote vínculos aprendidos del lector de facturas. |
| `seed_demo_data` |  | jsonb | sí | app, función del servidor | Carga de datos demo *(inferido del nombre)* |
| `set_inventory_freeze_mode` | p_enabled boolean, p_venue_id uuid | void | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `set_pos_terminal_venue_id` |  | trigger | sí | trigger | Trigger: completa venue_id del POS con el local del usuario. |
| `set_venue_flag` | p_venue_id uuid, p_flag_key text, p_enabled boolean | void | sí | app | Cambia una bandera del local. |
| `set_worker_pin` | p_worker_id uuid, p_new_pin text | void | sí | — | Cambio de PIN antiguo (reemplazado por la función del servidor reset-worker-pin). |
| `start_jornada_with_cash` | p_jornada_id uuid, p_cash_amounts jsonb | jsonb | sí | — | Apertura antigua con efectivo. |
| `start_worker_session` | p_venue_id uuid, p_location_id uuid, p_worker_id uuid, p_module text | active_worker_sessions | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `stock_movements_ensure_venue_id` |  | trigger | sí | trigger | *(inferido del nombre)* POR CONFIRMAR |
| `submit_blind_shift_count` | p_jornada_id uuid, p_location_id uuid, p_lines jsonb, p_threshold_pct numeric | jsonb | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `sync_stock_balance_from_lots` |  | trigger | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `tg_dispatch_jornada_closed_email` |  | trigger | sí | trigger | Trigger en jornadas: al pasar a cerrada dispara el correo una sola vez. |
| `tg_set_updated_at` |  | trigger | no | trigger | Trigger utilitario *(inferido del nombre)* |
| `transfer_stock` | p_from_location_id uuid, p_to_location_id uuid, p_items jsonb, p_jornada_id uuid, p_notes text | jsonb | sí | — | Transferencia de stock *(inferido del nombre)* |
| `transfer_stock_fefo` | p_product_id uuid, p_from_location_id uuid, p_to_location_id uuid, p_quantity numeric, p_transferred_by uuid, … | jsonb | sí | — | Transferencia de stock *(inferido del nombre)* |
| `unlock_worker_account` | p_rut_code text | jsonb | sí | app | Desbloquea una cuenta (admin). |
| `update_feature_flags_updated_at` |  | trigger | no | trigger | Trigger de fecha de actualización *(inferido del nombre)* |
| `update_open_bottles_updated_at` |  | trigger | no | trigger | Trigger de fecha de actualización *(inferido del nombre)* |
| `update_passline_session_updated_at` |  | trigger | no | trigger | Trigger de fecha de actualización *(inferido del nombre)* |
| `update_purchase_item_status` | p_item_id uuid, p_status text, p_product_id uuid, p_classification text | void | sí | — | Trigger de fecha de actualización *(inferido del nombre)* |
| `update_stock_on_movement` |  | trigger | sí | trigger | Trigger de fecha de actualización *(inferido del nombre)* |
| `update_supplier_alias_updated_at` |  | trigger | no | trigger | Trigger de fecha de actualización *(inferido del nombre)* |
| `update_updated_at_column` |  | trigger | no | trigger | Trigger de fecha de actualización *(inferido del nombre)* |
| `upsert_stock_balance` | p_venue_id uuid, p_product_id uuid, p_location_id uuid, p_delta numeric, p_set_absolute boolean | void | sí | otra función SQL | *(inferido del nombre)* POR CONFIRMAR |
| `validate_bar_pin` | p_pin text, p_jornada_id uuid, p_location_id uuid | TABLE(worker_id uuid, worker_name text) | sí | — | *(inferido del nombre)* POR CONFIRMAR |
| `validate_cocktail_cost` | p_cocktail_id uuid | TABLE(is_valid boolean, missing_ingredie… | sí | otra función SQL | Validación de costo de receta. |
| `validate_product_cost` |  | trigger | no | trigger | Trigger: costo mínimo del insumo. |


### 5.5 Triggers

| Tabla | Trigger | Función | Momento | Qué hace |
|---|---|---|---|---|
| `auth.users` | `on_auth_user_created` | `handle_new_user` | AFTER INSERT | Crea el perfil |
| `jornadas` | `enforce_single_open_jornada` | `check_single_open_jornada` | BEFORE INSERT/UPDATE | Una sola jornada activa por local |
| `jornadas` | `trg_dispatch_jornada_closed_email` | `tg_dispatch_jornada_closed_email` | AFTER UPDATE | Correo de cierre, una sola vez |
| `sales` | `check_jornada_closed_sales` | `check_jornada_not_closed` | BEFORE INSERT | No vender en jornada cerrada |
| `ticket_sales` | `check_jornada_closed_ticket_sales` | `check_jornada_not_closed` | BEFORE INSERT | Ídem |
| `expenses` | `check_jornada_closed_expenses` | `check_jornada_not_closed` | BEFORE INSERT | Ídem |
| `gross_income_entries` | `check_jornada_closed_gross_income` | `check_jornada_not_closed` | BEFORE INSERT | Ídem |
| `stock_movements` | `check_jornada_closed_stock_movements` | `check_jornada_not_closed` | BEFORE INSERT | Ídem (legado) |
| `sales` | `on_sale_cancelled` | `cancel_sale_stock` | AFTER UPDATE | Devuelve stock al cancelar (legado) |
| `pos_terminals` | `enforce_pos_bar_location` | `check_pos_location_type` | BEFORE INSERT/UPDATE | POS de alcohol requiere ubicación tipo barra |
| `pos_terminals` | `set_pos_terminal_venue_id` | `set_pos_terminal_venue_id` | BEFORE INSERT | Completa el local |
| `products` | `enforce_product_cost` | `validate_product_cost` | BEFORE INSERT/UPDATE | Costo mínimo |
| `products` | `trigger_check_low_stock` | `check_low_stock` | AFTER UPDATE | Alerta de stock (legado) |
| `stock_movements` | `trigger_update_stock`, `trg_stock_movements_ensure_venue_id` | `update_stock_on_movement`, `stock_movements_ensure_venue_id` | INSERT | Inventario (legado) |
| `stock_alerts` | `trg_fill_stock_alerts_venue_id` | `fill_stock_alerts_venue_id` | BEFORE INSERT | Inventario (legado) |
| varias | `update_*_updated_at` | `update_updated_at_column` y similares | BEFORE UPDATE | Mantiene `updated_at` |

No hay trigger de jornada cerrada sobre `coatcheck_tickets` ni `courtesy_qr`.

**Tarea programada (pg_cron)**: `weekly-purchasing-report`, lunes 13:00 UTC → función `send-purchasing-report`. No se pudo listar `cron.job` con el usuario de lectura; la existencia actual de la tarea está **POR CONFIRMAR** (tomado de la migración).

### 5.6 Funciones del servidor (Edge Functions, Deno)

| Función | Verifica sesión | Qué hace | Variables (solo nombres) | Estado |
|---|:-:|---|---|---|
| `create-worker-user` | en código | Crea trabajador: usuario de Auth con correo interno, perfil y roles | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | En uso |
| `reset-worker-pin` | en código | Cambia el PIN validando admin y local | ídem | En uso |
| `extract-invoice` | en código | Lee la factura con IA (`google/gemini-2.5-pro` vía pasarela; respaldo directo a `gemini-2.0-flash`) | `LOVABLE_API_KEY`, `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | En uso |
| `parse-invoice` | JWT | Lector anterior, más complejo (574 líneas) | ídem | Reemplazado |
| `match-products` | — | Sugiere insumo para una línea usando IA | `LOVABLE_API_KEY` | POR CONFIRMAR |
| `issue-document` | JWT | Emite boleta/factura. Solo el proveedor `mock` está implementado; `bsale`, `nubox`, `sii` devuelven "not implemented" | `BSALE_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Simulado |
| `send-jornada-summary` | JWT | Envía el correo de cierre con plantilla `jornada-closed-summary`, idempotente | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | En uso |
| `send-purchasing-report` | JWT | Correo semanal de compras | ídem | En uso |
| `handle-email-events` | firma | Recibe rebotes, quejas y bajas; alimenta `suppressed_emails` | `LOVABLE_API_KEY`, ídem | En uso |
| `auth-email-hook` | firma | Plantillas de correos de acceso | `LOVABLE_API_KEY`, `LOVABLE_SEND_URL` | En uso (plataforma) |
| `preview-transactional-email` | clave | Vista previa de plantillas | `LOVABLE_API_KEY` | Plataforma |
| `mcp` | OAuth | Servidor MCP autogenerado con 3 herramientas de lectura: `get_active_jornada`, `list_jornadas`, `get_jornada_sales_summary` | — | Opcional |
| `check-feature-flag` | — | Consulta una bandera | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Legado |
| `send-financial-summary` | — | Correo financiero antiguo | `RESEND_API_KEY`, ídem | Legado |
| `predict-consumption` | — | Predicción de consumo con IA | `LOVABLE_API_KEY`, ídem | Legado |
| `qz-certificate`, `qz-sign` | — | Firma para QZ Tray (impresión antigua) | ídem | Legado |
| `manage-jornadas` | — | Marcada DEPRECATED en el propio código | — | Abandonada |
| `setup-demo-users` | — | Crea usuarios demo | ídem | Legado; riesgo si queda expuesta |

Variables del frontend: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`.

---

## 6. REGLAS DE NEGOCIO

### 6.1 Cálculos

| Regla | Detalle | Dónde |
|---|---|---|
| Moneda | Pesos chilenos, enteros. Todo cálculo se redondea con `Math.round()` | `src/lib/currency.ts` |
| Total venta alcohol | Σ (precio de carta + Σ agregados) × cantidad. **Calculado en el navegador** | `Sales.tsx` |
| Total venta entradas | Σ precio del tipo × cantidad. **Calculado en el servidor** | `create_ticket_sale_with_covers` |
| Total guardarropía | precio unitario × cantidad. El precio lo envía el navegador | `issue_coatcheck_ticket_v2` |
| Precios | Se muestran y cobran **con IVA incluido** | — |
| IVA en la venta | No se calcula al vender: `net_amount`, `iva_debit_amount` quedan vacíos (solo 4 ventas los tienen). `vat_rate` tiene valor por defecto en todas | `sales` |
| IVA en compras | El lector trabaja con valores netos; el reporte de compras usa factor 1,19 | `send-purchasing-report` |
| Impuestos específicos (ILA/IABA) | Columnas y tabla existen (`specific_tax_categories`), el lector simple no los usa | POR CONFIRMAR |
| Descuentos | No existen | — |
| Propinas | No existen | — |
| Comisión | El README menciona "comisión STOCKIA 2,5%"; se quitó de correos y no se encontró cálculo activo | POR CONFIRMAR |
| Efectivo esperado por POS | inicial + ventas efectivo alcohol + ventas efectivo entradas − gastos efectivo | `close_jornada_manual` |
| Diferencia de caja | contado − esperado | ídem |
| Consumo teórico de insumos | Σ (cantidad vendida × cantidad del insumo en la receta) + cortesías. Unidad: ml si el insumo tiene `capacity_ml > 0`, si no su unidad | `dispatch_jornada_closed_email`, reportes |
| Valor de cortesías | cantidad × precio **actual** de carta; sin precio = $0 | `courtesy-jornada-pdf.ts` |
| Botella vs unitario | `capacity_ml > 0` = botella | `src/lib/product-type.ts` |

### 6.2 Validaciones y restricciones

| Regla | Dónde se aplica |
|---|---|
| Una sola jornada activa por local | Trigger + función |
| Sin jornada activa no se vende (cajeros redirigidos a `/no-jornada`) | Cliente + `create_ticket_sale_with_covers` |
| No se registran ventas en una jornada cerrada | Trigger (alcohol, entradas) |
| No abrir jornada con conteos ciegos pendientes | `open_jornada_manual` |
| Cierre forzado: solo admin/gerencia, motivo ≥ 30 caracteres | Función |
| Bloqueo de acceso: 8 PIN incorrectos en 10 minutos | `get_lock_status` |
| PIN mínimo 6 caracteres | Cliente + función del servidor |
| Solo admin crea trabajadores y cambia PIN, y solo de su local | Funciones del servidor |
| Medio de pago obligatorio en Entradas | Cliente |
| No cobrar entradas con covers sin elegir | Cliente |
| Tipo de entrada debe estar activo y ser del local | Servidor |
| Guardarropía: cantidad ≥ 1, tipo mochila o prenda | Servidor |
| Cortesía "Socio" exige nombre | Cliente |
| Cortesías: solo admin | Ruta |
| Reimpresión: 1 por comprobante para cajeros; admin/gerencia sin límite | `register_reprint` |
| Reimpresión se autoriza en servidor **antes** de imprimir | Cliente |
| Una sola solicitud de anulación abierta por venta | `request_sale_void` |
| Insumo debe existir en catálogo antes de vincularlo a una factura | Cliente |
| Costo mínimo de insumo | Trigger |
| POS de alcohol debe tener ubicación tipo barra | Trigger |
| Cover y cortesía muestran jornada y "Válido solo esta jornada" (regla solo impresa, no hay validación) | Impresión |
| Stock | **No se valida ni descuenta** al vender | — |
| Fechas y cortes de día | Zona `America/Santiago` | Cliente |
| Lecturas grandes | La API entrega máximo 1.000 filas; los reportes paginan con `fetchAllRows` / `fetchAllByIds` | `src/lib/supabase-batch.ts` |

### 6.3 Reglas de impresión

1. Imprimir **inmediatamente** después de guardar la venta, antes de cualquier otra llamada de red (boleta, auditoría). En tablets, si pasa tiempo desde el toque, Chrome bloquea el salto a RawBT.
2. Tablet: toda impresión va por RawBT. PC: un trabajo por venta en un iframe, en cola, sin superponer diálogos.
3. Alcohol en tablet: cover + comprobante del vendedor en un solo envío con dos cortes.
4. Entradas: PC imprime entrada + covers; tablet solo covers.
5. Guardarropía: un comprobante, solo para el trabajador.
6. Si el envío falla, queda un aviso por comprobante con reintento manual; nunca se repite el cobro.
7. Toda impresión se registra en `print_jobs`.
8. El sistema no afirma que salió papel: solo que el envío se abrió.

---

## 7. REPORTES Y MÉTRICAS

### 7.1 En pantalla

| Reporte | Dónde | Datos y cálculo |
|---|---|---|
| Dashboard de jornada activa | `AdminOverview`, `JornadaKPIPanel` | Venta total, transacciones, efectivo vs tarjeta, y pestañas por hora, por POS, por vendedor y top productos. Fuente: `sales` + `ticket_sales` de la jornada, excluyendo canceladas (`src/lib/jornada-reporting.ts`) |
| Historial de jornadas | `JornadaManagement`, `JornadaHistoryTable`, `JornadaDetailDrawer` | Totales por jornada (`get_jornadas_stats_bulk`), arqueo por POS, bitácora |
| Reportes por jornada | `ReportsPanel` | Lista con búsqueda y filtros; totales por jornada; menú de descargas |
| Análisis | `AnalyticsPanel` | Distribución de medios de pago, ingreso por punto de venta, top productos vendidos, costo de cortesías, ventas de entradas, "Mermas por comparación" (**POR CONFIRMAR**: depende de datos de inventario) |
| Resultados de caja | Botón en cada caja | Ventas de esa caja en la jornada por medio de pago |

### 7.2 Descargas

| Archivo | Formato | Contenido | Código |
|---|---|---|---|
| Resumen de cajas | Térmico 80 mm | Por POS: ventas, medios de pago, productos | `printing/pos-sales-report.ts` |
| Productos vendidos | PDF | Cantidad por producto en la jornada | `reporting/product-sales-pdf.ts` |
| Cortesías | PDF | Cada cortesía con valor, y suma por motivo | `reporting/courtesy-jornada-pdf.ts` |
| Ventas | CSV | Detalle de ventas de la jornada | `ReportsPanel.tsx` |
| Cierre | CSV | Datos del cierre | `JornadaManagement.tsx` |
| Resumen de cajero | Térmico / PDF | Totales de la caja + nombre, fecha y firma | `reporting/jornada-cashier-report.ts` |
| Resumen de Guardarropía | Térmico / PDF | Efectivo, tarjeta, total, mochilas, prendas, rango de números, firma | ídem |
| Gasto de insumos | — | Consumo teórico por insumo | `IngredientUsageReportButton.tsx` |
| Excel mensual | XLSX | Resumen del mes | `reporting/monthly-excel-export.ts` — **sin uso** (no importado) |

Todos los PDF usan una plantilla común (`reporting/pdf-template.ts`): encabezado, indicadores, tablas y bloque de firma.

### 7.3 Análisis de compras (`InvoiceAnalytics`)

| Pestaña | Contenido |
|---|---|
| Semanal | Comprado (neto) vs vendido (neto) por semana ISO |
| Precios | Evolución del costo unitario neto por insumo |
| Consumo | Venta vs compra teórica según recetas |
| Top | Top por gasto y top por variación de precio |
| Facturas | Listado de facturas importadas |

### 7.4 Correos

| Correo | Cuándo | Contenido |
|---|---|---|
| Cierre de jornada | Al cerrar (trigger) y reenvío manual | Logo, totales por medio de pago, desglose por POS (alcohol y entradas), productos vendidos, consumo teórico de insumos, cortesías por emisor, guardarropía. Un envío por destinatario con clave `jornada-<id>-<correo>` |
| Reporte de compras | Semanal y manual | Compras de la semana y comparación |

---

## 8. INTEGRACIONES

### 8.1 Impresoras

| Equipo | Método | Detalle |
|---|---|---|
| Tablet Android + impresora Bluetooth "SD-…" | App **RawBT** | Se arma el ticket en ESC/POS, se codifica en base64 y se abre `intent:base64,<datos>#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;`. Se considera enviado solo si la página se oculta (`pagehide`/`visibilitychange`) en ~2 s. Código: `src/lib/printing/rawbt.ts` |
| PC + térmica USB 80 mm (Rongta) | Impresión del navegador | Un documento HTML por venta en un iframe oculto; cola serializada; se mantiene hasta `afterprint`. Código: `src/lib/printing/browser-print.ts`. Opción de 58 mm |
| QZ Tray | — | Integración antigua (`qz.ts` conserva el nombre, `qz-tray.ts`, funciones `qz-sign`/`qz-certificate`). Sin uso |

Seguimiento: `src/lib/printing/print-tracker.ts` (`trackedPrint`, cola de avisos, `registerReprint`). Sin variables de entorno.

### 8.2 Pagos

**No hay integración de pagos.** La tarjeta se cobra en un terminal externo y el cajero marca "Tarjeta". Se conversó integrar un pinpad (Getnet / Transbank) para un tótem, sin desarrollo.

### 8.3 Correo

Envío administrado por la plataforma Lovable (plantillas en `supabase/functions/_shared/transactional-email-templates`). Tablas: `email_send_log`, `email_send_state`, `suppressed_emails`, `email_unsubscribe_tokens`. Variables: `LOVABLE_API_KEY`, `LOVABLE_SEND_URL`. La función antigua usa `RESEND_API_KEY`. Fuera de Lovable hay que reemplazar el proveedor.

La función SQL `dispatch_jornada_closed_email` llama a la función del servidor por HTTP con `pg_net`, leyendo la URL del proyecto y la clave de servicio desde configuración/bóveda/`app_secrets`; como último recurso tiene la URL del proyecto escrita en el código.

### 8.4 Boletas / SII

Función `issue-document` con proveedor configurable. **Solo existe el proveedor simulado (`mock`)**; Bsale, Nubox y SII no están implementados. Configuración actual: `mock`, modo `hybrid`. Tabla `sales_documents`: 0 filas. Es decir, **no se emiten boletas reales**. Variable prevista: `BSALE_API_KEY`.

### 8.5 Inteligencia artificial

Lectura de facturas: modelo `google/gemini-2.5-pro` a través de la pasarela de IA de Lovable (`LOVABLE_API_KEY`), con respaldo directo a Gemini (`GEMINI_API_KEY`). El identificador escrito en el código está retirado en la pasarela, que hoy responde con un modelo de reemplazo (ver 10.1, n.º 18).

### 8.6 Otras

| Integración | Estado |
|---|---|
| Servidor MCP para agentes (lectura de jornadas) | Opcional; depende de `@lovable.dev/mcp-js` |
| PWA instalable (horizontal, actualización automática; no guarda en caché acceso ni funciones) | En uso |
| Passline (auditoría de tótems/covers) | Legado sin pantalla |
| Excel (`xlsx`) para importar carta e insumos | En uso parcial |

---

## 9. INVENTARIO DE FUNCIONES

Criterio de la columna "¿En uso?": **En uso** = con ruta o enlace, importado y con datos recientes. **Parcial** = accesible pero con poco o ningún dato. **Abandonada** = sin ruta/enlace, no importada, o tablas sin movimiento. **POR CONFIRMAR** = accesible pero sin evidencia suficiente.

### 9.1 Funcionalidades

| Función | Descripción | Pantalla / archivo | ¿En uso? | Evidencia |
|---|---|---|---|---|
| Login RUT + PIN | Acceso con bloqueo por intentos | `pages/Auth.tsx`, `lib/auth-flow.ts` | En uso | 1.857 accesos, 1.398 intentos |
| Selección de modo | Elegir Administración / Alcohol / Entradas / Guardarropía | `pages/Auth.tsx` | En uso | — |
| Bloqueo sin jornada | Cajeros no entran sin jornada | `ProtectedRoute.tsx`, `NoJornada.tsx` | En uso | — |
| Login de desarrollo | Correo + contraseña | `pages/DevAuth.tsx` | Abandonada | Sin enlace |
| PIN de administrador en panel | Diálogo de verificación | `WorkerPinDialog.tsx` | Abandonada | `isVerified` parte en verdadero; nunca se muestra |
| Abrir jornada con efectivo inicial | — | `JornadaCashOpeningDialog.tsx` | En uso | 1.030 aperturas |
| Cerrar jornada con arqueo | — | `CashReconciliationDialog.tsx` | En uso | 216 arqueos |
| Cierre forzado | Con motivo y ajuste | `JornadaManagement.tsx` | Parcial | POR CONFIRMAR frecuencia |
| Historial y detalle de jornada | — | `jornada/JornadaHistoryTable.tsx`, `JornadaDetailDrawer.tsx` | En uso | — |
| Conteos ciegos de cierre | Conteo por cajero que aprueba el admin | `BlindShiftCountsPanel.tsx` | Abandonada | No importado; 0 filas; pero aún bloquea la apertura en SQL |
| Gastos de jornada | Declarar gastos | `ExpenseDeclaration.tsx` | Abandonada | 0 filas; solo en `Index.tsx` sin ruta |
| Caja Alcohol | Venta con carrito | `pages/Sales.tsx`, `components/sales/*` | En uso | 36.659 ventas |
| Agregados (add-ons) | Modificadores de precio | `AddonSelector.tsx`, `AddonsManagement.tsx` | Parcial | 7 relaciones; 0 agregados vendidos |
| Carrito persistente | — | `hooks/usePersistedCart.ts` | En uso | — |
| Cortesía dentro de la venta | Ítems a $0 en el carrito | `Sales.tsx` (`isCourtesy`) | Abandonada | Nada lo activa; 0 ventas `courtesy` |
| Solicitud de reposición desde POS | — | `ReplenishmentRequestDialog.tsx` | POR CONFIRMAR | Importado en Sales; 1 fila |
| Ventas recientes y reimpresión | — | `Sales.tsx` | En uso | — |
| Panel de ventas recientes (componente) | — | `sales/RecentSalesPanel.tsx` | Abandonada | No importado |
| Panel de impresión | Estado de impresora | `sales/PrintingPanel.tsx` | POR CONFIRMAR | Importado |
| Caja Entradas | Venta con covers multi-opción | `pages/Tickets.tsx` | En uso | 12.614 ventas |
| Tipos de entrada | Alta, precio, cover, opciones | `TicketTypesManagement.tsx` | En uso | 25 tipos, 131 opciones |
| Historial de entradas (diálogo) | — | `tickets/TicketHistoryDialog.tsx` | Abandonada | No importado |
| Guardarropía | Cobro e impresión | `pages/Guardarropia.tsx` | En uso | 2.735 comprobantes |
| Precios de guardarropía | — | `settings/CoatcheckSettingsCard.tsx` | En uso | — |
| Retiro de guardarropía | Marcar retirado | columnas `retrieved_*` | Abandonada | Eliminado de la interfaz |
| Tablet de cortesías | Emisión e impresión | `pages/Cortesias.tsx` | En uso | 826 cortesías |
| Cortesías desde el panel | Vista heredada del QR | `pages/CourtesyQR.tsx`, `CourtesyQRSimple.tsx` | POR CONFIRMAR | Con enlace; posible duplicado |
| Anulación de ventas | Solicitar, revisar, ejecutar | `VoidRequestDialog.tsx`, `VoidRequestsPanel.tsx` | Parcial | 4 solicitudes, ninguna ejecutada |
| Impresión RawBT | — | `lib/printing/rawbt.ts`, `alcohol-rawbt.ts` | En uso | 6.000+ envíos |
| Impresión PC | — | `lib/printing/browser-print.ts` | En uso | 2.560 trabajos |
| Aviso de impresión pendiente | — | `printing/PrintFallbackBanner.tsx` | En uso | — |
| Reimpresión única | — | `printing/ReprintButton.tsx`, `register_reprint` | En uso | 14 reimpresiones |
| Ayuda e impresión de prueba | — | `TabletHelpButton.tsx` | En uso | — |
| Ajustes de impresión | Impresora y ancho | `settings/PrintSettingsCard.tsx`, `SystemSettings.tsx` | POR CONFIRMAR | — |
| QZ Tray | Impresión firmada | `lib/qz-tray.ts`, `usePrintJob.ts` | Abandonada | No importado |
| Catálogo de insumos | — | `ProductsList.tsx`, `NewProductWizard.tsx` | En uso | 207 insumos |
| Carta y recetas | — | `CocktailsMenu.tsx`, `CategoryRecipeEditor.tsx` | En uso | 103 productos, 167 ingredientes |
| Importar carta desde Excel | — | `MenuImportDialog.tsx` | POR CONFIRMAR | — |
| Importar stock desde Excel | — | `ExcelUpload.tsx`, `StockImportPreviewDialog.tsx`, `WeeklyCountImporter.tsx` | Abandonada | Inventario retirado |
| Productos pendientes de catálogo | — | `pages/PendingCatalog.tsx` | POR CONFIRMAR | — |
| Lector de facturas | Foto → IA → revisión | `proveedores/InvoiceCaptureDialog.tsx`, `extract-invoice` | Parcial | 9 facturas |
| Análisis de compras | 5 pestañas | `compras/InvoiceAnalytics.tsx` | Parcial | Pocas facturas |
| Proveedores (panel antiguo) | — | `ProveedoresPanel.tsx`, `pages/Proveedores.tsx` | Abandonada | Reemplazado |
| Dashboard en vivo | — | `AdminOverview.tsx`, `overview/JornadaKPIPanel.tsx` | En uso | — |
| Análisis mensual | — | `AnalyticsPanel.tsx` | En uso | — |
| Reportes por jornada | — | `ReportsPanel.tsx`, `reports/JornadaDownloadMenu.tsx` | En uso | — |
| Gasto de insumos | Consumo teórico | `IngredientUsageReportButton.tsx` | En uso | — |
| Excel mensual | — | `reporting/monthly-excel-export.ts` | Abandonada | No importado |
| Correo de cierre | — | `send-jornada-summary` | En uso | 558 envíos registrados |
| Correo de compras | — | `send-purchasing-report` | POR CONFIRMAR | — |
| Destinatarios de correo | — | `NotificationsManagement.tsx` | En uso | 1 destinatario |
| Trabajadores | Alta, roles, PIN, bloqueo | `WorkersManagementNew.tsx`, `workers/*` | En uso | 48 perfiles |
| Trabajadores (versión anterior) | — | `WorkersManagement.tsx` | POR CONFIRMAR | Posible duplicado |
| Actividad | Bitácora | `ActivityPanel.tsx` | En uso | — |
| Puntos de venta | — | `POSBarsManagement.tsx` | En uso | 13 cajas |
| Boleta electrónica | Emisión y reintentos | `lib/invoicing/*`, `pages/Documents.tsx`, `issue-document` | Abandonada / simulada | Proveedor `mock`; 0 documentos |
| Configuración de comprobantes | Modo de boleta | `settings/ReceiptSettingsCard.tsx` | Parcial | — |
| Ingresos brutos | — | `pages/Income.tsx` | POR CONFIRMAR | Se escribe en cada venta; pantalla sin enlace claro |
| Tokens y canjes QR | — | `pages/PickupTokens.tsx`, `PickupRedemptions.tsx` | Abandonada | Barra retirada; último uso histórico |
| Inventario completo | Stock, lotes, transferencias, mermas, botellas abiertas, reposición, conteos | tablas `stock_*`, `open_bottles`, `waste_requests`, etc. | Abandonada | Sin pantalla |
| Auditoría Passline | — | `PasslineAuditPanel.tsx` | Abandonada | No importado |
| Conciliación de canjes | — | `RedeemReconciliationPanel.tsx` | Abandonada | No importado |
| Predicciones de consumo | — | `PredictionsPanel.tsx`, `predict-consumption` | Abandonada | No importado |
| Estado de resultados / utilidad | — | `ProfitChart.tsx`, `operational_expenses` | Abandonada | No importado |
| Banderas de funcionalidad | 3 sistemas distintos | `FeatureFlagsAdmin.tsx`, `lib/flags.ts`, `hooks/useFeatureFlags.ts`, `FeatureGate.tsx` | Abandonada | No se usan para decidir nada visible; valores contradictorios |
| Modo demo | — | `DemoModeBanner.tsx`, `DemoWatermark.tsx`, `useDemoMode.ts`, `setup-demo-users` | Abandonada | Componentes no importados |
| Asistente de puesta en marcha | — | `OnboardingWizard.tsx` | Abandonada | No importado |
| Panel de desarrollador | Reinicios, exportación, auditoría de esquema | `components/developer/*` | Abandonada | Sin ruta |
| Monitoreo | Errores y eventos | `pages/SystemMonitoring.tsx` | POR CONFIRMAR | Sin enlace; tablas con datos |
| Depuración de productos | — | `pages/DebugProducts.tsx` | Abandonada | Sin enlace |
| Multi-local | `venues`, `user_venue_roles`, `VenueGuard` | varias | Abandonada | 3 locales en tabla, la app usa uno fijo |
| Servidor MCP | Lectura de jornadas para agentes | `lib/mcp/*` | POR CONFIRMAR | — |
| PWA | Instalable | `vite.config.ts` | En uso | — |
| Tótem de autoatención | — | — | No existe | Solo conversado |

### 9.2 Archivos que nadie importa

Detectados automáticamente (ningún otro archivo los importa). Son candidatos directos a descartar:

- `src/components/CajaPanelRediseno.tsx (412 líneas)`
- `src/components/DemoModeBanner.tsx (237 líneas)`
- `src/components/DemoWatermark.tsx (34 líneas)`
- `src/components/FeatureDisabled.tsx (42 líneas)`
- `src/components/FeatureGate.tsx (17 líneas)`
- `src/components/NavLink.tsx (28 líneas)`
- `src/components/OnboardingWizard.tsx (632 líneas)`
- `src/components/dashboard/AddOperationalExpenseDialog.tsx (169 líneas)`
- `src/components/dashboard/BlindShiftCountsPanel.tsx (342 líneas)`
- `src/components/dashboard/DashboardHeader.tsx (69 líneas)`
- `src/components/dashboard/DocumentsRetryPanel.tsx (286 líneas)`
- `src/components/dashboard/EditableBatchPreview.tsx (279 líneas)`
- `src/components/dashboard/EmergencyRequestsBanner.tsx (167 líneas)`
- `src/components/dashboard/InventoryOnboardingBanner.tsx (68 líneas)`
- `src/components/dashboard/InvoicingAlertsWidget.tsx (167 líneas)`
- `src/components/dashboard/JornadaStatus.tsx (280 líneas)`
- `src/components/dashboard/OutsideJornadaBanner.tsx (168 líneas)`
- `src/components/dashboard/PasslineAuditPanel.tsx (1014 líneas)`
- `src/components/dashboard/PaymentMethodStats.tsx (337 líneas)`
- `src/components/dashboard/PendingShiftCountsBanner.tsx (79 líneas)`
- `src/components/dashboard/PredictionsPanel.tsx (248 líneas)`
- `src/components/dashboard/ProfitChart.tsx (266 líneas)`
- `src/components/dashboard/RedeemReconciliationPanel.tsx (448 líneas)`
- `src/components/dashboard/ShiftCountDialog.tsx (298 líneas)`
- `src/components/dashboard/StockBreakdownPopover.tsx (84 líneas)`
- `src/components/dashboard/WeeklyCountImporter.tsx (712 líneas)`
- `src/components/dashboard/jornada/ActiveJornadaCard.tsx (164 líneas)`
- `src/components/dashboard/jornada/LiveJornadaStats.tsx (359 líneas)`
- `src/components/dashboard/overview/StockAlertsPanel.tsx (232 líneas)`
- `src/components/dashboard/overview/TopProductsChart.tsx (186 líneas)`
- `src/components/sales/RecentSalesPanel.tsx (214 líneas)`
- `src/components/tickets/TicketHistoryDialog.tsx (175 líneas)`
- `src/pages/DeveloperPanel.tsx (3 líneas)`
- `src/pages/Index.tsx (106 líneas)`
- `src/hooks/useFeatureFlags.ts (29 líneas)`
- `src/hooks/usePagination.ts (94 líneas)`
- `src/hooks/usePrintJob.ts (6 líneas)`
- `src/hooks/useStockAlertsLive.ts (48 líneas)`
- `src/lib/flags.ts (129 líneas)`
- `src/lib/qz-tray.ts (27 líneas)`
- `src/lib/reporting/monthly-excel-export.ts (106 líneas)`

### 9.3 Tablas y funciones SQL sin uso

Ver la columna "Estado" en 5.2 y la columna "Usada desde" en 5.4.

---

## 10. DEUDA Y PROBLEMAS CONOCIDOS

### 10.1 Riesgos funcionales y de seguridad

| # | Problema | Evidencia | Impacto |
|---|---|---|---|
| 1 | **La venta de alcohol no es atómica y se arma en el navegador.** Son 3 a 4 inserciones separadas; el total y los precios los calcula el cliente. | `Sales.tsx` | Venta a medias si falla un paso; precio manipulable. Entradas sí lo hace en servidor: conviene igualar. |
| 2 | **`gross_income_entries` se inserta antes de imprimir y aborta la venta si falla**, aunque la venta ya quedó guardada. | `Sales.tsx` | Venta cobrada sin papel; además retrasa el salto a RawBT, contradiciendo la regla de impresión. |
| 3 | **`review_void_request` no valida rol** dentro de la función (es `SECURITY DEFINER`). `execute_void_request` y `request_sale_void` tampoco. | Código SQL | Cualquier usuario autenticado podría aprobar y ejecutar una anulación llamando la función. |
| 4 | **Las anulaciones nunca se han completado**: 4 pendientes, 0 ejecutadas. No hay anulación de entradas ni de guardarropía. | Datos | Flujo sin probar en producción. |
| 5 | **Guardarropía: el precio lo envía el cliente** y el número se obtiene con máximo + 1 sin bloqueo. | `issue_coatcheck_ticket_v2` | Precio manipulable; posibles números repetidos con dos cajas simultáneas. |
| 6 | **`vendedor` puede entrar a `/tickets` pero la función exige `ticket_seller` o `admin`.** | Ruta vs función | Error al cobrar si no tiene ambos roles. |
| 7 | **Boleta electrónica simulada.** Solo proveedor `mock`; aun así cada venta en efectivo llama a la función y muestra advertencia si falla. | `issue-document`, 0 documentos | No hay cumplimiento tributario desde el sistema; llamada inútil en cada venta en efectivo. |
| 8 | **Cierre forzado calcula mal**: suma las ventas en efectivo de todo el local por cada POS y asume contado = 0. | `force_close_jornada` | Ajuste de caja inflado. |
| 9 | **Guardarropía no entra en el arqueo de efectivo.** | `close_jornada_manual` | El efectivo contado puede no coincidir. POR CONFIRMAR si es intencional. |
| 10 | **Apertura bloqueada por una función abandonada** (conteos ciegos), sin pantalla para resolverlos. | `open_jornada_manual` | Hoy no afecta (0 filas), pero es una trampa. |
| 11 | **Fechas en UTC en el servidor**: `open_jornada_manual` usa fecha y hora UTC; `generate_sale_number` y `force_close_jornada` también. El cierre normal sí usa hora de Chile. | Código SQL | Fecha de jornada y número de venta pueden corresponder al día siguiente. |
| 12 | **IVA no se calcula por venta** (`net_amount` vacío). | Datos | Reportes netos dependen de dividir por 1,19 en cada lugar. |
| 13 | **Cover sin validación**: "Válido solo esta jornada" es solo texto. | Diseño | Aceptado por el negocio. |
| 14 | **Funciones del servidor públicas**: `setup-demo-users`, `predict-consumption`, `check-feature-flag`, `qz-*`, `send-financial-summary`, `manage-jornadas` no exigen sesión en configuración. | `supabase/config.toml` | Revisar y eliminar. |
| 15 | **Protección de contraseñas filtradas desactivada** y PIN de 6 dígitos. | Decisión previa | Mitigado solo por el bloqueo de 8 intentos. |
| 16 | **URL del proyecto escrita en una función SQL** como respaldo. | `dispatch_jornada_closed_email` | Hay que cambiarla al replicar. |
| 17 | **Destinatario de correo escrito en código** en el reporte de compras. | `send-purchasing-report` | Mover a configuración. |
| 18 | **Modelo de IA retirado en el lector de facturas**: el código pide `google/gemini-2.5-pro`, que la pasarela ya retiró y atiende con un modelo de reemplazo. | `extract-invoice` | Funciona por sustitución; conviene fijar un modelo vigente al replicar. No se modificó. |

### 10.2 Inconsistencias y duplicados

- **Dos tablas de roles** (`user_roles` y `worker_roles`) con datos distintos; `has_role` consulta ambas.
- **Tres sistemas de banderas** (`feature_flags`, `feature_flags_master` + `venue_feature_flags`, `developer_feature_flags`) con valores contradictorios (p. ej. guardarropía y lector de facturas figuran apagados pero están en uso). Ninguno gobierna la interfaz actual.
- **Dos sobrecargas** de `record_login_attempt` y de `auto_redeem_sale_token`, `redeem_courtesy_qr`; dos versiones de `issue_coatcheck_ticket`.
- **Dos lectores de facturas** (`extract-invoice` y `parse-invoice`) y tres familias de tablas de compras (`purchase_imports*`, `purchase_documents`/`purchase_items`, `purchases`/`purchase_lines`).
- **Dos pantallas de cortesías** (tablet y panel) y **dos componentes de trabajadores**.
- **`payment_method`**: enum con 5 valores, la interfaz usa 2; Guardarropía lo guarda como texto.
- **Nombres engañosos**: `qz.ts` ya no usa QZ Tray; `courtesy_qr` ya no tiene QR; `proveedoresTable()` apunta a `purchases`.
- **`src/lib/db-tables.ts`** accede a tablas con `as any` porque no están en los tipos generados.
- **`drizzle/` y `drizzle.config.ts`** existen pero la app usa el cliente de Supabase. POR CONFIRMAR si se usan.
- **`docs/schema/`** es una foto de febrero de 2026 y **no** incluye las funciones; está desactualizada. La fuente real son las ~250 migraciones.
- **PIN**: el formulario de restablecimiento limita a 6 caracteres y el login acepta 128.
- **Pie de impresión y marca**: "STOCKIA" está escrito en varios archivos; hay una migración de marca a "Puntokiosk" pendiente.
- **3 locales** en `venues` aunque la app usa uno fijo.
- **Archivos grandes y frágiles**: `Sales.tsx` (1.222 líneas), `Tickets.tsx` (992), `Documents.tsx` (868), `PasslineAuditPanel.tsx` (1.014, sin uso).
- **Volumen muerto**: ver 9.2; además unas 55 funciones SQL sin llamadas y más de 40 tablas de inventario sin pantalla.

### 10.3 Pruebas

Solo hay pruebas automáticas para: flujo de acceso, política de PIN, conteo de covers, impresión (RawBT, navegador, seguimiento). No hay pruebas de venta, cierre ni reportes. La impresión física nunca se verificó automáticamente.

---

## 11. STACK ACTUAL

### 11.1 Tecnologías

| Capa | Tecnología |
|---|---|
| Lenguaje | TypeScript |
| Frontend | React 18, Vite 5 (SPA), `react-router-dom` 6 |
| Estilos | Tailwind CSS 3, shadcn/ui sobre Radix, `lucide-react`, `tailwindcss-animate` |
| Estado y datos | `@tanstack/react-query` 5, contexto propio de sesión |
| Backend | Supabase (Lovable Cloud): Postgres, Auth, Edge Functions (Deno), Storage, `pg_net`, `pg_cron` |
| Cliente de datos | `@supabase/supabase-js` 2 |
| Formularios | `react-hook-form`, `zod` |
| Gráficos | `recharts` |
| Documentos | `jspdf`, `jspdf-autotable`, `xlsx` |
| Impresión | ESC/POS propio + RawBT; iframe del navegador; `print-js` (heredado) |
| QR | `qrcode.react`, `html5-qrcode` (heredados, sin uso operativo) |
| PWA | `vite-plugin-pwa` |
| Notificaciones en pantalla | `sonner`, toasts de shadcn |
| Pruebas | Vitest |
| Agentes | `@lovable.dev/mcp-js` |
| Gestor de paquetes | bun (también hay `package-lock.json`) |

Diseño: tema oscuro; fondo `#0B0B0F`, tarjetas `#16161D`, principal `#00E676`; radio 0,5 rem; tipografía del sistema; controles grandes para uso táctil en horizontal. Tokens en `src/index.css` y `tailwind.config.ts`.

### 11.2 Estructura de carpetas

```text
/
├─ index.html, vite.config.ts, tailwind.config.ts, package.json
├─ AGENTS.md, README.md, EXPORTACION_DATOS.md, roadmap.md
├─ docs/
│  ├─ schema/                 Foto del esquema (feb-2026, sin funciones)
│  └─ ESPECIFICACION_POS.md   Este documento
├─ drizzle/                   Esquema Drizzle (uso POR CONFIRMAR)
├─ public/                    Íconos y favicon
├─ src/
│  ├─ App.tsx                 Rutas y proveedores
│  ├─ main.tsx, index.css
│  ├─ contexts/AppSessionContext.tsx   Sesión, roles, jornada activa
│  ├─ pages/                  Una página por ruta
│  ├─ components/
│  │  ├─ ui/                  shadcn/ui
│  │  ├─ dashboard/           Secciones del panel (+ compras, jornada, overview, reports, workers)
│  │  ├─ sales/               Piezas de la caja de alcohol
│  │  ├─ tickets/             Piezas de la caja de entradas
│  │  ├─ printing/            Aviso de respaldo y reimpresión
│  │  ├─ proveedores/         Captura de factura
│  │  ├─ settings/            Tarjetas de configuración
│  │  └─ developer/           Panel de desarrollador (sin ruta)
│  ├─ hooks/                  Rol, carrito, impresión automática, configuración
│  ├─ lib/
│  │  ├─ printing/            RawBT, navegador, seguimiento, formatos de ticket
│  │  ├─ reporting/           PDF, resumen de cajero, Excel
│  │  ├─ invoicing/           Emisión de boleta
│  │  ├─ mcp/                 Herramientas MCP
│  │  ├─ auth-flow.ts, venue.ts, currency.ts, supabase-batch.ts,
│  │  │  jornada-reporting.ts, ticket-cover-counts.ts, branding.ts, db-tables.ts
│  └─ integrations/supabase/  Cliente y tipos generados (no editar)
└─ supabase/
   ├─ config.toml
   ├─ migrations/             ~250 migraciones (fuente real del esquema)
   └─ functions/              Funciones del servidor + _shared (plantillas de correo, política de PIN)
```

### 11.3 Para replicar en otro entorno

1. Aplicar las migraciones en orden (no usar `docs/schema` como fuente única).
2. Crear el local en `venues` y ajustar `BERLIN_VENUE_ID` en `src/lib/venue.ts` y `supabase/functions/_shared/pilot.ts`.
3. Crear un administrador (Auth + `profiles` + rol `admin`).
4. Definir las variables listadas en 5.6 y 8.
5. Crear los buckets `purchase-documents` y `purchase-invoices`.
6. Reemplazar lo que depende de Lovable: envío de correo, pasarela de IA, plugin MCP, `lovable-tagger`.
7. Corregir en `dispatch_jornada_closed_email` la URL del proyecto y la clave de servicio.
8. Instalar RawBT en las tablets y emparejar las impresoras.
9. Decidir, con la tabla 9.1, qué se replica: el núcleo real es acceso, jornadas, cuatro cajas, impresión, carta, reportes y correo de cierre.

