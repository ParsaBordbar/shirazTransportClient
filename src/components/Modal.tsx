import type { ReactNode, CSSProperties } from "react";
import { Dialog, Button, useMediaQuery, useTheme, Box } from "@mui/material";
import { OverlayScrollbarsComponent } from "overlayscrollbars-react";

interface GlassModalProps {
  open: boolean;
  onClose: () => void;
  children?: ReactNode;
  style?: CSSProperties;
  hideScroll?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
}

function Glass({
  open,
  onClose,
  children,
  style,
  size = "sm",
  hideScroll = false,
}: GlassModalProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  console.log(hideScroll);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={isMobile}
      fullWidth
      maxWidth={size}
      scroll="paper"
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: "rgba(5,12,24,0.45)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          },
        },
        paper: {
          sx: {
            maxHeight: {
              xs: "100%",
              sm: "calc(100vh - 48px)",
            },
            m: {
              xs: 0,
              sm: 3,
            },
            borderRadius: {
              xs: 0,
              sm: 5,
            },
            overflow: "hidden",
            background: "var(--bg)",
            backdropFilter: "blur(24px) saturate(160%)",
            WebkitBackdropFilter: "blur(24px) saturate(160%)",
            boxShadow: "var(--surface-shadow)",
            display: "flex",
            flexDirection: "column",
            ...style,
          },
        },
      }}
    >
      {hideScroll ? (
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            p: 0,
          }}
        >
          {children}
        </Box>
      ) : (
        <OverlayScrollbarsComponent
          options={{
            scrollbars: {
              theme: "os-theme-light",
              autoHide: "leave",
              autoHideDelay: 300,
            },
          }}
          style={{ height: "100vh" }}
          defer
        >
          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              p: 0,
            }}
          >
            {children}
          </Box>
        </OverlayScrollbarsComponent>
      )}

      <Box
        component={"div"}
        sx={{
          mt: 2,
          p: 0,
          borderTop: "1px solid",
          borderColor: "divider",
        }}
      >
        <Button
          fullWidth
          variant="contained"
          onClick={onClose}
          sx={{
            py: 1.4,
            borderRadius: 3,
            fontWeight: 600,
            fontSize: "1rem",
          }}
        >
          بستن
        </Button>
      </Box>
    </Dialog>
  );
}

const ModalTheme = {
  Glass,
};

export default ModalTheme;
