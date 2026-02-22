import { useEffect, useRef } from 'react';

export default function OutputLine({ line, index }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Trigger the bubble-rise animation
    requestAnimationFrame(() => {
      el.classList.add('visible');
    });
  }, []);

  const isCommand = line.type === 'command';
  const isError = line.type === 'error';
  const isSystem = line.type === 'system';
  const isTask = line.type === 'task';
  const isDoneTask = line.type === 'task-done';
  const isWelcome = line.type === 'welcome';

  let className = 'output-line';
  if (isCommand) className += ' output-command';
  if (isError) className += ' output-error';
  if (isSystem) className += ' output-system';
  if (isTask) className += ' output-task';
  if (isDoneTask) className += ' output-task-done';
  if (isWelcome) className += ' output-welcome';

  return (
    <div
      ref={ref}
      className={className}
      style={{ animationDelay: `${(line.stagger || 0) * 120}ms` }}
    >
      {isCommand && (
        <span className="prompt-echo">🪼 jellyfish@deep-sea:~$ </span>
      )}
      <span
        dangerouslySetInnerHTML={{ __html: line.html || '' }}
        style={line.html ? undefined : { display: 'none' }}
      />
      {!line.html && <span>{line.text}</span>}
    </div>
  );
}
