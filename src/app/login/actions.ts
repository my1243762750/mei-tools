"use server";

import { redirect } from "next/navigation";
import { safeNextPath } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type RequestOtpState = {
  email: string;
  error: string;
  sent: boolean;
  sentAt: number;
};

export type VerifyOtpState = {
  error: string;
};

export async function requestEmailOtp(
  previousState: RequestOtpState,
  formData: FormData,
): Promise<RequestOtpState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      email,
      error: "请输入有效的邮箱地址。",
      sent: false,
      sentAt: 0,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({ email });

  if (error) {
    console.error("Email OTP request failed", {
      code: error.code,
      status: error.status,
    });

    const message =
      error.code === "email_address_not_authorized"
        ? "当前邮件服务无法发送到该邮箱，请联系管理员。"
        : error.code === "over_email_send_rate_limit" ||
            error.code === "over_request_rate_limit"
          ? "验证码发送过于频繁，请稍后再试。"
          : error.code === "email_address_invalid"
            ? "请输入有效的邮箱地址。"
            : "验证码发送失败，请稍后重试。";

    return {
      email,
      error: message,
      sent: previousState.sent,
      sentAt: previousState.sentAt,
    };
  }

  return { email, error: "", sent: true, sentAt: Date.now() };
}

export async function verifyEmailOtp(
  _previousState: VerifyOtpState,
  formData: FormData,
): Promise<VerifyOtpState> {
  const email = String(formData.get("email") ?? "").trim();
  const token = String(formData.get("token") ?? "").trim();
  const next = safeNextPath(String(formData.get("next") ?? "/my"));

  if (!/^[0-9]{6,10}$/.test(token)) {
    return { error: "请输入邮件中的验证码。" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "email",
  });

  if (error) {
    console.error("Email OTP verification failed", {
      code: error.code,
      status: error.status,
    });

    return {
      error:
        error.code === "over_request_rate_limit"
          ? "验证尝试过于频繁，请稍后再试。"
          : "验证码错误或已过期，请重新输入。",
    };
  }

  redirect(next);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
