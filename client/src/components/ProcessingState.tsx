import { motion } from "framer-motion";
import { Loader2, FileText, Sparkles, CheckCircle2, Pencil } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useState, useEffect } from "react";

const loadingMessages = [
  "Reading your document...",
  "Thinking like a teacher...",
  "Analyzing structure and clarity...",
  "Marking important points...",
  "Identifying areas for improvement...",
  "Adding thoughtful feedback...",
  "Almost done...",
];

export function ProcessingState() {
  const [messageIndex, setMessageIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 3000);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return prev;
        return prev + Math.random() * 5;
      });
    }, 500);

    return () => {
      clearInterval(messageInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full max-w-2xl mx-auto py-12"
    >
      <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-3xl p-8 sm:p-12 border border-primary/20">
        <div className="flex flex-col items-center gap-6">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="relative"
          >
            <Loader2 className="w-16 h-16 text-primary" />
            <FileText className="w-8 h-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </motion.div>

          <motion.h3
            key={messageIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-2xl font-bold font-handwritten text-center text-foreground"
            data-testid="text-processing-message"
          >
            {loadingMessages[messageIndex]}
          </motion.h3>

          <div className="w-full max-w-md space-y-3">
            <Progress value={progress} className="h-3" data-testid="progress-bar" />
            <p className="text-center text-lg font-handwritten text-primary">
              {Math.round(progress)}%
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-8">
            {[
              { icon: Sparkles, label: "Analyzing" },
              { icon: Pencil, label: "Marking" },
              { icon: CheckCircle2, label: "Reviewing" },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                className="flex flex-col items-center gap-2"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <span className="text-xs text-muted-foreground">{item.label}</span>
              </motion.div>
            ))}
          </div>

          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute"
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 0.3, 0],
                  scale: [0, 1, 1],
                  x: [0, (Math.random() - 0.5) * 200],
                  y: [0, (Math.random() - 0.5) * 200],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
                style={{
                  left: `${50}%`,
                  top: `${50}%`,
                }}
              >
                {i % 2 === 0 ? (
                  <Sparkles className="w-4 h-4 text-primary" />
                ) : (
                  <svg width="12" height="12" viewBox="0 0 12 12">
                    <circle cx="6" cy="6" r="2" fill="currentColor" className="text-primary" />
                  </svg>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
