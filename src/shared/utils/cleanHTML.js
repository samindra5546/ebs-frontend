import sanitizeHtml from 'sanitize-html';

export function clean(dirty) {
  if (!dirty) {
    return dirty;
  }

  // Convert embeds to a-tags

  dirty = sanitizeHtml(dirty, {
    allowedTags: [
      'img',
      'p',
      'h3',
      'h4',
      'br',
      'hr',
      'b',
      'i',
      'em',
      'strong',
      'a',
      'pre',
      'ul',
      'li',
      'ol',
      's',
      'strike',
      'span',
      'blockquote',
      'table',
      'th',
      'tr',
      'td',
      'thead',
      'tbody',
      'tfoot'
    ],
    allowedAttributes: {
      a: ['href', 'class', 'target', 'data-*'],
      span: ['class', 'style', 'data-*'],
      img: ['src'],
      '*': ['style', 'data-*']
    },
    allowedStyles: {
      '*': {
        // Only allow font-size and text-align styles for <p> tags
        'font-size': [/^\d+(?:px|em|rem|%)$/], // Allow values in px, em, rem, and %
        'text-align': [/^left$|^right$|^center$|^justify$/] // Allow specific values
      },
      p: {
        margin: [
          /^\d+(?:px|in)$/, // Single value
          /^\d+(?:px|in)\s\d+(?:px|in)$/, // Two values
          /^\d+(?:px|in)\s\d+(?:px|in)\s\d+(?:px|in)$/, // Three values
          /^\d+(?:px|in)\s\d+(?:px|in)\s\d+(?:px|in)\s\d+(?:px|in)$/ // Four values
        ],
        'text-indent': [/^\d+(?:px|in)$/]
      }
    },
    exclusiveFilter: (frame) => {
      return frame?.tag === 'span' && !frame.text.trim();
    },
    allowedIframeHostnames: ['https://www.youtube.com', 'player.vimeo.com'],
    parser: {
      lowerCaseTags: true
    },
    transformTags: {
      h1: 'h3',
      h2: 'h3',
      h3: 'h3',
      h4: 'h4',
      h5: 'strong',
      i: 'em',
      a: function (tagName, attribs) {
        return {
          tagName: 'a',
          attribs: {
            href: attribs.href,
            target: '_blank',
            rel: 'noopener noreferrer nofollow'
          }
        };
      },
      p: (tagName, attribs) => {
        // Transform specific p classes into li
        if (
          attribs.class === 'MsoListParagraphCxSpFirst' ||
          attribs.class === 'MsoListParagraphCxSpMiddle' ||
          attribs.class === 'MsoListParagraphCxSpLast'
        ) {
          return {
            tagName: 'li',
            attribs: { style: attribs.style || '', 'data-list': '1' } // Preserve style if exists
          };
        }

        if (attribs.style && attribs.style.includes('margin:')) {
          attribs.style = attribs.style.replace(
            /(\d*\.?\d+)in/g,
            (match, inchValue) => {
              return `${parseFloat(inchValue) * 96}px`; // 1 inch = 96 pixels
            }
          );
        }
        if (attribs.style && attribs.style.includes('text-indent:')) {
          attribs.style = attribs.style.replace(
            /(\d*\.?\d+)in/g,
            (match, inchValue) => {
              return `${parseFloat(inchValue) * 96}px`; // 1 inch = 96 pixels
            }
          );
        }

        // Clean up styles for other p tags
        const allowedStyles = [
          'font-size',
          'text-align',
          'margin',
          'text-indent'
        ];
        const style = attribs.style
          ? attribs.style
              .split(';')
              .filter((style) =>
                allowedStyles.some((allowed) =>
                  style.trim().startsWith(allowed)
                )
              )
              .join('; ')
          : '';
        return {
          tagName: 'p',
          attribs: { style }
        };
      },
      span: (tagName, attribs) => {
        // Remove <span> elements with class 'Wingdings'
        if (attribs.style && attribs.style.includes('font-family: Wingdings')) {
          return {
            tagName: 'span',
            text: ' '
          };
        }
        // Remove all styles except font-size and text-align
        const allowedStyles = ['font-size', 'text-align'];
        const style = attribs.style
          ? attribs.style
              .split(';')
              .filter((style) =>
                allowedStyles.some((allowed) =>
                  style.trim().startsWith(allowed)
                )
              )
              .join('; ')
          : '';
        return {
          tagName: 'span',
          attribs: { ...attribs, style }
        };
      },
      b: 'strong',
      s: 'strike'
    }
  });

  // remove empty html tags and duplicated linebreaks and returns
  dirty = dirty
    // remove all tags with "space only"
    .replace(/<[a-z-]+>[\s]+<\/[a-z-]+>/gim, '')
    // remove all iframes
    .replace(/(<iframe(?!.*?src=(['"]).*?\2)[^>]*)(>)[^>]*\/*>/gim, '')
    .replace(/[\n]{3,}/gim, '\n\n')
    // .replace(/(\r\n|\n\r|\r|\n)/g, '<br>$1')

    // replace all p tags with line breaks (and spaces) only by single linebreaks
    // limit linebreaks to max 2 (equivalent to html "br" linebreak)
    .replace(/(<br ?\/?>\s*){2,}/gim, '<br>')
    // remove additional linebreaks after p tags
    // .replace(
    //   /<\/(p|div|th|tr)>\s*(<br ?\/?>\s*)+\s*<(p|div|th|tr)>/gim,
    //   '</p><p>'
    // )
    // remove additional linebreaks inside p tags
    .replace(
      /<[a-z-]+>(<[a-z-]+>)*\s*(<br ?\/?>\s*)+\s*(<\/[a-z-]+>)*<\/[a-z-]+>/gim,
      ''
    )
    // remove additional linebreaks when first child inside p tags
    .replace(/<p>(\s*<br ?\/?>\s*)+/gim, '<p>')
    // remove additional linebreaks when last child inside p tags
    .replace(/(\s*<br ?\/?>\s*)+<\/p+>/gim, '</p>');

  return dirty;
}

