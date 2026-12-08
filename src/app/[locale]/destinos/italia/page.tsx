import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import DestinationDetail from "@/components/landing/DestinationDetail";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "destinos" });
  return {
    title: t("italy.metaTitle"),
    description: t("italy.metaDescription"),
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <DestinationDetail locale={locale} code="IT" copyKey="italy" />;
}
