import { ModeTabs } from "@/trade/components/ModeTabs";
import { LiveChart } from "@/trade/components/LiveChart";
import { DigitGrid } from "@/trade/components/DigitGrid";
import { TradeControls } from "@/trade/components/TradeControls";
import { ActionButtons } from "@/trade/components/ActionButtons";

export default function TradeDashboard() {
  return (
    <>
      <ModeTabs />
      <LiveChart />
      <DigitGrid />
      <TradeControls />
      <div className="sticky bottom-20 pb-1">
        <ActionButtons />
      </div>
    </>
  );
}
