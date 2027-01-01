# Desplegar Backend abierto para apps hechas con IA con Weppa

Manifiesto `weppa.backend-lovable-abierto` · versión `1.0.6` · formato `weppa.co/v1alpha2`.

Sin certificación vinculada a este paquete.

## Requisitos

- Aporta el repositorio de tu app para copiar sus migraciones y funciones.
- Tu app debe cambiar el registro e ingreso al cliente de Better Auth; no migra usuarios de Supabase.
- El registro queda abierto por defecto: cualquiera con la dirección puede crear una cuenta. Para cerrarlo, pon ALLOW_SIGNUP=false en el manifiesto y vuelve a desplegar. El correo no se verifica al registrarse.
- Cada archivo pesa hasta 10 MB; no hay tope por usuario, así que una cuenta puede llenar el disco.

1. Comprueba si Weppa está disponible en tu cliente MCP. Si falta, agrega el servidor remoto [Weppa](https://mcp.weppa.co/mcp) con transporte Streamable HTTP y pide al usuario que autorice su cuenta mediante OAuth. Usa la [guía de conexión](https://weppa.ai/es/docs/empezar/) para el cliente que corresponda. Retoma cuando la conexión esté disponible.
2. Abre [el manifiesto](../../projects/m4-backend-lovable-propio/project.yaml) y [la ficha técnica con el inventario de archivos](../items/m4-backend-lovable-propio.json). Resuelve las rutas relativas en el mismo commit de GitHub que sirvió esta página. Verifica las huellas antes de crear recursos. Si falta un archivo, no coincide la revisión o no puedes resolver un requisito, informa el problema antes de continuar.
3. Verifica la cuenta y el destino con el usuario. Sigue las dependencias, respeta el responsable de cada paso y pide las confirmaciones del manifiesto. Gestiona los secretos por nombre en Weppa. El dueño introduce sus valores en el canal de claves de Weppa.
4. Ejecuta las comprobaciones del manifiesto y comunica el resultado observado. Si necesitas reintentar, consulta primero el estado del destino.

## Archivos del paquete

- [m4.files/codigo/.dockerignore](../../projects/m4-backend-lovable-propio/m4.files/codigo/.dockerignore) · SHA-256 `24c4db44e58f30b9258ad58177e5ae3d54caa9c71957473875b813087d60d864`
- [m4.files/codigo/Dockerfile](../../projects/m4-backend-lovable-propio/m4.files/codigo/Dockerfile) · SHA-256 `eb938c57d12c305c2f255b0ed3cbb55bdb48271b133c542603315ea7593679df`
- [m4.files/codigo/base.sql](../../projects/m4-backend-lovable-propio/m4.files/codigo/base.sql) · SHA-256 `3ca4335d6a41b8de914d8ff63c44644bfdfe68b63761b58881b69fbbd8c44a2d`
- [m4.files/codigo/claims.ts](../../projects/m4-backend-lovable-propio/m4.files/codigo/claims.ts) · SHA-256 `74419eb61c2c88feaeccfed5c487d9e1f70e7521d2e0266b2ee60fa9794af2d6`
- [m4.files/codigo/deno.json](../../projects/m4-backend-lovable-propio/m4.files/codigo/deno.json) · SHA-256 `61c7ab21574c64089af46da412d0c894007ce17d1dff32c815ffba33d90ab646`
- [m4.files/codigo/deno.lock](../../projects/m4-backend-lovable-propio/m4.files/codigo/deno.lock) · SHA-256 `b36c4e8864872f4988563b193dd2b998b9e5cf47a5ced39d07c65ee80f43586f`
- [m4.files/codigo/functions/hola/index.ts](../../projects/m4-backend-lovable-propio/m4.files/codigo/functions/hola/index.ts) · SHA-256 `1fe3cdbe83a7f8f391a10d81a6503676f4d795e5be3f808e7a0a9618b38b6a65`
- [m4.files/codigo/functions.ts](../../projects/m4-backend-lovable-propio/m4.files/codigo/functions.ts) · SHA-256 `09c04848bdfba491056d8a63938745b6ef2a10868916d7393cae53eef986c8ba`
- [m4.files/codigo/migrations/001_ejemplo.sql](../../projects/m4-backend-lovable-propio/m4.files/codigo/migrations/001_ejemplo.sql) · SHA-256 `7ad6d65a20fcd3291a7028d86750e1fc8c24cd02b87ad10e3fac6ab17391da56`
- [m4.files/codigo/migrations/LEEME.md](../../projects/m4-backend-lovable-propio/m4.files/codigo/migrations/LEEME.md) · SHA-256 `f99d81c6e6ea40e8531b5492f2bd25aece4efb2c7b2f4f96f8caf9c9f153a3b6`
- [m4.files/codigo/rls.sql](../../projects/m4-backend-lovable-propio/m4.files/codigo/rls.sql) · SHA-256 `b5c28ebdce62989cac3bba72995d4cffa30fbb69b9752c325bd8dac0f1eda01b`
- [m4.files/codigo/server.ts](../../projects/m4-backend-lovable-propio/m4.files/codigo/server.ts) · SHA-256 `b428b492f6f8ccf8a0991b72fdb94cedc0b7f299cad8527fefe607d9114f5b23`
- [m4.files/codigo/start.sh](../../projects/m4-backend-lovable-propio/m4.files/codigo/start.sh) · SHA-256 `70ed334e0677320d856a661a4fd9680193b00d63db4744ec6e47b51eabd98287`
- [m4.files/codigo/std-serve.ts](../../projects/m4-backend-lovable-propio/m4.files/codigo/std-serve.ts) · SHA-256 `445ebf6968d0e6b467265c1aa1e565f73e22fbd11101b2200be87821cf8a86d1`
- [m4.files/codigo/sync.sql](../../projects/m4-backend-lovable-propio/m4.files/codigo/sync.sql) · SHA-256 `6438e407af606d7122a75017b0baad3dd143912928ae6c9f68c935f92116fbf8`
- [m4.files/codigo/web/index.html](../../projects/m4-backend-lovable-propio/m4.files/codigo/web/index.html) · SHA-256 `68be693fc11d0b54ce2bc3a1ed4ddee1f74c7eab0572187c696b9636f3697bce`
- [m4.files/codigo/web/package-lock.json](../../projects/m4-backend-lovable-propio/m4.files/codigo/web/package-lock.json) · SHA-256 `1f0bbc516a95cea1fe92a4e6fdcab8ea20846e615b52a1ba53292443d22435bf`
- [m4.files/codigo/web/package.json](../../projects/m4-backend-lovable-propio/m4.files/codigo/web/package.json) · SHA-256 `9c494ecb9bd1c36f7f07c09d22ba405c24b395dea4ad3f5e200d8966a5e2051e`
- [m4.files/codigo/web/src/App.jsx](../../projects/m4-backend-lovable-propio/m4.files/codigo/web/src/App.jsx) · SHA-256 `7a10e142144855ccff9904fe4f36c9ebb522b7fb511fc0728aa7dae0abacb2e7`
- [m4.files/codigo/web/src/main.jsx](../../projects/m4-backend-lovable-propio/m4.files/codigo/web/src/main.jsx) · SHA-256 `61f05f5c0cb08c842c7f1889c5c78825bca28cf22ae062e473ea9d72c8c013c9`
- [m4.files/codigo/web/src/style.css](../../projects/m4-backend-lovable-propio/m4.files/codigo/web/src/style.css) · SHA-256 `48cea226d1afba9fec163328969516cb45371e33ffd6afe4fa97f30547da3873`
- [m4.files/codigo/web/vite.config.js](../../projects/m4-backend-lovable-propio/m4.files/codigo/web/vite.config.js) · SHA-256 `99fbb8ce7e92c85f103f41fad1ab7a8a8f0fd70393e47a162064c7d4adf002da`
- [project.yaml](../../projects/m4-backend-lovable-propio/project.yaml) · SHA-256 `0b889cd741b28150561992eed806739fbc3b5814d6fbeca7be6a466eceea3057`
