import type { ReactElement } from "react";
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
              bgcolor: "background.paper",
              color: "text.primary",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              fontSize: 13,
              px: 1.5,
              py: 0.75,
            },
          },
          arrow: {
            sx: {
              color: "background.paper",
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
