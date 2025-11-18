import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { analyzePDFWithGemini } from "./gemini";
import { extractTextFromPDF, applyMarkupToPDF } from "./pdfProcessor";
import type { PDFProcessingResult } from "@shared/schema";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(null, false);
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.post('/api/process-pdf', upload.single('pdf'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ 
          success: false, 
          error: 'Please upload a valid PDF file. Only PDF documents are accepted.' 
        });
      }

      const pdfBuffer = req.file.buffer;

      console.log(`Processing PDF: ${req.file.originalname} (${(req.file.size / 1024).toFixed(2)} KB)`);
      
      let pdfText: string;
      try {
        pdfText = await extractTextFromPDF(pdfBuffer);
      } catch (error) {
        console.error('Text extraction error:', error);
        return res.status(400).json({
          success: false,
          error: 'Could not read the PDF. It may be corrupted or password-protected.'
        });
      }
      
      if (!pdfText || pdfText.trim().length < 50) {
        return res.status(400).json({
          success: false,
          error: 'The PDF appears to be empty or contains only images. Please upload a text-based PDF document.'
        });
      }

      console.log(`Extracted ${pdfText.length} characters from PDF`);
      
      let markup, summary;
      try {
        const result = await analyzePDFWithGemini(pdfText);
        markup = result.markup;
        summary = result.summary;
      } catch (error) {
        console.error('Gemini analysis error:', error);
        return res.status(500).json({
          success: false,
          error: 'AI analysis failed. Please try again or contact support if the problem persists.'
        });
      }
      
      console.log(`Generated ${markup.length} annotations`);
      
      let editedPdfBuffer: Buffer;
      try {
        editedPdfBuffer = await applyMarkupToPDF(pdfBuffer, markup);
      } catch (error) {
        console.error('PDF markup error:', error);
        return res.status(500).json({
          success: false,
          error: 'Failed to apply markup to PDF. The document structure may be incompatible.'
        });
      }

      const base64Pdf = editedPdfBuffer.toString('base64');
      const pdfDataUrl = `data:application/pdf;base64,${base64Pdf}`;

      const annotationStats = {
        highlights: markup.filter(a => a.type === 'highlight').length,
        underlines: markup.filter(a => a.type === 'underline').length,
        strikethroughs: markup.filter(a => a.type === 'strikethrough').length,
        comments: markup.filter(a => a.type === 'comment').length,
        total: markup.length,
      };

      const result: PDFProcessingResult = {
        success: true,
        pdfUrl: pdfDataUrl,
        annotations: markup,
        annotationStats,
        feedbackSummary: summary,
      };

      console.log('PDF processing completed successfully');
      res.json(result);
    } catch (error) {
      console.error('Unexpected PDF processing error:', error);
      res.status(500).json({
        success: false,
        error: 'An unexpected error occurred. Please try again.',
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
