# Desplegar Tu app web, solo para quien invites con Weppa

Manifiesto `weppa.web-postgres-login` · versión `1.0.8` · formato `weppa.co/v1alpha2`.

Sin certificación vinculada a este paquete. **Con un error conocido.** El dueño no puede completar el registro con el token de arranque.

1. Comprueba si Weppa está disponible en tu cliente MCP. Si falta, agrega el servidor remoto [Weppa](https://mcp.weppa.co/mcp) con transporte Streamable HTTP y pide al usuario que autorice su cuenta mediante OAuth. Usa la [guía de conexión](https://weppa.ai/es/docs/empezar/) para el cliente que corresponda. Retoma cuando la conexión esté disponible.
2. Abre [el manifiesto](../../projects/m1-next-postgres-auth/project.yaml) y [la ficha técnica con el inventario de archivos](../items/m1-next-postgres-auth.json). Resuelve las rutas relativas en el mismo commit de GitHub que sirvió esta página. Verifica las huellas antes de crear recursos. Si falta un archivo, no coincide la revisión o no puedes resolver un requisito, informa el problema antes de continuar.
3. Verifica la cuenta y el destino con el usuario. Sigue las dependencias, respeta el responsable de cada paso y pide las confirmaciones del manifiesto. Gestiona los secretos por nombre en Weppa. El dueño introduce sus valores en el canal de claves de Weppa.
4. Ejecuta las comprobaciones del manifiesto y comunica el resultado observado. Si necesitas reintentar, consulta primero el estado del destino.

## Archivos del paquete

- [codigo/.dockerignore](../../projects/m1-next-postgres-auth/codigo/.dockerignore) · SHA-256 `9f8db0ef469e5891565dac7c5a0f188140dcbc36f500e9ad78c2204a24e541ff`
- [codigo/Dockerfile](../../projects/m1-next-postgres-auth/codigo/Dockerfile) · SHA-256 `6291454af92b3f5f603f4852741668e6c83265d09ca1fae25ffbfd3a0da3b90c`
- [codigo/app/api/auth/\[...all\]/route.js](../../projects/m1-next-postgres-auth/codigo/app/api/auth/%5B...all%5D/route.js) · SHA-256 `3d1e80f47e9ab06fc74c95f16ccca8b2888f739f0ccb15647e6bca55e4749652`
- [codigo/app/api/health/route.js](../../projects/m1-next-postgres-auth/codigo/app/api/health/route.js) · SHA-256 `0917934f407a9a29d2241fdc2eb87fd320d5a0367fc0d4ecd2585df0be39c131`
- [codigo/app/api/invitations/route.js](../../projects/m1-next-postgres-auth/codigo/app/api/invitations/route.js) · SHA-256 `2bc58a2190e32f54a4a9691293540e385cd8436de1df7b867b353138dc292777`
- [codigo/app/api/tasks/\[id\]/route.js](../../projects/m1-next-postgres-auth/codigo/app/api/tasks/%5Bid%5D/route.js) · SHA-256 `21d44b397ef41ace4916b7cb0d315ee55c386347f64944d5dc78d6d0a972ccce`
- [codigo/app/api/tasks/route.js](../../projects/m1-next-postgres-auth/codigo/app/api/tasks/route.js) · SHA-256 `3dd648d5e11340d8c08cf9a64a6af92fcbc709ec5aca43003f6811773352ed26`
- [codigo/app/layout.js](../../projects/m1-next-postgres-auth/codigo/app/layout.js) · SHA-256 `bdb08d72dbef129041cb010719b8dbf859b0443d15a4ddaa948951c360ea1c5a`
- [codigo/app/page.js](../../projects/m1-next-postgres-auth/codigo/app/page.js) · SHA-256 `52c5aac71a29a2364613aa4a2658d1e1340411c6f368675520e31d49b13ab205`
- [codigo/app/panel/page.js](../../projects/m1-next-postgres-auth/codigo/app/panel/page.js) · SHA-256 `caeab54548ae1f57891015f7b1dbf39c0093f639e3b98e681295e0d0f260c425`
- [codigo/instrumentation.js](../../projects/m1-next-postgres-auth/codigo/instrumentation.js) · SHA-256 `011f1e9d3979df37682be8dc411c9e6e612d8a5092f6379c97baf9e55e229b42`
- [codigo/lib/auth.js](../../projects/m1-next-postgres-auth/codigo/lib/auth.js) · SHA-256 `4d9ed9e0dfa7a52011bccd214c50a965afc94738ba814803598d4d3ac63b8e46`
- [codigo/lib/db.js](../../projects/m1-next-postgres-auth/codigo/lib/db.js) · SHA-256 `b478b022e13e7bda9bad2ee0a9c1c2124bd2e3483e04f6ee2a9c2db3f712c80d`
- [codigo/lib/invite.js](../../projects/m1-next-postgres-auth/codigo/lib/invite.js) · SHA-256 `7497360e8fa3c35fe44c658651baaf7fd38bd62d8ef90e2668d1475f8846674f`
- [codigo/next.config.mjs](../../projects/m1-next-postgres-auth/codigo/next.config.mjs) · SHA-256 `22419a1ded75ca0dcbbcd050b23d0c93b3c9dd782c159e58bacee75102ec7356`
- [codigo/package-lock.json](../../projects/m1-next-postgres-auth/codigo/package-lock.json) · SHA-256 `074cf54b595222d7b361812d8ec0c58991fc5e15fb564c91b789448d77db94ee`
- [codigo/package.json](../../projects/m1-next-postgres-auth/codigo/package.json) · SHA-256 `f4a008f62a9c359fa747ab7451ebfcc75ba3b01fa0f0df59e6642d061e8cee22`
- [project.yaml](../../projects/m1-next-postgres-auth/project.yaml) · SHA-256 `56cf4f1bd5501447760f6d7f7abf29e4b0467e574e4ff7cf2ac60d1c5492561f`
