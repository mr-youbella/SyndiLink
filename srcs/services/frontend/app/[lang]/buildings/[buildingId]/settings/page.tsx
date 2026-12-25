import { notFound } from "next/navigation";

import BuildingSettings from "@/components/buildings/building-settings/BuildingSettings";
import { cities } from "@/lib/explore/mock-buildings";
import { developmentUserId } from "@/lib/buildings/buildings";
import { getBuildingWorkspace } from "@/lib/buildings/workspace";
import { isLang } from "@/lib/langs/messages";

type SettingsPageProps = {
	params: Promise<{
		lang: string;
		buildingId: string;
	}>;
};

export default async function SettingsPage({ params }: SettingsPageProps) {
	const { lang, buildingId } = await params;

	if (!isLang(lang)) {
		notFound();
	}

	const { membership } = await getBuildingWorkspace(buildingId);

	if (!membership) {
		notFound();
	}

	const { building } = membership;
	const city = Object.entries(cities).find(([key]) => key === building.city)?.[1][lang] ?? building.city;

	return (
		<BuildingSettings
			key={building.id}
			lang={lang}
			buildingCode={building.id}
			viewer={{ id: developmentUserId, creatorBuilding: building.creatorRole }}
			building={{ createdByUserId: building.createdByUserId ?? building.creatorRole }}
			membership={membership}
			initialDetails={{
				name: building.name,
				description: building.description ?? "",
				city,
				neighborhood: building.district,
				streetAddress: building.streetAddress ?? "",
				buildingNumber: building.buildingNumber ?? "",
				postalCode: building.postalCode ?? "",
				latitude: building.latitude?.toString() ?? "",
				longitude: building.longitude?.toString() ?? "",
				cover: building.image ?? "",
			}}
		/>
	);
}
