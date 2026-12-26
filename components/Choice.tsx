import React, { useId, useRef, useState, useLayoutEffect } from 'react';

// Inline expansion keeps the menu inside the clipped aside and the settings dialog.
export default function Choice({
  label,
  value,
  items,
  onChange,
  disabled,
  placeholder = '请选择',
  popup = false,
}) {
  const id = useId(),
    trigger = useRef(null),
    list = useRef(null);
  const [cursor, set] = useState(null);
  const selected = items.findIndex((item) => item.id === value);
  const open = cursor !== null && items.length > 0;
  const close = () => {
    set(null);
    trigger.current?.focus({ preventScroll: true });
  };
  useLayoutEffect(() => {
    if (!open) return;
    const box = list.current,
      option = box.children[cursor];
    if (!option) {
      set(null);
      return;
    }
    option.focus({ preventScroll: true });
    const rect = option.getBoundingClientRect(),
      bounds = box.getBoundingClientRect();
    box.scrollTop += Math.min(0, rect.top - bounds.top) + Math.max(0, rect.bottom - bounds.bottom);
  }, [open, cursor, items.length]);
  return (
    <div
      className={'choice' + (popup ? ' popup' : '')}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(null);
      }}
      onKeyDown={(e) => {
        const n = items.length;
        if (!n) return;
        if (e.key === 'Escape' && open) {
          e.preventDefault();
          e.stopPropagation();
          close();
          return;
        }
        const next = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if (!next && !(open && ['Home', 'End'].includes(e.key))) return;
        e.preventDefault();
        set(!open ? Math.max(selected, 0) : next ? (cursor + next + n) % n : e.key === 'Home' ? 0 : n - 1);
      }}
    >
      <button
        type="button"
        ref={trigger}
        className="picker"
        aria-label={label}
        aria-haspopup="listbox"
        disabled={disabled || !items.length}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => set(open ? null : Math.max(selected, 0))}
      >
        <span>{items[selected]?.name || placeholder}</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="m4 6 4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <div role="listbox" id={id} ref={list} aria-label={label}>
          {items.map(({ id: key, name }, i) => (
            <button
              key={key}
              type="button"
              role="option"
              tabIndex={i === cursor ? 0 : -1}
              aria-selected={i === selected}
              onClick={() => {
                close();
                onChange(key);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
