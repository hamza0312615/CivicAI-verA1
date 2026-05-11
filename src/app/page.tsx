import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Zap, Activity } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-12">
      <div className="space-y-6 max-w-3xl">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
          Smarter City <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
            Complaint Management
          </span>
        </h1>
        <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
          CivicAI uses advanced artificial intelligence to classify, prioritize, and route city complaints automatically. Report issues in seconds and get real-time updates.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button size="lg" asChild className="w-full sm:w-auto text-lg h-12 px-8">
            <Link href="/submit">
              Report an Issue <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="w-full sm:w-auto text-lg h-12 px-8">
            <Link href="/track">
              Track a Ticket
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 pt-12 w-full max-w-5xl text-left">
        <div className="p-6 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
          <Zap className="h-10 w-10 text-blue-500 mb-4" />
          <h3 className="text-xl font-bold mb-2">AI Classification</h3>
          <p className="text-gray-500 dark:text-gray-400">
            Every complaint is automatically analyzed, categorized by department, and assigned an urgency level in real-time.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
          <ShieldCheck className="h-10 w-10 text-green-500 mb-4" />
          <h3 className="text-xl font-bold mb-2">Duplicate Detection</h3>
          <p className="text-gray-500 dark:text-gray-400">
            We prevent duplicate dispatches by identifying if multiple citizens are reporting the same issue in the same area.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
          <Activity className="h-10 w-10 text-red-500 mb-4" />
          <h3 className="text-xl font-bold mb-2">Smart Priority Queue</h3>
          <p className="text-gray-500 dark:text-gray-400">
            Our algorithm surfaces critical and high-impact issues so city officials know exactly what needs immediate attention.
          </p>
        </div>
      </div>
    </div>
  );
}
