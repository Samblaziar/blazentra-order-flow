import { ChevronRight, Bell, Shield, Globe, HelpCircle, LogOut } from "lucide-react";

const items = [
  { icon: Bell, label: "Notifications", value: "On" },
  { icon: Shield, label: "Security", value: "2FA enabled" },
  { icon: Globe, label: "Language", value: "English" },
  { icon: HelpCircle, label: "Help & support" },
  { icon: LogOut, label: "Sign out" },
];

export default function TradeSettings() {
  return (
    <>
      <h1 className="text-xl font-semibold pt-2">Settings</h1>
      <div className="t-glass divide-y" style={{ borderColor: "var(--t-border)" }}>
        {items.map(({ icon: Icon, label, value }) => (
          <button
            key={label}
            className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-white/5"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(255,255,255,0.05)" }}>
              <Icon size={16} />
            </div>
            <span className="text-sm flex-1">{label}</span>
            {value && <span className="text-xs" style={{ color: "var(--t-muted)" }}>{value}</span>}
            <ChevronRight size={16} style={{ color: "var(--t-muted)" }} />
          </button>
        ))}
      </div>
    </>
  );
}
