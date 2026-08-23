import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface SettingsSectionProps {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}

export default function SettingsSection({
  title,
  icon: Icon,
  children,
}: SettingsSectionProps) {
  return (
    <section className="glass overflow-hidden rounded-2xl">
      <div className="flex flex-row-reverse items-center gap-2 px-4 py-4 sm:px-5">
        <Icon className="size-4 shrink-0 text-black/70 dark:text-[#9fb3cc]" />

        <h2 className="text-right text-sm font-medium text-black/70 dark:text-[#9fb3cc]">
          {title}
        </h2>
      </div>

      {children}
    </section>
  );
}

interface OptionButtonProps {
  active: boolean;
  label: string;
  description?: string;
  swatch?: ReactNode;
  onClick: () => void;
}

export function OptionButton({
  active,
  label,
  description,
  swatch,
  onClick,
}: OptionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`glass glass-hover flex min-h-11 flex-row-reverse items-center gap-3
        rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200
        sm:px-4 sm:py-3 ${active ? "!border-[var(--accent)]" : ""}`}
    >
      {swatch}

      <span className="flex min-w-0 flex-col items-end">
        <span className="truncate text-black dark:text-white">{label}</span>

        {description && (
          <span className="truncate text-[0.7rem] text-black/60 dark:text-[#9fb3cc]">
            {description}
          </span>
        )}
      </span>

      {active && (
        <span
          aria-hidden="true"
          className="mr-auto size-2.5 shrink-0 rounded-full"
          style={{ background: "var(--accent)" }}
        />
      )}
    </button>
  );
}

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

export function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: ToggleRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="glass glass-hover flex min-h-11 w-full flex-row-reverse items-center
        justify-between gap-3 rounded-xl px-3 py-2.5 text-sm sm:px-4 sm:py-3"
    >
      <span className="flex min-w-0 flex-col items-end">
        <span className="truncate font-medium text-black dark:text-white">
          {label}
        </span>

        <span className="truncate text-[0.7rem] text-black/60 dark:text-[#9fb3cc]">
          {description}
        </span>
      </span>

      <span
        aria-hidden="true"
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "" : "bg-black/20 dark:bg-white/20"
        }`}
        style={checked ? { background: "var(--accent)" } : undefined}
      >
        <span
          className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all
            ${checked ? "right-0.5" : "right-5.5"}`}
        />
      </span>
    </button>
  );
}
