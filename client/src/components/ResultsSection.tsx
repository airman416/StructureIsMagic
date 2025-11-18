import { motion } from "framer-motion";
import { Download, RotateCcw, CheckCircle2, Lightbulb, AlertCircle, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ResultsSectionProps {
  pdfUrl: string;
  feedbackSummary?: string;
  annotationStats?: {
    highlights: number;
    underlines: number;
    strikethroughs: number;
    comments: number;
    total: number;
  };
  onDownload: () => void;
  onReset: () => void;
}

export function ResultsSection({ pdfUrl, feedbackSummary, annotationStats, onDownload, onReset }: ResultsSectionProps) {
  const stats = annotationStats || {
    highlights: 0,
    underlines: 0,
    strikethroughs: 0,
    comments: 0,
    total: 0,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-6xl mx-auto"
    >
      <div className="grid lg:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <h2 className="text-3xl font-bold font-handwritten text-foreground mb-4">
            Your Edited Document
          </h2>
          
          <div className="bg-card border border-card-border rounded-lg overflow-hidden shadow-lg aspect-[8.5/11]">
            <iframe
              src={pdfUrl}
              className="w-full h-full"
              title="Edited PDF Preview"
              data-testid="iframe-pdf-preview"
            />
          </div>

          <p className="text-sm text-muted-foreground text-center">
            Preview of your marked-up document with AI feedback
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.4, type: "spring" }}
          >
            <Button
              size="lg"
              className="w-full text-lg font-semibold py-6 animate-bounce-gentle"
              onClick={onDownload}
              data-testid="button-download"
            >
              <Download className="w-6 h-6 mr-3" />
              Download Edited PDF
            </Button>
          </motion.div>

          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={onReset}
            data-testid="button-upload-new"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Upload New Document
          </Button>

          <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader className="pb-3">
              <CardTitle className="text-xl font-handwritten flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary" />
                Feedback Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary font-handwritten">
                    {stats.highlights}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Highlights</div>
                </div>
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary font-handwritten">
                    {stats.underlines}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Underlines</div>
                </div>
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary font-handwritten">
                    {stats.strikethroughs}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Strikethroughs</div>
                </div>
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary font-handwritten">
                    {stats.comments}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Comments</div>
                </div>
              </div>

              {feedbackSummary && (
                <div className="p-4 bg-background/50 rounded-lg border border-border">
                  <p className="text-sm text-foreground leading-relaxed">
                    {feedbackSummary}
                  </p>
                </div>
              )}

              <div className="space-y-2 pt-2">
                <div className="flex items-start gap-3">
                  <Star className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Strong Points</p>
                    <p className="text-xs text-muted-foreground">Highlighted in green</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Lightbulb className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Suggestions</p>
                    <p className="text-xs text-muted-foreground">Underlined in blue</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Issues to Address</p>
                    <p className="text-xs text-muted-foreground">Marked in red/pink</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground">
                    Your document has been reviewed!
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    All feedback has been applied with visual markup
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="text-center pt-4">
            <Badge variant="secondary" className="text-xs px-4 py-2">
              Join 1,000+ students improving their writing
            </Badge>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
