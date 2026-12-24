const connectGuide = 'https://weppa.ai/es/docs/empezar/';
const mcpEndpoint = 'https://mcp.weppa.co/mcp';

export function agentReference(id, title) {
  const agentUrl = `https://weppa.ai/d/${id}`;
  return {
    agentUrl,
    agentPath: `generated/agent/${id}.md`,
    agentPrompt: `Despliega ${title} con Weppa: ${agentUrl}`,
  };
}

export function buildAgentPage({id, title, manifest, knownIssue, requirements, certification}) {
  const packageDir = manifest.path.slice(0, manifest.path.lastIndexOf('/') + 1);
  const files = manifest.files.map(({path, sha256}) => {
    const label = path.replace(/[\[\]]/g, '\\$&');
    const url = (packageDir + path).split('/').map(encodeURIComponent).join('/');
    return `- [${label}](../../${url}) · SHA-256 \`${sha256}\``;
  }).join('\n');
  const warning = knownIssue ? ` **Con un error conocido.** ${knownIssue.description}` : '';
  const certificationText = certification
    ? `Certificada para esta versión. [Consulta la evidencia](../../${certification.evidencePath}).`
    : 'Sin certificación vinculada a este paquete.';
  const prerequisites = requirements?.map((item) => `- ${item}`).join('\n');
  return `# Desplegar ${title} con Weppa

Manifiesto \`${manifest.name}\` · versión \`${manifest.version}\` · formato \`${manifest.apiVersion}\`.

${certificationText}${warning}
${prerequisites ? `\n## Requisitos\n\n${prerequisites}\n` : ''}
1. Comprueba si Weppa está disponible en tu cliente MCP. Si falta, agrega el servidor remoto [Weppa](${mcpEndpoint}) con transporte Streamable HTTP y pide al usuario que autorice su cuenta mediante OAuth. Usa la [guía de conexión](${connectGuide}) para el cliente que corresponda. Retoma cuando la conexión esté disponible.
2. Abre [el manifiesto](../../${manifest.path}) y [la ficha técnica con el inventario de archivos](../items/${id}.json). Resuelve las rutas relativas en el mismo commit de GitHub que sirvió esta página. Verifica las huellas antes de crear recursos. Si falta un archivo, no coincide la revisión o no puedes resolver un requisito, informa el problema antes de continuar.
3. Verifica la cuenta y el destino con el usuario. Sigue las dependencias, respeta el responsable de cada paso y pide las confirmaciones del manifiesto. Gestiona los secretos por nombre en Weppa. El dueño introduce sus valores en el canal de claves de Weppa.
4. Ejecuta las comprobaciones del manifiesto y comunica el resultado observado. Si necesitas reintentar, consulta primero el estado del destino.

## Archivos del paquete

${files}
`;
}
