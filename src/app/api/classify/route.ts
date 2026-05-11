import { NextResponse } from 'next/server';
import { classifyComplaint } from '@/lib/claude';

// Basic rate limiting implementation (in-memory for demo purposes)
const rateLimit = new Map<string, { count: number; timestamp: number }>();

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    const now = Date.now();
    const windowMs = 60 * 1000; // 1 minute
    
    // Rate limit: 5 req/min/IP
    const requestData = rateLimit.get(ip);
    if (requestData) {
      if (now - requestData.timestamp < windowMs) {
        if (requestData.count >= 5) {
          return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
        }
        requestData.count++;
      } else {
        rateLimit.set(ip, { count: 1, timestamp: now });
      }
    } else {
      rateLimit.set(ip, { count: 1, timestamp: now });
    }

    const { text } = await req.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Missing complaint text' }, { status: 400 });
    }

    const result = await classifyComplaint(text);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Classification error:', error);
    return NextResponse.json({ error: 'Failed to classify complaint' }, { status: 500 });
  }
}
