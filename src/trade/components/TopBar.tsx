import { Menu, Bell, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useTradeStore } from "../store";

export const TopBar = ({ onMenu }: { onMenu?: () => void }) => {
  const balance = useTradeStore((s) => s.balance);
  return (
    <div className="sticky top-0 z-30 px-4 pt-3 pb-2"
      style={{ background: "linear-gradient(180deg, rgba(7,11,26,0.95) 60%, transparent)" }}>
      <div className="flex items-center justify-between">
        <button
          onClick={onMenu}
          className="w-10 h-10 t-chip flex items-center justify-center"
          aria-label="Menu"
        >
          <Menu size={18} />
        </button>

        <Link to="/trade/wallet" className="t-chip px-4 py-2 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full flex items-center justify-center"
            style={{ background: "var(--t-green)", color: "#042018" }}>
            <Plus size={14} />
          </span>
          <span className="text-sm font-semibold tabular-nums">
            ${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-md"
            style={{ background: "rgba(0,208,156,0.15)", color: "var(--t-green)" }}>
            Deposit
          </span>
        </Link>

        <button className="w-10 h-10 t-chip flex items-center justify-center relative" aria-label="Notifications">
          <Bell size={18} />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full" style={{ background: "var(--t-pink)" }} />
        </button>
      </div>
    </div>
  );
};
