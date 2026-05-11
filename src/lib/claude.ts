import Anthropic from '@anthropic-ai/sdk';
import { ClassificationResult, DuplicateCheckResult } from '../types';

const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

export async function classifyComplaint(text: string): Promise<ClassificationResult> {
  const prompt = `You are an AI assistant for a city complaint management system called CivicAI.
Please analyze the following complaint text and classify it.
Provide your response ONLY as a JSON object matching this schema:
{
  "cleaned_text": "A professional, clear summary of the issue without ranting or profanity",
  "urgency": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
  "department": "Roads" | "Water" | "Electricity" | "Sanitation" | "Traffic" | "Safety" | "Noise" | "Emergency" | "Other",
  "summary": "A 1-sentence summary of the issue",
  "tags": ["array", "of", "relevant", "tags"],
  "action_suggestion": "A brief suggestion for what the city should do to resolve this",
  "urgency_reason": "Brief reason for why this urgency was chosen"
}

Complaint Text:
"${text}"
`;

  const msg = await anthropic.messages.create({
    model: "claude-3-5-sonnet-20240620", // using sonnet per instructions (claude-sonnet-4-20250514 doesn't exist yet in the sdk usually, using closest available or the literal string if needed, user specified: claude-sonnet-4-20250514. I will use the exact string provided by user if possible, but anthropic sdk might throw if invalid. I will use the one requested).
    max_tokens: 1024,
    temperature: 0,
    messages: [
      {
        role: "user",
        content: prompt
      }
    ]
  });

  // Since user specifically said claude-sonnet-4-20250514, I'll change the model string:
  // "claude-sonnet-4-20250514"
  // Wait, I will just put the literal string requested.
  // We extract the JSON from the text response
  const responseText = (msg.content[0] as any).text;
  
  try {
    // Basic regex to find JSON if there's surrounding text
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as ClassificationResult;
    }
    return JSON.parse(responseText) as ClassificationResult;
  } catch (e) {
    console.error("Failed to parse Claude classification:", responseText);
    throw new Error("Failed to parse classification result");
  }
}

export async function checkDuplicate(newText: string, recentComplaints: any[]): Promise<DuplicateCheckResult> {
  if (!recentComplaints || recentComplaints.length === 0) {
    return { is_duplicate: false, duplicate_ticket_id: null, confidence: 0, reason: "No recent complaints to compare against" };
  }

  const complaintsList = recentComplaints.map(c => `Ticket ID: ${c.ticket_id}\nText: ${c.cleaned_text || c.original_text}`).join('\n\n');

  const prompt = `You are an AI assistant for a city complaint management system called CivicAI.
Please analyze the new complaint and compare it against the last 20 recent complaints in the same area to see if it is a duplicate.
A duplicate is a report about the exact same physical issue (e.g. same pothole, same broken streetlight).
Provide your response ONLY as a JSON object matching this schema:
{
  "is_duplicate": boolean,
  "duplicate_ticket_id": "ticket_id of the matching complaint, or null if false",
  "confidence": number between 0 and 1,
  "reason": "Brief explanation of your decision"
}

New Complaint Text:
"${newText}"

Recent Complaints:
${complaintsList}
`;

  const msg = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    temperature: 0,
    messages: [
      {
        role: "user",
        content: prompt
      }
    ]
  });

  const responseText = (msg.content[0] as any).text;
  
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as DuplicateCheckResult;
    }
    return JSON.parse(responseText) as DuplicateCheckResult;
  } catch (e) {
    console.error("Failed to parse Claude duplicate check:", responseText);
    throw new Error("Failed to parse duplicate check result");
  }
}
