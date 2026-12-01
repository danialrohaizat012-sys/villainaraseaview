"use client";
import { useActionState } from "react";
import type { ActionState } from "@/app/admin/actions";

type Action = (s: ActionState, f: FormData) => Promise<ActionState>;

/** Borang dengan mesej ok/ralat daripada server action. */
export function ActionForm({ action, children, className, submit, submitClass = "btn-dark" }: {
  action: Action; children: React.ReactNode; className?: string; submit: string; submitClass?: string;
}) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} className={className}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <button className={submitClass} disabled={pending}>{pending ? "Sebentar…" : submit}</button>
        {state?.error && <span className="text-sm text-red-700">{state.error}</span>}
        {state?.ok && <span className="text-sm text-emerald-700">{state.ok}</span>}
      </div>
    </form>
  );
}

export function ConfirmButton({ children, message, className }: { children: React.ReactNode; message: string; className?: string }) {
  return (
    <button className={className} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>{children}</button>
  );
}
