import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { removeToast } from "@/features/admin/store/uiSlice";
import { AdminIcon } from "./AdminIcon";

const tones = {
  success: "border-ink bg-butter text-ink",
  error: "border-deep bg-red text-white",
  info: "border-ink bg-white text-ink",
};

function Toast({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 4200);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div
      role="status"
      className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-[3px_3px_0_#5B0F1B] ${tones[toast.type] || tones.info}`}
    >
      <AdminIcon
        name={toast.type === "error" ? "warning" : "checkCircle"}
        className="mt-0.5 h-4 w-4 shrink-0"
      />
      <p className="min-w-0 flex-1 text-sm font-medium leading-5">{toast.message}</p>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
        className="opacity-60 transition hover:opacity-100"
      >
        <AdminIcon name="close" className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function Toasts() {
  const dispatch = useDispatch();
  const toasts = useSelector((state) => state.adminUi.toasts);

  if (!toasts.length) return null;

  return (
    <div className="pointer-events-none fixed bottom-5 right-4 z-[100] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={(id) => dispatch(removeToast(id))} />
      ))}
    </div>
  );
}
