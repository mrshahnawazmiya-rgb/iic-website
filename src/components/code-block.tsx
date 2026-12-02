import { highlightJava } from '@/lib/highlight';

import { CopyButton } from './copy-button';

/** Server-rendered, syntax-highlighted Java block with a copy button. */
export function CodeBlock({ code }: { code: string }) {
  return (
    <div className="code">
      <CopyButton text={code} className="copy" />
      <pre><code dangerouslySetInnerHTML={{ __html: highlightJava(code) }} /></pre>
    </div>
  );
}
