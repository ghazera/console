import { IconClose } from "../icons";
import { createPortal } from "react-dom";
import { useContext, type ReactNode } from "react";
import { ControllerEditor } from "../controllerEditor";
import { FocusScope } from "../navigation/FocusScope";
import type { NavAction } from "../navBus";
export function Modal({
  title,
  headerAside,
  children,
  onClose,
  className = "",
  priority = 20,
  onAction,
  restoreFocus = true,
}: {
  title: string;
  headerAside?: ReactNode;
  children: ReactNode;
  onClose?: () => void;
  className?: string;
  priority?: number;
  onAction?: (a: NavAction) => boolean | void;
  restoreFocus?: boolean;
}) {
  const editor = useContext(ControllerEditor);
  return createPortal(
    <div
      data-controller-editor={editor}
      className={`modal-shade ${className}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <FocusScope
        id={`modal-${title}`}
        modal
        priority={priority}
        restoreFocus={restoreFocus}
        className="modal-panel"
        label={title}
        onAction={(a) => {
          if (onAction?.(a)) return true;
          if (a === "back" || a === "home") {
            onClose?.();
            return true;
          }
        }}
      >
        <div className="panel-heading">
          <div>
            <h2>{title}</h2>
          </div>
          {headerAside}
          {onClose && (
            <button
              className="icon-btn"
              aria-label="Fermer"
              data-sound="back"
              onClick={onClose}
            >
              <IconClose size={22} />
            </button>
          )}
        </div>
        {children}
      </FocusScope>
    </div>,
    document.body,
  );
}
