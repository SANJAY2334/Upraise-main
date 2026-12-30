import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

const LOADER_SESSION_KEY = "uprise-loader-seen";

export default function Loader() {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(LOADER_SESSION_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(LOADER_SESSION_KEY, "1");
    } catch {
      // Ignore storage access errors in private browsing modes
    }
    const timer = window.setTimeout(() => setVisible(false), 650);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] grid place-items-center bg-obsidian"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: "easeOut" } }}
        >
          <motion.div
            className="relative overflow-hidden"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <img src="/uprise-logo.svg" alt="UPRISE" className="h-16 w-auto" />
            <motion.div
              className="absolute inset-y-0 -left-20 w-16 bg-gradient-to-r from-transparent via-gold-bright/60 to-transparent"
              animate={{ x: 310 }}
              transition={{ delay: 0.15, duration: 0.5, ease: "easeInOut" }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
