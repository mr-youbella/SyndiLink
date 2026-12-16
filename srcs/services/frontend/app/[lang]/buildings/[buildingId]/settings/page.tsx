import { notFound } from "next/navigation";

import BuildingSettings from "@/components/buildings/building-settings/BuildingSettings";
import {
	cities,
	mockBuildings,
} from "@/lib/explore/mock-buildings";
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

	const building = mockBuildings.find(({ id }) => id === buildingId);

	if (!building) {
		notFound();
	}

	return (
		<BuildingSettings
			key={building.id}
			lang={lang}
			buildingCode={building.id}
			viewer={{ id: building.id, creatorBuilding: building.creatorRole }}
			building={{ createdByUserId: building.creatorRole }}
			initialDetails={{
				name: building.name,
				description: building.description ?? "",
				city: cities[building.city][lang],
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
