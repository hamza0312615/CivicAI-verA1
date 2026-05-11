"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Complaint } from "@/types";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { ArrowRight, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchStats() {
      const { data, error } = await supabase
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (!error && data) {
        setComplaints(data);
      }
      setLoading(false);
    }
    fetchStats();
  }, []);

  if (loading) {
    return <div className="space-y-4">
      <Skeleton className="h-32 w-full" />
      <div className="grid grid-cols-2 gap-4"><Skeleton className="h-64" /><Skeleton className="h-64" /></div>
    </div>
  }

  const today = new Date();
  today.setHours(0,0,0,0);
  const todayCount = complaints.filter(c => new Date(c.created_at) >= today).length;
  
  const unresolved = complaints.filter(c => c.status !== 'resolved').length;
  const critical = complaints.filter(c => c.urgency === 'CRITICAL' && c.status !== 'resolved').length;

  const deptCounts = complaints.reduce((acc, curr) => {
    const dept = curr.department || 'Other';
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const deptData = Object.keys(deptCounts).map(k => ({ name: k, value: deptCounts[k] }));

  const urgencyCounts = complaints.reduce((acc, curr) => {
    const urg = curr.urgency || 'LOW';
    acc[urg] = (acc[urg] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const urgencyData = [
    { name: 'CRITICAL', value: urgencyCounts['CRITICAL'] || 0, color: '#ef4444' },
    { name: 'HIGH', value: urgencyCounts['HIGH'] || 0, color: '#f97316' },
    { name: 'MEDIUM', value: urgencyCounts['MEDIUM'] || 0, color: '#eab308' },
    { name: 'LOW', value: urgencyCounts['LOW'] || 0, color: '#22c55e' },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-500">Overview of city-wide issues.</p>
        </div>
        <Link href="/admin/queue" className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 transition flex items-center gap-2">
          View Priority Queue <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-full">
            <Clock className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">New Today</p>
            <h3 className="text-3xl font-bold">{todayCount}</h3>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400 rounded-full">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Active Issues</p>
            <h3 className="text-3xl font-bold">{unresolved}</h3>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-red-200 dark:border-red-900/50 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 rounded-full">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-red-600 dark:text-red-400">Critical Unresolved</p>
            <h3 className="text-3xl font-bold text-red-600 dark:text-red-400">{critical}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <h3 className="font-bold mb-4">Complaints by Department</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData}>
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <h3 className="font-bold mb-4">Urgency Breakdown</h3>
          <div className="h-64 flex justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={urgencyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {urgencyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-4">
            {urgencyData.map((entry, index) => (
              <div key={index} className="flex items-center gap-1 text-xs font-medium">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
                {entry.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-bold">Recent Complaints</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-6 py-3">Ticket ID</th>
                <th className="px-6 py-3">Department</th>
                <th className="px-6 py-3">Urgency</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {complaints.slice(0, 10).map((complaint) => (
                <tr key={complaint.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-6 py-4 font-medium">{complaint.ticket_id}</td>
                  <td className="px-6 py-4">{complaint.department}</td>
                  <td className="px-6 py-4">
                    <Badge variant={complaint.urgency?.toLowerCase() as any || 'default'}>
                      {complaint.urgency}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <span className="capitalize">{complaint.status.replace('_', ' ')}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {format(new Date(complaint.created_at), 'MMM d, yyyy')}
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/admin/complaint/${complaint.id}`} className="text-blue-600 hover:underline font-medium">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
