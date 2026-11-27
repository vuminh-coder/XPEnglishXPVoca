export default function FriendRequestCard({ name }: { name: string }) {
  return (
    <div className="p-4 rounded-2xl bg-surface border border-theme shadow-xs flex justify-between items-center gap-3">
      <span className="font-bold text-sm text-main truncate">{name}</span>
      <div className="flex gap-2 shrink-0">
        <button
          type="button"
          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white border-b-2 border-emerald-800 rounded-xl text-xs font-bold transition-all active:translate-y-[1px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
        >
          Đồng ý
        </button>
        <button
          type="button"
          className="px-3.5 py-1.5 bg-surface text-main border border-theme border-b-2 hover:bg-surface-hover rounded-xl text-xs font-bold transition-all active:translate-y-[1px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
        >
          Từ chối
        </button>
      </div>
    </div>
  );
}
