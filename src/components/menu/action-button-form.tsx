"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/types/actions";

type MenuAction = (
  previousState: ActionResult,
  formData: FormData,
) => Promise<ActionResult>;

type ActionButtonFormProps = {
  action: MenuAction;
  confirmMessage?: string;
  fields: Record<string, string>;
  label: string;
  tone?: "default" | "danger";
};

const initialState: ActionResult = { ok: false, error: "" };

export function ActionButtonForm({
  action,
  confirmMessage,
  fields,
  label,
  tone = "default",
}: ActionButtonFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (confirmMessage && !window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} name={name} type="hidden" value={value} />
      ))}
      <button
        className={
          tone === "danger"
            ? "text-xs text-[var(--mei-error-text)] hover:underline disabled:opacity-50"
            : "text-xs text-[var(--mei-text-secondary)] hover:text-[var(--mei-primary)] disabled:opacity-50"
        }
        disabled={pending}
        type="submit"
      >
        {pending ? "处理中…" : label}
      </button>
      {!state.ok && state.error && (
        <p className="mt-1 text-xs text-[var(--mei-error-text)]" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
