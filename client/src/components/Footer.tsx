export function Footer() {
  return (
    <footer className="w-full border-t border-border bg-background py-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <svg
          className="w-full mb-6"
          viewBox="0 0 500 10"
          preserveAspectRatio="none"
          style={{ height: '6px' }}
        >
          <path
            d="M0,5 Q50,0 100,5 T200,5 T300,5 T400,5 T500,5"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        
        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-6 text-sm">
            <a
              href="#about"
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-about"
            >
              About
            </a>
            <a
              href="#privacy"
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-privacy"
            >
              Privacy
            </a>
            <a
              href="#contact"
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-contact"
            >
              Contact
            </a>
          </div>
          
          <p className="text-xs text-muted-foreground flex items-center gap-2">
            <span>Powered by AI</span>
            <span>•</span>
            <span>Secure & Private</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
