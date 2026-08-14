import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";

export async function SiteHeader() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const authenticated = Boolean(data?.claims?.sub);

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
              <Link
                className="rounded-lg bg-[var(--mei-primary-subtle)] px-3 py-1.5 font-medium text-[var(--mei-primary)] transition-colors hover:bg-[var(--mei-primary)] hover:text-[var(--mei-text-inverse)]"
                href="/my"
              >
                我的菜单
              </Link>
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
