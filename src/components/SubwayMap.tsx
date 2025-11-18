import { Selector } from "./Selector";
import { useState } from "react";
import { getStationsNames } from "../helper/stations.helper";
import { InitMap } from "./InitMap";
import { GraphDrawer } from "./GraphDrawer";

export const SubwayMap = () => {
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);

  return (
    <section className="bg-[#191818]">
      <div className="flex flex-row justify-center gap-2">
        <Selector
          title="مبدا"
          options={getStationsNames()}
          onChange={setFrom}
        />
        <Selector title="مقصد" options={getStationsNames()} onChange={setTo} />
      </div>
      {from && to && (
        <>
          <div className="text-white text-center mb-4">
            مسیر از {from} به {to}
          </div>
          <GraphDrawer from={from} to={to} />
        </>
      )}
      {!from && !to && <InitMap />}
    </section>
  );
};
