"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Check, X } from "lucide-react";

export function Button({ variant = "primary", className = "", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  return <button className={`button button--${variant} ${className}`} {...props}>{children}</button>;
}

export function Badge({ children, tone = "violet" }: { children: ReactNode; tone?: "violet" | "green" | "amber" | "red" | "blue" }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>;
}

export function SectionHeading({ icon, title, action }: { icon?: string; title: string; action?: ReactNode }) {
  return <div className="section-heading"><h2>{icon && <span>{icon}</span>}{title}</h2>{action}</div>;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onChange} className={`toggle ${checked ? "is-on" : ""}`}><span /></button>;
}

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-head"><div><span className="eyebrow">Assistly</span><h2 id="modal-title">{title}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={20} /></button></div>
        {children}
      </section>
    </div>
  );
}

export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  return <div className="toast" role="status"><span><Check size={16} />{message}</span><button onClick={onClose} aria-label="Dismiss"><X size={15} /></button></div>;
}

export function MiniTrend({ points }: { points: number[] }) {
  const max = Math.max(...points); const min = Math.min(...points);
  const coords = points.map((point, index) => `${(index / (points.length - 1)) * 100},${32 - ((point - min) / Math.max(1, max - min)) * 26}`).join(" ");
  return <svg className="mini-trend" viewBox="0 0 100 36" role="img" aria-label="Upward trend"><polyline points={coords} /></svg>;
}
