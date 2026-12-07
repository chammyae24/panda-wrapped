import { animate, useMotionValue, useMotionValueEvent } from "motion/react";
import { useEffect, useState } from "react";

export function useCountUp(target: number, duration = 1.4, delay = 0.25) {
  const mv = useMotionValue(0);
  const [value, setValue] = useState(0);
  useMotionValueEvent(mv, "change", (v) => setValue(v));
  useEffect(() => {
    mv.set(0);
    const controls = animate(mv, target, { duration, delay, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [target, duration, delay, mv]);
  return value;
}
