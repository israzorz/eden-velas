# Guía de despliegue · Edén Velas

Las dos carpetas se suben **por separado**:

| Carpeta | Servicio | Costo |
|---|---|---|
| `frontedProyecto` (React + Vite) | **Vercel** | Gratis (plan Hobby, sin tarjeta) |
| `backendProyecto` (Nest + MySQL) | Host con Node + MySQL (ver paso 2) | Gratis (sin tarjeta) |

> Vercel **solo** sirve archivos estáticos: sin backend desplegado no hay login,
> ventas ni correos. El backend es obligatorio en otro servicio.

---

## Paso 1 — Frontend en Vercel

### 1.1 Probar que compila bien (opcional pero recomendado)

```powershell
cd frontedProyecto
npm run build      # debe terminar sin errores
```

### 1.2 Subir el proyecto

**Opción A — sin GitHub (más rápido):**
1. Instala la CLI: `npm install -g vercel`
2. Dentro de `frontedProyecto`: `vercel` (te pide entrar con GitHub/email)
3. Cuando pregunte "Set up and deploy?" → **Yes**, resto de preguntas Enter
4. Sube también la versión producción: `vercel --prod`

**Opción B — arrastrando:** entra a <https://vercel.com/new> y arrastra la carpeta `frontedProyecto`.

**Opción C — con GitHub:** sube el repo a GitHub, en Vercel "Add New Project"
e importa el repo. **Importante:** si las dos carpetas están en el mismo repo,
pon en *Root Directory* → `frontedProyecto` (si no, Vercel intentará build del repo entero y fallará).

*El archivo `frontedProyecto/vercel.json` ya está configurado: framework Vite,
build `npm run build`, salida `dist`, y rewrite SPA para que no salga 404 al
entrar directo a `/acceso` o al recargar.*

### 1.3 Variable de entorno (obligatorio)

En Vercel → tu proyecto → **Settings → Environment Variables**:

| Name | Value |
|---|---|
| `VITE_API_URL` | `https://TU-BACKEND.aqui/api` (la URL del paso 2, **sin barra final**) |

> Sin esta variable el frontend usa `http://localhost:3000/api` (`src/servicios/api/http.ts:3`)
> y desde el celular o desde cualquier otro equipo no funcionará nada.

Luego: **Deployments → Redeploy** (las variables `VITE_*` se inyectan al construir).

---

## Paso 2 — Backend en un host con Node + MySQL

Vercel no puede correr tu Nest ni dar MySQL. Opciones **gratis y sin tarjeta**:

| Servicio | Cómo se sube | Notas |
|---|---|---|
| **EthioDeploy** (recomendado) | Push a GitHub, despliegue automático | Incluye MySQL (512 MB) y deja usar el puerto 587 del correo. Duerme a los 30 min sin tráfico |
| **HOKAS** | Push a GitHub + subdominio gratis | 256 MB RAM; hay que confirmar "uptime" cada tanto |
| **Waifly** | Archivos por SFTP + `npm install` | Siempre encendido, pero hay que subir archivos a mano |
| ~~Render~~ | — | **No sirve para este proyecto**: no tiene MySQL gratis y **bloquea el puerto 587**, así que nunca llegarían los correos de recuperación |

### Variables de entorno que hay que configurar en ese host

Copia las de `backendProyecto/.env` y cambia estos valores:

```env
NODE_ENV=production
PORT=3000                    # o el que pida el host

# Base de datos MySQL del host (te dan host/puerto/usuario/clave/nombre)
DB_HOST=...
DB_PORT=3306
DB_USER=...
DB_PASSWORD=...
DB_NAME=...

# Dominio del frontend en Vercel (sin barra final) para que el navegador pueda llamar a la API
CORS_ORIGINS=https://TU-FRONTEND.vercel.app

# Correo (Gmail SMTP, ya funcionando)
MAIL_ENABLED=true
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=iperezr@fcpn.edu.bo
MAIL_PASSWORD=...
MAIL_FROM="Edén Velas <iperezr@fcpn.edu.bo>"
```

**`CORS_ORIGINS` es la causa #1 de "no funciona al subir":** si no incluye la URL
exacta de Vercel, el navegador bloqueará cada llamada a la API.

---

## Paso 3 — Verificación final

1. Abre `https://TU-FRONTEND.vercel.app` → carga el sitio público.
2. Entra directo a `https://TU-FRONTEND.vercel.app/acceso` (tiene que cargar, no 404).
3. Ingresa `genesis` / `eden2026` con el captcha → entra al panel.
4. Mueve el celular (o DevTools → vista móvil) → el menú hamburguesa y las tablas responden bien.
5. Prueba "¿Olvidaste tu contraseña?" → debe llegar el correo con el código.
6. En el navegador (F12 → Console) **no debe aparecer ningún error de CORS**.

---

## Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| 404 al recargar o al entrar directo a una ruta | Falta el rewrite | Ya está en `vercel.json`; si usaste Root Directory, verifica que el archivo esté dentro de esa carpeta |
| "Failed to fetch" / CORS en consola | `CORS_ORIGINS` sin el dominio de Vercel | Agrégalo y reinicia el backend |
| Página carga pero no hay datos | `VITE_API_URL` mal o no redeployaste | Corrige la variable y haz Redeploy |
| "Cuenta bloqueada" / captcha malo al probar en el celular | Estás apuntando a `localhost` | Desde otro equipo `localhost` es su propia máquina |
| El correo de recuperación no llega | Puerto 587 bloqueado por el host | Usa un host que permita SMTP (EthioDeploy sí) |

---

## Notas

- **Nunca subas `backendProyecto/.env`** con claves reales a un repo público.
- El `.env` de `frontedProyecto` es solo para desarrollo local; en Vercel se usa
  la variable de entorno del panel (los `VITE_*` quedan visibles en el JavaScript
  público, es normal y no es un secreto).
- Cada vez que cambies una variable `VITE_*` hay que **redeployar**.
