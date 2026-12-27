import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { EmailAuthForm } from "@/components/EmailAuthForm";
import { useSession } from "@/hooks/useSession";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "تسجيل الدخول | Science Empire للعلوم" },
      {
        name: "description",
        content:
          "سجّل الدخول أو أنشئ حسابك في Science Empire لمتابعة الاختبارات وتقدمك الدراسي.",
      },
      { property: "og:title", content: "Sign in to Science Empire" },
      {
        property: "og:description",
        content: "أنشئ حسابك وابدأ استخدام الاختبارات والمساعد الذكي ومجتمع الطلاب.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { session, loading } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && session) navigate({ to: "/", replace: true });
  }, [loading, session, navigate]);

  return <AuthScreen />;
}

export function AuthScreen() {
  return (
    <main className="hero-surface flex min-h-screen items-center justify-center px-5 py-14">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <img
            src="/science-empire.svg"
            alt="Science Empire logo"
            width={192}
            height={192}
            fetchPriority="high"
            decoding="async"
            className="mx-auto mb-4 h-20 w-auto"
          />
          <h1 className="text-3xl font-semibold">Science Empire</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            منصة تعليمية للصف الثالث الإعدادي خاصة بالمعلم القدير:{" "}
            <span className="gold-credit" style={{ fontSize: "1.45rem" }}>
              محمد سامي برسيم
            </span>
            . تحتوي المنصة على اختبارات ومساعد ذكي مدعوم بالذكاء الاصطناعي ومجتمع للطلاب وسجل
            لدرجاتهم ولائحة للمتصدرين من الطلاب.
            <br />
            للمزيد من المعلومات حول المنصة انتقل إلي صفحة{" "}
            <a href="/about" className="font-medium text-primary hover:underline">
              "عن المنصة"
            </a>{" "}
            أو اقرأ{" "}
            <a href="/privacy" className="font-medium text-primary hover:underline">
              "الأمان والخصوصية"
            </a>{" "}
            لمعرفة البيانات التي نطلبها وكيفية التعامل معها.
          </p>
        </div>

        <div className="panel p-6">
          <EmailAuthForm />
        </div>
      </div>
    </main>
  );
}
