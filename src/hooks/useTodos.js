import { useState, useCallback, useEffect } from 'react';
import { loadTodos, saveTodos } from '../services/storage';

export function useTodos() {
  const [todos, setTodos] = useState(() => loadTodos());

  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  const addTodo = useCallback((text) => {
    setTodos((prev) => {
      const maxId = prev.reduce((max, t) => Math.max(max, t.id), 0);
      return [
        ...prev,
        { id: maxId + 1, text, done: false, createdAt: Date.now() },
      ];
    });
  }, []);

  const doneTodo = useCallback((id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: true } : t))
    );
  }, []);

  const removeTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { todos, addTodo, doneTodo, removeTodo };
}
