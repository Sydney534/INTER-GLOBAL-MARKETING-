"use client";

import { useEffect, useId, useRef, useState } from "react";

export type IGMSelectOption = { value: string; label: string; description?: string };

export default function IGMSelect({ value, onChange, options, placeholder = "Choose an option", className = "", ariaLabel }: {
  value: string;
  onChange: (value: string) => void;
  options: IGMSelectOption[];
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const selected = options.find(option => option.value === value);

  useEffect(() => {
    function close(event: MouseEvent) {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <div ref={root} className={`igm-dropdown ${className}`}>
      <button type="button" aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(current => !current)} className="igm-dropdown-trigger">
        <span className="igm-dropdown-current">{selected?.label ?? placeholder}</span>
        <svg className={`igm-dropdown-chevron ${open ? "is-open" : ""}`} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>
      {open && <div id={menuId} role="listbox" aria-label={ariaLabel ?? placeholder} className="igm-dropdown-menu">
        {options.map(option => <button type="button" role="option" aria-selected={option.value === value} key={option.value} onClick={() => { onChange(option.value); setOpen(false); }} className={`igm-dropdown-option ${option.value === value ? "is-selected" : ""}`}>
          <span className="igm-dropdown-option-copy"><span className="igm-dropdown-option-label">{option.label}</span>{option.description && <span className="igm-dropdown-option-description">{option.description}</span>}</span>
          {option.value === value && <span className="igm-dropdown-check" aria-hidden="true">✓</span>}
        </button>)}
      </div>}
    </div>
  );
}
