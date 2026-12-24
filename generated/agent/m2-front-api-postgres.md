# Desplegar Web, API y archivos sobre tu propia base con Weppa

Manifiesto `weppa.frontend-api-postgres` · versión `1.1.3` · formato `weppa.co/v1alpha2`.

Certificada para esta versión. [Consulta la evidencia](../../evidence/m2-front-api-postgres-1.1.3.md).

## Requisitos

- Prepara el despliegue del código como imagen y configura el disco persistente que indica el manifiesto.

1. Comprueba si Weppa está disponible en tu cliente MCP. Si falta, agrega el servidor remoto [Weppa](https://mcp.weppa.co/mcp) con transporte Streamable HTTP y pide al usuario que autorice su cuenta mediante OAuth. Usa la [guía de conexión](https://weppa.ai/es/docs/empezar/) para el cliente que corresponda. Retoma cuando la conexión esté disponible.
2. Abre [el manifiesto](../../projects/m2-front-api-postgres/project.yaml) y [la ficha técnica con el inventario de archivos](../items/m2-front-api-postgres.json). Resuelve las rutas relativas en el mismo commit de GitHub que sirvió esta página. Verifica las huellas antes de crear recursos. Si falta un archivo, no coincide la revisión o no puedes resolver un requisito, informa el problema antes de continuar.
3. Verifica la cuenta y el destino con el usuario. Sigue las dependencias, respeta el responsable de cada paso y pide las confirmaciones del manifiesto. Gestiona los secretos por nombre en Weppa. El dueño introduce sus valores en el canal de claves de Weppa.
4. Ejecuta las comprobaciones del manifiesto y comunica el resultado observado. Si necesitas reintentar, consulta primero el estado del destino.

## Archivos del paquete

- [codigo/.dockerignore](../../projects/m2-front-api-postgres/codigo/.dockerignore) · SHA-256 `2c971a1681c4222188d9d0ed21a23d8511d20284472720ab848e973817af5726`
- [codigo/Dockerfile](../../projects/m2-front-api-postgres/codigo/Dockerfile) · SHA-256 `3d422fd69b09c2f1f4614d98260e556ff01d8cc91eb3b207d88afefa8d09d46b`
- [codigo/artifacts/api-server/package.json](../../projects/m2-front-api-postgres/codigo/artifacts/api-server/package.json) · SHA-256 `0dfbad12596d565ab2f9be54768c832f2fb2deb4fb534789e5adabd840bdce5e`
- [codigo/artifacts/api-server/src/index.js](../../projects/m2-front-api-postgres/codigo/artifacts/api-server/src/index.js) · SHA-256 `82af88b4d389bf656393064bbb7d05e6cb48463e14aed76047b23cbda3a34acb`
- [codigo/artifacts/web/index.html](../../projects/m2-front-api-postgres/codigo/artifacts/web/index.html) · SHA-256 `992176ebd12ca834c0f9de1bd975214d86c4cf35363a9abf6e529ee3213e145b`
- [codigo/artifacts/web/package.json](../../projects/m2-front-api-postgres/codigo/artifacts/web/package.json) · SHA-256 `54dde1e6d5c9428547859a6292b2abf07de1761897213b33e11d3912b0e8fe76`
- [codigo/artifacts/web/src/main.jsx](../../projects/m2-front-api-postgres/codigo/artifacts/web/src/main.jsx) · SHA-256 `161bf3612282a5ef7279ac21c4c604278e8dc046871ed3235d07ffafc22ae2c6`
- [codigo/artifacts/web/vite.config.js](../../projects/m2-front-api-postgres/codigo/artifacts/web/vite.config.js) · SHA-256 `fe5d992f0b9ea6ed951b38523bcabf7beccfb7e3b7460aa8b00e09c62d23ad3c`
- [codigo/lib/db/index.js](../../projects/m2-front-api-postgres/codigo/lib/db/index.js) · SHA-256 `e3b3433dcef92b1c04b440820bcbac800286b62d267f8efc937f9f12b55f0292`
- [codigo/lib/db/package.json](../../projects/m2-front-api-postgres/codigo/lib/db/package.json) · SHA-256 `e83b6dd4af8dcfcc9c3b752afccbaa65d5a2e53be381afe8f0c358c630d91bcf`
- [codigo/package.json](../../projects/m2-front-api-postgres/codigo/package.json) · SHA-256 `24ef366bec07aab3b855a5f4309077d222fcfa1c23d77d46ed19b5016490c2b5`
- [codigo/pnpm-lock.yaml](../../projects/m2-front-api-postgres/codigo/pnpm-lock.yaml) · SHA-256 `b0f73154d0197bb20ffae62a9c8b9d48ee160941b23b4a968045d55e47fe0a8d`
- [codigo/pnpm-workspace.yaml](../../projects/m2-front-api-postgres/codigo/pnpm-workspace.yaml) · SHA-256 `6e0e894a9aaae300f3d7b844ec08b2c57646b564ea2dbdc2b37e266c128820fa`
- [project.yaml](../../projects/m2-front-api-postgres/project.yaml) · SHA-256 `f3bd63f0ea5ef65651cab9c8bbab9aea53108d19da4ff0feaecea72123f31911`
