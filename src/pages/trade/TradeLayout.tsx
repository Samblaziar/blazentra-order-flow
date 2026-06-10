import { Outlet } from "react-router-dom";
import "@/trade/theme.css";
import { TopBar } from "@/trade/components/TopBar";
import { BottomNav } from "@/trade/components/BottomNav";

export default function TradeLayout() {
  return (
    <div className="trade-root">
      <div className="mx-auto max-w-md min-h-screen pb-28">
        <TopBar />
        <main className="px-4 space-y-4">
          <Outlet />
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
