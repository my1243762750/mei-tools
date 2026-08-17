"use client";

import { useActionState, useEffect, useState } from "react";
import {
  requestEmailOtp,
  verifyEmailOtp,
  type RequestOtpState,
  type VerifyOtpState,
} from "./actions";
import { LoginSubmitButton } from "./login-submit-button";

type EmailOtpFormProps = {
  initialError?: string;
  next: string;
};

export function EmailOtpForm({ initialError = "", next }: EmailOtpFormProps) {
  const [requestState, requestAction] = useActionState<RequestOtpState, FormData>(
    requestEmailOtp,
    { email: "", error: initialError, sent: false, sentAt: 0 },
  );
  const [verifyState, verifyAction] = useActionState<VerifyOtpState, FormData>(
    verifyEmailOtp,
    { error: "" },
  );
  if (requestState.sent) {
    return (
      <OtpStep
        key={requestState.sentAt}
        email={requestState.email}
        next={next}
        requestAction={requestAction}
        requestError={requestState.error}
        verifyAction={verifyAction}
        verifyError={verifyState.error}
      />
    );
  }

  return (
    <form action={requestAction} className="mt-8 space-y-4">
      <label className="block text-sm font-medium" htmlFor="email">
        邮箱
      </label>
      <input
        autoComplete="email"
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-slate-950 focus:ring-2 focus:ring-slate-200"
        defaultValue={requestState.email}
        id="email"
        name="email"
        placeholder="name@example.com"
        required
        type="email"
      />
      {requestState.error && (
        <p className="text-sm text-red-700" role="alert">
          {requestState.error}
        </p>
      )}
      <LoginSubmitButton label="发送验证码" pendingLabel="发送中…" />
    </form>
  );
}

type OtpStepProps = {
  email: string;
  next: string;
  requestAction: (payload: FormData) => void;
  requestError: string;
  verifyAction: (payload: FormData) => void;
  verifyError: string;
};

function OtpStep({
  email,
  next,
  requestAction,
  requestError,
  verifyAction,
  verifyError,
}: OtpStepProps) {
  const [secondsUntilResend, setSecondsUntilResend] = useState(60);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsUntilResend((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mt-8 space-y-5">
      <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
        验证码已发送至 {email}，请在下方输入。
      </p>
      <form action={verifyAction} className="space-y-4">
        <input name="email" type="hidden" value={email} />
        <input name="next" type="hidden" value={next} />
        <label className="block text-sm font-medium" htmlFor="token">
          邮箱验证码
        </label>
        <input
          autoComplete="one-time-code"
          autoFocus
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 tracking-[0.35em] outline-none focus:border-slate-950 focus:ring-2 focus:ring-slate-200"
          id="token"
          inputMode="numeric"
          maxLength={10}
          name="token"
          pattern="[0-9]{6,10}"
          placeholder="请输入验证码"
          required
          type="text"
        />
        {verifyError && (
          <p className="text-sm text-red-700" role="alert">
            {verifyError}
          </p>
        )}
        <LoginSubmitButton label="验证并登录" pendingLabel="验证中…" />
      </form>
      <form action={requestAction}>
        <input name="email" type="hidden" value={email} />
        <LoginSubmitButton
          disabled={secondsUntilResend > 0}
          label={
            secondsUntilResend > 0
              ? `${secondsUntilResend} 秒后可重新发送`
              : "重新发送验证码"
          }
          pendingLabel="发送中…"
        />
      </form>
      {requestError && (
        <p className="text-sm text-red-700" role="alert">
          {requestError}
        </p>
      )}
      <a
        className="block text-center text-sm text-slate-600 hover:text-slate-950"
        href={`/login?next=${encodeURIComponent(next)}`}
      >
        更换邮箱
      </a>
    </div>
  );
}
