import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";

export async function SiteHeader() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const authenticated = Boolean(data?.claims?.sub);

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6">
        <Link className="text-lg font-semibold text-slate-950" href="/">
          梅工具
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          {authenticated ? (
            <>
              <Link className="text-slate-600 hover:text-slate-950" href="/my">
                我的菜单
              </Link>
              <form action={signOut}>
                <button
                  className="text-slate-600 hover:text-slate-950"
                  type="submit"
                >
                  退出
                </button>
              </form>
            </>
          ) : (
            <Link className="text-slate-600 hover:text-slate-950" href="/login">
              登录
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
