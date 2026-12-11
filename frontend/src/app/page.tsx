import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const instant = false;

export default async function HomePage() {
  const cookieStore = await cookies();

  const hasSession =
    Boolean(cookieStore.get("geotrack_access")?.value) ||
    Boolean(cookieStore.get("geotrack_refresh")?.value);

  redirect(hasSession ? "/dashboard" : "/login");
}