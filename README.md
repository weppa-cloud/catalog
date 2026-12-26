# Catálogo de Weppa

Los manifiestos describen Projects y Apps. Cada carpeta de `projects/` contiene un `project.yaml` y los archivos de su paquete. Ambos grupos usan el formato 4.4, `weppa.co/v1alpha2` y `kind: Project`.

[Abre el visor de Weppa](https://visor.weppa.co/?utm_source=github-repo).

<!-- catalog-count:start -->
Manifiestos: 44 (6 proyectos y 38 apps). Apps candidatas: 5.
<!-- catalog-count:end -->

## Consulta

1. Lee [el índice](generated/index.json) y usa el resultado y cuándo elegirlo para seleccionar una ficha.
2. Abre únicamente el detalle indicado. Consulta las entradas requeridas, los responsables y las comprobaciones.
3. Lee el manifiesto y sus archivos desde el mismo commit que el índice. Comprueba las huellas del inventario y valida el paquete antes de iniciar cambios. Consulta la cuenta y el destino antes de reintentar. Los nombres de clave identifican secretos que se configuran por el canal de Weppa.

El sitio, el visor y el agente pueden leer los mismos archivos generados desde una revisión fijada. El grupo de la ficha se calcula a partir de las apps y automatizaciones declaradas. El catálogo muestra la certificación cuando la evidencia coincide con la versión y la huella del paquete.

## Pedido para el agente

El sitio y el visor copian `agentPrompt` para la misma ficha y revisión. El texto contiene la URL corta de `agentUrl`. El sitio resuelve ese ID en el índice que sirve y redirige a `https://raw.githubusercontent.com/weppa-cloud/catalog/<commit>/<agentPath>` usando el commit de esa revisión. La ruta del archivo se expresa desde la raíz del repositorio. Las fichas candidatas carecen de estos tres campos.

La ficha Markdown explica cómo autorizar el MCP de Weppa y referencia un manifiesto con su inventario. Recupera todos los archivos desde el commit del enlace y verifica las huellas antes de ejecutar. La ficha enumera la huella de cada archivo del paquete.

## Apps de una sola pieza

`standalone-apps.json` selecciona las 7 recetas y 30 plantillas del prototipo. El generador deriva el manifiesto en `generated/manifests/<id>/project.yaml` y lo valida con el mismo esquema que los paquetes de `projects/`. Las fichas muestran el origen `weppa-recipe` («Receta de Weppa») o `community-template` («Plantilla de Comunidad»).

`manifestValidation: passed` indica que el YAML pasó el validador. `verification: not-established` se muestra como «Sin evidencia de despliegue vinculada». La verificación se refiere al paquete, a su versión y a sus dependencias. Las fichas muestran «Certificada», «Sin certificación» o «Con un error conocido» cuando el paquete tiene un fallo identificado. Las candidatas sin paquete mantienen `untested` («Sin probar»).

## Apps candidatas

El índice incluye `candidates` para las apps aprobadas sin receta que esperan un paquete válido (#9386). El estado `untested` se muestra como «Sin probar». El sitio y el visor pueden mostrar estas fichas sin acción de despliegue.

## Gráficos

`generated/items/<id>.json` trae el grafo en `graph`: piezas, familia y conexiones con sentido ([formato](schemas/graph.schema.json)). Las piezas salen del manifiesto y la familia, de su receta (`assets/families.json`). Solo una pieza `app-custom` puede declarar otra en `web.nodes.<pieza>.family`. El aspecto lo define la marca de Weppa, no este repositorio.

Si un nodo tiene `icon: null`, usa las dos letras de su app en `letters`. No se repiten entre apps. La clave es el ID de la ficha de la app. En un proyecto, busca el nodo en `apps` del detalle y usa su `recipe` o `template`. El código propio y las automatizaciones no llevan letras.

Weppa Sites se activa en el nodo Front cuando el proyecto usa sus capacidades. El proyecto «Una página que te avisa cuando te escriben» lo requiere por su formulario.

## Contenido y SEO

Título, descripción, texto y preguntas frecuentes de cada ficha viven en `content/<id>.json` y salen en `generated/items/<id>.json` como `seo`. Las reglas están en [CONTRIBUTING.md](CONTRIBUTING.md).

Los dibujos de cada proyecto salen de su manifiesto. Lo que la web necesita y el manifiesto no dice (perfiles, filtros, orden, categoría y nombres de las piezas) vive en `assets/web.json`.

## Desarrollo

Requiere Node.js 24. Ejecuta `npm ci`, `npm run build` y `npm run check`. Revisa los diagnósticos en la [guía del manifiesto](projects/README.md). Cada cambio en los archivos de un paquete altera su huella. Las huellas sirven para verificar contenido obtenido desde una revisión confiable.

El validador y los ejemplos del paquete son de Weppa. Las dependencias y las imágenes referenciadas conservan sus propias licencias. Consulta [Apache 2.0](LICENSE) para el contenido de este repositorio.
