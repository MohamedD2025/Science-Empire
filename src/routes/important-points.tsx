import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AppHeader } from "@/components/AppHeader";
import {
  type LucideIcon,
  BookOpen,
  Calculator,
  CircleDot,
  Shapes,
  Sigma,
  ShieldCheck,
  Pencil,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { TeacherLogin } from "@/components/TeacherCodeForm";
import {
  getImportantPointsContent,
  teacherSaveImportantPoints,
} from "@/lib/important-points.functions";

export const Route = createFileRoute("/important-points")({
  head: () => ({
    meta: [
      { title: "أهم 50 نقطة في المنهج | Science Empire" },
      {
        name: "description",
        content: "مراجعة منظمة لأهم 50 نقطة في المنهج الدراسي.",
      },
    ],
  }),
  component: ImportantPointsPage,
});

type ImportantPointGroup = { title: string; points: string[] };
type ImportantPointSection = {
  title: string;
  unit?: string | undefined;
  intro?: string | undefined;
  icon?: LucideIcon | undefined;
  points?: string[] | undefined;
  groups?: ImportantPointGroup[] | undefined;
};

const sections: ImportantPointSection[] = [];

function ImportantPointsPage() {
  const [content, setContent] = useState<ImportantPointSection[]>(sections);
  const [token, setToken] = useState<string | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const getContent = useServerFn(getImportantPointsContent);
  const saveContent = useServerFn(teacherSaveImportantPoints);
  const { data: savedContent } = useQuery({
    queryKey: ["important-points-content"],
    queryFn: () => getContent(),
    staleTime: 30_000,
  });

  useEffect(() => {
    if (savedContent?.length) {
      setContent(
        savedContent.map((section, index) => {
          if (index === savedContent.length - 1 && sections.length === savedContent.length) {
            return { ...sections[sections.length - 1]! };
          }
          return {
            ...section,
            icon:
              sections.find((item) => item.title === section.title)?.icon ??
              sections[index]?.icon ??
              BookOpen,
          };
        }),
      );
    }
  }, [savedContent]);

  async function persist(next: ImportantPointSection[]): Promise<boolean> {
    if (!token) return false;
    setBusy(true);
    try {
      const clean = next.map(({ icon, ...section }) => section);
      await saveContent({ data: { token, content: clean } });
      setContent(next);
      toast.success("تم حفظ التعديل ونشره لكل الطلاب");
      return true;
    } catch (error) {
      console.error("[ImportantPoints] Save failed:", error);
      const message = error instanceof Error ? error.message : "";
      if (/unauthorized|forbidden|401|403/i.test(message)) {
        setToken(null);
        toast.error("انتهت صلاحية إشراف المدرس. سجّل الدخول مرة أخرى.");
      } else {
        toast.error(message ? `تعذّر الحفظ: ${message}` : "تعذّر حفظ التعديل. حاول مرة أخرى.");
      }
      return false;
    } finally {
      setBusy(false);
    }
  }

  function changePoint(
    sectionIndex: number,
    groupIndex: number,
    pointIndex: number,
    value: string,
    remove = false,
  ) {
    const next = content.map((section, index) => {
      if (index !== sectionIndex) return section;
      if (section.groups) {
        const groups = section.groups.map((group, gi) =>
          gi !== groupIndex
            ? group
            : {
                ...group,
                points: remove
                  ? group.points.filter((_, pi) => pi !== pointIndex)
                  : group.points.map((point, pi) => (pi === pointIndex ? value : point)),
              },
        );
        return { ...section, groups };
      }
      const points = section.points ?? [];
      return {
        ...section,
        points: remove
          ? points.filter((_, pi) => pi !== pointIndex)
          : points.map((point, pi) => (pi === pointIndex ? value : point)),
      };
    });
    return next;
  }

  let number = 0;
  return (
    <div className="hero-surface min-h-screen">
      <AppHeader />
      <main dir="rtl" className="mx-auto max-w-5xl px-4 py-8 text-start sm:px-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wide text-primary">
              SCIENCE EMPIRE · QUICK REVISION
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              أهم 50 نقطة في المنهج
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              مراجعة منظمة لأهم 50 نقطة في المنهج الدراسي.
            </p>
          </div>
          {token ? (
            <button
              onClick={() => {
                setToken(null);
                setEditing(null);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-primary/40 px-3 py-2 text-xs font-semibold text-primary"
            >
              <ShieldCheck className="h-4 w-4" /> خروج من وضع المدرس
            </button>
          ) : (
            <button
              onClick={() => setLoginOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              <ShieldCheck className="h-4 w-4" /> إشراف المدرس
            </button>
          )}
        </div>
        {!token && loginOpen && (
          <div className="mb-5">
            <TeacherLogin
              onOk={(value) => {
                setToken(value);
                setLoginOpen(false);
                toast.success("تم تفعيل وضع إشراف المدرس");
              }}
            />
          </div>
        )}
        {token && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs text-primary">
            <ShieldCheck className="h-4 w-4 shrink-0" /> وضع إشراف المدرس مفعّل. يمكنك تعديل أي نقطة
            أو حذفها، وسيتم نشر التغييرات للجميع بعد الحفظ.
          </div>
        )}
        <div className="mt-7 space-y-6">
          {content.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              لا توجد نقاط تعليمية منشورة حاليًا.
            </p>
          ) : content.map((section, sectionIndex) => {
            const Icon = section.icon ?? BookOpen;
            const groups = section.groups ?? [{ title: "", points: section.points ?? [] }];
            return (
              <section
                key={section.title}
                className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
              >
                <div className="flex items-center gap-3 border-b border-border bg-secondary/35 px-4 py-4 sm:px-5">
                  <div className="rounded-xl bg-primary/12 p-2.5 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-primary">{section.unit}</p>
                    <h2 className="font-display text-lg font-bold sm:text-xl">{section.title}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">{section.intro}</p>
                  </div>
                </div>
                <div className="space-y-5 p-3 sm:p-5">
                  {groups.map((group, groupIndex) => (
                    <div key={group.title || section.title}>
                      {group.title && (
                        <h3 className="mb-3 border-r-2 border-primary pr-3 text-sm font-bold text-foreground">
                          {group.title}
                        </h3>
                      )}
                      <div className="grid gap-2 sm:grid-cols-2">
                        {group.points.map((point: string, pointIndex: number) => {
                          number += 1;
                          const key = sectionIndex + ":" + groupIndex + ":" + pointIndex;
                          const isEditing = editing === key;
                          return (
                            <article
                              key={key}
                              className="flex items-start gap-3 rounded-xl border border-border/80 bg-background/65 p-3"
                            >
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold tabular-nums text-primary">
                                {number}
                              </span>
                              <div className="min-w-0 flex-1">
                                {isEditing ? (
                                  <textarea
                                    value={draft}
                                    onChange={(e) => setDraft(e.target.value)}
                                    rows={3}
                                    className="w-full resize-y rounded-lg border border-primary/40 bg-background p-2 text-sm leading-7 outline-none focus:border-primary"
                                  />
                                ) : (
                                  <p className="text-sm leading-7 text-foreground">{point}</p>
                                )}
                                {token && (
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {isEditing ? (
                                      <>
                                        <button
                                          disabled={busy || !draft.trim()}
                                          onClick={() => {
                                            const next = changePoint(
                                              sectionIndex,
                                              groupIndex,
                                              pointIndex,
                                              draft.trim(),
                                            );
                                            void persist(next).then((saved) => {
                                              if (saved) setEditing(null);
                                            });
                                          }}
                                          className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                                        >
                                          <Save className="h-3.5 w-3.5" /> حفظ
                                        </button>
                                        <button
                                          onClick={() => setEditing(null)}
                                          className="rounded-md border border-border px-3 py-1.5 text-xs"
                                        >
                                          إلغاء
                                        </button>
                                      </>
                                    ) : (
                                      <>
                                        <button
                                          onClick={() => {
                                            setEditing(key);
                                            setDraft(point);
                                          }}
                                          className="inline-flex items-center gap-1 rounded-md border border-primary/30 px-2.5 py-1.5 text-xs text-primary"
                                        >
                                          <Pencil className="h-3.5 w-3.5" /> تعديل
                                        </button>
                                        <button
                                          disabled={busy}
                                          onClick={() => {
                                            if (
                                              window.confirm(
                                                "هل تريد حذف هذه النقطة نهائيًا من الصفحة عند جميع الطلاب؟",
                                              )
                                            )
                                              void persist(
                                                changePoint(
                                                  sectionIndex,
                                                  groupIndex,
                                                  pointIndex,
                                                  "",
                                                  true,
                                                ),
                                              );
                                          }}
                                          className="inline-flex items-center gap-1 rounded-md border border-destructive/30 px-2.5 py-1.5 text-xs text-destructive disabled:opacity-50"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" /> حذف
                                        </button>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
        <p className="mt-6 text-center text-xs leading-6 text-muted-foreground">
          استخدم النقاط دي للمراجعة السريعة، وارجع لشرح الدرس وكتاب المدرسة عند الحاجة.
        </p>
      </main>
    </div>
  );
}
