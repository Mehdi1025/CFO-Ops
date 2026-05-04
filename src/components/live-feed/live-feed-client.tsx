"use client";

import { TracingBeam } from "@/components/ui/tracing-beam";
import { LiveFeedItem, type LiveFeedReportDTO } from "./live-feed-item";

export function LiveFeedClient({ reports }: { reports: LiveFeedReportDTO[] }) {
  return (
    <TracingBeam className="px-4 sm:px-6">
      <div className="flex flex-col gap-12 sm:gap-14">
        {reports.map((r, i) => (
          <LiveFeedItem key={r.id} report={r} index={i} />
        ))}
      </div>
    </TracingBeam>
  );
}
