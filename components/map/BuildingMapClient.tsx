"use client";

import { Lang } from "@/lib/langs/messages";
import dynamic from "next/dynamic";

type BuildingMapProps = {
	lang: Lang;
	latitude?: number;
	longitude?: number;
	name: string;
};

const BuildingMap = dynamic(
	() => import("./BuildingMap"),
	{
		ssr: false,
		loading: () => (
			<div className="mt-4 flex h-64 items-center justify-center rounded-xl bg-[#f7f8f4] text-sm text-[#5b6961] sm:h-80">
				Loading map...
			</div>
		),
	}
);

export default function BuildingMapClient(props: BuildingMapProps) {
	return <BuildingMap {...props} />;
}
