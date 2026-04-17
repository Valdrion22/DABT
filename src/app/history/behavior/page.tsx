import { Suspense } from "react";
import { BehaviorDetailsClient } from "./behavior-details-client";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export default function BehaviorDetailsPage() {
  return (
    <Suspense fallback={<BehaviorDetailsSkeleton />}>
      <BehaviorDetailsClient />
    </Suspense>
  );
}
function BehaviorDetailsSkeleton() {
  return (
    <DashboardLayout>
      <div className="w-full min-h-full">
        <div className="mx-auto max-w-[1600px] space-y-8">
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
            <div className="h-4 w-40 bg-zinc-200 rounded mb-4" />
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 rounded-full bg-zinc-200" />
              <div className="flex-1 space-y-2">
                <div className="h-6 w-56 bg-zinc-200 rounded" />
                <div className="h-4 w-80 bg-zinc-100 rounded" />
                <div className="h-4 w-48 bg-zinc-100 rounded" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <div className="h-5 w-40 bg-zinc-200 rounded mb-6" />
                <div className="h-20 w-full bg-zinc-100 rounded" />
              </div>
            </div>
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <div className="h-5 w-56 bg-zinc-200 rounded mb-4" />
                <div className="h-24 w-full bg-zinc-100 rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
