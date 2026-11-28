"use client";

import { MapContainer, TileLayer, Marker, Popup, } from "react-leaflet";
import { divIcon, type LatLngExpression } from "leaflet";
import { Lang } from "@/lib/langs/messages";
import { messages } from "@/lib/langs/messages";

type BuildingMapProps = {
	lang: Lang;
	latitude?: number;
	longitude?: number;
	name: string;
};

const markerIcon = divIcon({
	className: "",
	html: `
   		<div style="
			width: 22px;
			height: 22px;
			background: #183d35;
			border: 3px solid white;
			border-radius: 50%;
			box-shadow: 2px #0005;
    	"></div>
  	`,
	iconSize: [22, 22],
	iconAnchor: [11, 11],
});

export default function BuildingMap({ latitude, longitude, name, lang }: BuildingMapProps) {
	const { buildingDetails } = messages[lang];
	if (latitude === undefined || longitude === undefined) {
		return (
			<div className="mt-4 flex h-64 items-center justify-center rounded-xl border border-dashed border-[#7b8c81] bg-[#f7f8f4] sm:h-80">
				<p className="text-sm text-[#5b6961]">
					{buildingDetails.mapUnavailable}
				</p>
			</div>
		);
	}
	const position: LatLngExpression = [
		latitude,
		longitude,
	];

	return (
		<div className="mt-4 overflow-hidden rounded-xl border border-[#7b8c81]">
			<MapContainer
				key={`${latitude}-${longitude}`}
				center={position}
				zoom={15}
				scrollWheelZoom={true}
				className="h-64 w-full sm:h-80"
			>
				<TileLayer
					url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
					attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
				/>

				<Marker position={position} icon={markerIcon}>
					<Popup>
						<strong>{name}</strong>
					</Popup>
				</Marker>
			</MapContainer>
		</div>
	);
}
