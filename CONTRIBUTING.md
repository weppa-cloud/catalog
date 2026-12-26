# Cómo contribuir

El catálogo es la fuente de las fichas que ven el sitio, el visor y los agentes. Este repositorio es público: no incluyas enlaces privados, notas internas, claves ni nombres de clientes.

## Parte técnica

Sigue [projects/README.md](projects/README.md). Después ejecuta `npm ci`, `npm run build` y `npm run check`.

## Contenido y SEO

Cada ficha puede tener `content/<id>.json`. La página de una ficha sale en Google **solo si tiene ese archivo**.

```json
{
  "slug": "asistente-whatsapp-pedidos",
  "title": "Asistente de WhatsApp con IA para tomar pedidos",
  "description": "Qué resuelve y para quién, en una o dos frases.",
  "body": ["Un párrafo por elemento."],
  "useCases": ["Cuándo conviene."],
  "faq": [{ "question": "¿Qué necesito tener?", "answer": "..." }]
}
```

`npm run check` exige:

- `slug`: minúsculas, números y guiones; único. No lo cambies después de publicar, porque es la dirección de la página.
- `title`: entre 20 y 60 caracteres; único.
- `description`: entre 70 y 160 caracteres.
- `body`, `useCases`: al menos un párrafo y dos casos.
- `faq`: al menos tres preguntas.

Al revisar se comprueba además que:

- Cada afirmación salga del paquete (manifiesto, requisitos, pruebas) o de una fuente enlazada.
- No haya precios, cifras sin medir, comparaciones con competidores ni promesas de funciones que no existen.
- El texto diga las limitaciones y los errores conocidos.
- El español sea neutro y de tú.

## Texto de los pasos

Cada acción de un paso (`do:`) tiene su frase en `assets/steps.json`. Si añades una acción, añade su texto: sin él, `npm run build` falla.

Cada ficha tiene **una sola** categoría en `categories` de `assets/web.json`.

Cada conexión `calls`, `notifies`, `egress` o `mcp` lleva su «para qué» en `web.links.<id>` de `assets/web.json`. Los ids de piezas y conexiones quedan fijados en `assets/ids.json`: no renombres un id publicado. Una receta nueva declara su familia en `assets/families.json`.

`assets/web.json` puede reescribir lo que ve el dueño sin tocar el paquete: `steps.<id>` (texto, o `null` para quitarlo) y `checks.<id>`.
