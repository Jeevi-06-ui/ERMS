"use client";

import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function AnimatedBackground() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isDark = resolvedTheme === "dark";

  const orbs = [
    { color: isDark ? "rgba(10, 132, 255, 0.4)" : "rgba(0, 122, 255, 0.3)", size: "w-[50vw] h-[50vw]", initPos: { top: "-10%", left: "-10%" } },
    { color: isDark ? "rgba(94, 92, 230, 0.4)" : "rgba(88, 86, 214, 0.3)", size: "w-[45vw] h-[45vw]", initPos: { top: "40%", right: "-5%" } },
    { color: isDark ? "rgba(100, 210, 255, 0.4)" : "rgba(90, 200, 250, 0.3)", size: "w-[55vw] h-[55vw]", initPos: { bottom: "-20%", left: "20%" } },
    { color: isDark ? "rgba(255, 55, 95, 0.3)" : "rgba(255, 45, 85, 0.2)", size: "w-[40vw] h-[40vw]", initPos: { top: "20%", left: "40%" } },
  ];

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10 bg-[var(--background)]">
      {/* Base noise layer */}
      <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
      
      {orbs.map((orb, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full blur-[80px] ${orb.size}`}
          style={{
            background: orb.color,
            ...orb.initPos,
          }}
          animate={{
            x: [0, Math.random() * 100 - 50, Math.random() * 100 - 50, 0],
            y: [0, Math.random() * 100 - 50, Math.random() * 100 - 50, 0],
            scale: [1, 1.1, 0.9, 1],
          }}
          transition={{
            duration: 15 + Math.random() * 10,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}
