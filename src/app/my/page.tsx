import { MenuEditor } from "@/components/menu/menu-editor";
import { requireUser } from "@/lib/auth";
import { getPersonalMenu } from "@/lib/menu";

export const dynamic = "force-dynamic";

export default async function PersonalMenuPage() {
  const { userId } = await requireUser("/my");
  const categories = await getPersonalMenu(userId);

  return (
    <main className="flex-1 bg-[var(--mei-bg-surface)]">
      <div className="mx-auto w-full max-w-7xl px-6 py-10">
        <p className="text-sm font-semibold text-[var(--mei-primary)]">
          个人工作台
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--mei-text-primary)]">
          我的菜单
        </h1>
        <p className="mt-2 text-[var(--mei-text-secondary)]">
          创建分类，收藏默认工具，或添加你自己的常用网站。
        </p>
        <div className="mt-6">
          <MenuEditor initialCategories={categories} />
        </div>
      </div>
    </main>
  );
}
