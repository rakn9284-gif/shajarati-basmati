import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import Magazine from "@/components/Magazine";
import MagazineGuides from "@/components/MagazineGuides";

export const metadata: Metadata = {
  title: "المجلة والتوثيق",
};

export default function JournalPage() {
  return (
    <AppShell>
      <div className="space-y-5 md:space-y-6">
        <Magazine />
        <MagazineGuides />
      </div>
    </AppShell>
  );
}
