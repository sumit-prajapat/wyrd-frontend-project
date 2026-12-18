import { useEffect } from "react";

/** A short confirmation with an Undo, announced to screen readers. */
export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(onDismiss, 5000);
    return () => clearTimeout(t);
  }, [toast, onDismiss]);

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div className="toast" key={toast.id}>
          <span>{toast.text}</span>
          {toast.undo && (
            <button type="button" onClick={() => { toast.undo(); onDismiss(); }}>Undo</button>
          )}
        </div>
      )}
    </div>
  );
}
