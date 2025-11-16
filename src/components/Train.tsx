import { motion } from "framer-motion";

export const Train = ({
  from,
  to,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
}) => {
  return (
    <motion.circle
      r={8}
      fill="#FC2865"
      initial={{ cx: from.x, cy: from.y }}
      animate={{ cx: to.x, cy: to.y }}
      transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
    />
  );
};
