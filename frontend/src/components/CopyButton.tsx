import { useState } from 'react';
import { ClipboardCopy, Check } from 'lucide-react';

interface Props {
  text: string;
}

export default function CopyButton({ text }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable (non-HTTPS, etc.) — silent fail
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 transition-colors text-xs font-mono group"
      title={copied ? 'Copied!' : 'Copy to clipboard'}
    >
      <span className="truncate max-w-[180px]">{text}</span>
      {copied ? (
        <Check className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
      ) : (
        <ClipboardCopy className="h-3.5 w-3.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
      )}
    </button>
  );
}
