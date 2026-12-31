import { memo, useCallback, useEffect } from "react";
import useGetBusRoutes from "../../hooks/useGetBusRoutes";
import Selector from "../Selector";

interface BusRoutePickerProps {
  routeId: string | null;
  onChange: (routeId: string | null) => void;
}

function BusRoutePicker({ routeId, onChange }: BusRoutePickerProps) {
  const { data: routes, fetchBusRoutes, loading, error } = useGetBusRoutes();
  const selected = routes.find((item) => item.id === routeId);

  useEffect(() => {
    fetchBusRoutes();
  }, [fetchBusRoutes]);

  const handleChange = useCallback(
    (id: string) => onChange(id || null),
    [onChange],
  );

  return (
    <div dir="rtl" className="glass w-full rounded-2xl p-2">
      <div className="w-full glass-surface p-1 rounded-xl">
        <Selector.Routes
          routes={routes}
          selected={routeId ?? ""}
          loading={loading}
          onChange={handleChange}
        />
      </div>

      {selected && (
        <p className="mt-2 text-xs text-black dark:text-white">
          {selected.stop_count.toLocaleString("fa-IR")} ایستگاه
          {selected.length_km
            ? `، ${selected.length_km.toLocaleString("fa-IR")} کیلومتر`
            : ""}
        </p>
      )}

      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default memo(BusRoutePicker);
