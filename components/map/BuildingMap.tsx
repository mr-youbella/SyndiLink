"use client";

import { useState } from "react";
import { LoaderCircle, MapPin } from "lucide-react";

type BuildingMapProps = {
	latitude?: number;
	longitude?: number;
	mapUnavailable: string;
	loadingMsg: string;
	showMapMsg: string;
	mapLocationDisclaimer: string;
};

export default function BuildingMap({ latitude, longitude, mapUnavailable, loadingMsg, showMapMsg, mapLocationDisclaimer }: BuildingMapProps) {
	const [loading, setLoading] = useState(true);
	const [showMap, setShowMap] = useState(false);

	if (latitude === undefined || longitude === undefined) {
		return (
			<div className="flex h-64 mt-4 items-center justify-center rounded-xl border border-[#7b8c81] bg-[#f7f8f4] sm:h-80">
				<p className="text-sm font-medium text-[#5b6961]">
					{mapUnavailable}
				</p>
			</div>
		);
	}

	const mapUrl = `https://www.google.com/maps?q=${latitude},${longitude}&z=18&t=k&output=embed`;

	return (
		<div className="relative mt-4 h-64 overflow-hidden rounded-xl border border-[#dce5dd] bg-[#f7f8f4] sm:h-80">
			{!showMap ? (
				<div className="flex h-full flex-col items-center justify-center gap-4 p-4">
					<MapPin
						aria-hidden="true"
						className="size-9 text-[#245f51]"
					/>

					<p className="text-center text-sm text-[#5b6961]">
						{mapLocationDisclaimer}
					</p>

					<button
						type="button"
						onClick={() => setShowMap(true)}
						className="min-h-11 rounded-xl bg-[#183d35] px-6 py-3 font-medium text-white transition-colors hover:bg-[#245f51] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245f51]"
					>
						{showMapMsg}
					</button>
				</div>
			) : (
				<>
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
						loading="eager"
						onLoad={() => setLoading(false)}
						referrerPolicy="strict-origin-when-cross-origin"
						className="h-full w-full border-0"
						allowFullScreen
					/>
				</>
			)}
		</div>
	);
}
