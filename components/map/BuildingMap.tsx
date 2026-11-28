"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";

type BuildingMapProps = {
	latitude?: number;
	longitude?: number;
	mapUnavailable: string;
	loadingMsg: string;
};

export default function BuildingMap({ latitude, longitude, mapUnavailable, loadingMsg }: BuildingMapProps) {
	if (latitude === undefined || longitude === undefined) {
		return (
			<div className="flex h-64 mt-4 items-center justify-center rounded-xl border border-[#7b8c81] bg-[#f7f8f4] sm:h-80">
				<p className="text-sm font-medium text-[#5b6961]">
					{mapUnavailable}
				</p>
			</div>
		);
	}
	const [loading, setLoading] = useState(true);

	const mapUrl = `https://www.google.com/maps?q=${latitude},${longitude}&z=18&t=k&output=embed`;

	return (
		<div className="relative mt-4 h-64 overflow-hidden rounded-xl border border-[#dce5dd] bg-[#f7f8f4] sm:h-80">
			{loading && (
				<div
					role="status"
					className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#f7f8f4]"
				>
					<LoaderCircle
						aria-hidden="true"
						className="size-7 animate-spin text-[#245f51]"
					/>
					<p className="text-sm font-medium text-[#5b6961]">
						{loadingMsg}
					</p>
				</div>
			)}

			<iframe
				key={mapUrl}
				title="Building location"
				src={mapUrl}
				loading="lazy"
				onLoad={() => setLoading(false)}
				className="h-full w-full border-0"
				allowFullScreen
			/>
		</div>
	);
}
