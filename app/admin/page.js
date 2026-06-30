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
  if (profile?.role !== "admin") redirect("/dashboard");

  const [
    { data: resources },
    { data: blogs },
    { data: events },
    { data: faqs },
    { data: indicators },
    { data: templates },
    { data: news },
    { data: contactMessages },
    { data: chatMessages },
    { data: profiles },
    { count: userCount },
    { count: premiumCount },
  ] = await Promise.all([
    supabase.from("resources").select("*").order("created_at"),
    supabase.from("blogs").select("*").order("created_at", { ascending: false }),
    supabase.from("events").select("*").order("created_at"),
    supabase.from("faqs").select("*").order("created_at"),
    supabase.from("indicators").select("*").order("created_at", { ascending: false }),
    supabase.from("templates").select("*").order("created_at", { ascending: false }),
    supabase.from("news").select("*").order("created_at", { ascending: false }),
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }),
    supabase.from("chat_messages").select("*").order("created_at", { ascending: true }),
    supabase.from("profiles").select("id, full_name, email"),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("is_premium", true),
  ]);

  const stats = {
    users: userCount || 0,
    premium: premiumCount || 0,
    events: (events || []).length,
    messages: (contactMessages || []).length,
  };

  return (
    <AdminClient
      adminId={user.id}
      stats={stats}
      initialResources={resources || []}
      initialBlogs={blogs || []}
      initialEvents={events || []}
      initialFaqs={faqs || []}
      initialIndicators={indicators || []}
      initialTemplates={templates || []}
      initialNews={news || []}
      initialContact={contactMessages || []}
      initialChat={chatMessages || []}
      profiles={profiles || []}
    />
  );
}
