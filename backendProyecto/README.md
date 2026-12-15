# Edén Velas · Backend API

Backend del sistema de gestión de **Edén, velas aromáticas artesanales de La Paz**. Está construido con **NestJS + TypeORM + MySQL** y queda alineado con el frontend Vite/React que vive en `../frontedProyecto`.

Incluye autenticación con JWT, control de permisos por rol, catálogo público, inventario, ventas, reportes, registros de acceso, recuperación de contraseña y datos demo restaurables.

---

## 1. Stack

- Node.js 22+ (recomendado; el frontend exige `>=22.12.0`)
- NestJS 12
- TypeORM 0.3 + `mysql2`
- MySQL 8+
- `class-validator` / `class-transformer`
- JWT + `bcryptjs`
- Swagger en `/api/docs`
- Nodemailer con fallback a consola

---

## 2. Base de datos

La base **ya debe existir** con el esquema original de 7 tablas:

```text
users
velas
sales
sale_items
stock_movements
access_logs
password_recovery_codes
```

La aplicación usa `synchronize: false` y no crea, altera ni elimina columnas. Las entidades están mapeadas a la estructura existente.

> Importante: no ejecutes `synchronize: true` ni borres la base si quieres conservar los datos. El comando `npm run seed` es idempotente: si ya hay usuarios, solo verifica las cuentas base y, si el catálogo está vacío, lo completa.

---

## 3. Configuración del backend

### 3.1. Instalar dependencias

```powershell
cd C:\Users\israz\Desktop\U\2.2026\velasFront\backendProyecto
npm install
```

### 3.2. Crear el archivo `.env`

Copia `.env.example` a `.env` y ajusta los datos de MySQL:

```powershell
Copy-Item .env.example .env
```

Variables principales:

| Variable | Ejemplo | Descripción |
|---|---|---|
| `NODE_ENV` | `development` | `development`, `production` o `demo` |
| `PORT` | `3000` | Puerto del backend |
| `TZ` | `America/La_Paz` | Zona horaria del negocio |
| `PUBLIC_BASE_URL` | `http://localhost:3000` | Prefijo público de las imágenes |
| `DB_HOST` | `localhost` | Servidor MySQL |
| `DB_PORT` | `3306` | Puerto MySQL |
| `DB_USERNAME` | `root` | Usuario MySQL |
| `DB_PASSWORD` | `12345` | Contraseña MySQL |
| `DB_DATABASE` | `tienda_velas` | Nombre de la base |
| `JWT_SECRET` | secreto largo | Firma de los JWT (mínimo 16 caracteres) |
| `JWT_EXPIRES_IN` | `8h` | Duración de la sesión |
| `MAIL_ENABLED` | `false` | Si es `false`, el código de recuperación se imprime en consola |
| `CORS_ORIGINS` | `http://localhost:5173,...` | Orígenes permitidos del frontend |
| `LOGIN_MAX_ATTEMPTS` | `5` | Intentos fallidos antes de bloquear |
| `LOGIN_LOCK_MINUTES` | `15` | Minutos de bloqueo |
| `RECOVERY_CODE_TTL_MINUTES` | `15` | Vigencia del código de recuperación |
| `RECOVERY_MAX_ATTEMPTS` | `5` | Intentos permitidos para confirmar el código |

El archivo `.env` ya está creado en este proyecto con una configuración local funcional. Si tu MySQL usa otra contraseña, cámbiala antes de arrancar.

### 3.3. Sembrar datos demo

```powershell
npm run seed
```

Resultado esperado la primera vez:

```text
Base de datos sembrada con los datos demo completos.
```

En ejecuciones posteriores:

```text
La base ya tenía datos: se verificaron las cuentas base.
```

Los datos sembrados incluyen:

- 5 usuarios (dueña, vendedoras y solicitudes de ejemplo)
- 12 velas
- 194 ventas
- 383 ítems de venta
- 404 movimientos de inventario

### 3.4. Arrancar el backend

```powershell
npm run start:dev
```

Servicios disponibles:

| Servicio | URL |
|---|---|
| API | http://localhost:3000/api |
| Swagger | http://localhost:3000/api/docs |
| Imágenes | http://localhost:3000/uploads/... |

También puedes usar:

```powershell
npm run build
npm run start:prod
```

---

## 4. Configuración del frontend

El frontend está en:

```text
C:\Users\israz\Desktop\U\2.2026\velasFront\frontedProyecto
```

### 4.1. Instalar dependencias

```powershell
cd ..\frontedProyecto
npm install
```

### 4.2. Configurar `.env`

Copia `.env.example` a `.env` y deja el modo API activo:

```env
VITE_API_URL=http://localhost:3000/api
VITE_USE_MOCK=false
```

`VITE_USE_MOCK=false` es obligatorio para que el frontend consuma este backend en lugar de los datos locales de demostración.

### 4.3. Arrancar el frontend

```powershell
npm run dev
```

Abre la URL que muestra Vite, normalmente:

```text
http://localhost:5173
```

Rutas principales:

- Público: `/`, `/catalogo`, `/catalogo/:id`, `/contacto`
- Acceso: `/acceso`, `/registro`, `/recuperar`
- Vendedora: `/vendedora/registrar-venta`, `/vendedora/ventas`, `/vendedora/inventario`
- Dueña: `/admin`, `/admin/vendedoras`, `/admin/velas`, `/admin/ventas`, `/admin/inventario`, `/admin/accesos`, `/admin/reportes`

---

## 5. Credenciales demo

| Usuario | Nombre | Rol | Contraseña |
|---|---|---|---|
| `genesis` | Genesis Perez | Dueña (`owner`) | `eden2026` |
| `mireya` | Mireya Ticona | Vendedora (`seller`) | `eden2026` |
| `rosa` | Rosa Mamani | Vendedora (`seller`) | `eden2026` |

También se crean dos solicitudes de ejemplo:

| Usuario | Nombre | Estado |
|---|---|---|
| `valeria` | Valeria Mamani | `pending` |
| `rosana` | Rosa Nina | `rejected` |

La contraseña demo `eden2026` se mantiene igual a propósito para que los botones de acceso rápido del frontend sigan funcionando.

---

## 6. Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run start:dev` | Servidor en modo desarrollo con recarga |
| `npm run dev` | Alias de `start:dev` |
| `npm run build` | Compila a `dist/` |
| `npm run start:prod` | Ejecuta la compilación |
| `npm run seed` | Siembra/verifica los datos demo |
| `npm run typeorm` | CLI de TypeORM usando `src/database/data-source.ts` |

---

## 7. API

Prefijo global: `/api`

### 7.1. Autenticación

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/auth/login` | Público | Inicia sesión y devuelve `{ token, user }` |
| `POST` | `/auth/register` | Público | Registra una solicitud de vendedora en estado `pending` |
| `POST` | `/auth/logout` | Autenticado | Registra el cierre de sesión |
| `GET` | `/auth/me` | Autenticado | Devuelve el usuario actual |
| `POST` | `/auth/recovery/request` | Público | Solicita código de recuperación |
| `POST` | `/auth/recovery/confirm` | Público | Cambia la contraseña con el código |

### 7.2. Usuarios

Todas las rutas requieren `sellers.manage` (solo dueña).

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/users` | Lista paginada con filtros `role`, `search`, `active`, `status` |
| `GET` | `/users/:id` | Obtiene una cuenta |
| `POST` | `/users` | Crea una vendedora |
| `PATCH` | `/users/:id` | Actualiza datos |
| `PATCH` | `/users/:id/active` | Activa/desactiva |
| `PATCH` | `/users/:id/account-status` | Cambia `pending` / `approved` / `rejected` |
| `POST` | `/users/:id/unlock` | Desbloquea una cuenta |
| `DELETE` | `/users/:id` | Baja lógica (`204`) |

### 7.3. Velas

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/velas` | Público | Catálogo paginado con filtros y orden |
| `GET` | `/velas/aromas` | Público | Lista de aromas |
| `GET` | `/velas/:id` | Público | Detalle de una vela |
| `GET` | `/velas/:id/stock-movements` | `velas.manage` | Movimientos de esa vela |
| `POST` | `/velas` | `velas.manage` | Crea una vela |
| `PATCH` | `/velas/:id` | `velas.manage` | Actualiza una vela |
| `DELETE` | `/velas/:id` | `velas.manage` | Baja lógica (`204`) |
| `POST` | `/velas/:id/restore` | `velas.manage` | Restaura una vela |

### 7.4. Inventario

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/inventory/stock` | `inventory.view` | Estado de stock paginado |
| `GET` | `/inventory/movements` | `inventory.manage` | Historial de movimientos |
| `POST` | `/inventory/movements` | `inventory.manage` | Registra `entrada`, `salida` o `ajuste` |

### 7.5. Ventas

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/sales` | `sales.register` | Registra una venta y descuenta stock |
| `GET` | `/sales` | `sales.viewOwn` | Lista ventas; la vendedora solo ve las propias |
| `GET` | `/sales/today` | `sales.viewOwn` | Resumen de ventas del día |
| `GET` | `/sales/:id` | `sales.viewOwn` | Detalle de una venta |
| `POST` | `/sales/:id/void` | `sales.void` | Anula una venta y restaura stock |

### 7.6. Reportes y accesos

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/reports/dashboard` | `reports.view` | Indicadores del día/mes, stock bajo y ventas recientes |
| `GET` | `/reports?range=day` | `reports.view` | Reporte por día |
| `GET` | `/reports?range=month` | `reports.view` | Reporte por mes |
| `GET` | `/reports?range=custom&from=2026-11-01&to=2026-11-30` | `reports.view` | Reporte personalizado |
| `GET` | `/access-logs` | `accessLogs.view` | Historial de accesos paginado |

### 7.7. Demo

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/demo/reset` | `admin.panel` + `NODE_ENV=demo` | Borra y vuelve a sembrar los datos demo (`204`) |

Fuera de `NODE_ENV=demo` este endpoint responde `404`.

---

## 8. Reglas de negocio importantes

- **Stock:** las velas no se actualizan directamente desde el módulo de velas. Todo cambio pasa por `InventoryService`, que registra un movimiento `entrada`, `salida` o `ajuste`.
- **Ventas:** al registrar una venta se valida stock y se descuenta; si no alcanza, responde `409` con un mensaje claro. Al anular, el stock se restaura y se registra un movimiento de `anulacion`.
- **Categorías:** la base existente usa categorías en minúsculas; la API expone las categorías del frontend:

  | API | Base de datos |
  |---|---|
  | `Relajante` | `herbales` |
  | `Amaderado` | `amaderados` |
  | `Energizante` | `especiados` |
  | `Romántico` | `dulces` |
  | `Floral` | `florales` |
  | `Cítrico` | `citricos` |

- **Fechas:** se almacenan en UTC en columnas `DATETIME(6)`. Los reportes calculan los rangos de La Paz (`America/La_Paz`) por separado.
- **Imágenes:** las imágenes enviadas como data URL se guardan en `uploads/velas/` y la API devuelve una URL pública bajo `/uploads/...`.
- **Paginación:** todas las listas paginadas devuelven:

  ```json
  {
    "items": [],
    "total": 0,
    "page": 1,
    "pageSize": 20,
    "totalPages": 1
  }
  ```

- **Errores:** el backend normaliza los errores a `{ statusCode, message }`; `message` puede ser `string` o `string[]` cuando fallan varias validaciones.
- **Bajas:** usuarios y velas usan baja lógica. La respuesta de un `DELETE` exitoso es `204`.
- **Bloqueo de login:** tras 5 intentos fallidos la cuenta se bloquea 15 minutos. El error incluye `lockedUntil` para que el frontend muestre el tiempo restante.
- **Registro:** una cuenta nueva queda `pending` y no puede iniciar sesión hasta que la dueña la apruebe.
- **Recuperación:** si `MAIL_ENABLED=false`, el código de 6 dígitos se imprime en la consola del backend con el formato:

  ```text
  Código de recuperación para <correo>: <código>
  ```

---

## 9. Verificación paso a paso

### 9.1. Verificación rápida del backend

Con el backend en `http://localhost:3000`:

```powershell
$base = 'http://localhost:3000/api'

# 1. Catálogo público
$catalogo = Invoke-RestMethod "$base/velas?page=1&pageSize=4"
"Catálogo: $($catalogo.items.Count) de $($catalogo.total) velas"

# 2. Login de la dueña
$sesion = Invoke-RestMethod "$base/auth/login" `
  -Method Post `
  -ContentType 'application/json' `
  -Body '{"username":"genesis","password":"eden2026"}'
"Token recibido: $([bool]$sesion.token)"

$headers = @{ Authorization = "Bearer $($sesion.token)" }

# 3. Usuario actual
$me = Invoke-RestMethod "$base/auth/me" -Headers $headers
"Usuario: $($me.fullName) ($($me.role))"

# 4. Dashboard
$dashboard = Invoke-RestMethod "$base/reports/dashboard" -Headers $headers
"Ventas de hoy: $($dashboard.today.salesCount) · Velas activas: $($dashboard.activeVelas)"

# 5. Stock
$stock = Invoke-RestMethod "$base/inventory/stock?page=1&pageSize=5" -Headers $headers
"Registros de stock: $($stock.total)"

# 6. Reporte del mes
$reporte = Invoke-RestMethod "$base/reports?range=month" -Headers $headers
"Total vendido en el mes: Bs. $($reporte.summary.totalSold)"

# 7. Registros de acceso
$accesos = Invoke-RestMethod "$base/access-logs?page=1&pageSize=5" -Headers $headers
"Accesos registrados: $($accesos.total)"
```

Resultado esperado: todas las llamadas responden `200` y los totales coinciden con los datos sembrados.

### 9.2. Verificación de permisos

```powershell
$vendedora = Invoke-RestMethod "$base/auth/login" `
  -Method Post `
  -ContentType 'application/json' `
  -Body '{"username":"mireya","password":"eden2026"}'

$headersVendedora = @{ Authorization = "Bearer $($vendedora.token)" }

# Debe funcionar: stock visible para vendedoras
Invoke-RestMethod "$base/inventory/stock?page=1&pageSize=3" -Headers $headersVendedora | Out-Null
'Stock: OK'

# Debe fallar con 403: reportes solo para la dueña
try {
  Invoke-RestMethod "$base/reports/dashboard" -Headers $headersVendedora | Out-Null
  'Reportes: ERROR, la vendedora pudo acceder'
} catch {
  "Reportes: $([int]$_.Exception.Response.StatusCode) (esperado 403)"
}
```

### 9.3. Verificación de validación y errores

```powershell
# Login incorrecto: 401
try {
  Invoke-RestMethod "$base/auth/login" `
    -Method Post `
    -ContentType 'application/json' `
    -Body '{"username":"genesis","password":"incorrecta"}' | Out-Null
} catch {
  "Login incorrecto: $([int]$_.Exception.Response.StatusCode) (esperado 401)"
}

# DTO inválido: 400 con message como arreglo
try {
  Invoke-RestMethod "$base/auth/register" `
    -Method Post `
    -ContentType 'application/json' `
    -Body '{"username":"x","fullName":"A","email":"no-es-correo","password":"123"}' | Out-Null
} catch {
  $detalle = $_.ErrorDetails.Message | ConvertFrom-Json
  "Validación: $([int]$_.Exception.Response.StatusCode) · mensajes: $($detalle.message.Count)"
}
```

### 9.4. Verificación desde el frontend

1. Arranca el backend con `npm run start:dev`.
2. Arranca el frontend con `npm run dev`.
3. Abre `http://localhost:5173`.
4. Comprueba que el catálogo público muestra las 12 velas sembradas y que las imágenes/categorías se ven correctamente.
5. Entra a `/acceso` con `genesis` / `eden2026` y verifica:
   - Dashboard con ventas del día y del mes.
   - Velas: crear, editar, subir imagen, eliminar y restaurar.
   - Inventario: registrar entrada/salida/ajuste y ver el historial.
   - Ventas: historial, detalle y anulación.
   - Vendedoras: aprobar/rechazar solicitudes, activar/desactivar y desbloquear.
   - Reportes: día, mes y rango personalizado.
   - Accesos: historial de login.
6. Cierra sesión y entra como `mireya` / `eden2026`:
   - Solo debe ver registrar venta, sus ventas e inventario.
   - No debe poder abrir `/admin` ni registrar movimientos de inventario.
7. Registra una venta desde el panel de vendedora y confirma que el stock baja.
8. Intenta vender más unidades de las disponibles y confirma el error `409`.
9. Solicita recuperación de contraseña desde `/recuperar`; revisa la consola del backend para obtener el código y confirma el cambio.
10. Cierra sesión y vuelve a entrar con la nueva contraseña.

> Si cambias la contraseña demo durante la prueba, ejecuta la restauración del modo demo (sección 10) para volver a dejar `eden2026` en las cuentas base.

---

## 10. Modo demo y restauración de datos

El endpoint `POST /api/demo/reset` es **destructivo**: borra usuarios, velas, ventas, movimientos y accesos, y vuelve a sembrar los datos originales. Solo funciona cuando `NODE_ENV=demo`.

### 10.1. Arrancar en modo demo

En una terminal nueva, desde el backend:

```powershell
$env:NODE_ENV = 'demo'
npm run start:dev
```

Si el puerto 3000 está ocupado, usa otro puerto y ajusta `VITE_API_URL` del frontend:

```powershell
$env:NODE_ENV = 'demo'
$env:PORT = '3001'
npm run start:dev
```

> En PowerShell, las variables de entorno del proceso tienen prioridad sobre `.env`, por eso `NODE_ENV=demo` funciona sin editar el archivo.

### 10.2. Ejecutar la restauración

```powershell
$base = 'http://localhost:3001/api'

$sesion = Invoke-RestMethod "$base/auth/login" `
  -Method Post `
  -ContentType 'application/json' `
  -Body '{"username":"genesis","password":"eden2026"}'

$headers = @{ Authorization = "Bearer $($sesion.token)" }

$respuesta = Invoke-WebRequest "$base/demo/reset" `
  -Method Post `
  -Headers $headers `
  -UseBasicParsing

"Reset: $($respuesta.StatusCode) (esperado 204)"
```

Después del reset, los conteos deben volver a:

```text
users              5
velas            12
sales              194
sale_items         383
stock_movements    404
```

### 10.3. Comprobar que fuera de demo responde 404

Con el servidor normal (`NODE_ENV=development`, puerto 3000):

```powershell
$base = 'http://localhost:3000/api'

$sesion = Invoke-RestMethod "$base/auth/login" `
  -Method Post `
  -ContentType 'application/json' `
  -Body '{"username":"genesis","password":"eden2026"}'

try {
  Invoke-WebRequest "$base/demo/reset" `
    -Method Post `
    -Headers @{ Authorization = "Bearer $($sesion.token)" } `
    -UseBasicParsing | Out-Null
  'ERROR: el reset se ejecutó fuera de demo'
} catch {
  "Reset fuera de demo: $([int]$_.Exception.Response.StatusCode) (esperado 404)"
}
```

---

## 11. Solución de problemas

### Error de conexión a MySQL

Verifica que el servicio MySQL esté iniciado y que `DB_USERNAME`, `DB_PASSWORD` y `DB_DATABASE` sean correctos:

```powershell
& 'C:\Program Files\MySQL\MySQL Server 26.7\bin\mysql.exe' `
  -uroot -p12345 -D tienda_velas `
  -e "SHOW TABLES;"
```

Deben aparecer las 7 tablas. Si la ruta de `mysql.exe` es distinta, usa la de tu instalación.

### El puerto 3000 está ocupado

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen
```

Cierra el proceso que lo ocupa o cambia `PORT` en `.env`. Si cambias el puerto, actualiza también `VITE_API_URL`.

### El frontend sigue mostrando datos de prueba

Comprueba `frontedProyecto/.env`:

```env
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:3000/api
```

Reinicia Vite después de cambiar variables de entorno.

### Error de CORS

Agrega el origen exacto del frontend en `CORS_ORIGINS` dentro de `.env`. En desarrollo también se aceptan `localhost` y `127.0.0.1` con cualquier puerto.

### No llega el correo de recuperación

Con `MAIL_ENABLED=false` el código se imprime en la consola del backend. Busca una línea similar a:

```text
Código de recuperación para genesis@edenvelas.bo: 123456
```

### Las fechas se ven corridas

El backend guarda UTC y calcula los reportes en `America/La_Paz`. Asegúrate de no cambiar `TZ` ni la zona horaria del proceso sin ajustar también los cálculos de reportes.

---

## 12. Estructura resumida

```text
src/
  common/          guards, decoradores, filtros, mappers, utilidades y validadores
  config/          validación de variables de entorno
  database/        DataSource, seeder y datos demo
  entities/        mapeo de las 7 tablas existentes
  modules/
    auth/          login, registro, recuperación y sesión
    users/         gestión de vendedoras
    velas/       catálogo y administración de velas
    inventory/     movimientos y estado de stock
    sales/         registro, consulta y anulación de ventas
    reports/       dashboard y reportes
    access-logs/   historial de accesos
    mail/          envío de correos con fallback a consola
    demo/          restauración de datos demo
  app.module.ts    módulos, guards y filtro globales
  main.ts          prefijo /api, CORS, validación, Swagger y archivos estáticos
```

---

## 13. Checklist final

- [ ] MySQL iniciado y base `tienda_velas` con las 7 tablas.
- [ ] `.env` del backend configurado.
- [ ] `npm install` ejecutado en backend y frontend.
- [ ] `npm run seed` ejecutado sin errores.
- [ ] `npm run start:dev` levanta en `http://localhost:3000/api`.
- [ ] Swagger responde en `http://localhost:3000/api/docs`.
- [ ] `frontedProyecto/.env` tiene `VITE_USE_MOCK=false`.
- [ ] `npm run dev` del frontend levanta en `http://localhost:5173`.
- [ ] Catálogo público carga las 12 velas.
- [ ] Login de `genesis` funciona y muestra el panel de dueña.
- [ ] Login de `mireya` funciona y muestra solo el panel de vendedora.
- [ ] Una venta descuenta stock y una anulación lo restaura.
- [ ] Vender sin stock devuelve `409`.
- [ ] Los reportes de día, mes y rango personalizado cargan.
- [ ] La recuperación de contraseña imprime el código en consola.
- [ ] `POST /api/demo/reset` solo responde en `NODE_ENV=demo`.
