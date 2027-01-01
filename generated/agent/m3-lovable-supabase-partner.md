# Desplegar Tu app web con tu propio Supabase con Weppa

Manifiesto `weppa.web-con-supabase` · versión `1.0.0` · formato `weppa.co/v1alpha2`.

Sin certificación vinculada a este paquete.

## Requisitos

- Necesitas un proyecto de Supabase en tu cuenta y su clave publicable (nunca la secreta).
- Supabase queda a tu cargo: plan, copias y claves. Weppa opera solo la web.

1. Comprueba si Weppa está disponible en tu cliente MCP. Si falta, agrega el servidor remoto [Weppa](https://mcp.weppa.co/mcp) con transporte Streamable HTTP y pide al usuario que autorice su cuenta mediante OAuth. Usa la [guía de conexión](https://weppa.ai/es/docs/empezar/) para el cliente que corresponda. Retoma cuando la conexión esté disponible.
2. Abre [el manifiesto](../../projects/m3-lovable-supabase-partner/project.yaml) y [la ficha técnica con el inventario de archivos](../items/m3-lovable-supabase-partner.json). Resuelve las rutas relativas en el mismo commit de GitHub que sirvió esta página. Verifica las huellas antes de crear recursos. Si falta un archivo, no coincide la revisión o no puedes resolver un requisito, informa el problema antes de continuar.
3. Verifica la cuenta y el destino con el usuario. Sigue las dependencias, respeta el responsable de cada paso y pide las confirmaciones del manifiesto. Gestiona los secretos por nombre en Weppa. El dueño introduce sus valores en el canal de claves de Weppa.
4. Ejecuta las comprobaciones del manifiesto y comunica el resultado observado. Si necesitas reintentar, consulta primero el estado del destino.

## Archivos del paquete

- [codigo/index.html](../../projects/m3-lovable-supabase-partner/codigo/index.html) · SHA-256 `e84f9cede1e5aaec923e48ccdfe3aab882946087bcb4816397dcc978ffb6f48a`
- [codigo/package-lock.json](../../projects/m3-lovable-supabase-partner/codigo/package-lock.json) · SHA-256 `db0a2e8956bd80746b6fa8b89f949bb3397ee72f544deba583cf3449fa0814c3`
- [codigo/package.json](../../projects/m3-lovable-supabase-partner/codigo/package.json) · SHA-256 `20aac5998b6fbfa23ec1b4ca6c1cdf2c3a663c090c2b9c4593e1131455c41c75`
- [codigo/serve.mjs](../../projects/m3-lovable-supabase-partner/codigo/serve.mjs) · SHA-256 `015e4700a778eba559fe62067d75fdc1a180bd3f5b0270b6a687ce99550149ff`
- [codigo/src/main.js](../../projects/m3-lovable-supabase-partner/codigo/src/main.js) · SHA-256 `22996a4254cd2b0a5d9c45e11b72ee7e5253fdefb5997a5a8b20035f28ac21c2`
- [codigo/supabase/migrations/20261220000000_todos.sql](../../projects/m3-lovable-supabase-partner/codigo/supabase/migrations/20261220000000_todos.sql) · SHA-256 `80b481b7dcc0ef869cf79119171a00d623f4abe1c7d0a81ea676967b4973066a`
- [codigo/vite.config.js](../../projects/m3-lovable-supabase-partner/codigo/vite.config.js) · SHA-256 `ab6079c51f1bd0317431c45a77c48c09e6daca9ca3fcb8cb5de3d01964e3b66c`
- [project.yaml](../../projects/m3-lovable-supabase-partner/project.yaml) · SHA-256 `3d45ea8434c08d5c654228c40bdaf3bfac635875c274b2acd126f528e7acfebc`
