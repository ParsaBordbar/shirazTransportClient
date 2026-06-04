import { useRegisterSW } from "virtual:pwa-register/react";

export default function PwaPrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 16,
        left: "50%",
        transform: "translateX(-50%)",
        background: "#0f172a",
        color: "#fff",
        padding: "12px 20px",
        borderRadius: 12,
        display: "flex",
        gap: 12,
        alignItems: "center",
        zIndex: 9999,
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        fontSize: 14,
      }}
    >
      <span>نسخه جدید موجود است</span>
      <button
        onClick={() => updateServiceWorker(true)}
        style={{
          background: "#3b82f6",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          padding: "6px 14px",
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        بروزرسانی
      </button>
      <button
        onClick={() => setNeedRefresh(false)}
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
