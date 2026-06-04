import { useState, type ReactNode, useRef, useEffect } from "react";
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
        <a
          href="#currentSchedule"
          onClick={handleClickOpen}
          className={`${className} cursor-pointer bg-white/10 backdrop-blur-xl rounded-xl p-3`}
        >
          {children}
        </a>

        <Dialog
          open={open}
          onClose={handleClose}
          sx={{
            "& .MuiPaper-root": {
              m: { md: 0 },
              padding: "0px",
              width: "100%",
              backdropFilter: "blur(24px)",
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              borderRadius: "16px",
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
              fontSize: { md: "20px", sm: "16px" },
            }}
            className="dark:!text-[#9E9EA7]"
          >
            برنامه زمانی ایستگاه‌ها
          </DialogTitle>

          <DialogContent
            sx={{ maxHeight: "350px", overflowY: "auto", outline: "none" }}
            className="hide-scrollbar"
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
                console.log(idx, nextIndex);
                return (
                  <li
                    key={idx}
                    data-idx={idx}
                    id={idx === nextIndex ? "currentSchedule" : ""}
                    className="flex items-center gap-2"
                  >
                    <Typography
                      className={`flex-1 p-2.5 text-right rounded-xl !text-sm font-semibold text-black dark:text-[#9E9EA7] ${
                        idx < nextIndex
                          ? "dark:!bg-red-800 !bg-red-500/80"
                          : "bg-white/20"
                      } ${
                        idx === nextIndex
                          ? "dark:!bg-green-800 !bg-green-800/80"
                          : "bg-white/20"
                      }`}
                    >
                      حرکت: {item.departure} — رسیدن: {item.arrival}
                    </Typography>

                    {/* {idx !== 0 && (
                      <CornerDownLeft
                        aria-label=" برنامه زمانی ایستگاه‌ها"
                        className={`${
                          idx === nextIndex
                            ? "text-green-500/80"
                            : "text-black/20"
                        } w-4 h-4`}
                      />
                    )} */}
                  </li>
                );
              })}
            </DialogContentText>
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={handleClose}
              sx={{
                fontWeight: 600,
                textTransform: "none",
                color: "text.primary",
                fontSize: { md: "16px", xs: "14px" },
                borderRadius: "8px",
              }}
              className="dark:!text-[#9E9EA7]"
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
