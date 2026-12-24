# Desplegar Una página que te avisa cuando te escriben con Weppa

Manifiesto `weppa.sitio-con-avisos` · versión `1.0.0` · formato `weppa.co/v1alpha2`.

Sin certificación vinculada a este paquete.

## Requisitos

- El formulario de este proyecto usa Weppa Sites en el nodo Front.

1. Comprueba si Weppa está disponible en tu cliente MCP. Si falta, agrega el servidor remoto [Weppa](https://mcp.weppa.co/mcp) con transporte Streamable HTTP y pide al usuario que autorice su cuenta mediante OAuth. Usa la [guía de conexión](https://weppa.ai/es/docs/empezar/) para el cliente que corresponda. Retoma cuando la conexión esté disponible.
2. Abre [el manifiesto](../../projects/sitio-con-avisos/project.yaml) y [la ficha técnica con el inventario de archivos](../items/sitio-con-avisos.json). Resuelve las rutas relativas en el mismo commit de GitHub que sirvió esta página. Verifica las huellas antes de crear recursos. Si falta un archivo, no coincide la revisión o no puedes resolver un requisito, informa el problema antes de continuar.
3. Verifica la cuenta y el destino con el usuario. Sigue las dependencias, respeta el responsable de cada paso y pide las confirmaciones del manifiesto. Gestiona los secretos por nombre en Weppa. El dueño introduce sus valores en el canal de claves de Weppa.
4. Ejecuta las comprobaciones del manifiesto y comunica el resultado observado. Si necesitas reintentar, consulta primero el estado del destino.

## Archivos del paquete

- [f-site.files/automatizaciones/automations.json](../../projects/sitio-con-avisos/f-site.files/automatizaciones/automations.json) · SHA-256 `7a9c9d644a2229d7542c80c80171231b7c4f9a53df98406db79159e9bf7d76af`
- [f-site.files/automatizaciones/contact.mjs](../../projects/sitio-con-avisos/f-site.files/automatizaciones/contact.mjs) · SHA-256 `451746206fe88301ddfc4d123aec2a84b79b9195106649add062af116b0301a5`
- [f-site.files/semillas/colecciones.json](../../projects/sitio-con-avisos/f-site.files/semillas/colecciones.json) · SHA-256 `1bc9e9756cd2224d74bd63c21fb516c2739ad93f81c5529388c88a64e70edacc`
- [project.yaml](../../projects/sitio-con-avisos/project.yaml) · SHA-256 `d018fcd3b55f65d015d3349a8474eb5bcf068d3a3160b0a3d073a0a05ea2249a`
