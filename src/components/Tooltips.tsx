import { type ReactElement } from "react";
import Tooltip, { type TooltipProps } from "@mui/material/Tooltip";

type GlassProps = Omit<TooltipProps, "children" | "slotProps" | "arrow"> & {
  children: ReactElement;
};

const Tooltips = {
  Glass: ({ children, ...props }: GlassProps) => {
    return (
      <Tooltip
        {...props}
        arrow
        slotProps={{
          tooltip: {
            sx: {
              backdropFilter: "blur(24px)",
              backgroundColor: "var(--surface-bg)",
              boxShadow: "var(--surface-shadow)",
              borderRadius: 2,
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
