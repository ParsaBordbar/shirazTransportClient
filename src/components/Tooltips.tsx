import { type ReactElement } from "react";
import Tooltip from "@mui/material/Tooltip";

const Tooltips = {
  Glass: ({ title, children }: { title: string; children: ReactElement }) => {
    return (
      <Tooltip
        title={title}
        arrow
        slotProps={{
          tooltip: {
            sx: {
              backdropFilter: "blur(24px)",
              backgroundColor: "var(--surface-bg)",
              boxShadow: "var(--surface-shadow)",
              borderRadius: 2,
              border: "1px solid var(--surface-border)",
              fontSize: 13,
              px: 1.5,
              py: 0.75,
              color: "text.primary",
            },
          },
          arrow: {
            sx: {
              color: "var(--surface-bg)",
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
