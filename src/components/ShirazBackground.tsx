import { useEffect, useState } from "react";
import {
  THEMES,
  useThemeApp,
} from "../components/themes/ThemeContext";

const imgStyle: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  width: "100%",
  height: "100%",
  objectFit: "cover",
  zIndex: -1,
  transition: "opacity 0.3s ease",
};

const VARIANTS = ["day", "night"] as const;

type Variant = (typeof VARIANTS)[number];

const srcSet = (variant: Variant) =>
  `/backgrounds/shiraz-${variant}-1280.webp 1280w, /backgrounds/shiraz-${variant}-2560.webp 2560w`;

const ShirazBackground = () => {
  const { theme } = useThemeApp();

  const active: Variant = THEMES[theme].mode == 'dark' ? "night" : "day";

  const [loaded, setLoaded] = useState<Variant[]>([active]);

  useEffect(() => {
    setLoaded((prev) => (prev.includes(active) ? prev : [...prev, active]));
  }, [active]);

  return (
    <>
      {VARIANTS.filter((variant) => loaded.includes(variant)).map((variant) => (
        <img
          key={variant}
          src={`/backgrounds/shiraz-${variant}-1280.webp`}
          srcSet={srcSet(variant)}
          sizes="100vw"
          alt=""
          aria-hidden="true"
          decoding="async"
          style={{ ...imgStyle, opacity: active === variant ? 1 : 0 }}
          className={
            variant === "night" ? "brightness-80 app-bg-image" : "brightness-80"
          }
        />
      ))}
    </>
  );
};

export default ShirazBackground;
