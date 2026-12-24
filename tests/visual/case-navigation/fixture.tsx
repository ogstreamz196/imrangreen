import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "@/styles.css";
import { AppHeader } from "@/components/evidence/AppHeader";
import { BottomNav, type MainTab, type NavItemId } from "@/components/evidence/BottomNav";

document.documentElement.classList.toggle(
  "dark", new URLSearchParams(location.search).get("theme") === "dark",
);

function Fixture() {
  const [tab, setTab] = useState<MainTab>("documents");
  const [packetOpen, setPacketOpen] = useState(false);
  const [result, setResult] = useState("initial");
  function onTab(item: NavItemId) {
    setResult("tab:" + item);
    setPacketOpen(item === "packet");
    if (item !== "packet") setTab(item);
  }
  return (
    <div style={{ minHeight: "100dvh", paddingBottom: 100 }}>
      <AppHeader
        tab={tab}
        onOpenTasks={() => setResult("reminders")}
        onSettings={() => setResult("settings")}
        onBack={() => { setTab("home"); setResult("back"); }}
      />
      <main style={{ padding: 24 }}>
        <h2>Navigation component test</h2>
        <p>Fictional fixture. No case records, documents, accounts or network access.</p>
        <output id="fixture-result" aria-live="polite">{result}</output>
      </main>
      <BottomNav
        tab={tab}
        packetOpen={packetOpen}
        onTab={onTab}
        onAdd={() => setResult("add")}
      />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Fixture />);
