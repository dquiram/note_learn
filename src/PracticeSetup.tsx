import React, { useState } from "react";
import * as Tone from "tone";
import { App } from "./App";
import InstallHint from "./InstallHint";

type ExerciseType = "single" | "triad";

const STORAGE_KEY = "piano-trainer:setup";

function loadSetup(): { exerciseType: ExerciseType; timerEnabled: boolean } {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const s = JSON.parse(raw);
            return {
                exerciseType: s.exerciseType === "triad" ? "triad" : "single",
                timerEnabled: !!s.timerEnabled,
            };
        }
    } catch {
        // storage unavailable or corrupt: fall back to defaults
    }
    return { exerciseType: "single", timerEnabled: false };
}

const PracticeSetup: React.FC = () => {
    const initial = loadSetup();
    const [exerciseType, setExerciseType] = useState<ExerciseType>(initial.exerciseType);
    const [timerEnabled, setTimerEnabled] = useState<boolean>(initial.timerEnabled);
    const [started, setStarted] = useState<boolean>(false);

    function start() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ exerciseType, timerEnabled }));
        } catch {
            // ignore
        }
        // Unlock audio inside this tap so the first key press is not silent (iOS).
        Tone.start().catch(() => undefined);
        setStarted(true);
    }

    // When started, launch the App with props
    if (started) {
        return (
            <App
                exerciseType={exerciseType}
                timerEnabled={timerEnabled}
                timePerExercise={timerEnabled ? 5000 : undefined} // 5 seconds per exercise if timer enabled
                onExit={() => setStarted(false)}
            />
        );
    }

    // Setup UI before starting
    return (
        <div className="setup">
            <h1>Note Reading Practice</h1>
            <p className="setup-sub">Read the note on the staff, tap the matching piano key.</p>

            <fieldset className="setup-group">
                <legend>Exercise type</legend>
                <div className="choice-row">
                    <button
                        type="button"
                        className={"choice" + (exerciseType === "single" ? " is-on" : "")}
                        aria-pressed={exerciseType === "single"}
                        onClick={() => setExerciseType("single")}
                    >
                        Single note
                    </button>
                    <button
                        type="button"
                        className={"choice" + (exerciseType === "triad" ? " is-on" : "")}
                        aria-pressed={exerciseType === "triad"}
                        onClick={() => setExerciseType("triad")}
                    >
                        Triad
                    </button>
                </div>
            </fieldset>

            <label className="setup-check">
                <input
                    type="checkbox"
                    checked={timerEnabled}
                    onChange={() => setTimerEnabled((t) => !t)}
                />
                <span>Timer challenge (5 seconds per exercise)</span>
            </label>

            <button type="button" className="btn btn-primary" onClick={start}>
                Start practice
            </button>

            <InstallHint />
        </div>
    );
};

export default PracticeSetup;
