import { useState, type SyntheticEvent } from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Typography,
  Chip,
  Stack,
  CircularProgress,
  Alert,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import TrainIcon from "@mui/icons-material/Train";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import type { TripStep } from "../../types/type";
import { getLineFaLabel } from "../../utils/getLineFaLabel";
import { getNextScheduleIndex } from "../../utils/nextScheduleIndex";
import { useStepSchedule } from "../../hooks/useStepSchedule";
import ScheduleList from "../modal/ScheduleList";
import { toPersianDigits } from "../../utils/toPersianDigits";

interface TripStepsAccordionProps {
  steps: TripStep[];
}

export default function TripStepsAccordion({ steps }: TripStepsAccordionProps) {
  const [expanded, setExpanded] = useState<number | false>(false);

  const handleChange =
    (index: number) => (_: SyntheticEvent, isExpanded: boolean) => {
      setExpanded(isExpanded ? index : false);
    };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      {steps.map((step, index) => {
        const isTransfer = step.kind === "transfer";

        return (
          <Accordion
            key={`${step.line}-${step.from}-${index}`}
            expanded={expanded === index}
            onChange={handleChange(index)}
            disableGutters
            sx={{
              borderRadius: "16px !important",
              overflow: "hidden",
              "&:before": { display: "none" },
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{
                "& .MuiAccordionSummary-content": {
                  alignItems: "center",
                  gap: 1.5,
                },
              }}
            >
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  bgcolor: step.line_color,
                  flexShrink: 0,
                }}
              />
              {isTransfer ? (
                <SwapHorizIcon
                  fontSize="small"
                  sx={{ color: "text.secondary" }}
                />
              ) : (
                <TrainIcon fontSize="small" sx={{ color: "text.secondary" }} />
              )}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" fontWeight={600} noWrap>
                  {step.from_name_fa} به {step.to_name_fa}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {getLineFaLabel(step.line_name)}
                </Typography>
              </Box>
              <Chip
                size="small"
                label={`${toPersianDigits(step.minutes)} دقیقه`}
                sx={{ flexShrink: 0 }}
              />
            </AccordionSummary>

            <AccordionDetails>
              <Stack spacing={1.5}>
                <Stack spacing={0.75}>
                  <Row
                    label="نوع مرحله"
                    value={isTransfer ? "تعویض خط" : "سوار شدن"}
                  />
                  <Row label="خط" value={getLineFaLabel(step.line_name)} />
                  <Row label="جهت حرکت" value={step.to_name_fa} />
                  <Row
                    label="تعداد ایستگاه"
                    value={`${toPersianDigits(step.stops)} ایستگاه`}
                  />
                </Stack>

                {!isTransfer && (
                  <StepSchedule
                    origin={step.from}
                    dest={step.to}
                    enabled={expanded === index}
                  />
                )}
              </Stack>
            </AccordionDetails>
          </Accordion>
        );
      })}
    </Box>
  );
}

function StepSchedule({
  origin,
  dest,
  enabled,
}: {
  origin: string;
  dest: string;
  enabled: boolean;
}) {
  const { data, loading, error } = useStepSchedule(origin, dest, enabled);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
        <CircularProgress size={20} />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ fontSize: "0.75rem" }}>
        {error}
      </Alert>
    );
  }

  if (!data || data.schedule.length === 0) return null;

  return (
    <Box
      sx={{
        maxHeight: 200,
        overflowY: "auto",
        pr: 1,

        "&::-webkit-scrollbar": {
          width: 6,
        },
        "&::-webkit-scrollbar-thumb": {
          borderRadius: 3,
          backgroundColor: "rgba(128, 128, 128, 0.4)",
        },
        "&::-webkit-scrollbar-track": {
          backgroundColor: "transparent",
        },
      }}
    >
      <ScheduleList
        schedule={data.schedule}
        nextIndex={getNextScheduleIndex(data.schedule)}
      />
    </Box>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="caption" fontWeight={500}>
        {value}
      </Typography>
    </Box>
  );
}
