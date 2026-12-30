import { developmentUserId } from "@/lib/buildings/buildings";

const API_URL = "";

export type UpdateBuildingPayload = {
	name?: string;
	description?: string;
	city?: string;
	neighborhood?: string;
	street?: string;
	building_number?: string;
	postal_code?: string;
	latitude?: number | null;
	longitude?: number | null;
	cover_image_url?: string | null;
};

export async function updateBuilding(
	buildingId: string,
	data: UpdateBuildingPayload,
) {
	const response = await fetch(
		`${API_URL}/api/buildings/${buildingId}`,
		{
			method: "PATCH",
			headers: {
				"Content-Type": "application/json",
				"x-user-id": developmentUserId,
			},
			credentials: "include",
			body: JSON.stringify(data),
		},
	);

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || "Failed to update building");
	}

	return result.data;
}

export async function uploadBuildingCover(file: File): Promise<string> {
	const formData = new FormData();
	formData.append("file", file);

	const response = await fetch(
		`${API_URL}/api/buildings/upload-cover`,
		{
			method: "POST",
			headers: {
				"x-user-id": developmentUserId,
			},
			credentials: "include",
			body: formData,
		},
	);

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || "Image upload failed");
	}

	return result.data.url;
}

export async function deleteBuilding(buildingId: string) {
    const response = await fetch(
        `${API_URL}/api/buildings/${buildingId}`,
        {
            method: "DELETE",
            headers: {
                "x-user-id": developmentUserId,
            },
            credentials: "include",
        },
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "Failed to delete building",
        );
    }

    return result.data;
}

export async function createBuildingJoinRequest(buildingId: string) {
    const response = await fetch(
        `${API_URL}/api/buildings/${encodeURIComponent(buildingId)}/requests`,
        {
            method: "POST",
            headers: {
                "x-user-id": developmentUserId,
            },
            credentials: "include",
        },
    );

    const result = await response.json().catch(() => null);

    return {
        ok: response.ok,
        status: response.status,
        message: result?.message ?? "An unexpected error occurred",
        data: result?.data,
    };
}

export async function leaveBuilding(buildingCode: string) {
    const response = await fetch(
        `${API_URL}/api/buildings/${encodeURIComponent(buildingCode)}/leave`,
        {
            method: "DELETE",
            headers: {
                "x-user-id": developmentUserId,
            },
            credentials: "include",
        },
    );

    const result = await response.json().catch(() => null);

    if (!response.ok || !result?.success) {
        throw new Error(
            result?.message || "Failed to leave building.",
        );
    }

    return result.data;
}

export async function removeBuildingMember(
    buildingId: string,
    userId: string,
) {
    const response = await fetch(
        `${API_URL}/api/buildings/${encodeURIComponent(buildingId)}/members/${encodeURIComponent(userId)}`,
        {
            method: "DELETE",
            headers: {
                "x-user-id": developmentUserId,
            },
            credentials: "include",
        },
    );

    const result = await response.json().catch(() => null);

    if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to remove resident");
    }

    return result.data;
}