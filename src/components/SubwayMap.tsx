// import { useState } from "react";
// import { InitMap } from "./InitMap";
// import { GraphDrawer } from "./GraphDrawer";
// import Selector from "./Selector";

// export const SubwayMap = () => {
//   const [from, setFrom] = useState<string | null>(null);
//   const [to, setTo] = useState<string | null>(null);

//   return (
//     <section className="bg-[#191818]">
//       <div className="flex flex-row justify-center gap-2">
//         <Selector.Stations title="مبدا" onChange={setFrom} />
//         <Selector.Stations title="مقصد" onChange={setTo} />
//       </div>
//       {from && to && (
//         <>
//           <div className="text-white text-center mb-4">
//             مسیر از {from} به {to}
//           </div>
//           <GraphDrawer from={from} to={to} />
//         </>
//       )}
//       {!from && !to && <InitMap />}
//     </section>
//   );
// };
