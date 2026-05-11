"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Complaint } from "@/types";
import { sortComplaintsByPriority } from "@/lib/priority";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { format } from "date-fns";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function PriorityQueue() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchQueue() {
      const { data, error } = await supabase
        .from('complaints')
        .select('*')
        .neq('status', 'resolved');
        
      if (!error && data) {
        setComplaints(sortComplaintsByPriority(data));
      }
      setLoading(false);
    }
    fetchQueue();
  }, []);

  if (loading) {
    return <div className="space-y-4">
      <Skeleton className="h-12 w-1/3" />
      <Skeleton className="h-64 w-full" />
    </div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Priority Queue</h1>
          <p className="text-gray-500">Smart sorted by urgency, report count, and age.</p>
        </div>
      </div>

      <div className="space-y-4">
        {complaints.map((complaint) => {
          const ageMs = new Date().getTime() - new Date(complaint.created_at).getTime();
          const ageHours = Math.floor(ageMs / (1000 * 60 * 60));
          const isCriticalUntouched = complaint.urgency === 'CRITICAL' && complaint.status === 'new' && ageHours >= 2;

          return (
            <Link key={complaint.id} href={`/admin/complaint/${complaint.id}`}>
              <div className={`block p-6 rounded-2xl border transition-all shadow-sm hover:shadow-md ${
                isCriticalUntouched ? 'bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-900 animate-pulse' : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-800'
              }`}>
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-lg">#{complaint.ticket_id}</span>
                      <Badge variant={complaint.urgency?.toLowerCase() as any || 'default'}>{complaint.urgency}</Badge>
                      <Badge variant="outline">{complaint.department}</Badge>
                      <Badge variant={complaint.status === 'new' ? 'outline' : 'default'} className="uppercase">
                        {complaint.status.replace('_', ' ')}
                      </Badge>
                      {isCriticalUntouched && (
                        <span className="flex items-center gap-1 text-xs font-bold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/40 px-2 py-0.5 rounded-md">
                          <AlertCircle className="w-3 h-3" /> SLA BREACH WARNING
                        </span>
                      )}
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 line-clamp-2">
                      {complaint.summary || complaint.cleaned_text || complaint.original_text}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500 font-medium">
                      <span>{complaint.report_count} Reports</span>
                      <span>•</span>
                      <span>{complaint.location}</span>
                      <span>•</span>
                      <span>{ageHours > 0 ? `${ageHours}h ago` : 'Just now'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          )
        })}

        {complaints.length === 0 && (
          <div className="text-center p-12 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm text-gray-500">
            No active complaints in the queue.
          </div>
        )}
      </div>
    </div>
  );
}
