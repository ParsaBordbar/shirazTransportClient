import { useState, type SyntheticEvent } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { ArrowLeft, Footprints } from "lucide-react";
import type { BusStop, BusTripLeg, BusTripPlan } from "../../types/bus";
import { distanceMeters } from "../../utils/busPlanner";
import { toPersianDigits } from "../../utils/toPersianDigits";
import { BUS_LEG_COLORS } from "../../constants/busLegColors";

const fa = (value: number) => toPersianDigits(value);
const WALK_ONLY_LIMIT = 600;

const sameStop = (a: BusStop, b: BusStop) => {
  if (a.id === b.id) return true;
  const meters = distanceMeters(a, b);
  return meters !== null && meters <= 5;
};

const metersLabel = (meters: number | null) =>
  meters !== null ? ` (حدود ${fa(meters)} متر)` : "";

interface BusReviewPathProps {
  plan: BusTripPlan;
}

export default function BusReviewPath({ plan }: BusReviewPathProps) {
  const totalStops = plan.legs.reduce(
    (total, leg) => total + Math.max(0, leg.stops.length - 1),
    0,
  );
  const transfers = Math.max(0, plan.legs.length - 1);
  const directMeters = distanceMeters(plan.start, plan.end);
  const walkOnly = plan.legs.length === 0;

  const lastLeg = plan.legs.at(-1);
  const lastAlight = lastLeg?.stops.at(-1);

  return (
    <>
      <Box sx={{ flexShrink: 0 }}>
        <Box
          className="glass p-4 rounded-2xl"
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 0.75,
            width: "100%",
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: "0.8rem", sm: "0.9rem" },
              fontWeight: 500,
              color: "text.primary",
              lineHeight: 1.8,
              display: "flex",
              alignItems: "center",
              gap: 0.75,
            }}
          >
            {plan.end.name}
            <ArrowLeft size={16} className="dark:text-white text-black" />
            {plan.start.name}
          </Typography>

          <Stack
            direction="row"
            flexWrap="wrap"
            justifyContent="center"
            gap={1}
          >
            {walkOnly ? (
              <Chip
                size="small"
                label={`پیاده‌روی${metersLabel(directMeters)}`}
              />
            ) : (
              <>
                <Chip size="small" label={`خطوط: ${fa(plan.legs.length)}`} />
                <Chip size="small" label={`تعویض خط: ${fa(transfers)}`} />
                <Chip size="small" label={`ایستگاه‌ها: ${fa(totalStops)}`} />
                {plan.distanceKm != null && (
                  <Chip
                    size="small"
                    label={`فاصله: ${fa(plan.distanceKm)} کیلومتر`}
                  />
                )}
              </>
            )}
          </Stack>

          {!walkOnly && (
            <Stack
              direction="row"
              flexWrap="wrap"
              justifyContent="center"
              gap={0.75}
            >
              {plan.legs.map((leg, index) => (
                <Chip
                  key={`${leg.route.id}-${index}`}
                  size="small"
                  label={leg.route.name}
                  variant="outlined"
                  sx={{
                    borderColor: BUS_LEG_COLORS[index % BUS_LEG_COLORS.length],
                    color: BUS_LEG_COLORS[index % BUS_LEG_COLORS.length],
                  }}
                />
              ))}
            </Stack>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          position: "relative",
          height: "100%",
          minHeight: 0,
          mt: 2,
          direction: "rtl",
        }}
      >
        <Box
          sx={{
            position: "relative",
            flex: 1,
            minHeight: 0,
            maxHeight: "30rem",
            overflowY: "auto",
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": {
              display: "none",
            },
          }}
        >
          {walkOnly ? (
            <Stack spacing={1}>
              <WalkRow from={plan.start} to={plan.end} />
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ textAlign: "center", display: "block" }}
              >
                فاصله کمتر از {fa(WALK_ONLY_LIMIT)} متر است؛ پیاده بروید.
              </Typography>
            </Stack>
          ) : (
            <Stack spacing={1.25}>
              {plan.legs.map((leg, index) => {
                const previousLeg = index > 0 ? plan.legs[index - 1] : null;
                const previousAlight = previousLeg?.stops.at(-1);
                const board = leg.stops[0];

                return (
                  <Box
                    key={`${leg.route.id}-${index}`}
                    sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}
                  >
                    {index === 0
                      ? !sameStop(plan.start, board) && (
                          <WalkRow from={plan.start} to={board} />
                        )
                      : previousLeg &&
                        previousAlight && (
                          <TransferRow
                            fromRoute={previousLeg.route}
                            toRoute={leg.route}
                            fromStop={previousAlight}
                            toStop={board}
                          />
                        )}

                    <LegAccordion leg={leg} index={index} />
                  </Box>
                );
              })}

              {lastAlight && !sameStop(lastAlight, plan.end) && (
                <WalkRow from={lastAlight} to={plan.end} />
              )}

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ textAlign: "center", display: "block", py: 0.5 }}
              >
                به مقصد «{plan.end.name}» رسیدید.
              </Typography>
            </Stack>
          )}
        </Box>
      </Box>
    </>
  );
}

function WalkRow({ from, to }: { from: BusStop; to: BusStop }) {
  const meters = distanceMeters(from, to);

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 0.75,
        py: 0.75,
        color: "text.secondary",
        textAlign: "center",
      }}
    >
      <Footprints size={16} />
      <Typography
        sx={{
          fontSize: { xs: "0.7rem", sm: "0.75rem" },
          fontWeight: 600,
          direction: "rtl",
        }}
      >
        از «{from.name}» تا «{to.name}» پیاده بروید
        {metersLabel(meters)}
      </Typography>
    </Box>
  );
}

function TransferRow({
  fromRoute,
  toRoute,
  fromStop,
  toStop,
}: {
  fromRoute: BusTripLeg["route"];
  toRoute: BusTripLeg["route"];
  fromStop: BusStop;
  toStop: BusStop;
}) {
  const same = sameStop(fromStop, toStop);
  const meters = distanceMeters(fromStop, toStop);

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 0.75,
        py: 0.75,
        color: "text.secondary",
        textAlign: "center",
        flexWrap: "wrap",
      }}
    >
      <SwapHorizIcon fontSize="small" />
      <Typography
        sx={{
          fontSize: { xs: "0.7rem", sm: "0.75rem" },
          fontWeight: 600,
          direction: "rtl",
        }}
      >
        {same
          ? `تعویض خط در «${fromStop.name}» از ${fromRoute.name} به ${toRoute.name}`
          : `تعویض خط: از «${fromStop.name}» تا «${toStop.name}» پیاده بروید${metersLabel(
              meters,
            )} و سوار ${toRoute.name} شوید`}
      </Typography>
    </Box>
  );
}

function LegAccordion({ leg, index }: { leg: BusTripLeg; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const board = leg.stops[0];
  const alight = leg.stops[leg.stops.length - 1];
  const color = BUS_LEG_COLORS[index % BUS_LEG_COLORS.length];

  const handleChange = (_: SyntheticEvent, isExpanded: boolean) =>
    setExpanded(isExpanded);

  return (
    <Accordion
      expanded={expanded}
      onChange={handleChange}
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
            bgcolor: color,
            flexShrink: 0,
          }}
        />
        <DirectionsBusIcon fontSize="small" sx={{ color: "text.secondary" }} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600} noWrap>
            {board.name} به {alight.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {leg.route.name} • به سمت {leg.toward}
          </Typography>
        </Box>
        <Chip
          size="small"
          label={`${fa(Math.max(0, leg.stops.length - 1))} ایستگاه`}
          sx={{ flexShrink: 0 }}
        />
      </AccordionSummary>

      <AccordionDetails>
        <Stack spacing={1.5}>
          <Stack spacing={0.75}>
            <Row label="خط" value={leg.route.name} />
            <Row label="جهت حرکت" value={leg.toward} />
            <Row label="سوار شدن" value={board.name} />
            <Row label="پیاده شدن" value={alight.name} />
            <Row
              label="تعداد ایستگاه"
              value={`${fa(Math.max(0, leg.stops.length - 1))} ایستگاه`}
            />
            {leg.distanceKm != null && (
              <Row label="فاصله" value={`${fa(leg.distanceKm)} کیلومتر`} />
            )}
          </Stack>

          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 700 }}
            >
              ایستگاه‌های مسیر
            </Typography>
            <Box
              component="ol"
              sx={{
                m: 0,
                mt: 1,
                p: 0,
                listStyle: "none",
                maxHeight: 180,
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: 0.75,
                pr: 1,
              }}
            >
              {leg.stops.map((stop, stopIndex) => (
                <Box
                  component="li"
                  key={`${stop.id}-${stopIndex}`}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    fontSize: "0.75rem",
                  }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      bgcolor: color,
                      flexShrink: 0,
                    }}
                  />
                  <Typography variant="caption" color="text.primary">
                    {stop.name}
                  </Typography>
                  {stopIndex === 0 && (
                    <Typography variant="caption" color="text.secondary">
                      (سوار شدن)
                    </Typography>
                  )}
                  {stopIndex === leg.stops.length - 1 && (
                    <Typography variant="caption" color="text.secondary">
                      (پیاده شدن)
                    </Typography>
                  )}
                </Box>
              ))}
            </Box>
          </Box>
        </Stack>
      </AccordionDetails>
    </Accordion>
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
