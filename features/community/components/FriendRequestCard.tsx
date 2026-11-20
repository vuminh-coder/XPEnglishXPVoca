export default function FriendRequestCard({ name }: { name: string }) {
  return (
    <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs flex justify-between items-center gap-3">
      <span className="font-bold text-sm text-slate-900 dark:text-white truncate">{name}</span>
      <div className="flex gap-2 shrink-0">
        <button
          type="button"
          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white border-b-2 border-emerald-800 rounded-xl text-xs font-bold transition-all active:translate-y-[1px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
        >
          Đồng ý
        </button>
        <button
          type="button"
          className="px-3.5 py-1.5 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 border-b-2 border-b-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold transition-all active:translate-y-[1px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
        >
          Từ chối
        </button>
      </div>
    </div>
  );
}
