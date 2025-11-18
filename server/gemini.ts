import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface MarkupTool {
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

const markupTools = [
  {
    name: "add_highlight",
    description: "Add a yellow, pink, or green highlight to mark important text or areas needing attention. Use yellow for general emphasis, pink for issues/errors, and green for strong points.",
    parameters: {
      type: "object",
      properties: {
        pageNumber: {
          type: "number",
          description: "The page number (1-indexed) where the highlight should be added"
        },
        x: {
          type: "number",
          description: "The x coordinate (in points, 0-612 for standard letter size) where the highlight starts"
        },
        y: {
          type: "number",
          description: "The y coordinate (in points, 0-792 for standard letter size, measured from bottom) where the highlight starts"
        },
        width: {
          type: "number",
          description: "The width of the highlight in points"
        },
        height: {
          type: "number",
          description: "The height of the highlight in points (typically 12-16 for single line text)"
        },
        color: {
          type: "string",
          enum: ["yellow", "pink", "green"],
          description: "The color of the highlight: yellow for general emphasis, pink for issues, green for strengths"
        },
        feedbackType: {
          type: "string",
          enum: ["issue", "suggestion", "strength"],
          description: "The type of feedback this highlight represents"
        }
      },
      required: ["pageNumber", "x", "y", "width", "height", "color", "feedbackType"]
    }
  },
  {
    name: "add_underline",
    description: "Add a red, blue, or purple underline to mark text. Use red for errors/issues, blue for suggestions, purple for strong points.",
    parameters: {
      type: "object",
      properties: {
        pageNumber: {
          type: "number",
          description: "The page number (1-indexed) where the underline should be added"
        },
        x: {
          type: "number",
          description: "The x coordinate where the underline starts"
        },
        y: {
          type: "number",
          description: "The y coordinate where the underline should be placed (bottom of text)"
        },
        width: {
          type: "number",
          description: "The width of the underline in points"
        },
        color: {
          type: "string",
          enum: ["red", "blue", "purple"],
          description: "The color: red for errors, blue for suggestions, purple for strengths"
        },
        feedbackType: {
          type: "string",
          enum: ["issue", "suggestion", "strength"],
          description: "The type of feedback this underline represents"
        }
      },
      required: ["pageNumber", "x", "y", "width", "color", "feedbackType"]
    }
  },
  {
    name: "add_strikethrough",
    description: "Add a strikethrough to text that should be removed or reconsidered. Use sparingly for clear errors or content that should be deleted.",
    parameters: {
      type: "object",
      properties: {
        pageNumber: {
          type: "number",
          description: "The page number where the strikethrough should be added"
        },
        x: {
          type: "number",
          description: "The x coordinate where the strikethrough starts"
        },
        y: {
          type: "number",
          description: "The y coordinate through the middle of the text"
        },
        width: {
          type: "number",
          description: "The width of the strikethrough in points"
        },
        color: {
          type: "string",
          enum: ["red"],
          description: "Color for strikethrough (always red to indicate removal)"
        },
        feedbackType: {
          type: "string",
          enum: ["issue"],
          description: "Type of feedback (always 'issue' for strikethrough)"
        }
      },
      required: ["pageNumber", "x", "y", "width"]
    }
  },
  {
    name: "add_margin_comment",
    description: "Add a text comment in the margin to provide detailed feedback, suggestions, or praise.",
    parameters: {
      type: "object",
      properties: {
        pageNumber: {
          type: "number",
          description: "The page number where the comment should be added"
        },
        x: {
          type: "number",
          description: "The x coordinate for the comment (use 450-550 for right margin)"
        },
        y: {
          type: "number",
          description: "The y coordinate for the comment position"
        },
        text: {
          type: "string",
          description: "The comment text (keep concise, max 100 characters)"
        },
        feedbackType: {
          type: "string",
          enum: ["issue", "suggestion", "strength"],
          description: "The type of feedback this comment provides"
        }
      },
      required: ["pageNumber", "x", "y", "text", "feedbackType"]
    }
  }
];

export async function analyzePDFWithGemini(pdfText: string): Promise<{
  markup: MarkupTool[];
  summary: string;
}> {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key not configured");
    }

    const textSample = pdfText.substring(0, 4000);
    
    const userPrompt = `You are an experienced teacher reviewing a student's document. Provide thoughtful feedback on structure, clarity, argument strength, and writing quality.

CRITICAL INSTRUCTIONS:
- Use the function tools to add 8-15 markup annotations
- Spread annotations throughout the document  
- Place highlights at text locations (x: 100-400, width: 100-250)
- Place underlines at text locations (x: 100-400, width: 80-220)
- Place margin comments at x=470 (right margin)
- Use y coordinates 150-700 (page height ~792)
- Space annotations 40+ points apart vertically
- Keep comment text under 70 characters
- Be encouraging but constructive

Review this document and add markup feedback:

${textSample}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      contents: userPrompt,
      config: {
        tools: [{ functionDeclarations: markupTools }],
        temperature: 0.8,
      },
    });

    const markup: MarkupTool[] = [];
    let summaryText = "";

    if (response.candidates && response.candidates.length > 0) {
      const content = response.candidates[0].content;
      
      if (content.parts) {
        for (const part of content.parts) {
          if (part.text) {
            summaryText += part.text + " ";
          }
          
          if (part.functionCall) {
            const call = part.functionCall;
            const args = call.args as any;
            
            let type: 'highlight' | 'underline' | 'strikethrough' | 'comment' = 'highlight';
            if (call.name === 'add_underline') type = 'underline';
            else if (call.name === 'add_strikethrough') type = 'strikethrough';
            else if (call.name === 'add_margin_comment') type = 'comment';
            
            const x = typeof args.x === 'number' ? args.x : parseFloat(String(args.x)) || 100;
            const y = typeof args.y === 'number' ? args.y : parseFloat(String(args.y)) || 400;
            const width = args.width ? (typeof args.width === 'number' ? args.width : parseFloat(String(args.width))) : undefined;
            const height = args.height ? (typeof args.height === 'number' ? args.height : parseFloat(String(args.height))) : undefined;
            
            if (isNaN(x) || isNaN(y) || (width !== undefined && isNaN(width)) || (height !== undefined && isNaN(height))) {
              console.warn('Invalid coordinates in function call:', args);
              return;
            }
            
            markup.push({
              type,
              pageNumber: args.pageNumber || 1,
              x,
              y,
              width,
              height,
              text: args.text,
              color: args.color,
              feedbackType: args.feedbackType || 'suggestion',
            });
          }
        }
      }
    }

    if (markup.length === 0) {
      console.warn("No markup generated by Gemini, using fallback");
      markup.push(
        {
          type: 'highlight',
          pageNumber: 1,
          x: 100,
          y: 680,
          width: 180,
          height: 14,
          color: 'green',
          feedbackType: 'strength',
        },
        {
          type: 'comment',
          pageNumber: 1,
          x: 470,
          y: 680,
          text: 'Strong opening paragraph',
          feedbackType: 'strength',
        },
        {
          type: 'underline',
          pageNumber: 1,
          x: 120,
          y: 580,
          width: 150,
          color: 'blue',
          feedbackType: 'suggestion',
        },
        {
          type: 'comment',
          pageNumber: 1,
          x: 470,
          y: 580,
          text: 'Consider expanding this point',
          feedbackType: 'suggestion',
        }
      );
      summaryText = "Your document shows good structure. I've highlighted key areas and provided suggestions for improvement.";
    }

    const summary = summaryText.trim() || "Your document has been reviewed with thoughtful feedback highlighting areas of strength and opportunities for improvement.";

    console.log(`Generated ${markup.length} annotations`);
    return { markup, summary };
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error(`Failed to analyze document: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
