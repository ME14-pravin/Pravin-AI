import { useEffect } from "react";

const keyMap = {
  Enter: "=",
  Backspace: "BACK",
  Delete: "CLEAR",
  Escape: "CLEAR",
  "%": "%",
  "(": "(",
  ")": ")",
  ".": ".",
  "+": "+",
  "-": "-",
  "*": "*",
  "/": "/",
  "^": "^"
};

export function useKeyboardInput(onAction) {
  useEffect(() => {
    const handler = (event) => {
      const { key } = event;
      if (/^\d$/.test(key)) {
        onAction(key);
        return;
      }
      if (keyMap[key]) {
        event.preventDefault();
        onAction(keyMap[key]);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onAction]);
}
