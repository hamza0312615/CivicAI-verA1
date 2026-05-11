"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, Clock, FileText } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { format } from "date-fns";

function TrackContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams?.get("id") || "";
  
  const [ticketId, setTicketId] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [complaint, setComplaint] = useState<any>(null);
  const [error, setError] = useState("");
  const supabase = createClient();

  // If there's an initial ID, fetch it automatically (simulate useEffect but let's just use manual or auto if needed)
  useState(() => {
    if (initialId) {
      handleSearch(initialId);
    }
  });

  async function handleSearch(id: string = ticketId) {
    if (!id) return;
    setLoading(true);
    setError("");
    setComplaint(null);
    
    try {
      const { data, error } = await supabase
        .from("complaints")
        .select(`
          *,
          activity_log(action, note, created_at)
        `)
        .eq("ticket_id", id)
        .single();
        
      if (error) throw error;
      if (!data) throw new Error("Ticket not found");
      
      // sort activity logs by date desc
      if (data.activity_log) {
        data.activity_log.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
      
      setComplaint(data);
    } catch (err: any) {
      setError(err.message || "Ticket not found");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Track Your Ticket</h1>
        <p className="text-gray-500">Enter your ticket ID to check the status of your reported issue.</p>
      </div>

      <div className="flex gap-3 bg-white dark:bg-gray-900 p-2 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm max-w-md mx-auto">
        <Input 
          placeholder="e.g. TKT-123456" 
          value={ticketId}
          onChange={(e) => setTicketId(e.target.value)}
          className="border-0 focus-visible:ring-0 shadow-none bg-transparent"
        />
        <Button onClick={() => handleSearch(ticketId)} disabled={loading}>
          {loading ? "Searching..." : <Search className="w-4 h-4 mr-2" />}
          Find
        </Button>
      </div>

      {loading && (
        <div className="space-y-4 bg-white dark:bg-gray-900 p-6 md:p-8 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-4 w-1/4" />
          <div className="py-6 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      )}

      {error && (
        <div className="text-center p-8 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 rounded-2xl">
          {error}
        </div>
      )}

      {complaint && !loading && (
        <div className="bg-white dark:bg-gray-900 p-6 md:p-8 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 dark:border-gray-800 pb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold">Ticket #{complaint.ticket_id}</h2>
                <Badge variant={
                  complaint.status === 'resolved' ? 'low' : 
                  complaint.status === 'in_progress' ? 'medium' : 'default'
                }>
                  {complaint.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
              <p className="text-gray-500 text-sm flex items-center gap-1">
                <Clock className="w-4 h-4" /> Reported on {format(new Date(complaint.created_at), 'PPP')}
              </p>
            </div>
            <div className="flex flex-col gap-2 items-end">
              <Badge variant="outline">{complaint.department}</Badge>
              {complaint.report_count > 1 && (
                <span className="text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-1 rounded-md">
                  {complaint.report_count} citizens reported this
                </span>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Location
              </h3>
              <p className="font-medium">{complaint.location}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4" /> Description
              </h3>
              <p className="text-gray-700 dark:text-gray-300">
                {complaint.cleaned_text || complaint.original_text}
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
            <h3 className="font-bold text-lg mb-4">Activity Log</h3>
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 dark:before:via-gray-800 before:to-transparent">
              {complaint.activity_log?.map((log: any, i: number) => (
                <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-5 h-5 rounded-full border-2 border-white dark:border-gray-900 bg-blue-500 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2"></div>
                  <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] bg-gray-50 dark:bg-gray-800/50 p-4 rounded border border-gray-100 dark:border-gray-800 shadow-sm">
                    <div className="flex items-center justify-between space-x-2 mb-1">
                      <div className="font-bold text-sm text-gray-900 dark:text-gray-100">{log.action}</div>
                      <time className="text-xs text-gray-500 font-medium">{format(new Date(log.created_at), 'MMM d, h:mm a')}</time>
                    </div>
                    {log.note && <div className="text-sm text-gray-600 dark:text-gray-400">{log.note}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <TrackContent />
    </Suspense>
  )
}
