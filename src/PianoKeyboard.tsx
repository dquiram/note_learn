import React, { useEffect, useRef } from "react";
import { NOTE_NAMES, isSharpMidi } from "./notes";

// The exercises only use C2 (36) to C6 (84), so the keyboard covers exactly that
// instead of all 88 keys. That keeps the keys big enough to tap on a phone.
// If you add exercises with a wider range, widen these two numbers.
const KEY_MIN = 36; // C2
const KEY_MAX = 84; // C6

const WHITE_KEY_PX = 48;
const BLACK_KEY_PX = 30;

interface PianoKeyboardProps {
  onPress: (midi: number) => void;
  highlight?: number | null;
  /** Scroll the keyboard so this note is in the middle of the screen. */
  focusMidi?: number;
}

const keys: { midi: number; isSharp: boolean; label: string }[] = [];
for (let midi = KEY_MIN; midi <= KEY_MAX; midi++) {
  const octave = Math.floor(midi / 12) - 1;
  keys.push({
    midi,
    isSharp: isSharpMidi(midi),
    label: `${NOTE_NAMES[midi % 12].toUpperCase()}${octave}`,
  });
}
const whiteKeys = keys.filter((k) => !k.isSharp);

/** Index of the white key at or just below this MIDI note. */
function whiteIndexAtOrBelow(midi: number) {
  let idx = 0;
  whiteKeys.forEach((k, i) => {
    if (k.midi <= midi) idx = i;
  });
  return idx;
}

const PianoKeyboard: React.FC<PianoKeyboardProps> = ({ onPress, highlight, focusMidi }) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const firstScroll = useRef(true);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || focusMidi === undefined) return;
    const target = whiteIndexAtOrBelow(focusMidi) * WHITE_KEY_PX + WHITE_KEY_PX / 2 - el.clientWidth / 2;
    const left = Math.max(0, target);
    if (firstScroll.current) {
      el.scrollLeft = left;
      firstScroll.current = false;
    } else if (typeof el.scrollTo === "function") {
      el.scrollTo({ left, behavior: "smooth" });
    } else {
      el.scrollLeft = left;
    }
  }, [focusMidi]);

  const total = whiteKeys.length;

  return (
    <div className="keyboard-scroll" ref={scrollRef}>
      <div className="keyboard" style={{ width: total * WHITE_KEY_PX }}>
        {/* White keys */}
        <div className="white-keys">
          {whiteKeys.map((k) => (
            <button
              type="button"
              key={k.midi}
              className={"key-white" + (highlight === k.midi ? " is-hit" : "")}
              style={{ width: WHITE_KEY_PX }}
              onClick={() => onPress(k.midi)}
              aria-label={k.label}
            >
              <span className={"key-label" + (k.midi % 12 === 0 ? " is-c" : "")}>{k.label}</span>
            </button>
          ))}
        </div>

        {/* Black keys */}
        {keys
          .filter((k) => k.isSharp)
          .map((k) => {
            // The white key just to the left of this black key.
            const leftIndex = whiteIndexAtOrBelow(k.midi);
            return (
              <button
                type="button"
                key={k.midi}
                className={"key-black" + (highlight === k.midi ? " is-hit" : "")}
                style={{
                  left: (leftIndex + 1) * WHITE_KEY_PX - BLACK_KEY_PX / 2,
                  width: BLACK_KEY_PX,
                }}
                onClick={() => onPress(k.midi)}
                aria-label={k.label}
              />
            );
          })}
      </div>
    </div>
  );
};

export default PianoKeyboard;
