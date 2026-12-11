
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";


export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const cookieStore = await cookies();

  const accessToken =
    cookieStore.get("geotrack_access")?.value;

  const refreshToken =
    cookieStore.get("geotrack_refresh")?.value;

  if (!accessToken && !refreshToken) {
    redirect("/login");
  }

  return <>{children}</>;
}
