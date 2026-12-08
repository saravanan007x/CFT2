import { adminInput, adminLabel } from "@/features/admin/utils/styles";

export function Field({ label, hint, error, required, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className={adminLabel}>
        {label}
        {required && <span className="text-red"> *</span>}
      </span>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <span className="mt-1 block text-[11px] font-medium text-red">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-[11px] text-ink/45">{hint}</span>
      )}
    </label>
  );
}

export function Input(props) {
  return <input {...props} className={`${adminInput} ${props.className || ""}`} />;
}

export function Select({ children, ...props }) {
  return (
    <select {...props} className={`${adminInput} ${props.className || ""}`}>
      {children}
    </select>
  );
}

export function Textarea(props) {
  return <textarea {...props} className={`${adminInput} min-h-24 resize-y ${props.className || ""}`} />;
}
