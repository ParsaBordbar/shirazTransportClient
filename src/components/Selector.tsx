import type { selectorPropsT } from "../types/type";

export const Selector = ({ title, options, onChange, bg }: selectorPropsT) => {
  return (
    <div
      className={`mt-10 wrapper liquidGlass-wrapper relative p-2 ${bg} text-white flex flex-row items-center gap-2 rounded-full border border-white`}
    >
      <div className="liquidGlass-effect"></div>
      <div className="liquidGlass-tint"></div>
      <div className="liquidGlass-shine"></div>

      <div className="relative z-10 flex flex-row items-center gap-2 w-full">
        <select
          onChange={(e) => onChange?.(e.target.value)}
        >
          {options.map((option: any, idx: any) => (
            <option key={idx} value={option} className="text-black">
              {option}
            </option>
          ))}
        </select>
        <span>{title}</span>
      </div>
    </div>
  );
};