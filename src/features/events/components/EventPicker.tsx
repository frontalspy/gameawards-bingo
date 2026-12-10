import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import type { EventKey } from "../../../types";
import { EVENT_KEYS, EVENTS } from "../data/events";
import "./event-picker.css";

interface EventPickerProps {
  selectedEvent: EventKey;
  onEventSelect: (event: EventKey) => void;
}

/** Custom listbox dropdown: arrow keys move, Enter/Space picks, Escape closes. */
export function EventPicker({
  selectedEvent,
  onEventSelect,
}: EventPickerProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const selectedIndex = EVENT_KEYS.indexOf(selectedEvent);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[selectedIndex]?.focus();
    const onPointerDown = (e: PointerEvent): void => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, selectedIndex]);

  const choose = (key: EventKey): void => {
    setOpen(false);
    triggerRef.current?.focus();
    onEventSelect(key);
  };

  const onOptionKeyDown = (e: KeyboardEvent, index: number): void => {
    const move = (to: number): void => {
      e.preventDefault();
      optionRefs.current[(to + EVENT_KEYS.length) % EVENT_KEYS.length]?.focus();
    };
    if (e.key === "ArrowDown") move(index + 1);
    else if (e.key === "ArrowUp") move(index - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(EVENT_KEYS.length - 1);
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(EVENT_KEYS[index] as EventKey);
    } else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  const current = EVENTS[selectedEvent];
  return (
    <div className="channel-picker" ref={rootRef}>
      <span className="mono-label" id="channel-label">
        Channel
      </span>
      <button
        ref={triggerRef}
        type="button"
        className="channel-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby="channel-label channel-value"
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span id="channel-value">
          <span className="channel-name">{current.name}</span>
          <span className="channel-when">{current.when}</span>
        </span>
        <span className="chevron" aria-hidden="true" />
      </button>
      {open ? (
        <ul
          className="channel-list"
          // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: custom dropdown follows the ARIA listbox pattern
          role="listbox"
          aria-labelledby="channel-label"
        >
          {EVENT_KEYS.map((key, i) => (
            <li
              key={key}
              ref={(el) => {
                optionRefs.current[i] = el;
              }}
              // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: option of the listbox above
              role="option"
              aria-selected={key === selectedEvent}
              tabIndex={-1}
              onClick={() => choose(key)}
              onKeyDown={(e) => onOptionKeyDown(e, i)}
            >
              <span className="channel-no">
                CH {String(i + 1).padStart(2, "0")}
              </span>
              <span className="channel-name">{EVENTS[key].name}</span>
              <span className="channel-when">{EVENTS[key].when}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
