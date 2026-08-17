import Link from "next/link";
import { safeNextPath } from "@/lib/auth";
import { requestMagicLink } from "./actions";

const errorMessages: Record<string, string> = {
  "invalid-email": "请输入有效的邮箱地址。",
  "email-not-authorized": "当前邮件服务无法发送到该邮箱，请联系管理员。",
  "rate-limit": "登录邮件发送过于频繁，请稍后再试。",
  "send-failed": "登录邮件发送失败，请稍后重试。",
  "callback-failed": "登录链接无效或已过期，请重新发送。",
};

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    next?: string;
    sent?: string;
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
        输入邮箱，我们会发送一个免密码登录链接。
      </p>

      {params.sent === "1" ? (
        <p className="mt-8 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
          登录邮件已发送，请检查收件箱。
        </p>
      ) : (
        <form action={requestMagicLink} className="mt-8 space-y-4">
          <input name="next" type="hidden" value={next} />
          <label className="block text-sm font-medium" htmlFor="email">
            邮箱
          </label>
          <input
            autoComplete="email"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-slate-950 focus:ring-2 focus:ring-slate-200"
            id="email"
            name="email"
            placeholder="name@example.com"
            required
            type="email"
          />
          {error && (
            <p className="text-sm text-red-700" role="alert">
              {error}
            </p>
          )}
          <button
            className="w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800"
            type="submit"
          >
            发送登录链接
          </button>
        </form>
      )}
    </main>
  );
}
