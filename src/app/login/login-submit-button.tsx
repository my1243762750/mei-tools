"use client";

import { useFormStatus } from "react-dom";

type LoginSubmitButtonProps = {
  disabled?: boolean;
  label: string;
  pendingLabel: string;
};

export function LoginSubmitButton({
  disabled = false,
  label,
  pendingLabel,
}: LoginSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      className="w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-wait disabled:opacity-70"
      disabled={disabled || pending}
      type="submit"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}
