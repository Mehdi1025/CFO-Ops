/** Parse content stored by POST /api/audit (`## Résumé` + separator + détails Gemini). */
export function parseStoredReportContent(content: string): {
  summary: string;
  detailMarkdown: string;
} {
  const separator = "\n\n---\n\n";
  const header = "## Résumé\n\n";
  if (content.startsWith(header) && content.includes(separator)) {
    const rest = content.slice(header.length);
    const idx = rest.indexOf(separator);
    if (idx !== -1) {
      return {
        summary: rest.slice(0, idx).trim(),
        detailMarkdown: rest.slice(idx + separator.length).trim(),
      };
    }
  }
  return { summary: "", detailMarkdown: content.trim() };
}
