import { redirect } from "next/navigation";

// There is no landing page: "/" sends the user straight to the dashboard.
export default function HomePage() {
  redirect("/dashboard");
}
