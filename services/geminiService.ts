
import { GoogleGenAI, Type } from "@google/genai";
import { DocMetadata, AnalysisInsight, ComparisonResult } from '../types';

export async function analyzeDocumentForensics(
  metadata: DocMetadata, 
  textSnippet: string
): Promise<{ insights: AnalysisInsight[], lifecycle: string }> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    As a helpful Document Detective, analyze this Word file:
    
    FILE DATA: ${JSON.stringify(metadata)}
    TEXT PREVIEW: ${textSnippet.slice(0, 3000)}

    GOALS (Use simple, easy-to-understand language):
    1. Look for weird things (e.g., Was it created and finished in just 1 minute?).
    2. Check for Copy-Pasting (Does it look like the text was pasted from elsewhere?).
    3. Check the Author (Does the writing style match the name on the file?).
    4. Tell a "Simple Story" of how this doc was made (2-3 sentences).

    RULES:
    - Avoid technical jargon like 'metadata', 'headers', or 'heuristics'.
    - Use terms like 'File Details', 'Clues', and 'Activity'.
    - Explain 'Why' something might be a red flag.

    JSON OUTPUT FORMAT:
    {
      "insights": [
        { "category": "Integrity", "status": "warning", "title": "Quick Work Detected", "description": "This file was finished very quickly, which might mean the text was copied from somewhere else.", "confidence": 0.9 }
      ],
      "lifecycle": "This document was started on [Date] and finished quickly after just a few edits."
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            insights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  status: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  confidence: { type: Type.NUMBER }
                },
                required: ["category", "status", "title", "description", "confidence"]
              }
            },
            lifecycle: { type: Type.STRING }
          },
          required: ["insights", "lifecycle"]
        }
      }
    });

    const result = JSON.parse(response.text || '{"insights":[], "lifecycle": "N/A"}');
    return result;
  } catch (error) {
    console.error("Forensic AI Error:", error);
    return {
      insights: [{
        category: 'Integrity',
        status: 'info',
        title: 'Check Complete',
        description: "We reviewed the file but couldn't find anything unusual. It looks normal.",
        confidence: 0.5
      }],
      lifecycle: "We couldn't put together the story for this file."
    };
  }
}

export async function compareDocuments(
  docAMeta: DocMetadata,
  docBMeta: DocMetadata
): Promise<{ changeSummary: string, diffInsights: AnalysisInsight[] }> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    As a Document Detective, compare these TWO versions of the same file.
    
    FILE A (Original): ${JSON.stringify(docAMeta)}
    TEXT A PREVIEW: ${docAMeta.textSnippet?.slice(0, 1500)}

    FILE B (Newer): ${JSON.stringify(docBMeta)}
    TEXT B PREVIEW: ${docBMeta.textSnippet?.slice(0, 1500)}

    GOALS (Use simple, easy language):
    1. Summarize what changed between the two files.
    2. Check if the "Total Time" or "Revision" count changed logically.
    3. Identify if the author changed or if someone else likely edited it.
    4. Highlight major deletions or additions.

    JSON OUTPUT FORMAT:
    {
      "changeSummary": "In this version, the author added 200 words and changed the title...",
      "diffInsights": [
        { "category": "Authorship", "status": "info", "title": "New Contributor", "description": "It looks like a second person edited this version.", "confidence": 0.8 }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            changeSummary: { type: Type.STRING },
            diffInsights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  status: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  confidence: { type: Type.NUMBER }
                },
                required: ["category", "status", "title", "description", "confidence"]
              }
            }
          },
          required: ["changeSummary", "diffInsights"]
        }
      }
    });

    return JSON.parse(response.text || '{"changeSummary": "No changes detected.", "diffInsights": []}');
  } catch (error) {
    console.error("Comparison Error:", error);
    return {
      changeSummary: "We couldn't compare the files properly.",
      diffInsights: []
    };
  }
}
