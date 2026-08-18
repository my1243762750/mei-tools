import { MenuEditor } from "@/components/menu/menu-editor";
import { catalogToMenuCategories, getCatalog } from "@/lib/catalog";
import { getPersonalMenu } from "@/lib/menu";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [catalog, supabase] = await Promise.all([getCatalog(), createClient()]);
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  const categories = userId
    ? await getPersonalMenu(userId)
    : catalogToMenuCategories(catalog);

  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-7xl px-6 py-5">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--mei-text-primary)]">
          工具菜单
        </h1>
      </section>
      <section className="flex-1 border-t border-[var(--mei-border-default)] bg-[var(--mei-bg-surface)]">
        <div className="mx-auto w-full max-w-7xl px-6 py-6">
          <MenuEditor
            catalog={catalog}
            initialCategories={categories}
            mode={userId ? "personal" : "guest"}
          />
        </div>
      </section>
    </main>
  );
}
