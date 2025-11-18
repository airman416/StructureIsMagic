import { useDropzone } from "react-dropzone";
import { Upload, FileText, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

export function UploadZone({ onFileSelect, isProcessing }: UploadZoneProps) {
  const { toast } = useToast();

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
    },
    multiple: false,
    disabled: isProcessing,
    onDrop: (acceptedFiles, rejectedFiles) => {
      if (rejectedFiles.length > 0) {
        toast({
          title: "Invalid file type",
          description: "Please upload a PDF file only.",
          variant: "destructive",
        });
        return;
      }
      
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (file.size > 10 * 1024 * 1024) {
          toast({
            title: "File too large",
            description: "Please upload a PDF file smaller than 10MB.",
            variant: "destructive",
          });
          return;
        }
        onFileSelect(file);
      }
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div
        {...getRootProps()}
        className={`
          relative min-h-[400px] sm:min-h-[300px] rounded-3xl
          flex flex-col items-center justify-center p-8 sm:p-12
          transition-all duration-300 cursor-pointer bg-card
          ${isDragActive ? 'bg-primary/5 scale-[1.02]' : 'hover:bg-card/80'}
          ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        style={{
          background: isDragActive 
            ? 'linear-gradient(to bottom right, hsl(var(--primary) / 0.08), hsl(var(--primary) / 0.03))'
            : 'hsl(var(--card))',
        }}
        data-testid="upload-zone"
      >
        <svg
          className="absolute inset-0 w-full h-full rounded-3xl pointer-events-none"
          style={{ strokeDasharray: '10,8' }}
        >
          <rect
            x="4"
            y="4"
            width="calc(100% - 8px)"
            height="calc(100% - 8px)"
            rx="24"
            fill="none"
            stroke={isDragActive ? 'hsl(var(--primary))' : 'hsl(var(--border))'}
            strokeWidth="3"
            strokeLinecap="round"
            style={{
              strokeDasharray: '15,10',
              opacity: isDragActive ? 1 : 0.6,
              transition: 'all 0.3s ease',
            }}
          />
        </svg>
        <input {...getInputProps()} data-testid="input-file" />
        
        <motion.div
          animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
          className="relative mb-6"
        >
          <FileText className="w-20 h-20 text-primary/40" />
          <Sparkles className="w-8 h-8 text-primary absolute -top-2 -right-2 animate-pulse-scale" />
        </motion.div>

        <h2 className="text-3xl sm:text-4xl font-bold font-handwritten text-center mb-3 text-foreground">
          Drop Your Document Here
        </h2>
        
        <p className="text-base sm:text-lg text-center text-muted-foreground mb-6 max-w-md">
          AI-powered editing that thinks like a teacher
        </p>

        <Badge
          variant="secondary"
          className="mb-6 px-4 py-1.5 text-sm"
          data-testid="badge-file-type"
        >
          PDF files only
        </Badge>

        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <span>or</span>
        </div>

        <Button
          type="button"
          size="lg"
          className="font-medium"
          disabled={isProcessing}
          data-testid="button-browse"
        >
          <Upload className="w-5 h-5 mr-2" />
          Browse Files
        </Button>

        <p className="text-xs text-muted-foreground mt-4">
          Maximum file size: 10MB
        </p>

        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute opacity-5"
              initial={{ opacity: 0 }}
              animate={{ 
                opacity: [0, 0.1, 0],
                x: [0, Math.random() * 100 - 50],
                y: [0, Math.random() * 100 - 50],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                delay: i * 0.5,
              }}
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
            >
              {i % 3 === 0 && <Sparkles className="w-6 h-6 text-primary" />}
              {i % 3 === 1 && (
                <svg width="20" height="20" viewBox="0 0 20 20">
                  <path
                    d="M10 2 L12 8 L18 10 L12 12 L10 18 L8 12 L2 10 L8 8 Z"
                    fill="currentColor"
                    className="text-primary"
                  />
                </svg>
              )}
              {i % 3 === 2 && (
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <circle cx="8" cy="8" r="2" fill="currentColor" className="text-primary" />
                </svg>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
