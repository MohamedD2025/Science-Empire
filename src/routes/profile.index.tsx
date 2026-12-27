import { createFileRoute } from "@tanstack/react-router";
import { ProfileView } from "@/components/ProfileView";

export const Route = createFileRoute("/profile/")({
  head: () => ({
    meta: [
      { title: "بروفايلي | Science Empire" },
      {
        name: "description",
        content: "ملفك الشخصي في Science Empire: صورتك واسمك ونقاطك وإحصائياتك.",
      },
      { property: "og:title", content: "بروفايلي | Science Empire" },
      {
        property: "og:description",
        content: "الملف الشخصي للطالب ونقاطه وترتيبه في Science Empire.",
      },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => <ProfileView />,
});
