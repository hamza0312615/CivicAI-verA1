import { NextResponse } from 'next/server';
import { checkDuplicate } from '@/lib/claude';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  try {
    const { text, location } = await req.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Missing complaint text' }, { status: 400 });
    }

    const supabase = await createClient();

    // In a real system, we'd filter by distance to `location` using PostGIS.
    // For this demo, we'll just get the 20 most recent open complaints.
    const { data: recentComplaints, error } = await supabase
      .from('complaints')
      .select('ticket_id, cleaned_text, original_text, location')
      .neq('status', 'resolved')
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      console.error('Failed to fetch recent complaints:', error);
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }

    const result = await checkDuplicate(text, recentComplaints || []);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Duplicate check error:', error);
    return NextResponse.json({ error: 'Failed to check duplicates' }, { status: 500 });
  }
}
