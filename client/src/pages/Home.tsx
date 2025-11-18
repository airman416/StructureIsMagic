import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { UploadZone } from "@/components/UploadZone";
import { ProcessingState } from "@/components/ProcessingState";
import { ResultsSection } from "@/components/ResultsSection";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { PDFProcessingResult } from "@shared/schema";

type AppState = 'upload' | 'processing' | 'results';

export default function Home() {
  const [appState, setAppState] = useState<AppState>('upload');
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [feedbackSummary, setFeedbackSummary] = useState<string>('');
  const [annotationStats, setAnnotationStats] = useState<{
    highlights: number;
    underlines: number;
    strikethroughs: number;
    comments: number;
    total: number;
  }>({ highlights: 0, underlines: 0, strikethroughs: 0, comments: 0, total: 0 });
  const { toast } = useToast();

  const processPdfMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('pdf', file);
      
      const response = await fetch('/api/process-pdf', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to process PDF');
      }

      return response.json() as Promise<PDFProcessingResult>;
    },
    onSuccess: (data) => {
      if (data.success && data.pdfUrl) {
        setPdfUrl(data.pdfUrl);
        setFeedbackSummary(data.feedbackSummary || '');
        setAnnotationStats(data.annotationStats || { highlights: 0, underlines: 0, strikethroughs: 0, comments: 0, total: 0 });
        setAppState('results');
        
        toast({
          title: "Success!",
          description: `Your document has been reviewed with ${data.annotationStats?.total || 0} annotations.`,
        });
      } else {
        throw new Error(data.error || 'Processing failed');
      }
    },
    onError: (error: Error) => {
      setAppState('upload');
      toast({
        title: "Processing Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (file: File) => {
    setAppState('processing');
    processPdfMutation.mutate(file);
  };

  const handleDownload = () => {
    if (pdfUrl) {
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = 'edited-document.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "Downloaded!",
        description: "Your edited PDF has been downloaded.",
      });
    }
  };

  const handleReset = () => {
    setAppState('upload');
    setPdfUrl('');
    setFeedbackSummary('');
    setAnnotationStats({ highlights: 0, underlines: 0, strikethroughs: 0, comments: 0, total: 0 });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-7xl mx-auto">
          {appState === 'upload' && (
            <div className="space-y-8">
              <div className="text-center space-y-4 mb-12">
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-handwritten text-foreground">
                  Get Smart Feedback on Your Documents
                </h1>
                <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
                  Upload your PDF and receive instant, teacher-like feedback with visual markup highlighting areas for improvement
                </p>
              </div>
              
              <UploadZone onFileSelect={handleFileSelect} isProcessing={false} />
              
              <div id="how-it-works" className="mt-16 pt-8 border-t border-border">
                <h2 className="text-3xl font-bold font-handwritten text-center mb-8 text-foreground">
                  How It Works
                </h2>
                <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                  {[
                    {
                      step: "1",
                      title: "Upload Your PDF",
                      description: "Drag and drop or browse to select your document",
                    },
                    {
                      step: "2",
                      title: "AI Analyzes",
                      description: "Our AI reviews your content like a teacher would",
                    },
                    {
                      step: "3",
                      title: "Download Feedback",
                      description: "Get your marked-up PDF with detailed suggestions",
                    },
                  ].map((item) => (
                    <div key={item.step} className="text-center space-y-3">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto border-2 border-primary/30">
                        <span className="text-2xl font-bold font-handwritten text-primary">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          {appState === 'processing' && <ProcessingState />}
          
          {appState === 'results' && (
            <ResultsSection
              pdfUrl={pdfUrl}
              feedbackSummary={feedbackSummary}
              annotationStats={annotationStats}
              onDownload={handleDownload}
              onReset={handleReset}
            />
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
