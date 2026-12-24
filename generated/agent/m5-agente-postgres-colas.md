# Desplegar Una API que trabaja en segundo plano con Weppa

Manifiesto `weppa.backend-agentes` · versión `1.1.2` · formato `weppa.co/v1alpha2`.

Sin certificación vinculada a este paquete. **Con un error conocido.** El dueño no puede completar el registro con el token de arranque.

1. Comprueba si Weppa está disponible en tu cliente MCP. Si falta, agrega el servidor remoto [Weppa](https://mcp.weppa.co/mcp) con transporte Streamable HTTP y pide al usuario que autorice su cuenta mediante OAuth. Usa la [guía de conexión](https://weppa.ai/es/docs/empezar/) para el cliente que corresponda. Retoma cuando la conexión esté disponible.
2. Abre [el manifiesto](../../projects/m5-agente-postgres-colas/project.yaml) y [la ficha técnica con el inventario de archivos](../items/m5-agente-postgres-colas.json). Resuelve las rutas relativas en el mismo commit de GitHub que sirvió esta página. Verifica las huellas antes de crear recursos. Si falta un archivo, no coincide la revisión o no puedes resolver un requisito, informa el problema antes de continuar.
3. Verifica la cuenta y el destino con el usuario. Sigue las dependencias, respeta el responsable de cada paso y pide las confirmaciones del manifiesto. Gestiona los secretos por nombre en Weppa. El dueño introduce sus valores en el canal de claves de Weppa.
4. Ejecuta las comprobaciones del manifiesto y comunica el resultado observado. Si necesitas reintentar, consulta primero el estado del destino.

## Archivos del paquete

- [codigo/.dockerignore](../../projects/m5-agente-postgres-colas/codigo/.dockerignore) · SHA-256 `16d30e4462189fb14dd611bdb708c510630c576a1f35b9383e89a4352da36c97`
- [codigo/Dockerfile](../../projects/m5-agente-postgres-colas/codigo/Dockerfile) · SHA-256 `383677767ad7904d8692d561db13ee248e8044f1aeab0290b7dd5a84f2c01500`
- [codigo/db.mjs](../../projects/m5-agente-postgres-colas/codigo/db.mjs) · SHA-256 `4c756065246d5412de608ec9bf9a0a51d723572e85da92c99fd70f91ff1ef4ec`
- [codigo/invite.mjs](../../projects/m5-agente-postgres-colas/codigo/invite.mjs) · SHA-256 `7497360e8fa3c35fe44c658651baaf7fd38bd62d8ef90e2668d1475f8846674f`
- [codigo/package-lock.json](../../projects/m5-agente-postgres-colas/codigo/package-lock.json) · SHA-256 `5cc8052e7742a78f286d177cb85d6870960527a126f724d308f0e3a83c37e0a1`
- [codigo/package.json](../../projects/m5-agente-postgres-colas/codigo/package.json) · SHA-256 `40b2114d461b7564f37e30dee7a378a89517a705a2f782f90031e6d6f4cf5fd9`
- [codigo/queue.mjs](../../projects/m5-agente-postgres-colas/codigo/queue.mjs) · SHA-256 `acd2534e53ce26997a7747b3147c40b46156e82551ce09539cc8291be1e36008`
- [codigo/server.mjs](../../projects/m5-agente-postgres-colas/codigo/server.mjs) · SHA-256 `4080bc37268c60b3d006fb9e660ead3e06dd3abd54a6e3e4a88a7e8e1a5127c3`
- [codigo/start.mjs](../../projects/m5-agente-postgres-colas/codigo/start.mjs) · SHA-256 `fee42f66e255c0532140af7ca7db451982972c517416f71166cd040763c075b3`
- [codigo/worker.mjs](../../projects/m5-agente-postgres-colas/codigo/worker.mjs) · SHA-256 `ea51963b183390a5530af33807bb8ff6b09f96c557b91de12ef5626a8ec89c17`
- [project.yaml](../../projects/m5-agente-postgres-colas/project.yaml) · SHA-256 `6af5a30d9e4f512eb2dde97e7cf150267421eda5c6a8d42551cc182398c4b011`
