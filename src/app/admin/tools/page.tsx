import { MenuEditor } from "@/components/menu/menu-editor";
import { requireAdmin } from "@/lib/auth";
import { catalogToMenuCategories, getCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function AdminToolsPage() {
  await requireAdmin();
  const catalog = await getCatalog();
  const categories = catalogToMenuCategories(catalog);

  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-7xl px-6 py-5">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--mei-text-primary)]">
          系统工具库
        </h1>
      </section>
      <section className="flex-1 border-t border-[var(--mei-border-default)] bg-[var(--mei-bg-surface)]">
        <div className="mx-auto w-full max-w-7xl px-6 py-6">
          <MenuEditor
            catalog={catalog}
            initialCategories={categories}
            mode="catalog"
          />
        </div>
      </section>
    </main>
  );
}
