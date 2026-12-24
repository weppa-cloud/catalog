# Desplegar app-postgres-17 con Weppa

Manifiesto `weppa.solo-postgres-17` · versión `1.0.0` · formato `weppa.co/v1alpha2`.

1. Comprueba si Weppa está disponible en tu cliente MCP. Si falta, agrega el servidor remoto [Weppa](https://mcp.weppa.co/mcp) con transporte Streamable HTTP y pide al usuario que autorice su cuenta mediante OAuth. Usa la [guía de conexión](https://weppa.ai/es/docs/empezar/) para el cliente que corresponda. Retoma cuando la conexión esté disponible.
2. Abre [el manifiesto](../../generated/manifests/app-postgres-17/project.yaml) y [la ficha técnica con el inventario de archivos](../items/app-postgres-17.json). Resuelve las rutas relativas en el mismo commit de GitHub que sirvió esta página. Verifica las huellas antes de crear recursos. Si falta un archivo, no coincide la revisión o no puedes resolver un requisito, informa el problema antes de continuar.
3. Verifica la cuenta y el destino con el usuario. Sigue las dependencias, respeta el responsable de cada paso y pide las confirmaciones del manifiesto. Gestiona los secretos por nombre en Weppa.
4. Ejecuta las comprobaciones del manifiesto y comunica el resultado observado. Si necesitas reintentar, consulta primero el estado del destino.

## Archivos del paquete

- [project.yaml](../../generated/manifests/app-postgres-17/project.yaml) · SHA-256 `972b63e77bd208844801c172f585857f626f3f5412e4e46633726d2e85c38871`
