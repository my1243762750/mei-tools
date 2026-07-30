export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-6 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} 梅工具</p>
        <p>本站仅提供第三方工具索引，与所收录服务不存在隶属关系。</p>
      </div>
    </footer>
  );
}
