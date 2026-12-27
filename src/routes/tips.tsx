import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { AppHeader } from "@/components/AppHeader";
import { useSession } from "@/hooks/useSession";

export const Route = createFileRoute("/tips")({
  head: () => ({
    meta: [
      { title: "التريكات | Science Empire" },
      { name: "description", content: "مكتبة التريكات في Science Empire." },
      { property: "og:title", content: "التريكات | Science Empire" },
      { property: "og:description", content: "مكتبة التريكات في Science Empire." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TipsPage,
});

function TipsPage() {
  const { session, loading } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !session) navigate({ to: "/auth", replace: true });
  }, [loading, session, navigate]);

  if (loading || !session) {
    return (
      <div className="hero-surface flex min-h-screen items-center justify-center">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-primary" />
      </div>
    );
  }

  return (
    <div className="hero-surface min-h-screen">
      <AppHeader />
      <main dir="rtl" className="mx-auto max-w-5xl px-4 py-8 text-start sm:px-5">
        <h1 className="font-display text-3xl font-semibold">التريكات</h1>
        <p className="mt-6 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          لا توجد تريكات منشورة حاليًا.
        </p>
      </main>
    </div>
  );
}
