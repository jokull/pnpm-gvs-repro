/**
 * Test 2: motion callback parameter types
 *
 * Without GVS: passes (latest is typed as number)
 * With GVS: "Parameter 'latest' implicitly has an 'any' type"
 *
 * NOT fixed by packageExtensions — deeper symlink resolution issue
 */
import { useMotionValueEvent, useScroll } from "motion/react";
import { useRef } from "react";

export function ScrollTracker() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollXProgress } = useScroll({ container: ref });

  useMotionValueEvent(scrollXProgress, "change", (latest) => {
    console.log(latest);
  });

  return <div ref={ref} />;
}
