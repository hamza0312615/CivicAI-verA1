"use client";

import { useState, useEffect, use } from "react";
import { createClient } from "@/lib/supabase/client";
import { Complaint, ActivityLog, Status, Department } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import toast from "react-hot-toast";
import Link from "next/link";
import { ArrowLeft, Clock, MapPin, Tag, Check, MessageSquare } from "lucide-react";

export default function ComplaintDetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const supabase = createClient();

  async function fetchComplaint() {
    setLoading(true);
    const { data: compData, error: compErr } = await supabase
      .from('complaints')
      .select('*')
      .eq('id', id)
      .single();
      
    if (compData) {
      setComplaint(compData);
      const { data: actData } = await supabase
        .from('activity_log')
        .select('*')
        .eq('complaint_id', id)
        .order('created_at', { ascending: false });
      setActivity(actData || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  async function updateStatus(newStatus: Status) {
    if (!complaint) return;
    setActionLoading(true);
    try {
      const updateData: any = { status: newStatus };
      if (newStatus === 'resolved') {
        updateData.resolved_at = new Date().toISOString();
      }
      
      const { error } = await supabase
        .from('complaints')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;

      await supabase.from('activity_log').insert({
        complaint_id: id,
        action: `Status changed to ${newStatus.replace('_', ' ')}`,
        note: noteText || null,
        admin_id: 'admin' // In real app, user ID from auth
      });

      toast.success(`Status updated to ${newStatus.replace('_', ' ')}`);
      setNoteText("");
      fetchComplaint();
    } catch (e: any) {
      toast.error(e.message || "Failed to update status");
    } finally {
      setActionLoading(false);
    }
  }

  async function updateDepartment(newDept: Department) {
    if (!complaint) return;
    setActionLoading(true);
    try {
      const { error } = await supabase
        .from('complaints')
        .update({ department: newDept })
        .eq('id', id);

      if (error) throw error;

      await supabase.from('activity_log').insert({
        complaint_id: id,
        action: `Reassigned to ${newDept}`,
        admin_id: 'admin'
      });

      toast.success(`Reassigned to ${newDept}`);
      fetchComplaint();
    } catch (e: any) {
      toast.error(e.message || "Failed to reassign");
    } finally {
      setActionLoading(false);
    }
  }

  async function addNote() {
    if (!noteText) return;
    setActionLoading(true);
    try {
      const { error } = await supabase.from('activity_log').insert({
        complaint_id: id,
        action: 'Note added',
        note: noteText,
        admin_id: 'admin'
      });

      if (error) throw error;

      toast.success("Note added");
      setNoteText("");
      fetchComplaint();
    } catch (e: any) {
      toast.error(e.message || "Failed to add note");
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return <div className="space-y-4"><Skeleton className="h-32 w-full" /><Skeleton className="h-64 w-full" /></div>
  }

  if (!complaint) {
    return <div>Complaint not found</div>
  }

  const depts: Department[] = ['Roads', 'Water', 'Electricity', 'Sanitation', 'Traffic', 'Safety', 'Noise', 'Emergency', 'Other'];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-4">
        <Link href="/admin/queue" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            Ticket #{complaint.ticket_id}
            <Badge variant={complaint.status === 'resolved' ? 'low' : 'default'} className="text-sm">
              {complaint.status.replace('_', ' ').toUpperCase()}
            </Badge>
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
            <div className="flex flex-wrap gap-2 items-center">
              <Badge variant={complaint.urgency?.toLowerCase() as any}>{complaint.urgency} URGENCY</Badge>
              <Badge variant="outline">{complaint.department}</Badge>
              <span className="text-xs font-medium text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">
                {complaint.report_count} Reports
              </span>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Location
              </h3>
              <p className="font-medium text-lg">{complaint.location}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-gray-100 dark:border-gray-800 pt-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Cleaned Description</h3>
                <p className="text-gray-900 dark:text-gray-100 leading-relaxed bg-blue-50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100 dark:border-blue-900/30">
                  {complaint.cleaned_text}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Original Text</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl text-sm italic border border-gray-100 dark:border-gray-800">
                  "{complaint.original_text}"
                </p>
              </div>
            </div>

            {complaint.tags && complaint.tags.length > 0 && (
              <div className="border-t border-gray-100 dark:border-gray-800 pt-6">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Tag className="w-4 h-4" /> Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {complaint.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full text-xs font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {complaint.action_suggestion && (
              <div className="border-t border-gray-100 dark:border-gray-800 pt-6">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">AI Action Suggestion</h3>
                <p className="font-medium text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/10 p-4 rounded-xl border border-green-100 dark:border-green-900/30">
                  {complaint.action_suggestion}
                </p>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
            <h3 className="font-bold text-lg">Activity Log</h3>
            <div className="space-y-4">
              {activity.map(log => (
                <div key={log.id} className="flex gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-800">
                  <div className="mt-1 bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 p-2 rounded-full h-8 w-8 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-sm">{log.action}</span>
                      <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {format(new Date(log.created_at), 'MMM d, h:mm a')}
                      </span>
                    </div>
                    {log.note && <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">{log.note}</p>}
                  </div>
                </div>
              ))}
              {activity.length === 0 && <p className="text-gray-500 text-center py-4">No activity yet.</p>}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
            <h3 className="font-bold text-lg border-b border-gray-100 dark:border-gray-800 pb-3">Actions</h3>
            
            <div className="space-y-3">
              <label className="text-xs font-semibold text-gray-500 uppercase">Change Status</label>
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  variant={complaint.status === 'in_progress' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => updateStatus('in_progress')}
                  disabled={actionLoading}
                >
                  In Progress
                </Button>
                <Button 
                  variant={complaint.status === 'escalated' ? 'destructive' : 'outline'} 
                  size="sm"
                  onClick={() => updateStatus('escalated')}
                  disabled={actionLoading}
                >
                  Escalate
                </Button>
                <Button 
                  variant={complaint.status === 'resolved' ? 'default' : 'outline'} 
                  size="sm"
                  className="col-span-2 bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => updateStatus('resolved')}
                  disabled={actionLoading}
                >
                  <Check className="w-4 h-4 mr-2" /> Mark Resolved
                </Button>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              <label className="text-xs font-semibold text-gray-500 uppercase">Reassign Department</label>
              <select 
                className="w-full h-9 rounded-md border border-gray-200 dark:border-gray-800 bg-transparent px-3 py-1 text-sm shadow-sm"
                value={complaint.department || ''}
                onChange={(e) => updateDepartment(e.target.value as Department)}
                disabled={actionLoading}
              >
                {depts.map(d => <option key={d} value={d} className="dark:bg-gray-900">{d}</option>)}
              </select>
            </div>

            <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              <label className="text-xs font-semibold text-gray-500 uppercase">Add Note</label>
              <Textarea 
                placeholder="Add internal note..." 
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                disabled={actionLoading}
              />
              <Button onClick={addNote} disabled={actionLoading || !noteText} className="w-full">
                Add Note
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
