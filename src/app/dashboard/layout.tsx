import DashboardShell from "@/components/layout/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // DEV MODE: Skip auth, use mock user for testing
  return (
    <DashboardShell
      user={{
        name: "Dr. Vinay Kali",
        email: "vinay@clinicflow.dev",
        image: null,
      }}
    >
      {children}
    </DashboardShell>
  );
}
