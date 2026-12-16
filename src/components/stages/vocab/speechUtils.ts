export type SpeechAccent = 'en-GB' | 'en-US';

export function speakEnglish(
  text: string,
  accent: SpeechAccent = 'en-US',
  rate = 1
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  const clean = text.replace(/\([^)]*\)/g, '').trim();
  if (!clean) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = accent;
    utterance.rate = rate;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const exactVoice =
        voices.find(
          (v) =>
            v.lang.toLowerCase() === accent.toLowerCase() &&
            (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Microsoft'))
        ) ||
        voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase()) ||
        voices.find((v) =>
          accent === 'en-GB'
            ? v.lang.toLowerCase().startsWith('en-gb') || v.name.toLowerCase().includes('uk')
            : v.lang.toLowerCase().startsWith('en-us') || v.lang.toLowerCase().startsWith('en')
        );

      if (exactVoice) {
        utterance.voice = exactVoice;
      }
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeVocabText(input: string): string {
  return input
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[-–—/]+/g, ' ')
    .replace(/[.,!?;:'"`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildLetterHint(word: string, revealLevel: 1 | 2): string {
  const clean = word.replace(/\([^)]*\)/g, '').trim();
  const tokens = clean.split(/(\s+|-|\/)/);
  return tokens
    .map((tok) => {
      if (!tok || /^(\s+|-|\/)$/.test(tok)) return tok;
      return tok
        .split('')
        .map((ch, idx) => {
          if (idx === 0) return ch;
          if (revealLevel === 2 && (idx === tok.length - 1 || idx % 3 === 0)) return ch;
          return '_';
        })
        .join(' ');
    })
    .join('  ');
}
