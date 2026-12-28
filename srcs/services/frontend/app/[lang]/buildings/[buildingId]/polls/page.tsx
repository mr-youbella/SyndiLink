import { notFound } from "next/navigation";

import Polls from "@/components/polls/polls";
import { messages } from "@/lib/langs/messages";
import { getBuildingWorkspace } from "@/lib/buildings/workspace";

type PageProps = {
    params: Promise<{ lang: string; buildingId: string }>;
};

export default async function Page({ params }: PageProps) {
    const { lang, buildingId } = await params;

    const locale = lang === "fr" || lang === "ar" ? lang : "en";

    const { membership } = await getBuildingWorkspace(buildingId);

    if (!membership) {
        notFound();
    }

    return (
        <Polls
            buildingId={membership.building.uuid}
            role={membership.role}
            locale={locale}
            copy={messages[locale]}
        />
    );
}