import { CatalogExplorer } from "@/components/catalog/catalog-explorer";
import { PageHero } from "@/components/page-hero";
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
      <PageHero
        description="按功能整理 AI 对话、图片、PDF、转换、文本、效率、设计、开发、部署和网络工具，也可以保存为个人菜单。"
        eyebrow="常用工具，一站找到"
        title="常用在线工具，一站找到"
      />
      <CatalogExplorer
        authenticated={authenticated}
        categories={categories}
      />
    </main>
  );
}
