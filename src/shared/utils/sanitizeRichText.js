import sanitizeHtml from 'sanitize-html';

/**
 * Sanitiser for stored rich text that gets injected with
 * `dangerouslySetInnerHTML`.
 *
 * Why this exists: requisition `remarks` is authored in Jodit, stored verbatim
 * by the API (a create/GetById round trip returns it byte-identical) and then
 * injected as raw HTML. React does not sanitise `dangerouslySetInnerHTML` at
 * all, and `innerHTML` still fires event-handler attributes - verified in a
 * browser that `<img onerror>`, `<iframe srcdoc>`, `<details open ontoggle>`,
 * `<input autofocus onfocus>` and `<video><source onerror>` all execute with no
 * user interaction. Only `<script>` is inert. Since the access token lives in
 * localStorage and no CSP is set, that is a full account-takeover primitive.
 *
 * This is deliberately NOT `cleanHTML.js`'s `clean()`: that one carries
 * Word-paste transforms tuned for the old admin editor (h1->h3, Mso list
 * classes -> li) and, more importantly, strips `style` off table cells - which
 * silently destroys the column widths real requisition tables rely on.
 *
 * Frontend sanitising is a mitigation, not the fix: the stored value is still
 * hostile, so any other consumer (report, email, PDF, mobile client) re-opens
 * the hole. The API should sanitise on write too.
 */

// Only length-ish and table-layout properties, each value regex-validated so a
// CSS payload (`width:expression(...)`, `background:url(javascript:...)`) can
// never survive as a "style".
const SAFE_STYLES = {
  width: [/^\d+(?:\.\d+)?(?:px|%|em|rem)$/],
  height: [/^\d+(?:\.\d+)?(?:px|%|em|rem)$/],
  'text-align': [/^(left|right|center|justify)$/],
  'font-size': [/^\d+(?:\.\d+)?(?:px|em|rem|%)$/],
  'border-collapse': [/^(collapse|separate)$/],
  border: [
    /^\d+px\s+(solid|dashed|dotted)\s+(#[0-9a-fA-F]{3,8}|rgba?\([\d.,\s]+\))$/
  ]
};

const RICH_TEXT_CONFIG = {
  allowedTags: [
    'p', 'br', 'hr', 'b', 'i', 'em', 'strong', 'u', 's', 'strike', 'span',
    'sub', 'sup', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
    'a', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td'
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    table: ['style'],
    th: ['style', 'colspan', 'rowspan'],
    td: ['style', 'colspan', 'rowspan'],
    p: ['style'],
    span: ['style']
  },
  // No `data:` - a data: URI is another script-execution route.
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedStyles: { '*': SAFE_STYLES },
  transformTags: {
    // Headings are demoted so stored content can't outrank the page's own
    // heading hierarchy; b/i normalised to their semantic equivalents.
    h1: 'h3',
    h2: 'h3',
    h5: 'strong',
    h6: 'strong',
    b: 'strong',
    i: 'em',
    // Force every link to be safe to click, whatever the stored markup said.
    a: (tagName, attribs) => ({
      tagName: 'a',
      attribs: {
        href: attribs?.href ?? '',
        target: '_blank',
        rel: 'noopener noreferrer nofollow'
      }
    })
  }
};

/**
 * @param {unknown} dirty - stored HTML, any shape (null/undefined tolerated).
 * @returns {string} HTML safe to pass to `dangerouslySetInnerHTML`.
 */
export const sanitizeRichText = (dirty) =>
  typeof dirty === 'string' && dirty ? sanitizeHtml(dirty, RICH_TEXT_CONFIG) : '';

export default sanitizeRichText;
