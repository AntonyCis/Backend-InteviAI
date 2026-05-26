# Backend InterviAI

API REST + WebSocket para la plataforma de simulación de entrevistas con IA.

Este backend se encarga de:
- autenticación (`admin`, `user`, Google OAuth)
- gestión de perfiles
- simulaciones e historial
- chat en tiempo real con Socket.IO
- pagos con Stripe
- envío de correos (confirmación y recuperación)

---

## Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT + Passport (Google OAuth2)
- Socket.IO
- Stripe
- Nodemailer

---

## Estructura del proyecto

```text
src/
├── config/         # passport, nodemailer
├── controllers/    # lógica de negocio
├── helpers/        # utilidades (mail, gemini)
├── middlewares/    # JWT, upload
├── models/         # esquemas de MongoDB
├── routers/        # rutas HTTP
├── database.js     # conexión a Mongo
├── server.js       # app express + rutas
└── index.js        # arranque + socket.io
```

---

## Requisitos

- Node.js 18+
- MongoDB (local o Atlas)

---

## Instalación

```bash
npm install
```

---

## Variables de entorno (`.env`)

Configura al menos estas variables:

```env
# Entorno
NODE_ENV=development
PORT=4000

# DB / auth
MONGODB_URI=mongodb+srv://...
JWT_SECRET=tu_jwt_secret

# Front y Back URLs
FRONTEND_URL=http://localhost:5173
URL_FRONTEND=http://localhost:5173/
URL_BACKEND=http://localhost:4000/api/

# Google OAuth
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# Correo SMTP
HOST_MAILTRAP=smtp.gmail.com
PORT_MAILTRAP=587
USER_MAILTRAP=...
PASS_MAILTRAP=...

# IA
GEMINI_API_KEY=...
HF_API_TOKEN=...

# Cloudinary
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# Stripe
STRIPE_PRIVATE_KEY=sk_test_...
```

> Nota: los nombres están tomados del código actual. Si cambias alguno, recuerda actualizar su uso en `src/`.

---

## Scripts

```bash
# Desarrollo (watch)
npm run dev

# Producción
npm start
```

---

## Ejecutar local

```bash
npm run dev
```

Servidor esperado:
- REST API: `http://localhost:4000`
- Socket.IO: mismo puerto (`/socket.io`)

---

## Endpoints principales

Prefijos definidos en `src/server.js`:

- `/api/auth`
- `/api/admin`
- `/api/user`
- `/api/interview`
- `/api/donation`
- `/api/chat`

Documentación de endpoints de administrador:
- `ADMIN_ENDPOINTS.md`

---

## Flujo recomendado de desarrollo

1. Levantar backend (`npm run dev`)
2. Levantar frontend en otro terminal
3. Probar auth + rutas protegidas
4. Validar sockets con token JWT en `socket.handshake.auth.token`

---

## Problemas comunes

- **Error CORS**: revisa `FRONTEND_URL` y configuración en `src/index.js`.
- **Token inválido**: revisa `JWT_SECRET` en backend y que frontend envíe `Bearer <token>`.
- **No envía correos**: revisa SMTP (`HOST_MAILTRAP`, `USER_MAILTRAP`, `PASS_MAILTRAP`).
- **Google login falla**: valida `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y callback en `src/config/passport.js`.

---

## Estado

Proyecto académico en evolución. Se recomienda mantener `.env` fuera de control de versiones y usar credenciales de prueba para desarrollo.
