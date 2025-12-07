import { useState, type ReactNode, useRef, useEffect } from "react";
import { CornerDownLeft } from "lucide-react";
import type { ScheduleResponse } from "../types/type";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from "@mui/material";
import Tooltips from "./Tooltips";

const Modal = {
  ReviewPath: ({
    children,
    data,
    className,
  }: {
    children: ReactNode;
    data: ScheduleResponse;
    className?: string;
  }) => {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const handleClickOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const parseTime = (t: string) => {
      const [h, m] = t.split(":").map(Number);
      const now = new Date();
      const d = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        h,
        m,
        0,
      );
      return d.getTime();
    };

    const nextIndex = data.schedule.findIndex((s) => {
      return parseTime(s.departure) > Date.now();
    });

    useEffect(() => {
      if (open && nextIndex !== -1 && containerRef.current) {
        const el = containerRef.current.querySelector(
          `[data-idx="${nextIndex}"]`,
        );
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, [open, nextIndex]);

    return (
      <>
        <Tooltips.Glass title="برنامه زمانی ایستگاه‌ها">
          <a
            href="#currentSchedule"
            onClick={handleClickOpen}
            className={`${className} cursor-pointer backdrop-blur-xl rounded-xl p-3`}
          >
            {children}
          </a>
        </Tooltips.Glass>

        <Dialog
          open={open}
          onClose={handleClose}
          sx={{
            "& .MuiPaper-root": {
              m: { md: 0 },
              padding: "8px",
              width: "100%",
              backdropFilter: "blur(24px)",
              backgroundColor: "rgba(255, 255, 255, 0.5)",
              p: "12px",
              borderRadius: "12px",
            },
          }}
        >
          <DialogTitle
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              color: "black",
              fontWeight: 700,
              justifyContent: "center",
            }}
          >
            برنامه زمانی ایستگاه‌ها
          </DialogTitle>

          <DialogContent
            dividers
            sx={{ maxHeight: "350px", overflowY: "auto", outline: "none" }}
            ref={containerRef}
          >
            <DialogContentText
              sx={{
                fontSize: "16px",
                color: "text.secondary",
                fontWeight: 500,
              }}
              className="flex flex-col gap-3 mt-3"
            >
              {data.schedule.map((item, idx) => {
                return (
                  <li
                    key={idx}
                    data-idx={idx}
                    id={idx === nextIndex ? "currentSchedule" : ""}
                    className="flex items-center gap-2"
                  >
                    <Typography
                      className={`flex-1 p-2.5 text-right rounded-xl text-sm font-semibold text-black ${
                        idx === nextIndex ? "bg-green-500" : "bg-white/60"
                      }`}
                    >
                      حرکت: {item.departure} — رسیدن: {item.arrival}
                    </Typography>

                    {idx !== 0 && (
                      <CornerDownLeft
                        aria-label=" برنامه زمانی ایستگاه‌ها"
                        className={`${
                          idx === nextIndex ? "text-green-500" : "text-black/40"
                        } w-4 h-4`}
                      />
                    )}
                  </li>
                );
              })}
            </DialogContentText>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={handleClose}
              sx={{
                fontWeight: 600,
                textTransform: "none",
                color: "text.primary",
              }}
            >
              بستن
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  },
};

export default Modal;
