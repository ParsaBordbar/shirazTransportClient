import { useState, useEffect, type ReactElement } from "react";
import Tooltip from "@mui/material/Tooltip";

const Tooltips = {
  Glass: ({ title, children }: { title: string; children: ReactElement }) => {
    const [isDark, setIsDark] = useState(
      window.matchMedia("(prefers-color-scheme: dark)").matches,
    );

    useEffect(() => {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = (e: MediaQueryListEvent) => setIsDark(e.matches);
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }, []);

    return (
      <Tooltip
        title={title}
        arrow
        slotProps={{
          tooltip: {
            sx: {
              backdropFilter: "blur(24px)",
              backgroundColor: "rgba(255, 255, 255, 0.2)",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              fontSize: 13,
              px: 1.5,
              py: 0.75,
              color: isDark ? "#ffffff" : "#9E9EA7",
            },
          },
          arrow: {
            sx: {
              backdropFilter: "blur(24px)",
              color: isDark
                ? "rgba(30, 30, 30, 0.75)"
                : "rgba(255, 255, 255, 0.2)",
            },
          },
        }}
      >
        {children}
      </Tooltip>
    );
  },
};

export default Tooltips;
