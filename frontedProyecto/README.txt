EDÉN · VELAS AROMÁTICAS ARTESANALES
===================================

Vitrina y panel de gestión para Edén, un taller de velas de cera vegetal en La Paz,
Bolivia. Este repositorio contiene únicamente el frontend. Toda la información
(cuentas, velas, ventas, inventario, reportes y accesos) vive en el backend NestJS
y se consulta mediante la API.

La aplicación incluye:

- Sitio público en español: inicio, catálogo, detalle de vela, contacto y acceso.
- Catálogo con búsqueda, filtros por categoría y aroma, y orden por precio.
- Panel de vendedora para registrar ventas y consultar sus ventas del día.
- Panel de dueña con dashboard, historial de ventas, vendedoras, inventario,
  registro de accesos y reportes.
- Comunicación HTTP real con la API NestJS mediante JWT.
- Código interno (tipos, variables, funciones, componentes, archivos y carpetas)
  en español; los nombres de campos JSON del backend se conservan en inglés.


1. REQUISITOS
-------------

- Node.js LTS mínimo: 22.12.0 (el proyecto declara "engines.node": ">=22.12.0").
- El archivo .nvmrc contiene 22.12.0. Si usas nvm:  nvm use
- npm 10 o superior (desarrollado con npm 11).
- Navegador moderno con soporte de ES2023.

Comprobar la versión instalada:

  node --version
  npm --version


2. PUESTA EN MARCHA
-------------------

1) Instala dependencias:

   npm install

2) Crea tu archivo de entorno local a partir de .env.example:

   En Windows PowerShell:
     Copy-Item .env.example .env

   En macOS/Linux:
     cp .env.example .env

3) Ajusta la URL del backend en .env:

   VITE_API_URL=http://localhost:3000/api

4) Levanta el servidor de desarrollo:

   npm run dev

5) Abre la URL que muestra Vite, normalmente:

   http://localhost:5173

El backend debe estar corriendo y aceptar peticiones desde el origen del frontend
(CORS). Sin backend disponible, la aplicación muestra errores de conexión; no hay
datos locales de respaldo.


3. COMANDOS
-----------

  npm run dev       Servidor de desarrollo con recarga en caliente.
  npm run build     Verifica TypeScript y genera la versión de producción en dist/.
  npm run lint      Ejecuta oxlint sobre el proyecto.
  npm run preview   Sirve localmente la carpeta dist/ ya compilada.

Antes de entregar cambios conviene ejecutar:

  npm run lint
  npm run build


4. VARIABLES DE ENTORNO
-----------------------

Archivo de ejemplo: .env.example

  VITE_API_URL=http://localhost:3000/api

VITE_API_URL
  URL base del backend NestJS, sin barra final. Es la única variable de entorno
  del frontend.

No hay secretos en el frontend. No subas archivos .env al repositorio.


5. ACCESO Y CUENTAS
-------------------

No hay credenciales precargadas en el frontend ni botones de acceso rápido. Las
cuentas se gestionan en el backend:

- La dueña inicia sesión con las credenciales creadas en la base de datos.
- Una vendedora puede solicitar registro desde /registro. La cuenta queda en estado
  "pending" hasta que la dueña la apruebe desde /admin/vendedoras.
- La recuperación de contraseña se solicita desde /recuperar; el backend envía el
  código por correo y valida el cambio.

El token JWT se guarda en localStorage bajo la clave "eden.api.token". El resto de
la información siempre se consulta a la API.


6. RUTAS
--------

Rutas públicas:

  /                     Inicio
  /catalogo             Catálogo con filtros y orden
  /catalogo/:id         Detalle de una vela
  /contacto             Direcciones, horarios y contacto
  /acceso               Acceso del personal
  /registro             Solicitud de cuenta de vendedora
  /recuperar            Recuperación de contraseña

Rutas de vendedora:

  /vendedora/registrar-venta   Registrar una venta
  /vendedora/ventas            Mis ventas de hoy
  /vendedora/inventario        Consulta de inventario (solo lectura)

Rutas de dueña:

  /admin                       Dashboard
  /admin/vendedoras            Gestión de vendedoras
  /admin/velas                 CRUD de velas
  /admin/ventas                Historial de ventas y anulaciones
  /admin/inventario            Inventario y movimientos
  /admin/accesos               Registro de accesos
  /admin/reportes              Reportes y gráficos

Permisos:

  Visitante       Solo rutas públicas. Si intenta entrar a un panel, va a /acceso.
  Vendedora       Puede entrar a /vendedora/*. No puede entrar a /admin/*.
  Dueña           Puede entrar a /admin/* y también a /vendedora/*.

Cada panel tiene su propia disposición con navegación, usuario y cierre de sesión.
Las rutas protegidas se validan en src/componentes/autenticacion/RequiereAutenticacion.tsx.


7. CONTENIDO EDITABLE
---------------------

Datos del negocio:

  src/configuracion/negocio.ts

Allí se cambian nombre, lema, teléfono, correo, Instagram, horarios, direcciones,
moneda, zona horaria y umbral de stock bajo. Toda la web consume ese archivo.

Estilos y diseño:

  src/estilos/tokens.css      Variables de color, tipografía, sombras y radios
  src/estilos/base.css        Sistema compartido: botones, formularios, tablas, modales
  src/estilos/public.css      Sitio público
  src/estilos/dashboard.css   Paneles de vendedora y dueña
  src/estilos/reports.css     Reportes y gráficos
  src/estilos/index.css       Punto de importación de todos los estilos

Imágenes locales en public/images/ y public/favicon.svg.

Tipografías: Cormorant Garamond para títulos y Jost para texto. Se cargan desde Google
Fonts en index.html.


8. MONEDA, FECHAS Y ZONA HORARIA
--------------------------------

- Moneda: bolivianos (Bs), formato es-BO con 2 decimales.
- Zona horaria del negocio: America/La_Paz (UTC-04:00 fijo, sin horario de verano).
- Los DTO guardan fechas ISO UTC en texto.
- Los filtros por día y los reportes se calculan en horario de La Paz.
- Los reportes personalizados abarcan como máximo un año.
- El umbral de stock bajo es configurable en src/configuracion/negocio.ts.


9. ARQUITECTURA
---------------

La interfaz nunca accede directamente a datos: todo pasa por los servicios HTTP.

  src/servicios/contratos.ts   Contratos de los servicios y ErrorServicio.
  src/servicios/api/           Implementaciones HTTP contra el backend NestJS.
  src/servicios/index.ts       Exporta la única instancia de servicios de la API.

Todos los métodos son asíncronos. Los listados aceptan filtros y paginación.

Tipos y DTO:

  src/tipos/comun.ts          Paginación y códigos de error.
  src/tipos/vela.ts           Velas, categorías, ilustraciones y movimientos.
  src/tipos/usuario.ts        Usuarios, sesión, acceso y CRUD de vendedoras.
  src/tipos/venta.ts          Ventas, ítems y métodos de pago.
  src/tipos/reporte.ts        Dashboard, reportes, comparaciones y agregados.
  src/tipos/registroAcceso.ts Registro de accesos.

Los ítems de venta guardan una copia del nombre, categoría y precio unitario al momento
de la venta. Así el historial no cambia si luego se edita o elimina una vela.

Estado de la aplicación:

  src/contexto/               Proveedor y contexto de autenticación.
  src/hooks/                  usarAutenticacion, usarTituloDocumento.
  src/componentes/            UI reutilizable, catálogo, disposición y formularios.
  src/paginas/                Páginas públicas, de vendedora y de dueña.
  src/disposiciones/          DisposicionPublica, DisposicionVendedora y DisposicionAdmin.


10. ESTRUCTURA DE CARPETAS
--------------------------

  frontedProyecto/
    .env.example
    .nvmrc
    index.html
    package.json
    README.txt
    public/
      favicon.svg
      images/
        hero-candles.svg
        mapa-eden.svg
        taller-eden.svg
    src/
      Aplicacion.tsx
      principal.tsx
      componentes/
        admin/                 Modales de velas, existencias y vendedoras
        autenticacion/         RequiereAutenticacion y fortaleza de contraseña
        catalogo/              Tarjeta, ilustración y etiqueta de existencias
        disposicion/           Encabezado, pie de página, portada y volver arriba
        interfaz/              Botones, campos, modales, tablas y estados
        inventario/            Tabla de estado de existencias
        marca/                 Logotipo
        personal/              Disposición compartida de paneles
      configuracion/
        negocio.ts             Datos editables del negocio
        permisos.ts            Permisos por rol
        rutas.ts               Nombres y rutas base
        seguridad.ts           Reglas de contraseña
      contexto/
        contextoAutenticacion.ts
        ProveedorAutenticacion.tsx
      disposiciones/
      estilos/
      hooks/
      paginas/
        admin/                 Dashboard, vendedoras, velas, ventas, reportes
        publico/               Inicio, catálogo, detalle, contacto, acceso, 404
        vendedora/             Registrar venta, mis ventas e inventario
      servicios/
        api/                   Implementaciones HTTP
        contratos.ts
        index.ts
      tipos/
      utilidades/              Fechas, formato, validación, imágenes y utilidades
    tsconfig*.json
    vite.config.ts


11. FUNCIONALIDAD PRINCIPAL
----------------------------

Público:
  - Inicio con velas destacadas, historia, oficio y datos de visita.
  - Catálogo con búsqueda, filtros y orden.
  - Detalle con descripción, notas, peso, horas de quemado, precio y disponibilidad.
  - Contacto con feria, taller, teléfono, correo, Instagram, horarios y mapa ilustrado.

Vendedora:
  - Buscar velas activas y agregarlas a un ticket.
  - Ajustar cantidades con validación de existencias.
  - Método de pago: efectivo, QR o transferencia.
  - Nota opcional y total calculado automáticamente.
  - Registro con fecha/hora exacta y vendedora autenticada.
  - Descuento automático de existencias y movimiento de inventario.
  - Resumen de ventas del día con hora, total y detalle.

Dueña:
  - Dashboard con ventas de hoy, ventas del mes, existencias bajas y velas activas.
  - Últimas ventas, ventas por vendedora y accesos rápidos.
  - CRUD de vendedoras, activación/desactivación, aprobación/rechazo y desbloqueo.
  - CRUD de velas, destacadas, activas/inactivas y ajustes de existencias con motivo.
  - Historial con filtros por fecha, vendedora, estado y búsqueda.
  - Anulación de ventas con restitución de existencias y registro de quién anuló.
  - Reportes diarios, mensuales y personalizados.
  - Reportes: total vendido, cantidad de ventas, ticket promedio, ventas por día,
    velas más vendidas, ventas por hora, por vendedora, por categoría, por método de
    pago, comparación con el periodo anterior y lista de existencias bajas.


12. API ESPERADA
----------------

El frontend consume estos endpoints del backend NestJS. Los cuerpos y respuestas usan
los nombres de campo en inglés definidos en src/tipos.

Autenticación:

  POST   /auth/login                     Body: { username, password }
                                          Respuesta: { token, user }
  POST   /auth/register                  Body: { username, fullName, email, password }
  POST   /auth/logout
  GET    /auth/me                        -> UsuarioDTO | null (401 si no hay sesión)
  POST   /auth/recovery/request          Body: { identifier }
  POST   /auth/recovery/confirm          Body: { identifier, code, newPassword }

Velas:

  GET    /candles                        -> Paginado<VelaDTO>
         Query: page, pageSize, search, category, aroma, featured, active, deleted, sort
  GET    /candles/:id
  GET    /candles/aromas                 -> string[]
  POST   /candles                        (solo dueña)
  PATCH  /candles/:id                    (solo dueña)
  DELETE /candles/:id                    (solo dueña; eliminación lógica)
  POST   /candles/:id/restore            (solo dueña)
  GET    /candles/:id/stock-movements    (solo dueña)

Vendedoras:

  GET    /users?role=seller&search=&active=&status=&page=&pageSize=   (solo dueña)
  GET    /users/:id                      (solo dueña)
  POST   /users                          (solo dueña; el frontend envía role: "seller")
  PATCH  /users/:id                      (solo dueña)
  PATCH  /users/:id/active               Body: { active }        (solo dueña)
  PATCH  /users/:id/account-status       Body: { status }        (solo dueña)
  POST   /users/:id/unlock               (solo dueña)
  DELETE /users/:id                      (solo dueña)

Ventas:

  POST   /sales                          (vendedora o dueña)
         Body: { items: [{ candleId, quantity }], paymentMethod, note? }
         La vendedora se obtiene del JWT, no del body.
  GET    /sales                          -> Paginado<VentaDTO>
         Query: from, to, sellerId, status, search, page, pageSize
         Una vendedora solo puede ver sus propias ventas.
  GET    /sales/:id
  GET    /sales/today                    -> ResumenVentasHoyDTO
  POST   /sales/:id/void                 (solo dueña)

Inventario:

  POST   /inventory/movements            (solo dueña)
         Body: { candleId, type, direction, quantity, reason, note? }
  GET    /inventory/movements            -> Paginado<MovimientoStockDTO>
         Query: candleId, type, userId, from, to, page, pageSize
  GET    /inventory/stock                -> Paginado<EstadoStockDTO>
         Query: search, state, includeDeleted, page, pageSize

Reportes y accesos:

  GET    /reports/dashboard              (solo dueña) -> PanelDTO
  GET    /reports?range=day|month|custom&from=YYYY-MM-DD&to=YYYY-MM-DD
                                          (solo dueña) -> ReporteDTO
  GET    /access-logs                    (solo dueña) -> Paginado<RegistroAccesoDTO>
         Query: username, event, from, to, page, pageSize

Reglas de negocio que aplica el backend:

  - Validar existencias antes de crear la venta y descontarlas en una transacción.
  - Guardar en cada ítem el nombre, categoría y precio unitario al momento de vender.
  - Registrar fecha/hora exacta en UTC y la vendedora autenticada.
  - Anular una venta solo una vez y restituir las existencias en la misma transacción.
  - Una cuenta desactivada no puede iniciar sesión ni registrar ventas.
  - Una vendedora no puede acceder a datos de administración.
  - Reportes: ignorar ventas anuladas; calcular periodos en America/La_Paz;
    comparar con el periodo inmediatamente anterior.
  - Paginación: { items, total, page, pageSize, totalPages }.

Manejo de errores:
  El cliente normaliza los errores del backend con ErrorServicio. Se esperan códigos
  HTTP 400/422 (validación), 401 (no autenticado), 403 (sin permiso), 404 (no
  encontrado), 409 (conflicto) y 500 (error interno), con un campo "message" de texto
  o arreglo de textos.

Autenticación:
  El JWT se envía en Authorization: Bearer <token>. En producción se recomienda evaluar
  cookies HttpOnly, protección CSRF, refresh tokens y expiración corta del access token.


13. DESPLIEGUE
--------------

1) Ejecuta:

   npm run build

2) Publica el contenido de dist/ en tu hosting estático.

3) Como la aplicación usa BrowserRouter, configura un fallback SPA: cualquier ruta que
   no sea un archivo debe devolver index.html. Ejemplos:
   - Netlify: _redirects con  /*  /index.html  200
   - Vercel: rewrite de todas las rutas a /index.html
   - Nginx: try_files $uri $uri/ /index.html;
   - Apache: FallbackResource /index.html

4) Define VITE_API_URL en el entorno de build apuntando al backend de producción.
