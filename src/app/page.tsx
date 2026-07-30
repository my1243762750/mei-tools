import { CatalogExplorer } from "@/components/catalog/catalog-explorer";
import { getCatalog } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, supabase] = await Promise.all([
    getCatalog(),
    createClient(),
  ]);
  const { data } = await supabase.auth.getClaims();
  const authenticated = Boolean(data?.claims?.sub);

  return (
    <main className="flex-1">
      <section className="mx-auto w-full max-w-7xl px-6 py-10">
        <p className="text-sm font-semibold text-[var(--mei-primary)]">
          常用工具，一站找到
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--mei-text-primary)] sm:text-4xl">
          常用在线工具，一站找到
        </h1>
        <p className="mt-3 max-w-4xl text-base leading-7 text-[var(--mei-text-secondary)]">
          按功能整理 AI
          对话、图片、PDF、转换、文本、效率、设计、开发、部署和网络工具，也可以保存为个人菜单。
        </p>
      </section>
      <CatalogExplorer
        authenticated={authenticated}
        categories={categories}
      />
    </main>
  );
}
