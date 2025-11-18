import { FileEdit } from "lucide-react";
import { motion } from "framer-motion";

export function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <FileEdit className="w-8 h-8 text-primary" />
              <svg
                className="absolute -bottom-1 left-0 w-full"
                viewBox="0 0 100 10"
                preserveAspectRatio="none"
                style={{ height: '4px' }}
              >
                <path
                  d="M0,5 Q25,0 50,5 T100,5"
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold font-handwritten text-foreground">
                PDF Feedback AI
              </h1>
              <p className="text-sm text-muted-foreground hidden sm:block">
                Your AI Writing Coach
              </p>
            </div>
          </div>
          <a
            href="#how-it-works"
            className="text-sm font-medium text-foreground hover-elevate active-elevate-2 px-4 py-2 rounded-md transition-colors"
            data-testid="link-how-it-works"
          >
            How It Works
          </a>
        </div>
      </div>
    </motion.header>
  );
}
