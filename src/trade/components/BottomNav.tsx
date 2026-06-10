import { Link, useLocation } from "react-router-dom";
import { LineChart, History, Wallet, Settings, Home } from "lucide-react";

const items = [
  { to: "/trade", icon: Home, label: "Trade" },
  { to: "/trade/history", icon: History, label: "History" },
  { to: "/trade/wallet", icon: Wallet, label: "Wallet" },
  { to: "/trade/settings", icon: Settings, label: "Settings" },
];

export const BottomNav = () => {
  const { pathname } = useLocation();
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 mx-auto max-w-md px-3 pb-3 pt-2"
      style={{ background: "linear-gradient(0deg, rgba(5,8,22,0.95) 70%, transparent)" }}
    >
      <div className="t-glass flex items-center justify-around py-2 px-1">
        {items.map(({ to, icon: Icon, label }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all"
              style={{
                color: active ? "var(--t-green)" : "var(--t-muted)",
                background: active ? "rgba(0,208,156,0.12)" : "transparent",
              }}
            >
              <Icon size={18} />
              <span className="text-[10px]">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
