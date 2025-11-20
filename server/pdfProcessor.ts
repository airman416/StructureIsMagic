import { PDFDocument, rgb, degrees } from 'pdf-lib';
import type { MarkupTool } from './gemini';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  try {
    // Use createRequire for CommonJS module compatibility in ESM
    const pdfParseModule = require('pdf-parse');
    // Handle both CommonJS default export patterns
    const pdfParse = pdfParseModule.default || pdfParseModule;
    
    console.log('pdfParse type:', typeof pdfParse);
    console.log('pdfParse keys:', Object.keys(pdfParseModule));
    
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    console.error('PDF parse error:', error);
    throw new Error('Failed to extract text from PDF');
  }
}

export async function applyMarkupToPDF(
  pdfBuffer: Buffer,
  markup: MarkupTool[]
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.load(pdfBuffer);
  const pages = pdfDoc.getPages();

  const colorMap: Record<string, [number, number, number]> = {
    yellow: [1, 0.92, 0.23],
    pink: [1, 0.42, 0.62],
    green: [0.29, 0.87, 0.5],
    red: [0.93, 0.27, 0.27],
    blue: [0.25, 0.53, 0.96],
    purple: [0.63, 0.47, 0.96],
  };

  const usedRegions: Map<number, { x: number; y: number; width: number; height: number }[]> = new Map();

  const isOverlapping = (pageNum: number, x: number, y: number, width: number, height: number): boolean => {
    const regions = usedRegions.get(pageNum) || [];
    const buffer = 5;
    
    for (const region of regions) {
      if (
        x < region.x + region.width + buffer &&
        x + width + buffer > region.x &&
        y < region.y + region.height + buffer &&
        y + height + buffer > region.y
      ) {
        return true;
      }
    }
    return false;
  };

  const markRegionUsed = (pageNum: number, x: number, y: number, width: number, height: number) => {
    if (!usedRegions.has(pageNum)) {
      usedRegions.set(pageNum, []);
    }
    usedRegions.get(pageNum)!.push({ x, y, width, height });
  };

  for (const annotation of markup) {
    const pageIndex = Math.max(0, Math.min(annotation.pageNumber - 1, pages.length - 1));
    const page = pages[pageIndex];
    const { width: pageWidth, height: pageHeight } = page.getSize();

    const safeX = Math.max(50, Math.min(annotation.x, pageWidth - 100));
    const safeY = Math.max(50, Math.min(annotation.y, pageHeight - 50));

    if (annotation.type === 'highlight' && annotation.width && annotation.height) {
      const highlightWidth = Math.min(annotation.width, pageWidth - safeX - 50);
      const highlightHeight = Math.min(annotation.height || 14, 20);

      if (!isOverlapping(pageIndex, safeX, safeY, highlightWidth, highlightHeight)) {
        const color = colorMap[annotation.color || 'yellow'] || colorMap.yellow;
        
        page.drawRectangle({
          x: safeX,
          y: safeY,
          width: highlightWidth,
          height: highlightHeight,
          color: rgb(color[0], color[1], color[2]),
          opacity: 0.3,
        });

        markRegionUsed(pageIndex, safeX, safeY, highlightWidth, highlightHeight);
      }
    }

    if (annotation.type === 'underline' && annotation.width) {
      const underlineWidth = Math.min(annotation.width, pageWidth - safeX - 50);
      
      if (!isOverlapping(pageIndex, safeX, safeY - 2, underlineWidth, 2)) {
        const color = colorMap[annotation.color || 'blue'] || colorMap.blue;
        
        page.drawLine({
          start: { x: safeX, y: safeY },
          end: { x: safeX + underlineWidth, y: safeY },
          thickness: 2,
          color: rgb(color[0], color[1], color[2]),
          opacity: 0.8,
        });

        markRegionUsed(pageIndex, safeX, safeY - 2, underlineWidth, 2);
      }
    }

    if (annotation.type === 'strikethrough' && annotation.width) {
      const strikethroughWidth = Math.min(annotation.width, pageWidth - safeX - 50);
      
      if (!isOverlapping(pageIndex, safeX, safeY - 1, strikethroughWidth, 2)) {
        const color = colorMap[annotation.color || 'red'] || colorMap.red;
        
        page.drawLine({
          start: { x: safeX, y: safeY },
          end: { x: safeX + strikethroughWidth, y: safeY },
          thickness: 1.5,
          color: rgb(color[0], color[1], color[2]),
          opacity: 0.9,
        });

        markRegionUsed(pageIndex, safeX, safeY - 1, strikethroughWidth, 2);
      }
    }

    if (annotation.type === 'comment' && annotation.text) {
      const fontSize = 9;
      const maxWidth = 140;
      const commentX = Math.min(safeX, pageWidth - maxWidth - 10);
      const estimatedHeight = Math.ceil(annotation.text.length / 20) * 12 + 10;

      if (!isOverlapping(pageIndex, commentX - 5, safeY - 5, maxWidth, estimatedHeight)) {
        const textColor = annotation.feedbackType === 'issue' 
          ? colorMap.red 
          : annotation.feedbackType === 'strength' 
          ? colorMap.green 
          : colorMap.blue;

        page.drawRectangle({
          x: commentX - 5,
          y: safeY - 5,
          width: maxWidth,
          height: estimatedHeight,
          color: rgb(1, 1, 0.95),
          opacity: 0.95,
          borderColor: rgb(textColor[0], textColor[1], textColor[2]),
          borderWidth: 1.5,
        });

        const lines = wrapText(annotation.text, 18);
        let yOffset = safeY + estimatedHeight - 15;
        
        for (const line of lines) {
          page.drawText(line, {
            x: commentX,
            y: yOffset,
            size: fontSize,
            color: rgb(0.1, 0.1, 0.1),
            maxWidth: maxWidth - 10,
          });
          yOffset -= 12;
        }

        markRegionUsed(pageIndex, commentX - 5, safeY - 5, maxWidth, estimatedHeight);
      }
    }
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

function wrapText(text: string, maxCharsPerLine: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    if ((currentLine + ' ' + word).length <= maxCharsPerLine) {
      currentLine += (currentLine ? ' ' : '') + word;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  
  if (currentLine) lines.push(currentLine);
  return lines;
}
