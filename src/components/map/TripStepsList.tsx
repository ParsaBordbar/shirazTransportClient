import { Box } from "@mui/material";
import type { TripStep } from "../../types/type";
import TripStepItem from "./TripStepItem";

interface TripStepsListProps {
    steps: TripStep[];
}

export default function TripStepsList({ steps }: TripStepsListProps) {
    const rideSteps = steps.filter(
        (step) => step.kind === "ride" && (step.station_ids?.length ?? 0) > 1,
    );
    console.log(rideSteps)
    return (
        <Box
            component="ul"
            sx={{
                display: "flex",
                flexDirection: "column-reverse",
                m: 0,
                p: 0,
                listStyle: "none",
            }}
        >
            {rideSteps.map((step, index) => (
                <TripStepItem
                    key={`${step.line}-${step.from}-${step.to}-${index}`}
                    step={step}
                    isTransferAfter={
                        index < rideSteps.length - 1 &&
                        rideSteps[index + 1].line !== step.line
                    }
                />
            ))}
        </Box>
    );
}
