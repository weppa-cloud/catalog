# Desplegar Atiende tus chats con n8n detrás con Weppa

Manifiesto `weppa.n8n-atencion` · versión `1.0.1` · formato `weppa.co/v1alpha2`.

Sin certificación vinculada a este paquete.

1. Comprueba si Weppa está disponible en tu cliente MCP. Si falta, agrega el servidor remoto [Weppa](https://mcp.weppa.co/mcp) con transporte Streamable HTTP y pide al usuario que autorice su cuenta mediante OAuth. Usa la [guía de conexión](https://weppa.ai/es/docs/empezar/) para el cliente que corresponda. Retoma cuando la conexión esté disponible.
2. Abre [el manifiesto](../../projects/n8n-atencion/project.yaml) y [la ficha técnica con el inventario de archivos](../items/n8n-atencion.json). Resuelve las rutas relativas en el mismo commit de GitHub que sirvió esta página. Verifica las huellas antes de crear recursos. Si falta un archivo, no coincide la revisión o no puedes resolver un requisito, informa el problema antes de continuar.
3. Verifica la cuenta y el destino con el usuario. Sigue las dependencias, respeta el responsable de cada paso y pide las confirmaciones del manifiesto. Gestiona los secretos por nombre en Weppa. El dueño introduce sus valores en el canal de claves de Weppa.
4. Ejecuta las comprobaciones del manifiesto y comunica el resultado observado. Si necesitas reintentar, consulta primero el estado del destino.

## Archivos del paquete

- [g-n8n.files/semillas/responder.json](../../projects/n8n-atencion/g-n8n.files/semillas/responder.json) · SHA-256 `2f54cdd87c962db65dc8e3d7d1b440e92acbdb2b813b595ff6c9cb5bb1490f20`
- [project.yaml](../../projects/n8n-atencion/project.yaml) · SHA-256 `b97ccfa9b3a33291a65c308426a9fa07123a000ab74c9ce466370ae4af58f6e3`
