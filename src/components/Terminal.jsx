import { useState, useRef, useEffect, useCallback } from 'react';
import { useTodos } from '../hooks/useTodos';
import { useCommandHistory } from '../hooks/useCommandHistory';
import OutputLine from './OutputLine';

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const HELP_TEXT = [
  { type: 'system', text: '' },
  { type: 'system', html: '<span class="hl-cmd">add</span> <span class="hl-arg">[task]</span>　　新增一條待辦事項', stagger: 0 },
  { type: 'system', html: '<span class="hl-cmd">ls</span>　　　　　　列出所有任務', stagger: 1 },
  { type: 'system', html: '<span class="hl-cmd">done</span> <span class="hl-arg">[id]</span>　　 標記任務完成', stagger: 2 },
  { type: 'system', html: '<span class="hl-cmd">rm</span> <span class="hl-arg">[id]</span>　　　 移除一條任務', stagger: 3 },
  { type: 'system', html: '<span class="hl-cmd">clear</span>　　　　 清空畫面', stagger: 4 },
  { type: 'system', html: '<span class="hl-cmd">help</span>　　　　　顯示此說明', stagger: 5 },
  { type: 'system', text: '' },
  { type: 'system', html: '　　按 <span class="hl-key">↑</span> <span class="hl-key">↓</span> 可瀏覽歷史指令', stagger: 6 },
  { type: 'system', text: '' },
];

const WELCOME = [
  { type: 'welcome', text: '' },
  { type: 'welcome', html: '　　　　🪼', stagger: 0 },
  { type: 'welcome', text: '' },
  { type: 'welcome', html: '　<span class="glow-strong">Jellyfish</span> — 深海療癒終端機', stagger: 1 },
  { type: 'welcome', html: '　在深海之中，記下你的每一個念頭。', stagger: 2 },
  { type: 'welcome', text: '' },
  { type: 'welcome', html: '　輸入 <span class="hl-cmd">help</span> 查看可用指令', stagger: 3 },
  { type: 'welcome', text: '' },
];

export default function Terminal() {
  const [lines, setLines] = useState(WELCOME);
  const [input, setInput] = useState('');
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const { todos, addTodo, doneTodo, removeTodo } = useTodos();
  const { push: pushHistory, navigate: navHistory } = useCommandHistory();

  // Auto-scroll to bottom
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      requestAnimationFrame(() => {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      });
    }
  }, [lines]);

  // Auto-focus input on page click
  useEffect(() => {
    function focus() {
      inputRef.current?.focus();
    }
    document.addEventListener('click', focus);
    focus();
    return () => document.removeEventListener('click', focus);
  }, []);

  const appendLines = useCallback((newLines) => {
    setLines((prev) => [...prev, ...newLines]);
  }, []);

  const executeCommand = useCallback(
    (raw) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      pushHistory(trimmed);

      // Echo the command
      const echoLine = { type: 'command', text: trimmed };

      const parts = trimmed.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const arg = parts.slice(1).join(' ');

      let output = [];

      switch (cmd) {
        case 'add': {
          if (!arg) {
            output = [{ type: 'error', text: '　請提供任務內容：add [任務]' }];
            break;
          }
          addTodo(arg);
          // We need to get the next ID — compute it from current todos
          const nextId = todos.reduce((max, t) => Math.max(max, t.id), 0) + 1;
          output = [
            {
              type: 'system',
              html: `　<span class="hl-success">✦</span> 任務 <span class="hl-id">#${nextId}</span> 已沉入深海記憶`,
              stagger: 0,
            },
          ];
          break;
        }

        case 'ls': {
          // Read fresh from storage to get latest
          const current = todos;
          if (current.length === 0) {
            output = [
              { type: 'system', text: '　深海一片寧靜...沒有任何待辦事項。', stagger: 0 },
            ];
          } else {
            output = [{ type: 'system', text: '' }];
            current.forEach((t, i) => {
              const icon = t.done ? '●' : '◯';
              const safeText = escapeHtml(t.text);
              const line = t.done
                ? `　<span class="hl-id dim">#${t.id}</span>　<span class="done-icon">${icon}</span>　<span class="done-text">${safeText}</span>`
                : `　<span class="hl-id">#${t.id}</span>　<span class="todo-icon">${icon}</span>　${safeText}`;
              output.push({ type: t.done ? 'task-done' : 'task', html: line, stagger: i + 1 });
            });
            output.push({ type: 'system', text: '' });
          }
          break;
        }

        case 'done': {
          const id = parseInt(arg, 10);
          if (!id || !todos.find((t) => t.id === id)) {
            output = [
              {
                type: 'error',
                text: arg
                  ? `　找不到任務 #${arg}`
                  : '　請提供任務 ID：done [id]',
              },
            ];
            break;
          }
          const target = todos.find((t) => t.id === id);
          if (target.done) {
            output = [
              { type: 'system', text: `　任務 #${id} 已經完成了。` },
            ];
          } else {
            doneTodo(id);
            output = [
              {
                type: 'system',
                html: `　<span class="hl-done">✦</span> 任務 <span class="hl-id">#${id}</span> 已隨海流消散...`,
                stagger: 0,
              },
            ];
          }
          break;
        }

        case 'rm': {
          const rmId = parseInt(arg, 10);
          if (!rmId || !todos.find((t) => t.id === rmId)) {
            output = [
              {
                type: 'error',
                text: arg
                  ? `　找不到任務 #${arg}`
                  : '　請提供任務 ID：rm [id]',
              },
            ];
            break;
          }
          removeTodo(rmId);
          output = [
            {
              type: 'system',
              html: `　<span class="hl-remove">✦</span> 任務 <span class="hl-id">#${rmId}</span> 已從深海中移除`,
              stagger: 0,
            },
          ];
          break;
        }

        case 'clear':
          setLines([]);
          return;

        case 'help':
          output = HELP_TEXT;
          break;

        default:
          output = [
            {
              type: 'error',
              html: `　未知指令：<span class="hl-cmd">${escapeHtml(cmd)}</span>　輸入 <span class="hl-cmd">help</span> 查看說明`,
            },
          ];
      }

      appendLines([echoLine, ...output]);
    },
    [todos, addTodo, doneTodo, removeTodo, pushHistory, appendLines]
  );

  // Track IME composition state (e.g. Chinese/Japanese input)
  const composingRef = useRef(false);

  const handleCompositionStart = () => {
    composingRef.current = true;
  };

  const handleCompositionEnd = () => {
    composingRef.current = false;
  };

  const handleKeyDown = (e) => {
    // Ignore Enter during IME composition (selecting characters)
    if (composingRef.current) return;

    if (e.key === 'Enter') {
      executeCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = navHistory('up', input);
      if (prev !== null) setInput(prev);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = navHistory('down', input);
      if (next !== null) setInput(next);
    }
  };

  return (
    <div className="terminal">
      <div className="terminal-header">
        <span className="terminal-title">🪼 Jellyfish</span>
        <span className="terminal-dots">
          <i /><i /><i />
        </span>
      </div>

      <div className="terminal-output" ref={scrollRef}>
        {lines.map((line, i) => (
          <OutputLine key={i} line={line} index={i} />
        ))}
      </div>

      <div className="terminal-input-row">
        <span className="prompt">🪼 jellyfish@deep-sea:~$&nbsp;</span>
        <input
          ref={inputRef}
          type="text"
          className="terminal-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          spellCheck={false}
          autoComplete="off"
          autoFocus
        />
      </div>
    </div>
  );
}
