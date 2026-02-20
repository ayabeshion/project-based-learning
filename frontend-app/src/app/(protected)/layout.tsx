import { redirect } from "next/navigation";
import { getMeServerSide } from "@/lib/server-auth";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const me = await getMeServerSide();
  if (!me) redirect("/login");

  return <>{children}</>;
}