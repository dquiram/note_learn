import React, { useEffect, useState } from "react";

// Shows an "Install app" button (Android / Chrome) or a short how-to (iPhone),
// and nothing at all once the app is already installed.

const isStandalone = () =>
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as any).standalone === true;

const isIos = () =>
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

const InstallHint: React.FC = () => {
    const [promptEvent, setPromptEvent] = useState<any>(null);
    const [installed, setInstalled] = useState<boolean>(isStandalone());

    useEffect(() => {
        const onPrompt = (e: Event) => {
            e.preventDefault();
            setPromptEvent(e);
        };
        const onInstalled = () => {
            setInstalled(true);
            setPromptEvent(null);
        };
        window.addEventListener("beforeinstallprompt", onPrompt);
        window.addEventListener("appinstalled", onInstalled);
        return () => {
            window.removeEventListener("beforeinstallprompt", onPrompt);
            window.removeEventListener("appinstalled", onInstalled);
        };
    }, []);

    if (installed) return null;

    if (promptEvent) {
        return (
            <div className="install">
                <button
                    type="button"
                    className="btn"
                    onClick={async () => {
                        promptEvent.prompt();
                        try {
                            await promptEvent.userChoice;
                        } finally {
                            setPromptEvent(null);
                        }
                    }}
                >
                    Install as app
                </button>
            </div>
        );
    }

    if (isIos()) {
        return (
            <p className="install install-hint">
                To install: tap the Share button in Safari, then “Add to Home Screen”.
            </p>
        );
    }

    return null;
};

export default InstallHint;
