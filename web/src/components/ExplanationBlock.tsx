import Markdown from "react-markdown";

import { splitExplanation } from "./explanation-sections";

export default function ExplanationBlock({ text }: { text: string }) {
  const { summary, detail, analysis } = splitExplanation(text);

  return (
    <div className="explanation-box">
      <div className="explanation-box__content">
        <Markdown>{summary}</Markdown>
      </div>
      {detail && (
        <details>
          <summary>
            <strong>Explicació detallada</strong>
          </summary>
          <div className="explanation-box__content">
            <Markdown>{detail}</Markdown>
          </div>
        </details>
      )}
      {analysis && (
        <details>
          <summary>
            <strong>Anàlisi d'opcions falses</strong>
          </summary>
          <div className="explanation-box__content">
            <Markdown>{analysis}</Markdown>
          </div>
        </details>
      )}
      <p className="ai-disclaimer">
        Explicació revisada i modificada per Joel (IA).
      </p>
    </div>
  );
}
