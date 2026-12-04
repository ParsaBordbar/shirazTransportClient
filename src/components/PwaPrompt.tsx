import { useState } from "react";
import { usePwaUpdate } from "../pwa/usePwaUpdate";

export default function PwaPrompt() {
  const { needRefresh, applyUpdate } = usePwaUpdate();
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!needRefresh || dismissed) return null;

  const handleUpdate = async () => {
    setBusy(true);
    await applyUpdate();
  };

  return (
    <div
      className="glass"
      style={{
        position: "fixed",
        bottom: 80,
        left: "50%",
        transform: "translateX(-50%)",
        background: "#0f172a",
        padding: "12px 20px",
        borderRadius: 12,
        display: "flex",
        gap: 12,
        alignItems: "center",
        zIndex: 9999,
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        fontSize: 14,
        width: "52%",
        justifyContent: "space-between",
      }}
    >
      <span className="dark:text-white text-black">نسخه جدید موجود است</span>
      <button
        onClick={handleUpdate}
        disabled={busy}
        style={{
          background: "var(--accent)",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          padding: "6px 14px",
          cursor: "pointer",
          fontFamily: "inherit",
          opacity: busy ? 0.6 : 1,
        }}
      >
        {busy ? "در حال بروزرسانی…" : "بروزرسانی"}
      </button>
      <button
        onClick={() => setDismissed(true)}
        style={{
          background: "transparent",
          color: "#94a3b8",
          border: "none",
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        بعداً
      </button>
    </div>
  );
}
