export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--mei-border-default)] bg-[var(--mei-bg-page)]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-6 py-6 text-sm text-[var(--mei-text-tertiary)] sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Mei Tools</p>
        <p>本站仅提供第三方工具索引，与所收录服务不存在隶属关系。</p>
      </div>
    </footer>
  );
}
