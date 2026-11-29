import { useEffect, useRef, useState } from 'react';
import { Pencil } from 'lucide-react';

interface EditableTextProps {
  value: string;
  onChange: (nextValue: string) => void;
  isEditing: boolean;
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3';
  className?: string;
  inputClassName?: string;
  multiline?: boolean;
  ariaLabel?: string;
}

export function EditableText({
  value,
  onChange,
  isEditing,
  as = 'span',
  className = '',
  inputClassName = '',
  multiline = false,
  ariaLabel,
}: EditableTextProps) {
  const [draft, setDraft] = useState(value);
  const [active, setActive] = useState(false);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (!isEditing) {
      setActive(false);
    }
  }, [isEditing]);

  useEffect(() => {
    if (active && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [active]);

  const commit = () => {
    setActive(false);
    const trimmed = draft.trim();
    if (trimmed.length > 0 && trimmed !== value) {
      onChange(trimmed);
    } else {
      setDraft(value);
    }
  };

  if (!isEditing) {
    const Tag = as;
    return <Tag className={className}>{value}</Tag>;
  }

  if (active) {
    const sharedInputClass = `w-full rounded-md border border-blue-500 bg-white dark:bg-slate-800 px-2 py-0.5 text-slate-900 dark:text-slate-100 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-500/25 ${inputClassName}`;
    if (multiline) {
      return (
        <textarea
          ref={(el) => {
            inputRef.current = el;
          }}
          value={draft}
          rows={2}
          aria-label={ariaLabel ?? `Edit ${value}`}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              commit();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              setDraft(value);
              setActive(false);
            }
          }}
          className={`${sharedInputClass} text-xs leading-relaxed`}
        />
      );
    }

    return (
      <input
        ref={(el) => {
          inputRef.current = el;
        }}
        type="text"
        value={draft}
        aria-label={ariaLabel ?? `Edit ${value}`}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            setDraft(value);
            setActive(false);
          }
        }}
        className={`${sharedInputClass} ${className}`}
      />
    );
  }

  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={ariaLabel ?? `Edit teks: ${value}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setActive(true);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          setActive(true);
        }
      }}
      className={`group inline-flex items-center gap-1.5 rounded border border-dashed border-blue-400/80 bg-blue-50/40 dark:bg-blue-500/15 px-1.5 py-0.5 cursor-text hover:bg-blue-50 dark:hover:bg-blue-500/25 hover:border-blue-600 dark:hover:border-blue-400 transition-colors max-w-full ${className}`}
      title="Klik untuk mengedit teks"
    >
      <span className={multiline ? 'text-left whitespace-normal' : 'truncate'}>
        {value}
      </span>
      <Pencil
        className="h-3 w-3 shrink-0 text-blue-600 dark:text-blue-400 opacity-75 group-hover:opacity-100"
        aria-hidden="true"
      />
    </span>
  );
}
