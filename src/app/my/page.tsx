import { MenuEditor } from "@/components/menu/menu-editor";
import { PageHero } from "@/components/page-hero";
import { requireUser } from "@/lib/auth";
import { getPersonalMenu } from "@/lib/menu";

export const dynamic = "force-dynamic";

export default async function PersonalMenuPage() {
  const { userId } = await requireUser("/my");
  const categories = await getPersonalMenu(userId);

  return (
    <main className="flex-1">
      <PageHero
        description="创建分类，收藏默认工具，或添加你自己的常用网站。"
        eyebrow="个人工作台"
        title="我的菜单"
      />
      <section className="border-t border-[var(--mei-border-default)] bg-[var(--mei-bg-surface)]">
        <div className="mx-auto w-full max-w-7xl px-6 py-8">
          <MenuEditor initialCategories={categories} />
        </div>
      </section>
    </main>
  );
}
