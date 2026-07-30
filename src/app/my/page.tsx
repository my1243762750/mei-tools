import { MenuEditor } from "@/components/menu/menu-editor";
import { requireUser } from "@/lib/auth";
import { getPersonalMenu } from "@/lib/menu";

export const dynamic = "force-dynamic";

export default async function PersonalMenuPage() {
  const { userId } = await requireUser("/my");
  const categories = await getPersonalMenu(userId);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
        我的菜单
      </h1>
      <p className="mt-2 text-slate-600">
        收藏默认工具，或添加你自己的常用网址。
      </p>
      <div className="mt-8">
        <MenuEditor initialCategories={categories} />
      </div>
    </main>
  );
}
