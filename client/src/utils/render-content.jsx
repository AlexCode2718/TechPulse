// Порт server-side renderContent: текст → абзацы (<p>, переносы строк → <br>) и блоки кода ```...``` → <pre><code>.
// React экранирует текст сам, поэтому XSS-безопасно.
export function renderContent(text) {
  const parts = String(text ?? '').split('```');
  const nodes = [];
  parts.forEach((part, index) => {
    if (index % 2 === 1) {
      nodes.push(
        <pre key={`code-${index}`}>
          <code>{part.replace(/^\n+/, '').replace(/\n+$/, '')}</code>
        </pre>,
      );
      return;
    }
    part
      .split(/\n{2,}/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean)
      .forEach((paragraph, pIndex) => {
        const lines = paragraph.split('\n');
        nodes.push(
          <p key={`p-${index}-${pIndex}`}>
            {lines.map((line, lIndex) => (
              <span key={lIndex}>
                {line}
                {lIndex < lines.length - 1 && <br />}
              </span>
            ))}
          </p>,
        );
      });
  });
  return nodes;
}
