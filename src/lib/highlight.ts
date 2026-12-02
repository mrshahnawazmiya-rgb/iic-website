import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-java';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Java syntax highlighting to HTML. Works on the server and in the browser. */
export function highlightJava(src: string) {
  try {
    return Prism.highlight(src, Prism.languages.java, 'java');
  } catch {
    return esc(src);
  }
}
