"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";

export default function SubmitPage() {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  
  // AI Results
  const [aiResult, setAiResult] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !location) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("AI is analyzing your complaint...");

    try {
      const fullText = `${title}\n${description}`;
      
      // Step 1: Classify
      const classifyRes = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: fullText }),
      });
      
      if (!classifyRes.ok) throw new Error("Classification failed");
      const classification = await classifyRes.json();
      setAiResult(classification);
      
      toast.loading("Checking for duplicates...", { id: toastId });

      // Step 2: Duplicate Check
      const dupRes = await fetch("/api/duplicate-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: fullText, location }),
      });

      if (!dupRes.ok) throw new Error("Duplicate check failed");
      const dupCheck = await dupRes.json();

      if (dupCheck.is_duplicate && dupCheck.duplicate_ticket_id) {
        toast.success(`Merged with existing ticket #${dupCheck.duplicate_ticket_id}`, { id: toastId });
        
        // Update existing complaint
        const { data: existing } = await supabase
          .from('complaints')
          .select('id, report_count')
          .eq('ticket_id', dupCheck.duplicate_ticket_id)
          .single();
          
        if (existing) {
          await supabase
            .from('complaints')
            .update({ report_count: existing.report_count + 1 })
            .eq('id', existing.id);
            
          await supabase.from('activity_log').insert({
            complaint_id: existing.id,
            action: 'Merged Duplicate',
            note: `Merged new report: ${title}`,
          });
        }
        
        router.push(`/track?id=${dupCheck.duplicate_ticket_id}`);
        return;
      }

      // Step 3: Save new complaint
      const ticketId = `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
      
      const { data, error } = await supabase.from('complaints').insert({
        ticket_id: ticketId,
        original_text: fullText,
        cleaned_text: classification.cleaned_text,
        urgency: classification.urgency,
        department: classification.department,
        summary: classification.summary,
        tags: classification.tags,
        action_suggestion: classification.action_suggestion,
        location: location,
      }).select().single();

      if (error) throw error;

      await supabase.from('activity_log').insert({
        complaint_id: data.id,
        action: 'Created',
        note: `AI Classification: ${classification.urgency} urgency, ${classification.department} department`,
      });

      toast.success("Complaint submitted successfully!", { id: toastId });
      setStep(2);
      router.push(`/track?id=${ticketId}`);

    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Something went wrong", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Report an Issue</h1>
        <p className="text-gray-500">Our AI will automatically route your issue to the correct department.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-gray-900 p-6 md:p-8 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="space-y-2">
          <Label htmlFor="title">Issue Title</Label>
          <Input 
            id="title" 
            placeholder="e.g. Massive pothole on Main St" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input 
            id="location" 
            placeholder="e.g. Intersection of 5th and Main" 
            value={location} 
            onChange={(e) => setLocation(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea 
            id="description" 
            placeholder="Describe the issue in detail. Be as messy as you want, our AI will clean it up." 
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={loading}
          />
        </div>

        {loading && (
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-medium">AI is analyzing your complaint...</span>
            </div>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        )}

        <AnimatePresence>
          {aiResult && !loading && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-lg border border-blue-100 dark:border-blue-900/30 space-y-4"
            >
              <h3 className="text-sm font-semibold text-blue-800 dark:text-blue-300">AI Classification Preview</h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant={aiResult.urgency.toLowerCase() as any}>
                  {aiResult.urgency} Urgency
                </Badge>
                <Badge variant="outline">{aiResult.department}</Badge>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <strong>Cleaned Summary:</strong> {aiResult.summary}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <Button type="submit" className="w-full" disabled={loading} size="lg">
          {loading ? "Processing..." : "Submit Complaint"}
        </Button>
      </form>
    </div>
  );
}
