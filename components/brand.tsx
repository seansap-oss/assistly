import { Sparkles } from "lucide-react";

export function AssistlyLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "brand--compact" : ""}`} aria-label="Assistly home">
      <span className="brand-mark" aria-hidden="true">
        <span className="brand-a">A</span>
        <Sparkles size={12} strokeWidth={2.5} />
      </span>
      {!compact && (
        <span className="brand-copy">
          <strong>ASSISTLY</strong>
          <small>Your Personal AI Information OS</small>
        </span>
      )}
    </div>
  );
}
