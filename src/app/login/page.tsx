import Link from "next/link";
import { safeNextPath } from "@/lib/auth";
import { EmailOtpForm } from "./email-otp-form";

const errorMessages: Record<string, string> = {
  "callback-failed": "登录链接无效或已过期，请重新发送。",
};

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    next?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  const error = params.error ? errorMessages[params.error] : undefined;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 py-16">
      <Link className="mb-8 text-sm text-slate-600 hover:text-slate-950" href="/">
        ← 返回工具目录
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">登录 Mei Tools</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        输入邮箱，我们会发送一个登录验证码。
      </p>
      <EmailOtpForm initialError={error} next={next} />
    </main>
  );
}
