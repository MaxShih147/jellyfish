import { useState, useCallback, useRef } from 'react';

export function useCommandHistory() {
  const [history, setHistory] = useState([]);
  const indexRef = useRef(-1);
  const draftRef = useRef('');

  const push = useCallback((cmd) => {
    setHistory((prev) => [...prev, cmd]);
    indexRef.current = -1;
    draftRef.current = '';
  }, []);

  const navigate = useCallback((direction, currentValue) => {
    let newIndex = indexRef.current;

    if (direction === 'up') {
      if (indexRef.current === -1) {
        draftRef.current = currentValue;
        newIndex = history.length - 1;
      } else {
        newIndex = Math.max(0, indexRef.current - 1);
      }
    } else {
      if (indexRef.current === -1) return null;
      newIndex = indexRef.current + 1;
      if (newIndex >= history.length) {
        indexRef.current = -1;
        return draftRef.current;
      }
    }

    if (newIndex < 0 || newIndex >= history.length) return null;
    indexRef.current = newIndex;
    return history[newIndex];
  }, [history]);

  return { push, navigate };
}
