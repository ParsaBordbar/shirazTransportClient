import { type ReactElement } from "react";
import Tooltip from "@mui/material/Tooltip";
import { useThemeApp } from "./themes/ThemeContext";

const Tooltips = {
  Glass: ({ title, children }: { title: string; children: ReactElement }) => {
    const { theme: themeApp } = useThemeApp();
    const isDark = themeApp === "dark";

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
              color: isDark ? "#ffffff" : "black",
            },
          },
          arrow: {
            sx: {
              backdropFilter: "blur(24px)",
              color: isDark
                ? "black"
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
