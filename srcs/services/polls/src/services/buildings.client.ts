import { env } from "../config/env.js";

import type { PollRole } from "@prisma/client";

export type BuildingMember = {
    user_id: string;
    role: PollRole;
    status: "active" | "inactive";
};

type BuildingMembersResponse = {
    success: boolean;
    data: BuildingMember[];
};

async function requestBuildingMembers(
    buildingId: string,
    userId?: string,
): Promise<BuildingMember[]> {
    const url = new URL(
        `/internal/buildings/${buildingId}/members`,
        env.buildingsInternalUrl,
    );

    if (userId) {
        url.searchParams.set("userId", userId);
    }

    let response: Response;

    try {
        response = await fetch(url, {
            method: "GET",
            headers: {
                "x-internal-service-token": env.internalServiceToken,
            },
            signal: AbortSignal.timeout(5000),
        });
    } catch {
        throw new Error(
            "Buildings service is unavailable.",
        );
    }

    if (!response.ok) {
        throw new Error(
            `Buildings service returned HTTP ${response.status}.`,
        );
    }

    const result =
        await response.json() as BuildingMembersResponse;

    if (!result.success || !Array.isArray(result.data)) {
        throw new Error(
            "Invalid response from Buildings service.",
        );
    }

    return result.data;
}

export async function getActiveBuildingMembers(
    buildingId: string,
): Promise<BuildingMember[]> {
    return requestBuildingMembers(buildingId);
}

export async function getActiveBuildingMember(
    buildingId: string,
    userId: string,
): Promise<BuildingMember | null> {
    const members = await requestBuildingMembers(
        buildingId,
        userId,
    );

    return members[0] ?? null;
}
