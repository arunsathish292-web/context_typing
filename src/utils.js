/**
 * Split original sentence into parts, marking error words.
 */
export function highlightOriginal(text, changes) {
  if (!changes || changes.length === 0) return [{ text, type: 'normal' }];
  let parts = [{ text, type: 'normal' }];
  for (const change of changes) {
    parts = parts.flatMap((part) => {
      if (part.type !== 'normal') return [part];
      const idx = part.text.toLowerCase().indexOf(change.original.toLowerCase());
      if (idx === -1) return [part];
      return [
        { text: part.text.slice(0, idx), type: 'normal' },
        { text: part.text.slice(idx, idx + change.original.length), type: 'error', change },
        { text: part.text.slice(idx + change.original.length), type: 'normal' },
      ];
    });
  }
  return parts.filter((p) => p.text !== '');
}

/**
 * Split corrected sentence into parts, marking fixed words.
 */
export function highlightCorrected(text, changes) {
  if (!changes || changes.length === 0) return [{ text, type: 'normal' }];
  let parts = [{ text, type: 'normal' }];
  for (const change of changes) {
    parts = parts.flatMap((part) => {
      if (part.type !== 'normal') return [part];
      const idx = part.text.toLowerCase().indexOf(change.corrected.toLowerCase());
      if (idx === -1) return [part];
      return [
        { text: part.text.slice(0, idx), type: 'normal' },
        { text: part.text.slice(idx, idx + change.corrected.length), type: 'fixed', change },
        { text: part.text.slice(idx + change.corrected.length), type: 'normal' },
      ];
    });
  }
  return parts.filter((p) => p.text !== '');
}

export const EXAMPLES = [
  "I want to eat a pairs for breakfast today",
  "The whether outside is quite cold and windy",
  "She went to the market to bye some vegetables",
  "He through the ball very far across the field",
  "The patients of the doctor was very kind to me",
  "I need to right a letter to my professor",
  "Their going to the park after school today",
];

export const TYPE_COLORS = {
  homophone: { bg: 'rgba(251,191,36,0.15)', text: '#fbbf24', border: '#d97706' },
  semantic:  { bg: 'rgba(239,68,68,0.15)',  text: '#f87171', border: '#dc2626' },
  spelling:  { bg: 'rgba(168,85,247,0.15)', text: '#c084fc', border: '#9333ea' },
  grammar:   { bg: 'rgba(59,130,246,0.15)', text: '#60a5fa', border: '#2563eb' },
};
