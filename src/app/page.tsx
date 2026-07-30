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
      <section className="mx-auto w-full max-w-7xl px-6 py-16 sm:py-20">
        <p className="text-sm font-medium text-sky-700">常用工具，一站找到</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
          找到合适的在线工具，
          <br />
          保存成你的个人菜单。
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
          按功能整理常用图片、PDF、转换、文本、开发、设计、网络和效率工具。
        </p>
      </section>
      <CatalogExplorer
        authenticated={authenticated}
        categories={categories}
      />
    </main>
  );
}
