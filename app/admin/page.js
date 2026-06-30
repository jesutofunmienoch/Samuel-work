import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminClient from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth?redirect=/admin");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    // Signed in but not an admin — send to their dashboard.
    redirect("/dashboard");
  }

  const [
    { data: videos },
    { data: resources },
    { data: blogs },
    { data: events },
    { data: faqs },
    { count: userCount },
    { count: premiumCount },
  ] = await Promise.all([
    supabase.from("videos").select("*").order("created_at"),
    supabase.from("resources").select("*").order("created_at"),
    supabase.from("blogs").select("*").order("created_at", { ascending: false }),
    supabase.from("events").select("*").order("created_at"),
    supabase.from("faqs").select("*").order("created_at"),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("is_premium", true),
  ]);

  const stats = {
    users: userCount || 0,
    videos: (videos || []).length,
    resources: (resources || []).length,
    premium: premiumCount || 0,
  };

  return (
    <AdminClient
      initialVideos={videos || []}
      initialResources={resources || []}
      initialBlogs={blogs || []}
      initialEvents={events || []}
      initialFaqs={faqs || []}
      stats={stats}
    />
  );
}
