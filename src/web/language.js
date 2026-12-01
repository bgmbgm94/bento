// The language the web version's AI writes in (Settings → Language), added to its instructions as the Mac app does
// (electron/ipc/plan-limits.cjs).
let voice = 'English';
export const setVoice = (v) => {
  voice = v || 'English';
};
export const PROMPT_LANGUAGE = () =>
  voice === 'English'
    ? ''
    : `\n\nLANGUAGE: Write every human-readable string (titles, paragraphs, pseudocode, notes, labels, quiz, hints, terms, answers) in ${voice}. Keep code, identifiers, file paths and JSON keys exactly as they are, in English. Technical terms may keep their common English name with the ${voice} word next to it.`;
