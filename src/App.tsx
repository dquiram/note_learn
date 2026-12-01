import React, { useEffect, useRef, useState } from "react";
import { Renderer, Stave, StaveNote, Formatter, Voice, Accidental } from "vexflow";
import * as Tone from "tone";
import PianoKeyboard from "./PianoKeyboard";
import { NOTE_NAMES } from "./notes";

type Clef = "treble" | "bass";

/**
 * VexFlow key for a MIDI note, e.g. 60 -> "c/4", 61 -> "c#/4".
 * The clef is given to the StaveNote itself (see below), so VexFlow places the
 * note correctly on the treble or the bass staff.
 */
function midiToVexflowKey(midi: number): string {
  const name = NOTE_NAMES[midi % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${name}/${octave}`;
}

function midiToToneName(midi: number) {
  const octave = Math.floor(midi / 12) - 1;
  const name = NOTE_NAMES[midi % 12].toUpperCase();
  return `${name}${octave}`;
}

function randomMidi(min = 36, max = 84) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomClef(): Clef {
  return Math.random() > 0.5 ? "treble" : "bass";
}

// Logical size of the staff drawing. The SVG is scaled to the screen width.
const STAFF_W = 320;
const STAFF_H = 250;

interface AppProps {
  exerciseType?: "single" | "triad";
  timerEnabled?: boolean;
  timePerExercise?: number;
  onExit?: () => void;
}

export const App: React.FC<AppProps> = ({
  exerciseType = "single",
  timerEnabled = false,
  timePerExercise = 5000,
  onExit,
}) => {
  const vfRef = useRef<HTMLDivElement | null>(null);
  const synthRef = useRef<Tone.Synth | null>(null);

  const initialClef = useRef<Clef>(randomClef()).current;
  const [currentClef, setCurrentClef] = useState<Clef>(initialClef);
  const [currentNotes, setCurrentNotes] = useState<number[]>(() => getNextExercise(initialClef));
  const [message, setMessage] = useState("");
  const [highlight, setHighlight] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(timePerExercise);

  function getNextExercise(clef: Clef): number[] {
    if (exerciseType === "single") {
      if (clef === "treble") return [randomMidi(60, 84)]; // C4–C6
      else return [randomMidi(36, 59)];                   // C2–B3
    }

    // triad
    let root: number;
    if (clef === "treble") root = randomMidi(60, 72); // C4–C5
    else root = randomMidi(36, 48);                  // C2–C3
    return [root, root + 4, root + 7];
  }

  function nextExercise() {
    const clef = randomClef();
    setCurrentClef(clef);
    setCurrentNotes(getNextExercise(clef));
    setMessage("");
  }

  useEffect(() => {
    const synth = new Tone.Synth().toDestination();
    synthRef.current = synth;

    return () => {
      synth.dispose();
      synthRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!vfRef.current) return;
    vfRef.current.innerHTML = "";

    const renderer = new Renderer(vfRef.current, Renderer.Backends.SVG);
    renderer.resize(STAFF_W, STAFF_H);
    const context = renderer.getContext();

    // Make the drawing scale with the screen instead of having a fixed pixel size.
    const svg = vfRef.current.querySelector("svg");
    if (svg) {
      svg.setAttribute("viewBox", `0 0 ${STAFF_W} ${STAFF_H}`);
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      svg.style.width = "100%";
      svg.style.height = "auto";
      svg.style.display = "block";
    }

    const trebleStave = new Stave(10, 10, STAFF_W - 20);
    trebleStave.addClef("treble").setContext(context).draw();
    const bassStave = new Stave(10, 100, STAFF_W - 20);
    bassStave.addClef("bass").setContext(context).draw();

    const notes = currentNotes.map((midi) => {
      const vfKey = midiToVexflowKey(midi);
      const n = new StaveNote({ keys: [vfKey], duration: "q", clef: currentClef });
      if (vfKey.includes("#")) n.addModifier(new Accidental("#"));
      return n;
    });

    const voice = new Voice({ numBeats: 1, beatValue: 4 });
    voice.setStrict(false);
    voice.addTickables(notes);

    const staveToDraw = currentClef === "treble" ? trebleStave : bassStave;
    new Formatter().joinVoices([voice]).format([voice], STAFF_W - 120);
    voice.draw(context, staveToDraw);
  }, [currentNotes, currentClef]);

  useEffect(() => {
    if (!timerEnabled) return;
    setTimeLeft(timePerExercise);
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0) {
          const clef = randomClef();
          setCurrentClef(clef);
          setCurrentNotes(getNextExercise(clef));
          setMessage("");
          return timePerExercise;
        }
        return t - 100;
      });
    }, 100);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerEnabled, timePerExercise]);

  function playMidi(midi: number) {
    // Browsers (iOS Safari especially) only allow audio after a tap, and the
    // audio context has to be resumed inside that tap.
    Tone.start()
      .then(() => synthRef.current?.triggerAttackRelease(midiToToneName(midi), "8n"))
      .catch(() => undefined);
  }

  function handlePress(midi: number) {
    playMidi(midi);
    setHighlight(midi);

    if (currentNotes.includes(midi)) {
      setMessage("✅ Correct!");
      setTimeout(() => {
        const clef = randomClef();
        setCurrentClef(clef);
        setCurrentNotes(getNextExercise(clef));
        setMessage("");
        setHighlight(null);
      }, 700);
    } else {
      setMessage("❌ Try again!");
      setTimeout(() => setHighlight(null), 500);
    }
  }

  return (
    <div className="practice">
      <header className="practice-top">
        <button type="button" className="btn btn-small" onClick={onExit} aria-label="Back to setup">
          ← Setup
        </button>
        {timerEnabled && <span className="timer">⏱ {(timeLeft / 1000).toFixed(1)}s</span>}
        <button type="button" className="btn btn-small" onClick={nextExercise}>
          New note
        </button>
      </header>

      <p className="prompt">
        Tap the piano key that matches the note{exerciseType === "triad" ? "s" : ""} below
      </p>

      <div ref={vfRef} className="staff" />

      <p className="message" role="status" aria-live="polite">
        {message}
      </p>

      <PianoKeyboard
        onPress={handlePress}
        highlight={highlight}
        focusMidi={currentClef === "treble" ? 72 : 48}
      />
    </div>
  );
};
