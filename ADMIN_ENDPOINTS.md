# Endpoints de Administrador (InterviAI)

Base URL:
- Local: `http://localhost:3000/api/admin`
- Prefijo real en servidor: `/api/admin` (ver `src/server.js`)

Autenticación (rutas privadas):
- Header requerido: `Authorization: Bearer <JWT>`
- El JWT se obtiene en `POST /login`

---

## 1) Registro de administrador
**POST** `/registro`

Crea el admin, encripta password, genera token y envía correo de confirmación.

Body (JSON):
```json
{
  "nombre": "Ana",
  "apellido": "Perez",
  "direccion": "Quito",
  "celular": "0999999999",
  "email": "ana@mail.com",
  "password": "123456"
}
```

Respuesta OK:
```json
{ "msg": "Revisa tu correo electrónico para confirmar tu cuenta" }
```

Errores comunes:
- `400`: campos vacíos
- `400`: email ya registrado

---

## 2) Confirmar email
**GET** `/confirmar/:token`

Activa la cuenta (`confirmEmail=true`) usando el token enviado por correo.

Ejemplo:
`GET /confirmar/abc123token`

Respuesta OK:
```json
{ "msg": "Cuenta confirmada, ya puedes iniciar sesión" }
```

Errores comunes:
- `404`: token inválido o cuenta ya confirmada

---

## 3) Login
**POST** `/login`

Devuelve JWT y datos del administrador.

Body:
```json
{
  "email": "ana@mail.com",
  "password": "123456"
}
```

Respuesta OK (resumen):
```json
{
  "token": "<jwt>",
  "rol": "administrador",
  "nombre": "Ana",
  "apellido": "Perez",
  "email": "ana@mail.com",
  "_id": "..."
}
```

Errores comunes:
- `403`: cuenta no confirmada
- `401`: password incorrecto
- `404`: usuario no existe

---

## 4) Recuperar contraseña (enviar correo)
**POST** `/recuperar-password`

Envía correo con token para restablecer contraseña.

Body:
```json
{ "email": "ana@mail.com" }
```

Respuesta OK:
```json
{ "msg": "Revisa tu correo electrónico para reestablecer tu cuenta" }
```

---

## 5) Validar token de recuperación
**GET** `/recuperar-password/:token`

Verifica si el token de recuperación es válido.

Respuesta OK:
```json
{ "msg": "Token confirmado, ya puedes crear tu nuevo password" }
```

---

## 6) Crear nueva contraseña
**POST** `/nuevo-password/:token`

Actualiza contraseña si el token es válido.

Body:
```json
{
  "password": "nueva123",
  "confirmpassword": "nueva123"
}
```

Respuesta OK:
```json
{ "msg": "Felicitaciones, ya puedes iniciar sesión con tu nuevo password" }
```

Errores comunes:
- `404`: campos vacíos
- `404`: passwords no coinciden
- `404`: token no válido

---

## 7) Perfil (privado)
**GET** `/perfil`

Requiere JWT. Devuelve datos del admin autenticado.

Header:
`Authorization: Bearer <token>`

---

## 8) Actualizar perfil (privado)
**PUT** `/actualizar-perfil/:id`

Requiere JWT. Actualiza nombre, apellido, dirección, celular, email.

Body:
```json
{
  "nombre": "Ana",
  "apellido": "Perez",
  "direccion": "Guayaquil",
  "celular": "0988888888",
  "email": "ana@mail.com"
}
```

Errores comunes:
- `400`: ID inválido o campos vacíos
- `404`: admin no existe o email ya usado

---

## 9) Actualizar password (privado)
**PUT** `/actualizar-password/:id`

Requiere JWT. Verifica password actual y guarda el nuevo.

Body:
```json
{
  "passwordactual": "123456",
  "passwordnuevo": "nueva123"
}
```

Respuesta OK:
```json
{ "msg": "Password actualizado correctamente" }
```

---

## 10) Dashboard (privado)
**GET** `/dashboard`

Requiere JWT. Devuelve métricas para panel de admin.

Respuesta (resumen):
```json
{
  "stats": {
    "administradores": 3,
    "usuarios": 25
  },
  "dataReciente": {
    "ultimosRegistros": []
  }
}
```

---

## Ejemplos rápidos con cURL

### Login
```bash
curl -X POST "http://localhost:3000/api/admin/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@mail.com","password":"123456"}'
```

### Perfil (privado)
```bash
curl -X GET "http://localhost:3000/api/admin/perfil" \
  -H "Authorization: Bearer TU_JWT"
```

### Confirmar email
```bash
curl -X GET "http://localhost:3000/api/admin/confirmar/TU_TOKEN"
```

---

## Flujo recomendado (rápido)
1. `POST /registro`
2. `GET /confirmar/:token`
3. `POST /login`
4. Usar JWT en rutas privadas (`/perfil`, `/actualizar-*`, `/dashboard`)
