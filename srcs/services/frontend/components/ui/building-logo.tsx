import Image from "next/image";

export function BuildingLogo({ className }: { className: string }) {
	return <Image src="/images/syndilink-logo.svg" alt="" width={50} height={50} className={`object-contain ${className}`} />;
}
