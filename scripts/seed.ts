import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY; // Requires service role key in reality for seeding, but we'll use whatever is available if it works. Since we want admin rights, usually a service role key.

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error("Missing Supabase credentials in environment");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const mockComplaints = [
  { original_text: "Massive sinkhole opened up on 5th avenue, cars are swerving and someone almost crashed!", location: "5th Avenue", urgency: "CRITICAL", department: "Roads", summary: "Dangerous sinkhole causing traffic hazard", tags: ["sinkhole", "hazard", "traffic"], action_suggestion: "Dispatch emergency road crew immediately to barricade area" },
  { original_text: "Water pipe burst on main street, water everywhere, flooding the sidewalk.", location: "Main St", urgency: "HIGH", department: "Water", summary: "Burst water pipe flooding sidewalk", tags: ["flooding", "pipe"], action_suggestion: "Send water maintenance team to shut off valve and repair" },
  { original_text: "Traffic light at 3rd and Elm is completely dead. Chaos.", location: "3rd & Elm", urgency: "CRITICAL", department: "Traffic", summary: "Dead traffic light at major intersection", tags: ["traffic light", "outage"], action_suggestion: "Deploy traffic police to manage intersection and send repair technician" },
  { original_text: "Garbage hasn't been collected in our alley for 2 weeks, smells awful and rats are appearing.", location: "Downtown Alley B", urgency: "HIGH", department: "Sanitation", summary: "Missed garbage collection causing pest issue", tags: ["garbage", "rats", "smell"], action_suggestion: "Schedule immediate pickup and possible pest control evaluation" },
  { original_text: "Someone is having a loud party at 2am on a Tuesday. I can't sleep.", location: "124 Oak St", urgency: "LOW", department: "Noise", summary: "Late night noise complaint", tags: ["party", "noise"], action_suggestion: "Dispatch patrol car for noise warning" },
  { original_text: "Tree branch fell and is blocking the entire right lane.", location: "Park Boulevard", urgency: "MEDIUM", department: "Roads", summary: "Fallen tree branch blocking traffic lane", tags: ["tree", "debris"], action_suggestion: "Send public works to clear the branch" },
  { original_text: "Streetlight outside my house has been flickering for days.", location: "42 Maple Dr", urgency: "LOW", department: "Electricity", summary: "Flickering streetlight", tags: ["streetlight"], action_suggestion: "Add to routine maintenance schedule for bulb replacement" },
  { original_text: "There is a stray dog acting aggressively near the playground.", location: "Centennial Park", urgency: "HIGH", department: "Safety", summary: "Aggressive stray dog near children's area", tags: ["animal", "danger"], action_suggestion: "Dispatch animal control immediately" },
  { original_text: "Graffiti on the side of the community center needs to be cleaned.", location: "Community Center", urgency: "LOW", department: "Other", summary: "Graffiti vandalism on public building", tags: ["graffiti", "vandalism"], action_suggestion: "Schedule graffiti removal team" },
  { original_text: "Fire hydrant is leaking slowly.", location: "Pine & 2nd", urgency: "MEDIUM", department: "Water", summary: "Slow leak from fire hydrant", tags: ["hydrant", "leak"], action_suggestion: "Send water technician to inspect and repair" },
  { original_text: "Huge pothole ruined my tire!", location: "Highway 9 offramp", urgency: "HIGH", department: "Roads", summary: "Vehicle-damaging pothole", tags: ["pothole", "damage"], action_suggestion: "Schedule emergency pothole patch" },
  { original_text: "Power lines are sparking in the wind!", location: "North Ridge", urgency: "CRITICAL", department: "Electricity", summary: "Sparking power lines", tags: ["power lines", "fire hazard"], action_suggestion: "Dispatch emergency electrical crew and fire dept standby" },
  { original_text: "Sewer drain is completely backed up and smelling foul.", location: "South District", urgency: "HIGH", department: "Sanitation", summary: "Backed up sewer drain", tags: ["sewer", "smell"], action_suggestion: "Dispatch sewer maintenance team" },
  { original_text: "Crosswalk paint is completely faded, kids crossing to school are in danger.", location: "Lincoln Elementary", urgency: "MEDIUM", department: "Traffic", summary: "Faded crosswalk near school", tags: ["crosswalk", "school zone"], action_suggestion: "Schedule road painting crew for next available shift" },
  { original_text: "Suspicious package left at the bus stop for hours.", location: "Central Station", urgency: "CRITICAL", department: "Emergency", summary: "Suspicious unattended package", tags: ["package", "security"], action_suggestion: "Dispatch police bomb squad immediately" },
  { original_text: "Construction noise starting at 5 AM every day.", location: "Westside Dev", urgency: "MEDIUM", department: "Noise", summary: "Construction violating noise ordinance hours", tags: ["construction", "noise ordinance"], action_suggestion: "Send code enforcement officer to issue warning/fine" },
  { original_text: "Stop sign was knocked over by a truck.", location: "7th & Washington", urgency: "HIGH", department: "Traffic", summary: "Knocked over stop sign", tags: ["stop sign", "accident"], action_suggestion: "Dispatch traffic crew to replace sign immediately" },
  { original_text: "Public restroom at the park is locked during open hours.", location: "River Park", urgency: "LOW", department: "Other", summary: "Park restroom incorrectly locked", tags: ["parks", "facility"], action_suggestion: "Contact park manager to unlock facility" },
  { original_text: "Icy patch on the bridge is causing cars to slide.", location: "North Bridge", urgency: "CRITICAL", department: "Roads", summary: "Dangerous black ice on bridge", tags: ["ice", "winter", "hazard"], action_suggestion: "Dispatch salt/sand truck immediately" },
  { original_text: "Broken glass all over the bike lane.", location: "1st Ave Bike Lane", urgency: "MEDIUM", department: "Sanitation", summary: "Broken glass obstructing bike lane", tags: ["glass", "bike lane"], action_suggestion: "Schedule street sweeper" },
  { original_text: "Water tastes metallic today.", location: "Eastside Residential", urgency: "HIGH", department: "Water", summary: "Report of metallic tasting tap water", tags: ["water quality", "health"], action_suggestion: "Dispatch water quality testing technician" },
  { original_text: "Transformer blew up, whole block is dark.", location: "Industrial Park", urgency: "CRITICAL", department: "Electricity", summary: "Blown transformer causing blackout", tags: ["transformer", "blackout"], action_suggestion: "Dispatch emergency electrical repair crew" },
  { original_text: "Overflowing trash cans at the beach.", location: "Sunny Beach", urgency: "LOW", department: "Sanitation", summary: "Overflowing public trash cans", tags: ["trash", "parks"], action_suggestion: "Add extra pickup route for busy weekend" },
  { original_text: "Kids throwing rocks at cars from the overpass.", location: "I-95 Overpass", urgency: "CRITICAL", department: "Safety", summary: "Individuals throwing projectiles at highway traffic", tags: ["danger", "vandalism", "police"], action_suggestion: "Dispatch police patrol immediately" },
  { original_text: "Pothole is getting bigger.", location: "Highway 9 offramp", urgency: "HIGH", department: "Roads", summary: "Vehicle-damaging pothole expanding", tags: ["pothole"], action_suggestion: "Schedule emergency pothole patch (DUPLICATE)" }
];

async function seed() {
  console.log("Starting seed process...");
  
  for (let i = 0; i < mockComplaints.length; i++) {
    const c = mockComplaints[i];
    const ticketId = `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
    
    // Simulate varying ages
    const date = new Date();
    date.setHours(date.getHours() - Math.floor(Math.random() * 72)); // Up to 72 hours old
    
    const isResolved = Math.random() > 0.8;
    const status = isResolved ? 'resolved' : (Math.random() > 0.5 ? 'new' : 'in_progress');
    
    // Create complaint
    const { data: comp, error: compErr } = await supabase.from('complaints').insert({
      ticket_id: ticketId,
      original_text: c.original_text,
      cleaned_text: c.summary,
      urgency: c.urgency,
      department: c.department,
      status: status,
      summary: c.summary,
      tags: c.tags,
      action_suggestion: c.action_suggestion,
      location: c.location,
      report_count: c.original_text.includes('DUPLICATE') ? 2 : 1,
      created_at: date.toISOString(),
      updated_at: date.toISOString(),
      resolved_at: isResolved ? new Date().toISOString() : null
    }).select().single();

    if (compErr) {
      console.error("Error inserting complaint:", compErr);
      continue;
    }

    console.log(`Created ticket ${ticketId}`);

    // Create activity logs
    await supabase.from('activity_log').insert({
      complaint_id: comp.id,
      action: 'Created',
      note: `Initial report via system seed`,
      created_at: date.toISOString()
    });

    if (status !== 'new') {
      const logDate = new Date(date);
      logDate.setHours(logDate.getHours() + 1);
      await supabase.from('activity_log').insert({
        complaint_id: comp.id,
        action: `Status changed to ${status}`,
        created_at: logDate.toISOString()
      });
    }
  }
  
  console.log("Seeding complete!");
}

seed();
