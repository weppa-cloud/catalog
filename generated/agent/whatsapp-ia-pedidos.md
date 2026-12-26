# Desplegar Toma pedidos por WhatsApp con IA con Weppa

Manifiesto `weppa.whatsapp-ia-pedidos` · versión `1.0.2` · formato `weppa.co/v1alpha2`.

Sin certificación vinculada a este paquete.

## Requisitos

- La conexión de WhatsApp usa Evolution API, una integración no oficial. WhatsApp puede bloquear el número.
- Motor recomendado para Chatwoot: Pro, según el tamaño base de su receta.

1. Comprueba si Weppa está disponible en tu cliente MCP. Si falta, agrega el servidor remoto [Weppa](https://mcp.weppa.co/mcp) con transporte Streamable HTTP y pide al usuario que autorice su cuenta mediante OAuth. Usa la [guía de conexión](https://weppa.ai/es/docs/empezar/) para el cliente que corresponda. Retoma cuando la conexión esté disponible.
2. Abre [el manifiesto](../../projects/whatsapp-ia-pedidos/project.yaml) y [la ficha técnica con el inventario de archivos](../items/whatsapp-ia-pedidos.json). Resuelve las rutas relativas en el mismo commit de GitHub que sirvió esta página. Verifica las huellas antes de crear recursos. Si falta un archivo, no coincide la revisión o no puedes resolver un requisito, informa el problema antes de continuar.
3. Verifica la cuenta y el destino con el usuario. Sigue las dependencias, respeta el responsable de cada paso y pide las confirmaciones del manifiesto. Gestiona los secretos por nombre en Weppa. El dueño introduce sus valores en el canal de claves de Weppa.
4. Ejecuta las comprobaciones del manifiesto y comunica el resultado observado. Si necesitas reintentar, consulta primero el estado del destino.

## Archivos del paquete

- [project.yaml](../../projects/whatsapp-ia-pedidos/project.yaml) · SHA-256 `6b9c07a3e745ecf12feb047ad966794caf5078c6b25951933701760cb8102c54`
- [whatsapp-tutorial.files/automatizaciones/asistente-whatsapp.mjs](../../projects/whatsapp-ia-pedidos/whatsapp-tutorial.files/automatizaciones/asistente-whatsapp.mjs) · SHA-256 `039d73f1080666f9c1ad4a0486d1d2649a0a8c0cdc9e0491278d17ded6653a51`
- [whatsapp-tutorial.files/automatizaciones/automations.json](../../projects/whatsapp-ia-pedidos/whatsapp-tutorial.files/automatizaciones/automations.json) · SHA-256 `98cd4fbfbadcc170cc2e60b253c48a56a688c734737c326f78abe072c4f09b6a`
- [whatsapp-tutorial.files/semillas/etiquetas.json](../../projects/whatsapp-ia-pedidos/whatsapp-tutorial.files/semillas/etiquetas.json) · SHA-256 `2cb5fb5b8b868063261cc2e8037faba83c28df15c20e811625edcf317b347d7b`
- [whatsapp-tutorial.files/semillas/modulos.txt](../../projects/whatsapp-ia-pedidos/whatsapp-tutorial.files/semillas/modulos.txt) · SHA-256 `1b16ef66fb7338daf7983b32443debba3cce22fb9c093e841da7bfae0c31f5a6`
- [whatsapp-tutorial.files/semillas/productos.csv](../../projects/whatsapp-ia-pedidos/whatsapp-tutorial.files/semillas/productos.csv) · SHA-256 `d91b3e848066e3a7870ec5391f50410e43a8833feb07058a6a03dab730a1e2b2`
