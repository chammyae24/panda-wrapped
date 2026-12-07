import { motion } from "motion/react";

export default function App() {
  return (
    <main className="grid min-h-dvh place-items-center bg-gradient-to-br from-panda via-grape to-ink text-cream">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 14 }}
        className="text-center"
      >
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-lime">Panda Wrapped</p>
        <h1 className="mt-4 font-display text-7xl leading-none md:text-9xl">Your year
          <br />in food.</h1>
        <p className="mt-6 text-cream/70">Starter scaffold — slides coming in Phase 3.</p>
      </motion.div>
    </main>
  );
}
