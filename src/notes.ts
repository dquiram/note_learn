export const NOTE_NAMES = [
  "c", "c#", "d", "d#", "e",
  "f", "f#", "g", "g#", "a", "a#", "b",
] as const;

export const isSharpMidi = (midi: number) => [1, 3, 6, 8, 10].includes(midi % 12);
