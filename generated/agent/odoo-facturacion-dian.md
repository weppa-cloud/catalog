# Desplegar Prueba la factura electrónica en Odoo con Weppa

Manifiesto `weppa.odoo-dian` · versión `1.0.1` · formato `weppa.co/v1alpha2`.

Sin certificación vinculada a este paquete.

## Requisitos

- Aporta el repositorio, el commit y la carpeta de tus módulos DIAN. El paquete incluye la lista de módulos.

1. Comprueba si Weppa está disponible en tu cliente MCP. Si falta, agrega el servidor remoto [Weppa](https://mcp.weppa.co/mcp) con transporte Streamable HTTP y pide al usuario que autorice su cuenta mediante OAuth. Usa la [guía de conexión](https://weppa.ai/es/docs/empezar/) para el cliente que corresponda. Retoma cuando la conexión esté disponible.
2. Abre [el manifiesto](../../projects/odoo-facturacion-dian/project.yaml) y [la ficha técnica con el inventario de archivos](../items/odoo-facturacion-dian.json). Resuelve las rutas relativas en el mismo commit de GitHub que sirvió esta página. Verifica las huellas antes de crear recursos. Si falta un archivo, no coincide la revisión o no puedes resolver un requisito, informa el problema antes de continuar.
3. Verifica la cuenta y el destino con el usuario. Sigue las dependencias, respeta el responsable de cada paso y pide las confirmaciones del manifiesto. Gestiona los secretos por nombre en Weppa. El dueño introduce sus valores en el canal de claves de Weppa.
4. Ejecuta las comprobaciones del manifiesto y comunica el resultado observado. Si necesitas reintentar, consulta primero el estado del destino.

## Archivos del paquete

- [facturacion-dian.files/semillas/modulos.txt](../../projects/odoo-facturacion-dian/facturacion-dian.files/semillas/modulos.txt) · SHA-256 `1ce6a0c5791ca745e9dbab625e743531e1573bf59aa24674b3644be1902f7259`
- [project.yaml](../../projects/odoo-facturacion-dian/project.yaml) · SHA-256 `ba763f5ce7b714881ef3c9123b595a801930e2276c72a2b83545545f648fdc9f`
