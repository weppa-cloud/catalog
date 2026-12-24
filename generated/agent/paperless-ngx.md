# Desplegar Paperless-ngx con Weppa

Manifiesto `weppa.solo-paperless-ngx` · versión `1.0.0` · formato `weppa.co/v1alpha2`.

Sin certificación vinculada a este paquete.

1. Comprueba si Weppa está disponible en tu cliente MCP. Si falta, agrega el servidor remoto [Weppa](https://mcp.weppa.co/mcp) con transporte Streamable HTTP y pide al usuario que autorice su cuenta mediante OAuth. Usa la [guía de conexión](https://weppa.ai/es/docs/empezar/) para el cliente que corresponda. Retoma cuando la conexión esté disponible.
2. Abre [el manifiesto](../../generated/manifests/paperless-ngx/project.yaml) y [la ficha técnica con el inventario de archivos](../items/paperless-ngx.json). Resuelve las rutas relativas en el mismo commit de GitHub que sirvió esta página. Verifica las huellas antes de crear recursos. Si falta un archivo, no coincide la revisión o no puedes resolver un requisito, informa el problema antes de continuar.
3. Verifica la cuenta y el destino con el usuario. Sigue las dependencias, respeta el responsable de cada paso y pide las confirmaciones del manifiesto. Gestiona los secretos por nombre en Weppa. El dueño introduce sus valores en el canal de claves de Weppa.
4. Ejecuta las comprobaciones del manifiesto y comunica el resultado observado. Si necesitas reintentar, consulta primero el estado del destino.

## Archivos del paquete

- [project.yaml](../../generated/manifests/paperless-ngx/project.yaml) · SHA-256 `42bfa43006617004eea418186c8091512436a20998f839b86d10c20ebf9a0654`
