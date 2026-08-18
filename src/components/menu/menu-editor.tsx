"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import {
  addCatalogItems,
  archiveWorkspace,
  createCategory,
  createCustomItem,
  deleteMenuItems,
  placeMenuItem,
  removeWorkspace,
  renameWorkspace,
  reorderWorkspaces,
  restoreWorkspace,
  setWorkspaceHomeVisible,
  setWorkspacePinned,
  updateMenuItem,
} from "@/app/my/actions";
import {
  createCatalogCategory,
  createCatalogTool,
  placeCatalogTool,
  renameCatalogCategory,
  reorderCatalogCategories,
  updateCatalogTool,
} from "@/app/admin/tools/actions";
import { ToolIcon } from "@/components/tool-icon";
import type { ActionResult } from "@/types/actions";
import type { CategoryWithTools } from "@/types/catalog";
import type { PersonalCategory, PersonalMenuItem } from "@/types/menu";

const initialState: ActionResult = { ok: false, error: "" };
type EditorMode = "personal" | "catalog" | "guest";
type FormAction = (
  previousState: ActionResult,
  formData: FormData,
) => Promise<ActionResult>;

export function MenuEditor({
  initialCategories,
  catalog,
  mode = "personal",
}: {
  initialCategories: PersonalCategory[];
  catalog: CategoryWithTools[];
  mode?: EditorMode;
}) {
  const catalogMode = mode === "catalog";
  const guestMode = mode === "guest";
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [categories, setCategories] = useState(initialCategories);
  const [lastInitialCategories, setLastInitialCategories] =
    useState(initialCategories);
  if (lastInitialCategories !== initialCategories) {
    setLastInitialCategories(initialCategories);
    setCategories(initialCategories);
  }
  const visible = categories.filter((category) => !category.archivedAt);
  const archived = categories.filter((category) => category.archivedAt);
  const [activeId, setActiveId] = useState(
    visible.find((category) => category.isPinned)?.id ?? visible[0]?.id ?? "",
  );
  const [workspaceQuery, setWorkspaceQuery] = useState("");
  const [itemQuery, setItemQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showWebsite, setShowWebsite] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [editing, setEditing] = useState(false);
  const [previewWorkspaceId, setPreviewWorkspaceId] = useState("all");
  const [batchMode, setBatchMode] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [deleteRequest, setDeleteRequest] = useState<{
    itemIds: string[];
    title: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [categoryState, categoryAction, categoryPending] = useActionState(
    catalogMode ? createCatalogCategory : createCategory,
    initialState,
  );
  const [websiteState, websiteAction, websitePending] = useActionState(
    catalogMode ? createCatalogTool : createCustomItem,
    initialState,
  );
  const itemUpdateAction: FormAction = catalogMode
    ? updateCatalogTool
    : updateMenuItem;
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const active =
    visible.find((category) => category.id === activeId) ?? visible[0];
  const normalizedWorkspaceQuery = workspaceQuery
    .trim()
    .toLocaleLowerCase("zh-CN");
  const listed = visible.filter((category) =>
    category.name
      .toLocaleLowerCase("zh-CN")
      .includes(normalizedWorkspaceQuery),
  );
  const pinned = listed.filter((category) => category.isPinned);
  const regular = listed.filter((category) => !category.isPinned);
  const normalizedItemQuery = itemQuery.trim().toLocaleLowerCase("zh-CN");
  const shownItems = !active
    ? []
    : !normalizedItemQuery
      ? active.items
      : active.items.filter((item) =>
      `${item.name} ${item.description}`
        .toLocaleLowerCase("zh-CN")
        .includes(normalizedItemQuery),
    );

  function run(action: () => Promise<ActionResult>) {
    setError("");
    startTransition(async () => {
      const result = await action();
      if (!result.ok) setError(result.error);
      router.refresh();
    });
  }

  async function handleCatalogAdd(toolIds: string[]): Promise<ActionResult> {
    setError("");
    const result = await addCatalogItems(active.id, toolIds);
    if (!result.ok) {
      setError(result.error);
      return result;
    }
    startTransition(() => router.refresh());
    return result;
  }

  function requestItemDelete(itemIds: string[], title: string) {
    setDeleteRequest({ itemIds, title });
  }

  function confirmItemDelete() {
    if (!deleteRequest) return;
    const itemIds = deleteRequest.itemIds;
    run(async () => {
      const result = await deleteMenuItems(itemIds);
      if (result.ok) {
        const deletedIds = new Set(itemIds);
        setCategories((current) =>
          current.map((category) => ({
            ...category,
            items: category.items.filter((item) => !deletedIds.has(item.id)),
          })),
        );
        setDeleteRequest(null);
        setSelectedItemIds([]);
        setBatchMode(false);
      }
      return result;
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    if (!editing) return;
    const draggedId = String(event.active.id);
    const overId = event.over ? String(event.over.id) : "";
    if (!overId || draggedId === overId) return;

    if (
      draggedId.startsWith("workspace:") &&
      overId.startsWith("workspace:")
    ) {
      const movable = visible.filter((category) => !category.isSystem);
      const oldIndex = movable.findIndex(
        (category) => `workspace:${category.id}` === draggedId,
      );
      const newIndex = movable.findIndex(
        (category) => `workspace:${category.id}` === overId,
      );
      if (oldIndex < 0 || newIndex < 0) return;
      const reordered = arrayMove(movable, oldIndex, newIndex);
      const order = new Map(
        reordered.map((category, index) => [category.id, index]),
      );
      setCategories((current) =>
        [...current].sort(
          (a, b) =>
            (order.get(a.id) ?? a.sortOrder) -
            (order.get(b.id) ?? b.sortOrder),
        ),
      );
      run(() =>
        catalogMode
          ? reorderCatalogCategories(reordered.map((category) => category.id))
          : reorderWorkspaces(reordered.map((category) => category.id)),
      );
      return;
    }

    if (
      active &&
      draggedId.startsWith("item:") &&
      overId.startsWith("item:")
    ) {
      const oldIndex = active.items.findIndex(
        (item) => `item:${item.id}` === draggedId,
      );
      const newIndex = active.items.findIndex(
        (item) => `item:${item.id}` === overId,
      );
      if (oldIndex < 0 || newIndex < 0) return;
      const items = arrayMove(active.items, oldIndex, newIndex);
      setCategories((current) =>
        current.map((category) =>
          category.id === active.id ? { ...category, items } : category,
        ),
      );
      run(() =>
        catalogMode
          ? placeCatalogTool(
              items[newIndex].id,
              active.id,
              items.map((item) => item.id),
            )
          : placeMenuItem(
              items[newIndex].id,
              active.id,
              items.map((item) => item.id),
            ),
      );
    }
  }

  function moveItem(item: PersonalMenuItem, workspaceId: string) {
    const target = visible.find((category) => category.id === workspaceId);
    if (!target || target.id === active?.id) return;
    const orderedIds = [...target.items.map((entry) => entry.id), item.id];
    run(() =>
      catalogMode
        ? placeCatalogTool(item.id, target.id, orderedIds)
        : placeMenuItem(item.id, target.id, orderedIds),
    );
  }

  function selectWorkspace(id: string) {
    setActiveId(id);
    setShowArchived(false);
    setBatchMode(false);
    setSelectedItemIds([]);
  }

  function finishEditing() {
    setEditing(false);
    setPreviewWorkspaceId("all");
    setShowCreate(false);
    setShowWebsite(false);
    setShowCatalog(false);
    setShowArchived(false);
    setBatchMode(false);
    setSelectedItemIds([]);
  }

  if (!active) {
    if (guestMode) {
      return (
        <div className="rounded-2xl border border-dashed border-[var(--mei-border-strong)] py-16 text-center text-sm text-[var(--mei-text-secondary)]">
          暂无系统工具
        </div>
      );
    }
    return (
      <form
        action={categoryAction}
        className="mx-auto max-w-lg rounded-2xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-elevated)] p-6 text-center"
      >
        <h2 className="text-xl font-semibold text-[var(--mei-text-primary)]">
          {catalogMode ? "创建第一个系统分类" : "创建第一个工作区"}
        </h2>
        <p className="mt-2 text-sm text-[var(--mei-text-secondary)]">
          {catalogMode
            ? "例如：AI 对话、图片工具、效率工具"
            : "例如：每天使用、开发工具、学习资料"}
        </p>
        <div className="mt-5 flex gap-2">
          <input
            className="min-w-0 flex-1 rounded-xl border border-[var(--mei-border-strong)] px-4 py-2.5"
            maxLength={50}
            name="name"
            required
          />
          <button
            className="rounded-xl bg-[var(--mei-primary)] px-5 text-white"
            disabled={categoryPending}
          >
            创建
          </button>
        </div>
      </form>
    );
  }

  if (!editing) {
    const homeCategories = visible.filter(
      (category) => category.showOnHome && category.items.length > 0,
    );
    return (
      <PersonalMenuOverview
          categories={homeCategories}
          editLabel={catalogMode ? "编辑系统工具库" : "编辑工作区"}
          editable={!guestMode}
          itemQuery={itemQuery}
          onEdit={() => setEditing(true)}
          onQueryChange={setItemQuery}
          onWorkspaceChange={(workspaceId) => {
            setPreviewWorkspaceId(workspaceId);
            if (workspaceId !== "all") setActiveId(workspaceId);
          }}
          workspaceId={previewWorkspaceId}
        />
    );
  }

  return (
    <DndContext
      collisionDetection={closestCenter}
      id="personal-menu-dnd"
      onDragEnd={handleDragEnd}
      sensors={sensors}
    >
      {pending && <PendingIndicator />}
      <div className="flex justify-end">
        <button
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--mei-primary)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--mei-primary-hover)]"
          onClick={finishEditing}
          type="button"
        >
          <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
            <path d="m5 12 4 4L19 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
          完成编辑
        </button>
      </div>
      <div className="mt-4 grid min-h-[620px] gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-elevated)] p-3 shadow-[var(--mei-shadow-sm)]">
          <div className="flex items-center justify-between px-2 py-1">
            <h2 className="font-semibold text-[var(--mei-text-primary)]">
              {catalogMode ? "系统分类" : "工作区"}
            </h2>
            {editing && (
              <button
                className="rounded-lg px-2 py-1 text-sm text-[var(--mei-primary)] hover:bg-[var(--mei-primary-subtle)]"
                onClick={() => setShowCreate((value) => !value)}
                type="button"
              >
                + 新建
              </button>
            )}
          </div>
          {editing && showCreate && (
            <form action={categoryAction} className="mt-2 flex gap-2 px-1">
              <input
                className="min-w-0 flex-1 rounded-lg border border-[var(--mei-border-strong)] px-2.5 py-2 text-sm"
                maxLength={50}
                name="name"
                placeholder={catalogMode ? "分类名称" : "工作区名称"}
                required
              />
              <button
                className="rounded-lg bg-[var(--mei-primary)] px-3 text-sm text-white"
                disabled={categoryPending}
              >
                保存
              </button>
            </form>
          )}
          {!categoryState.ok && categoryState.error && (
            <p className="px-2 pt-2 text-xs text-[var(--mei-error-text)]">
              {categoryState.error}
            </p>
          )}
          <input
            className="mt-3 w-full rounded-lg border border-[var(--mei-border-default)] bg-[var(--mei-bg-page)] px-3 py-2 text-sm outline-none focus:border-[var(--mei-primary)]"
            onChange={(event) => setWorkspaceQuery(event.target.value)}
            placeholder="搜索工作区"
            type="search"
            value={workspaceQuery}
          />
          <WorkspaceList
            actionsEnabled={!catalogMode}
            activeId={showArchived ? "" : active.id}
            categories={pinned}
            disabled={pending}
            editing={editing}
            label={pinned.length ? "置顶" : ""}
            onArchive={(workspaceId) =>
              run(() => archiveWorkspace(workspaceId))
            }
            onDelete={(workspace) => {
              if (
                window.confirm(
                  `删除“${workspace.name}”？其中的快捷入口会移到未分类。`,
                )
              )
                run(() => removeWorkspace(workspace.id));
            }}
            onSelect={selectWorkspace}
          />
          <WorkspaceList
            actionsEnabled={!catalogMode}
            activeId={showArchived ? "" : active.id}
            categories={regular}
            disabled={pending}
            editing={editing}
            label={pinned.length ? "全部" : ""}
            onArchive={(workspaceId) =>
              run(() => archiveWorkspace(workspaceId))
            }
            onDelete={(workspace) => {
              if (
                window.confirm(
                  `删除“${workspace.name}”？其中的快捷入口会移到未分类。`,
                )
              )
                run(() => removeWorkspace(workspace.id));
            }}
            onSelect={selectWorkspace}
          />
          {editing && !catalogMode && (
            <button
              className={`mt-4 flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium ${
                showArchived
                  ? "bg-[var(--mei-primary-subtle)] text-[var(--mei-primary)]"
                  : "text-[var(--mei-text-secondary)] hover:bg-[var(--mei-primary-subtle)]"
              }`}
              onClick={() => setShowArchived(true)}
              type="button"
            >
              <span>已归档</span>
              <span className="text-xs text-[var(--mei-text-tertiary)]">
                {archived.length}
              </span>
            </button>
          )}
          <p className="mt-5 border-t border-[var(--mei-border-default)] px-2 pt-3 text-xs leading-5 text-[var(--mei-text-tertiary)]">
            {catalogMode
              ? "系统分类和工具会对所有用户生效。"
              : "以后可从浏览器收藏夹导入，文件夹会成为工作区。"}
          </p>
        </aside>

        {showArchived ? (
          <ArchivedWorkspaces
            categories={archived}
            disabled={pending}
            onDelete={(workspace) => {
              if (
                window.confirm(
                  `删除“${workspace.name}”？其中的快捷入口会移到未分类。`,
                )
              )
                run(() => removeWorkspace(workspace.id));
            }}
            onRestore={(workspaceId) =>
              run(() => restoreWorkspace(workspaceId))
            }
          />
        ) : (
        <section className="min-w-0 rounded-2xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-elevated)] p-5 shadow-[var(--mei-shadow-sm)]">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {editing ? (
                  <input
                    aria-label={catalogMode ? "分类名称" : "工作区名称"}
                    className="min-w-0 max-w-md bg-transparent text-2xl font-semibold text-[var(--mei-text-primary)] outline-none focus:ring-2 focus:ring-[var(--mei-primary-subtle)]"
                    defaultValue={active.name}
                    disabled={(!catalogMode && active.isSystem) || pending}
                    key={active.id}
                    onBlur={(event) =>
                      event.target.value !== active.name &&
                      run(() =>
                        catalogMode
                          ? renameCatalogCategory(active.id, event.target.value)
                          : renameWorkspace(active.id, event.target.value),
                      )
                    }
                  />
                ) : (
                  <h2 className="truncate text-2xl font-semibold text-[var(--mei-text-primary)]">
                    {active.name}
                  </h2>
                )}
                {active.isPinned && (
                  <span className="rounded-full bg-[var(--mei-primary-subtle)] px-2 py-1 text-xs text-[var(--mei-primary)]">
                    已置顶
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-[var(--mei-text-secondary)]">
                {active.items.length} 个快捷入口
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <>
                  {!catalogMode && <button
                    className="rounded-xl border border-[var(--mei-border-strong)] px-3 py-2 text-sm hover:border-[var(--mei-primary)]"
                    onClick={() => setShowCatalog(true)}
                    type="button"
                  >
                    从系统工具添加
                  </button>}
                  <button
                    className="rounded-xl border border-[var(--mei-border-strong)] px-3 py-2 text-sm font-medium text-[var(--mei-primary)] hover:bg-[var(--mei-primary-subtle)]"
                    onClick={() => setShowWebsite((value) => !value)}
                    type="button"
                  >
                    + 添加网址
                  </button>
                  {!catalogMode && active.items.length > 0 && (
                    <button
                      className={`rounded-xl border px-3 py-2 text-sm ${
                        batchMode
                          ? "border-[var(--mei-primary)] bg-[var(--mei-primary-subtle)] text-[var(--mei-primary)]"
                          : "border-[var(--mei-border-default)] hover:bg-[var(--mei-primary-subtle)]"
                      }`}
                      onClick={() => {
                        setBatchMode((value) => !value);
                        setSelectedItemIds([]);
                      }}
                      type="button"
                    >
                      {batchMode ? "取消批量" : "批量管理"}
                    </button>
                  )}
                  {!catalogMode && <label className="flex items-center gap-2 rounded-xl border border-[var(--mei-border-default)] px-3 py-2 text-sm">
                    <input
                      checked={active.showOnHome}
                      className="size-4 accent-[var(--mei-primary)]"
                      disabled={pending}
                      onChange={(event) =>
                        run(() =>
                          setWorkspaceHomeVisible(active.id, event.target.checked),
                        )
                      }
                      type="checkbox"
                    />
                    首页展示
                  </label>}
                  {!catalogMode && <button
                    className="rounded-xl border border-[var(--mei-border-default)] px-3 py-2 text-sm"
                    disabled={active.isSystem || pending}
                    onClick={() =>
                      run(() =>
                        setWorkspacePinned(active.id, !active.isPinned),
                      )
                    }
                    type="button"
                  >
                    {active.isPinned ? "取消置顶" : "置顶"}
                  </button>}
                  {!catalogMode && !active.isSystem && (
                    <WorkspaceMenu
                      disabled={pending}
                      onArchive={() => run(() => archiveWorkspace(active.id))}
                      onDelete={() => {
                        if (
                          window.confirm(
                            "删除工作区？其中的内容会移到未分类。",
                          )
                        )
                          run(() => removeWorkspace(active.id));
                      }}
                    />
                  )}
              </>
            </div>
          </div>

          {editing && showWebsite && (
            <form
              action={websiteAction}
              className="mt-5 flex flex-col gap-2 rounded-xl bg-[var(--mei-bg-page)] p-3 sm:flex-row"
            >
              <input name="categoryId" type="hidden" value={active.id} />
              <input
                className="min-w-0 flex-1 rounded-lg border border-[var(--mei-border-strong)] bg-white px-3 py-2.5 text-sm"
                maxLength={2048}
                name="url"
                placeholder="粘贴网址，自动识别名称和图标"
                required
                type="url"
              />
              <button
                className="rounded-lg bg-[var(--mei-primary)] px-4 py-2.5 text-sm text-white"
                disabled={websitePending}
              >
                {websitePending ? "识别中…" : "添加"}
              </button>
              {!websiteState.ok && websiteState.error && (
                <p className="self-center text-xs text-[var(--mei-error-text)]">
                  {websiteState.error}
                </p>
              )}
            </form>
          )}

          <input
            className="mt-5 w-full rounded-xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-page)] px-4 py-2.5 text-sm outline-none focus:border-[var(--mei-primary)]"
            onChange={(event) => setItemQuery(event.target.value)}
            placeholder="搜索当前工作区"
            type="search"
            value={itemQuery}
          />
          {error && (
            <p
              className="mt-3 text-sm text-[var(--mei-error-text)]"
              role="alert"
            >
              {error}
            </p>
          )}

          {editing && !catalogMode && batchMode && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--mei-border-default)] bg-[var(--mei-primary-subtle)] px-4 py-3">
              <label className="flex items-center gap-2 text-sm text-[var(--mei-text-secondary)]">
                <input
                  checked={
                    shownItems.length > 0 &&
                    shownItems.every((item) => selectedItemIds.includes(item.id))
                  }
                  onChange={(event) =>
                    setSelectedItemIds(
                      event.target.checked ? shownItems.map((item) => item.id) : [],
                    )
                  }
                  type="checkbox"
                />
                已选择 {selectedItemIds.length} 项
              </label>
              <button
                className="rounded-lg bg-[var(--mei-error-text)] px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
                disabled={!selectedItemIds.length || pending}
                onClick={() =>
                  requestItemDelete(
                    selectedItemIds,
                    `移除选中的 ${selectedItemIds.length} 个快捷入口？`,
                  )
                }
                type="button"
              >
                批量移除
              </button>
            </div>
          )}

          <SortableContext
            items={shownItems.map((item) => `item:${item.id}`)}
            strategy={verticalListSortingStrategy}
          >
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {shownItems.map((item) => (
                <SortableToolCard
                  allWorkspaces={visible}
                  batchMode={batchMode}
                  canRemove={!catalogMode}
                  categoryId={active.id}
                  editing={editing}
                  item={item}
                  key={item.id}
                  onDelete={() =>
                    requestItemDelete([item.id], `移除“${item.name}”？`)
                  }
                  onMove={(workspaceId) => moveItem(item, workspaceId)}
                  onSelect={(checked) =>
                    setSelectedItemIds((current) =>
                      checked
                        ? [...new Set([...current, item.id])]
                        : current.filter((id) => id !== item.id),
                    )
                  }
                  selected={selectedItemIds.includes(item.id)}
                  updateAction={itemUpdateAction}
                  workspaces={visible.filter(
                    (category) => category.id !== active.id,
                  )}
                />
              ))}
            </div>
          </SortableContext>
          {shownItems.length === 0 && (
            <div className="mt-5 rounded-xl border border-dashed border-[var(--mei-border-strong)] py-16 text-center text-sm text-[var(--mei-text-secondary)]">
              {itemQuery
                ? "没有匹配的网址"
                : editing
                  ? catalogMode
                    ? "这里还是空的，添加一个系统工具网址。"
                    : "这里还是空的，从系统工具选择或添加一个网址。"
                  : "这个工作区还没有快捷入口。"}
            </div>
          )}
          </section>
        )}
      </div>
      {editing && !catalogMode && showCatalog && (
        <CatalogPicker
          catalog={catalog}
          existingToolIds={active.items
            .filter((item) => item.source === "catalog")
            .flatMap((item) => item.catalogToolId ? [item.catalogToolId] : [])}
          onAdd={handleCatalogAdd}
          onClose={() => setShowCatalog(false)}
        />
      )}
      {deleteRequest && (
        <ConfirmDialog
          description="此操作只会从当前工作区移除，不会删除系统工具。"
          onCancel={() => setDeleteRequest(null)}
          onConfirm={confirmItemDelete}
          pending={pending}
          title={deleteRequest.title}
        />
      )}
    </DndContext>
  );
}

function PersonalMenuOverview({
  categories,
  editLabel,
  editable,
  itemQuery,
  onEdit,
  onQueryChange,
  onWorkspaceChange,
  workspaceId,
}: {
  categories: PersonalCategory[];
  editLabel: string;
  editable: boolean;
  itemQuery: string;
  onEdit: () => void;
  onQueryChange: (value: string) => void;
  onWorkspaceChange: (id: string) => void;
  workspaceId: string;
}) {
  const normalizedQuery = itemQuery.trim().toLocaleLowerCase("zh-CN");
  const selectedCategories =
    workspaceId === "all"
      ? categories
      : categories.filter((category) => category.id === workspaceId);
  const groups = selectedCategories
    .map((category) => ({
      ...category,
      items: normalizedQuery
        ? category.items.filter((item) =>
            `${item.name} ${item.description} ${item.url}`
              .toLocaleLowerCase("zh-CN")
              .includes(normalizedQuery),
          )
        : category.items,
    }))
    .filter((category) => !normalizedQuery || category.items.length > 0);
  const itemCount = groups.reduce(
    (total, category) => total + category.items.length,
    0,
  );

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          className="min-w-0 flex-1 rounded-xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-elevated)] px-4 py-3 text-sm outline-none focus:border-[var(--mei-primary)]"
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="搜索我的快捷入口"
          type="search"
          value={itemQuery}
        />
        <span className="shrink-0 text-sm text-[var(--mei-text-tertiary)]">
          {itemCount} 个快捷入口
        </span>
        {editable && <button
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--mei-primary)] px-4 py-3 text-sm font-medium text-white hover:bg-[var(--mei-primary-hover)]"
          onClick={onEdit}
          type="button"
        >
          <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
            <path d="m4 20 4.2-1 10.9-10.9a2.1 2.1 0 0 0-3-3L5.2 16 4 20Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
          {editLabel}
        </button>}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          aria-pressed={workspaceId === "all"}
          className={`rounded-full px-4 py-2 text-sm ${
            workspaceId === "all"
              ? "bg-[var(--mei-primary)] text-white"
              : "bg-[var(--mei-bg-elevated)] text-[var(--mei-text-secondary)] hover:bg-[var(--mei-primary-subtle)]"
          }`}
          onClick={() => onWorkspaceChange("all")}
          type="button"
        >
          全部
        </button>
        {categories.map((category) => (
          <button
            aria-pressed={workspaceId === category.id}
            className={`rounded-full px-4 py-2 text-sm ${
              workspaceId === category.id
                ? "bg-[var(--mei-primary)] text-white"
                : "bg-[var(--mei-bg-elevated)] text-[var(--mei-text-secondary)] hover:bg-[var(--mei-primary-subtle)]"
            }`}
            key={category.id}
            onClick={() => onWorkspaceChange(category.id)}
            type="button"
          >
            {category.name}
          </button>
        ))}
      </div>

      {groups.length > 0 ? (
        <div className="mt-9 space-y-10">
          {groups.map((category) => (
            <section key={category.id}>
              <div className="mb-4">
                <h2 className="text-2xl font-semibold text-[var(--mei-text-primary)]">
                  {category.name}
                </h2>
                <p className="mt-1 text-sm text-[var(--mei-text-secondary)]">
                  {category.items.length} 个快捷入口
                </p>
              </div>
              {category.items.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {category.items.map((item) => (
                    <PreviewToolCard item={item} key={item.id} />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[var(--mei-border-strong)] py-12 text-center text-sm text-[var(--mei-text-secondary)]">
                  这个工作区还没有快捷入口
                </div>
              )}
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-9 rounded-2xl border border-dashed border-[var(--mei-border-strong)] py-16 text-center text-sm text-[var(--mei-text-secondary)]">
          没有匹配的快捷入口
        </div>
      )}
    </div>
  );
}

function PreviewToolCard({ item }: { item: PersonalMenuItem }) {
  return (
    <a
      aria-label={`打开 ${item.name}`}
      className="group flex min-w-0 items-center gap-3 rounded-xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-elevated)] p-3 shadow-[var(--mei-shadow-sm)] transition hover:border-[var(--mei-primary)] hover:shadow-md"
      href={item.url}
      rel="noopener noreferrer"
      target="_blank"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <ToolIcon iconUrl={item.iconUrl} name={item.name} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-[var(--mei-text-primary)]">
            {item.name}
          </h3>
          <p className="mt-1 truncate text-xs text-[var(--mei-text-secondary)]" title={item.description || item.url}>
            {item.description || item.url}
          </p>
        </div>
      </div>
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-lg text-[var(--mei-text-tertiary)] group-hover:bg-[var(--mei-primary-subtle)] group-hover:text-[var(--mei-primary)]"
      >
        <svg className="size-4" fill="none" viewBox="0 0 24 24">
          <path d="M14 5h5v5M19 5l-9 9M19 14v5H5V5h5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </svg>
      </span>
    </a>
  );
}

function Spinner() {
  return (
    <svg
      aria-hidden="true"
      className="size-4 animate-spin"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-30"
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  );
}

function ConfirmDialog({
  description,
  onCancel,
  onConfirm,
  pending,
  title,
}: {
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
  pending: boolean;
  title: string;
}) {
  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-[60] grid place-items-center bg-black/30 p-4"
      onMouseDown={(event) => event.target === event.currentTarget && onCancel()}
      role="dialog"
    >
      <div className="w-full max-w-sm rounded-2xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-elevated)] p-5 shadow-2xl">
        <h2 className="text-lg font-semibold text-[var(--mei-text-primary)]">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-[var(--mei-text-secondary)]">
          {description}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            className="rounded-lg px-4 py-2 text-sm hover:bg-[var(--mei-primary-subtle)]"
            disabled={pending}
            onClick={onCancel}
            type="button"
          >
            取消
          </button>
          <button
            className="flex min-w-20 items-center justify-center gap-2 rounded-lg bg-[var(--mei-error-text)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            disabled={pending}
            onClick={onConfirm}
            type="button"
          >
            {pending && <Spinner />}
            移除
          </button>
        </div>
      </div>
    </div>
  );
}

function PendingIndicator() {
  return (
    <div
      aria-label="处理中"
      className="fixed right-6 top-20 z-50 grid size-10 place-items-center rounded-full border border-[var(--mei-border-default)] bg-white shadow-lg"
      role="status"
    >
      <svg
        aria-hidden="true"
        className="size-5 animate-spin text-[var(--mei-primary)]"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}

function ArchivedWorkspaces({
  categories,
  disabled,
  onRestore,
  onDelete,
}: {
  categories: PersonalCategory[];
  disabled: boolean;
  onRestore: (id: string) => void;
  onDelete: (category: PersonalCategory) => void;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-elevated)] p-5 shadow-[var(--mei-shadow-sm)]">
      <div>
        <h2 className="text-2xl font-semibold text-[var(--mei-text-primary)]">
          已归档
        </h2>
        <p className="mt-1 text-sm text-[var(--mei-text-secondary)]">
          归档的工作区不会显示在日常列表中，内容仍会保留。
        </p>
      </div>
      {categories.length ? (
        <div className="mt-5 space-y-3">
          {categories.map((category) => (
            <article
              className="flex flex-col gap-3 rounded-xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-page)] p-4 sm:flex-row sm:items-center sm:justify-between"
              key={category.id}
            >
              <div>
                <h3 className="font-semibold text-[var(--mei-text-primary)]">
                  {category.name}
                </h3>
                <p className="mt-1 text-sm text-[var(--mei-text-secondary)]">
                  {category.items.length} 个快捷入口
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  className="rounded-lg bg-[var(--mei-primary)] px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
                  disabled={disabled}
                  onClick={() => onRestore(category.id)}
                  type="button"
                >
                  恢复
                </button>
                <button
                  className="rounded-lg px-3 py-2 text-sm text-[var(--mei-error-text)] hover:bg-red-50 disabled:opacity-50"
                  disabled={disabled}
                  onClick={() => onDelete(category)}
                  type="button"
                >
                  删除
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-[var(--mei-border-strong)] py-16 text-center text-sm text-[var(--mei-text-secondary)]">
          暂无已归档工作区
        </div>
      )}
    </section>
  );
}

function WorkspaceList({
  actionsEnabled,
  activeId,
  categories,
  disabled,
  editing,
  label,
  onArchive,
  onDelete,
  onSelect,
}: {
  actionsEnabled: boolean;
  activeId: string;
  categories: PersonalCategory[];
  disabled: boolean;
  editing: boolean;
  label: string;
  onArchive: (id: string) => void;
  onDelete: (category: PersonalCategory) => void;
  onSelect: (id: string) => void;
}) {
  if (!categories.length) return null;
  return (
    <div className="mt-4">
      {label && (
        <p className="px-2 pb-1 text-xs font-medium text-[var(--mei-text-tertiary)]">
          {label}
        </p>
      )}
      <SortableContext
        items={categories.map((category) => `workspace:${category.id}`)}
        strategy={verticalListSortingStrategy}
      >
        {categories.map((category) => (
          <SortableWorkspace
            actionsEnabled={actionsEnabled}
            active={activeId === category.id}
            category={category}
            disabled={disabled}
            editing={editing}
            key={category.id}
            onArchive={onArchive}
            onDelete={onDelete}
            onSelect={onSelect}
          />
        ))}
      </SortableContext>
    </div>
  );
}

function SortableWorkspace({
  actionsEnabled,
  active,
  category,
  disabled,
  editing,
  onArchive,
  onDelete,
  onSelect,
}: {
  actionsEnabled: boolean;
  active: boolean;
  category: PersonalCategory;
  disabled: boolean;
  editing: boolean;
  onArchive: (id: string) => void;
  onDelete: (category: PersonalCategory) => void;
  onSelect: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: `workspace:${category.id}`,
      disabled: !editing || category.isSystem,
    });
  return (
    <div
      className={`group mt-1 flex items-center rounded-lg ${
        active
          ? "bg-[var(--mei-primary-subtle)] text-[var(--mei-primary)]"
          : "text-[var(--mei-text-secondary)] hover:bg-[var(--mei-primary-subtle)]"
      }`}
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <button
        className="min-w-0 flex-1 truncate px-3 py-2 text-left text-sm font-medium"
        onClick={() => onSelect(category.id)}
        type="button"
      >
        {category.name}
      </button>
      {editing && (
        <button
          aria-label={`拖动 ${category.name}`}
          className="cursor-grab px-2 py-2 text-[var(--mei-text-tertiary)] opacity-0 group-hover:opacity-100"
          type="button"
          {...attributes}
          {...listeners}
        >
          ⋮⋮
        </button>
      )}
      {editing && actionsEnabled && !category.isSystem && (
        <WorkspaceMenu
          disabled={disabled}
          onArchive={() => onArchive(category.id)}
          onDelete={() => onDelete(category)}
          variant="icon"
        />
      )}
    </div>
  );
}

function SortableToolCard({
  allWorkspaces,
  batchMode,
  canRemove,
  categoryId,
  editing,
  item,
  workspaces,
  onMove,
  onDelete,
  onSelect,
  selected,
  updateAction,
}: {
  allWorkspaces: PersonalCategory[];
  batchMode: boolean;
  canRemove: boolean;
  categoryId: string;
  editing: boolean;
  item: PersonalMenuItem;
  workspaces: PersonalCategory[];
  onMove: (id: string) => void;
  onDelete: () => void;
  onSelect: (checked: boolean) => void;
  selected: boolean;
  updateAction: FormAction;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: `item:${item.id}`, disabled: !editing });
  return (
    <article
      className={`flex min-h-48 flex-col rounded-xl border bg-[var(--mei-bg-page)] p-4 ${
        selected
          ? "border-[var(--mei-primary)] ring-1 ring-[var(--mei-primary)]"
          : "border-[var(--mei-border-default)]"
      } ${isDragging ? "z-10 shadow-xl" : ""}`}
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <div className="flex items-start gap-3">
        {editing && batchMode && (
          <input
            aria-label={`选择 ${item.name}`}
            checked={selected}
            className="mt-2 size-4 accent-[var(--mei-primary)]"
            onChange={(event) => onSelect(event.target.checked)}
            type="checkbox"
          />
        )}
        <ToolIcon iconUrl={item.iconUrl} name={item.name} />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-semibold text-[var(--mei-text-primary)]">
            {item.name}
          </h3>
          <span className="mt-1 inline-block text-xs text-[var(--mei-text-tertiary)]">
            {item.source === "catalog"
              ? "系统工具"
              : item.source === "browser_bookmark"
                ? "浏览器导入"
                : "自定义"}
          </span>
        </div>
        {editing && (
          <button
            aria-label={`拖动 ${item.name}`}
            className="cursor-grab rounded-lg px-2 py-1 text-[var(--mei-text-tertiary)] hover:bg-[var(--mei-primary-subtle)]"
            disabled={batchMode}
            type="button"
            {...attributes}
            {...listeners}
          >
            ⋮⋮
          </button>
        )}
      </div>
      <p className="mt-3 line-clamp-2 text-sm leading-6 text-[var(--mei-text-secondary)]">
        {item.description || item.url}
      </p>
      <div className="mt-auto flex items-center gap-2 pt-4">
        <a
          className="flex-1 rounded-lg bg-[var(--mei-primary)] px-3 py-2 text-center text-sm font-medium text-white"
          href={item.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          打开
        </a>
        {editing && !batchMode && workspaces.length > 0 && (
          <select
            aria-label="移动到工作区"
            className="max-w-28 rounded-lg border border-[var(--mei-border-default)] bg-white px-2 py-2 text-xs"
            defaultValue=""
            onChange={(event) => {
              if (event.target.value) onMove(event.target.value);
              event.target.value = "";
            }}
          >
            <option value="">移动到…</option>
            {workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>
        )}
        {editing && !batchMode && canRemove && (
          <button
            className="rounded-lg px-2 py-2 text-xs text-[var(--mei-error-text)] hover:bg-red-50"
            onClick={onDelete}
            type="button"
          >
            移除
          </button>
        )}
      </div>
      {editing && !batchMode && (
        <ToolEditForm
          action={updateAction}
          categories={allWorkspaces}
          categoryId={categoryId}
          item={item}
        />
      )}
    </article>
  );
}

function ToolEditForm({
  action,
  categories,
  categoryId,
  item,
}: {
  action: FormAction;
  categories: PersonalCategory[];
  categoryId: string;
  item: PersonalMenuItem;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  return (
    <details className="mt-3 border-t border-[var(--mei-border-default)] pt-3">
      <summary className="cursor-pointer text-xs text-[var(--mei-text-secondary)] hover:text-[var(--mei-primary)]">
        编辑工具
      </summary>
      <form action={formAction} className="mt-3 grid gap-2">
        <input name="itemId" type="hidden" value={item.id} />
        <input
          className="rounded-lg border border-[var(--mei-border-default)] bg-white px-3 py-2 text-sm"
          defaultValue={item.name}
          maxLength={80}
          name="name"
          placeholder="名称"
          required
        />
        <input
          className="rounded-lg border border-[var(--mei-border-default)] bg-white px-3 py-2 text-sm"
          defaultValue={item.url}
          maxLength={2048}
          name="url"
          placeholder="网址"
          required
          type="url"
        />
        <input
          className="rounded-lg border border-[var(--mei-border-default)] bg-white px-3 py-2 text-sm"
          defaultValue={item.description}
          maxLength={200}
          name="description"
          placeholder="简介"
        />
        <input
          className="rounded-lg border border-[var(--mei-border-default)] bg-white px-3 py-2 text-sm"
          defaultValue={item.iconUrl ?? ""}
          maxLength={2048}
          name="iconUrl"
          placeholder="图标网址（可选）"
        />
        <select
          className="rounded-lg border border-[var(--mei-border-default)] bg-white px-3 py-2 text-sm"
          defaultValue={categoryId}
          name="categoryId"
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {!state.ok && state.error && (
          <p className="text-xs text-[var(--mei-error-text)]" role="alert">
            {state.error}
          </p>
        )}
        <button
          className="rounded-lg bg-[var(--mei-primary)] px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
          disabled={pending}
          type="submit"
        >
          {pending ? "保存中…" : "保存修改"}
        </button>
      </form>
    </details>
  );
}

function WorkspaceMenu({
  disabled,
  onArchive,
  onDelete,
  variant = "button",
}: {
  disabled: boolean;
  onArchive: () => void;
  onDelete: () => void;
  variant?: "button" | "icon";
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOnOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        aria-expanded={open}
        aria-label={variant === "icon" ? "管理工作区" : undefined}
        className={
          variant === "icon"
            ? "rounded-lg px-2 py-2 text-[var(--mei-text-tertiary)] hover:bg-[var(--mei-primary-subtle)]"
            : "rounded-xl border border-[var(--mei-border-default)] px-3 py-2 text-sm hover:bg-[var(--mei-primary-subtle)]"
        }
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        {variant === "icon" ? "⋯" : "更多"}
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-32 rounded-xl border border-[var(--mei-border-default)] bg-white p-1 text-[var(--mei-text-primary)] shadow-lg">
        <button
          className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[var(--mei-bg-page)]"
          onClick={() => {
            setOpen(false);
            onArchive();
          }}
          type="button"
        >
          归档
        </button>
        <button
          className="block w-full rounded-lg px-3 py-2 text-left text-sm text-[var(--mei-error-text)] hover:bg-red-50"
          onClick={() => {
            setOpen(false);
            onDelete();
          }}
          type="button"
        >
          删除
        </button>
        </div>
      )}
    </div>
  );
}

function CatalogPicker({
  catalog,
  existingToolIds,
  onAdd,
  onClose,
}: {
  catalog: CategoryWithTools[];
  existingToolIds: string[];
  onAdd: (toolIds: string[]) => Promise<ActionResult>;
  onClose: () => void;
}) {
  const [categoryId, setCategoryId] = useState(catalog[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [addedToolIds, setAddedToolIds] = useState<string[]>([]);
  const [selectedToolIds, setSelectedToolIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const tools = catalog.find((category) => category.id === categoryId)?.tools ?? [];
  const normalized = query.trim().toLocaleLowerCase("zh-CN");
  const filtered = normalized
    ? tools.filter((tool) =>
        `${tool.name} ${tool.description} ${tool.tags.join(" ")}`
          .toLocaleLowerCase("zh-CN")
          .includes(normalized),
      )
    : tools;
  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex justify-end bg-black/30"
      role="dialog"
    >
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="p-6 pb-0">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">系统工具库</h2>
            <p className="mt-1 text-sm text-[var(--mei-text-secondary)]">
              分类只用于筛选，不会改变你的工作区结构。
            </p>
          </div>
          <button
            className="rounded-lg px-3 py-2 text-xl"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>
        <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
          {catalog.map((category) => (
            <button
              className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${
                category.id === categoryId
                  ? "bg-[var(--mei-primary)] text-white"
                  : "bg-[var(--mei-bg-page)] text-[var(--mei-text-secondary)]"
              }`}
              key={category.id}
              onClick={() => setCategoryId(category.id)}
              type="button"
            >
              {category.name}
            </button>
          ))}
        </div>
        <input
          className="mt-3 rounded-xl border border-[var(--mei-border-strong)] px-4 py-2.5"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜索系统工具"
          type="search"
          value={query}
        />
        </div>
        <div className="mt-4 flex-1 space-y-2 overflow-y-auto px-6">
          {filtered.map((tool) => {
            const exists =
              existingToolIds.includes(tool.id) || addedToolIds.includes(tool.id);
            const selected = selectedToolIds.includes(tool.id);
            return (
              <div
                className={`flex items-center gap-3 rounded-xl border p-3 ${
                  selected
                    ? "border-[var(--mei-primary)] bg-[var(--mei-primary-subtle)]"
                    : "border-[var(--mei-border-default)]"
                }`}
                key={tool.id}
              >
                <ToolIcon iconUrl={tool.iconUrl} name={tool.name} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium">{tool.name}</h3>
                  <p className="line-clamp-1 text-sm text-[var(--mei-text-secondary)]">
                    {tool.description}
                  </p>
                </div>
                <button
                  className={`min-w-20 rounded-lg px-3 py-2 text-sm ${
                    selected
                      ? "bg-[var(--mei-primary)] text-white"
                      : "border border-[var(--mei-border-default)] text-[var(--mei-primary)] hover:bg-[var(--mei-primary-subtle)]"
                  } disabled:border-transparent disabled:bg-transparent disabled:text-[var(--mei-text-tertiary)]`}
                  disabled={exists || submitting}
                  onClick={() =>
                    setSelectedToolIds((current) =>
                      selected
                        ? current.filter((id) => id !== tool.id)
                        : [...current, tool.id],
                    )
                  }
                  type="button"
                >
                  {exists ? "已添加" : selected ? "已选择" : "选择"}
                </button>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-[var(--mei-border-default)] bg-white px-6 py-4">
          <span className="text-sm text-[var(--mei-text-secondary)]">
            已选择 {selectedToolIds.length} 项
          </span>
          <button
            className="flex min-w-32 items-center justify-center gap-2 rounded-lg bg-[var(--mei-primary)] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-40"
            disabled={!selectedToolIds.length || submitting}
            onClick={async () => {
              const toolIds = selectedToolIds;
              setSubmitting(true);
              const result = await onAdd(toolIds);
              if (result.ok) {
                setAddedToolIds((current) => [...new Set([...current, ...toolIds])]);
                setSelectedToolIds([]);
              }
              setSubmitting(false);
            }}
            type="button"
          >
            {submitting && <Spinner />}
            添加选中
          </button>
        </div>
      </div>
    </div>
  );
}
