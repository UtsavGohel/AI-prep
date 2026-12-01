import { useState } from 'react';
import { mdParts } from '../lib/plan';

// Inline code that looks like a shell command can be clicked to copy.
const COMMAND = /^(uv|npm|npx|pip|git|docker|curl|cdk|aws|ollama|python|export|cd|node|brew|make|ant)\b/;

function CopyCode({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* clipboard blocked: the text is still selectable */
    }
  };
  return (
    <code className={`code-copy ${copied ? 'copied' : ''}`} onClick={copy} title="Click to copy" role="button" tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' ? copy(e) : null)}>
      {text}
    </code>
  );
}

export default function Md({ text, copyable = false }) {
  return mdParts(text).map((p, i) => {
    if (p.bold) return <strong key={i}>{p.text}</strong>;
    if (p.code) return copyable && COMMAND.test(p.text) ? <CopyCode key={i} text={p.text} /> : <code key={i}>{p.text}</code>;
    return <span key={i}>{p.text}</span>;
  });
}
