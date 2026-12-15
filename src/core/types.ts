export interface Word {
  id: number; // syllabus sequence number
  l: number; // HSK level 1-5
  h: string; // hanzi
  alt?: string[]; // accepted shorter forms (e.g. 有点儿 / 有一点儿)
  p: string; // pinyin with tone marks, as printed in the syllabus
  pn: string; // numbered pinyin, one syllable per hanzi: "dian4 hua4"
  pos: string[]; // parts of speech (Chinese abbreviations from the syllabus)
  m: string[]; // English meanings
  s: string[]; // example sentence ids
}
export interface Sentence { zh: string; py: string; en: string; a?: string; as?: string; l: number }
export interface CharInfo { p: string; m: string; l: number; o: boolean }
export interface Lesson { n: number; l: number; w: number[]; c: string[]; g?: string[] }
export interface GrammarExample { zh: string; py: string; en: string }
export type GrammarDrill =
  | { type: 'fill'; zh: string; answer: string; options: string[]; en: string }
  | { type: 'order'; tokens: string[]; en: string; /** other correct orders */ accept?: string[][] };
export interface GrammarPoint {
  id: string; level: number; title: string; pattern: string; explanation: string;
  examples: GrammarExample[]; drills: GrammarDrill[];
}
export interface PassageQuestion { zh: string; en: string; options: string[]; optionsEn: string[]; answer: number }
/** Exam-style passage: a dialogue (listening) or a short text (reading), with comprehension questions. */
export interface Passage {
  id: string; level: number; type: 'dialogue' | 'text'; title: string; lines: string[]; en: string[];
  questions: PassageQuestion[];
  /** lesson after which every character in it has been taught */
  unlock: number;
}
export interface Course {
  words: Word[]; byId: Map<number, Word>; lessons: Lesson[]; chars: Record<string, CharInfo>;
  sentences: Record<string, Sentence>; grammar: GrammarPoint[]; grammarById: Map<string, GrammarPoint>;
  passages: Passage[]; passageById: Map<string, Passage>;
}

/** Card id: "w:<wordId>" (vocabulary), "c:<char>" (handwriting), "g:<grammarId>" (grammar), "p:<passageId>" (passage). */
export type CardKind = 'w' | 'c' | 'g' | 'p';
export const cardId = (kind: CardKind, ref: string | number) => `${kind}:${ref}`;
export const parseCardId = (id: string) => ({ kind: id[0] as CardKind, ref: id.slice(2) });

/** Skills a card can be practised in. A vocabulary card rotates through several. */
export type Skill = 'reading' | 'listening' | 'speaking' | 'writing' | 'grammar';

/** Short human label for any card id (used in result lists). */
export function cardLabel(course: Course, id: string): string {
  const { kind, ref } = parseCardId(id);
  if (kind === 'w') return course.byId.get(+ref)?.h ?? id;
  if (kind === 'c') return ref;
  if (kind === 'p') return course.passageById.get(ref)?.title ?? id;
  return course.grammarById.get(ref)?.title ?? id;
}
