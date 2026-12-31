import Image from "next/image";

export function BuildingLogo({ className = "" }: { className?: string }) {
	return <Image src="/images/syndilink-logo.svg" alt="" aria-hidden="true" width={50} height={50} className={`shrink-0 object-contain ${className}`} />;
}
