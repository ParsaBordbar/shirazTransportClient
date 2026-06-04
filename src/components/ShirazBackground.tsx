import { useThemeApp } from "./themes/ThemeContext";

const imgStyle: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  width: "100%",
  height: "100%",
  objectFit: "cover",
  zIndex: -1,
  transition: "opacity 0.3s ease",
};

const ShirazBackground = () => {
  const { theme } = useThemeApp();
  const isDark = theme === "dark";

  return (
    <>
      <img
        src="/svgs/shiraz-day-light-blue.svg"
        alt=""
        aria-hidden="true"
        style={{ ...imgStyle, opacity: isDark ? 0 : 1 }}
        className="brightness-80"
      />
      <img
        src="/svgs/shiraz-mid-night-blue.svg"
        alt=""
        aria-hidden="true"
        style={{ ...imgStyle, opacity: isDark ? 1 : 0 }}
        className="brightness-80"
      />
    </>
  );
};

export default ShirazBackground;
