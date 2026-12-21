/** Accept the headings used by both older generated explanations and reviewed ones. */
export function splitExplanation(text: string): { summary: string; detail: string | null; analysis: string | null } {
  const heading = /\*\*(Explicació detallada|Anàlisi d'opcions falses|Anàlisi de les opcions):\*\*/gi;
  const matches = Array.from(text.matchAll(heading));
  const sections = { summary: text.slice(0, matches[0]?.index ?? text.length).trim(), detail: null as string | null, analysis: null as string | null };
  matches.forEach((match, i) => {
    const body = text.slice(match.index! + match[0].length, matches[i + 1]?.index ?? text.length).trim();
    if (match[1].toLowerCase().startsWith("explicació")) sections.detail = body;
    else sections.analysis = body;
  });
  return sections;
}
