import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";

export async function SiteHeader() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  const email = data?.claims?.email ? String(data.claims.email) : "";
  const { data: roleData } = userId
    ? await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .maybeSingle()
    : { data: null };
  const authenticated = Boolean(userId);
  const admin = roleData?.role === "admin";

  return (
    <header className="border-b border-[var(--mei-border-default)] bg-[var(--mei-bg-page)]">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-6">
        <Link
          className="flex items-center gap-2 text-lg font-semibold text-[var(--mei-text-primary)]"
          href="/"
        >
          <Image
            alt=""
            aria-hidden="true"
            height={28}
            src="/brand/mei-tools-mark.svg"
            width={28}
          />
          Mei Tools
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          {authenticated ? (
            <>
              <span
                className="max-w-52 truncate text-[var(--mei-text-secondary)]"
                title={email}
              >
                {email}
              </span>
              {admin && (
                <Link
                  className="text-[var(--mei-text-secondary)] transition-colors hover:text-[var(--mei-primary)]"
                  href="/admin/tools"
                >
                  系统工具管理
                </Link>
              )}
              <form action={signOut}>
                <button
                  className="text-[var(--mei-text-secondary)] transition-colors hover:text-[var(--mei-primary)]"
                  type="submit"
                >
                  退出
                </button>
              </form>
            </>
          ) : (
            <Link
              className="text-[var(--mei-text-secondary)] transition-colors hover:text-[var(--mei-primary)]"
              href="/login"
            >
              登录
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
