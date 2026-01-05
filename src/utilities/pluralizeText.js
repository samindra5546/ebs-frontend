export function pluralizeText({ baseText = '', listSize = 0 }) {
  if (!baseText) return null;

  return `${baseText}${listSize > 1 ? 's' : ''}`;
}

