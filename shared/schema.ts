import { z } from "zod";

export interface MarkupAnnotation {
  type: 'highlight' | 'underline' | 'strikethrough' | 'comment';
  pageNumber: number;
  x: number;
  y: number;
  width?: number;
  height?: number;
  text?: string;
  color?: string;
  feedbackType?: 'issue' | 'suggestion' | 'strength';
}

export interface AnnotationStats {
  highlights: number;
  underlines: number;
  strikethroughs: number;
  comments: number;
  total: number;
}

export interface PDFProcessingResult {
  success: boolean;
  pdfUrl?: string;
  annotations?: MarkupAnnotation[];
  annotationStats?: AnnotationStats;
  feedbackSummary?: string;
  error?: string;
}

export const pdfUploadSchema = z.object({
  fileName: z.string(),
  fileSize: z.number(),
});

export type PDFUpload = z.infer<typeof pdfUploadSchema>;
