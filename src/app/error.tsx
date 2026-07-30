"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold text-slate-950">
          加载失败，请重试
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          请检查网络连接后重试。
        </p>
        <button
          className="mt-6 rounded-xl bg-slate-950 px-5 py-3 text-sm font-medium text-white"
          onClick={reset}
          type="button"
        >
          重新加载
        </button>
      </div>
    </main>
  );
}
