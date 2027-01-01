type BuildingMember = { user_id: string; role: "owner" | "syndic" | "resident"; status: "active" | "inactive" };
type MembersResponse = { success: boolean; data: BuildingMember[] };

const buildingsInternalUrl = process.env.BUILDINGS_INTERNAL_URL ?? "";
const internalServiceToken = process.env.INTERNAL_SERVICE_TOKEN ?? "";

if (!buildingsInternalUrl)
	throw new Error("BUILDINGS_INTERNAL_URL is required.");

new URL(buildingsInternalUrl);

if (!internalServiceToken)
	throw new Error("INTERNAL_SERVICE_TOKEN is required.");

export async function getActiveBuildingMember(buildingId: string, userId: string): Promise<BuildingMember | null> {
	const url = new URL(`/internal/buildings/${buildingId}/members`, buildingsInternalUrl);
	url.searchParams.set("userId", userId);

	const response = await fetch(url, {
		headers: { "x-internal-service-token": internalServiceToken },
		signal: AbortSignal.timeout(5000),
	});

	if (!response.ok)
		throw new Error(`Buildings service returned HTTP ${response.status}.`);

	const result = await response.json() as MembersResponse;

	if (!result.success || !Array.isArray(result.data) || result.data.some((member) => !member || typeof member.user_id !== "string" || !["owner", "syndic", "resident"].includes(member.role) || !["active", "inactive"].includes(member.status)))
		throw new Error("Invalid response from Buildings service.");

	return result.data.find((member) => member.user_id === userId && member.status === "active") ?? null;
}
