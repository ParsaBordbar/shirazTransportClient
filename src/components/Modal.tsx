import { forwardRef, type ReactNode, type CSSProperties } from "react";
import { Dialog, Button, Box, Slide } from "@mui/material";
import type { TransitionProps } from "@mui/material/transitions";
import { OverlayScrollbarsComponent } from "overlayscrollbars-react";
import { useIsMobile } from "../hooks/useIsMobile";

interface GlassModalProps {
  open: boolean;
  onClose: () => void;
  children?: ReactNode;
  style?: CSSProperties;
  hideScroll?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
  showCloseButton?: boolean;
}

const SlideUp = forwardRef(function SlideUp(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function Glass({
  open,
  onClose,
  children,
  style,
  size = "sm",
  hideScroll = false,
  showCloseButton = true,
}: GlassModalProps) {
  const isMobile = useIsMobile();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={size == "xs" ? (isMobile ? "sm" : "xs") : size}
      scroll="paper"
      slots={isMobile ? { transition: SlideUp } : undefined}
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: "rgba(5,12,24,0.45)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          },
        },
        container: {
          sx: {
            alignItems: {
              xs: "flex-end",
              sm: "center",
            },
          },
        },
        paper: {
          sx: {
            width: "100%",
            maxHeight: {
              xs: "calc(85dvh)",
              sm: "calc(100vh - 48px)",
            },
            m: {
              xs: 0,
              sm: 3,
            },
            borderRadius: {
              xs: "28px 28px 0 0",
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
      {/* {isMobile && (
        <Box
          aria-hidden="true"
          sx={{
            width: 40,
            height: 5,
            borderRadius: 999,
            mx: "auto",
            mb: 1.5,
            mt: -1,
            flexShrink: 0,
            backgroundColor: "var(--text-secondary)",
            opacity: 0.5,
          }}
        />
      )} */}

      {hideScroll ? (
        <Box
          component={'div'}
          sx={{
            flex: 1,
            overflowY: "auto",
            p: 0,
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            "&::-webkit-scrollbar": {
              display: "none",
            },            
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
          style={{ maxHeight: "100%" }}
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

      {showCloseButton && (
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
              py: isMobile ? 1 : 1.4,
              borderRadius: 3,
              fontWeight: 600,
              fontSize: "1rem",
            }}
          >
            بستن
          </Button>
        </Box>
      )}
    </Dialog>
  );
}

const ModalTheme = {
  Glass,
};

export default ModalTheme;
