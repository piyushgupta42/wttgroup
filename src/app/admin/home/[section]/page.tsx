import { redirect } from "next/navigation";
import HomeAdminPage from "../components/HomeAdminPage";
import { HOME_SECTION_KEYS, type HomeSectionKey } from "../../../../types/home";

type Props = {
  params: Promise<{ section: string }>;
};

export default async function HomeSectionPage({ params }: Props) {
  const { section } = await params;
  if (!HOME_SECTION_KEYS.includes(section as HomeSectionKey)) {
    redirect("/admin/home");
  }
  return <HomeAdminPage key={section} initialSection={section as HomeSectionKey} />;
}
