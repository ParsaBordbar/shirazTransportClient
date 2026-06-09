import { useEffect, useRef, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { Download } from "lucide-react";

export default function PwaPrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null);
  const [installable, setInstallable] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      deferredPrompt.current = e as BeforeInstallPromptEvent;
      setInstallable(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt.current) return;
    deferredPrompt.current.prompt();
    const { outcome } = await deferredPrompt.current.userChoice;
    if (outcome === "accepted") {
      deferredPrompt.current = null;
      setInstallable(false);
    }
  };

  const bannerStyle: React.CSSProperties = {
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
  };

  if (needRefresh) {
    return (
      <div style={bannerStyle}>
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

  if (installable) {
    return (
      <button
        onClick={handleInstall}
        style={{
          position: "fixed",
          bottom: 72,
          right: 16,
          background: "#0f172a",
          color: "#fff",
          border: "none",
          borderRadius: "50%",
          width: 48,
          height: 48,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          zIndex: 9999,
          boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        }}
        title="نصب اپلیکیشن"
      >
        <Download size={22} />
      </button>
    );
  }

  return null;
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
