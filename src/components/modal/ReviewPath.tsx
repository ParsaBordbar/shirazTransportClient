import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
} from "@mui/material";

import type { ScheduleResponse } from "../../types/type";

import ScheduleHeader from "./ScheduleHeader";
import ScheduleList from "./ScheduleList";

interface ReviewPathProps {
  children: ReactNode;
  data: ScheduleResponse;
  className?: string;
}

export default function ReviewPath({
  children,
  data,
  className,
}: ReviewPathProps) {
  const [open, setOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  /**
   * Convert HH:mm to today's timestamp.
   */
  const parseTime = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);

    const now = new Date();

    return new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hours,
      minutes,
      0,
      0,
    ).getTime();
  };

  /**
   * Find the first departure after the current time.
   */
  const nextIndex = data.schedule.findIndex(
    (schedule) => parseTime(schedule.departure) > Date.now(),
  );

  /**
   * When the dialog opens, scroll the next train
   * to the center of the list.
   */
  useEffect(() => {
    if (!open || nextIndex === -1) return;

    const timer = window.setTimeout(() => {
      const container = containerRef.current;

      if (!container) return;

      const currentItem = container.querySelector<HTMLElement>(
        `[data-idx="${nextIndex}"]`,
      );

      if (!currentItem) return;

      const containerHeight = container.clientHeight;
      const itemTop = currentItem.offsetTop;
      const itemHeight = currentItem.offsetHeight;

      const scrollTop =
        itemTop - containerHeight / 2 + itemHeight / 2;

      container.scrollTo({
        top: Math.max(0, scrollTop),
        behavior: "smooth",
      });
    }, 150);

    return () => {
      window.clearTimeout(timer);
    };
  }, [open, nextIndex]);

  return (
    <>
      <Box
        component="button"
        type="button"
        onClick={handleOpen}
        className={className}
        sx={{
          display: "block",
          width: "fit-content",
          cursor: "pointer",
          textAlign: "inherit",
          borderRadius: 3,
          p: 1.5,
          color: "text.primary",
          backgroundColor: "rgba(255, 255, 255, 0.1)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
        }}
      >
        {children}
      </Box>

      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
        scroll="paper"
        slotProps={{
          backdrop: {
            sx: {
              backgroundColor: "rgba(0,0,0,0.35)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            },
          },
          paper: {
            sx: {
              width: {
                xs: "calc(100% - 20px)",
                sm: "calc(100% - 32px)",
              },
              maxWidth: {
                xs: "none",
                sm: 560,
              },
              maxHeight: {
                xs: "calc(100vh - 20px)",
                sm: "calc(100vh - 48px)",
              },
              m: {
                xs: 1.25,
                sm: 3,
              },
              borderRadius: {
                xs: 4,
                sm: 5,
              },
              overflow: "hidden",
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.20), rgba(255,255,255,0.07))",
              backdropFilter:
                "blur(30px) saturate(160%)",
              WebkitBackdropFilter:
                "blur(30px) saturate(160%)",
              boxShadow:
                "0 24px 80px rgba(0,0,0,0.28)",
              "&::before": {
                content: '""',
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                opacity: 0.8,
              },
            },
          },
        }}
      >
        <ScheduleHeader
          startStation={data.startStation}
          destinationStation={data.destinationStation}
          onClose={handleClose}
        />

        <DialogContent
          ref={containerRef}
          sx={{
            position: "relative",

            px: {
              xs: 1.5,
              sm: 2.5,
            },

            py: {
              xs: 1,
              sm: 1.5,
            },

            overflowY: "auto",

            scrollbarWidth: "none",

            "&::-webkit-scrollbar": {
              display: "none",
            },
          }}
        >
          <ScheduleList
            schedule={data.schedule}
            nextIndex={nextIndex}
          />
        </DialogContent>

        <DialogActions
          sx={{
            px: {
              xs: 1.5,
              sm: 2.5,
            },

            py: {
              xs: 1.5,
              sm: 2,
            },

          }}
        >
          <Button
            fullWidth
            onClick={handleClose}
            variant="contained"
            sx={{
              minHeight: {
                xs: 44,
                sm: 46,
              },
              borderRadius: 2.5,
              fontSize: {
                xs: "0.8rem",
                sm: "0.875rem",
              },
              fontWeight: 700,
              textTransform: "none",
              boxShadow: "none",
            }}
          >
            بستن
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}