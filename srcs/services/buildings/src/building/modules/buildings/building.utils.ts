import { randomUUID } from "node:crypto";

import type {
    CreateBuildingBody,
} from "./building.types.js";


import type {
    UpdateBuildingBody,
} from "./building.types.js";

export function generateBuildingCode(city: string): string {
    const prefix = city
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z]/g, "")
        .toUpperCase()
        .slice(0, 3)
        .padEnd(3, "X");

    return `SL-${prefix}-${randomUUID()
        .slice(0, 8)
        .toUpperCase()}`;
}

export function validateBuildingData(
    data: CreateBuildingBody,
): string | null {
    const floorNumbers = data.floors.map(
        (floor) => floor.floor_number,
    );

    // Ground floor must exist

    if (!floorNumbers.includes(0)) {
        return "Ground floor is required";
    }

    // No duplicated floor numbers

    if (new Set(floorNumbers).size !== floorNumbers.length) {
        return "Duplicated floor numbers";
    }

    const apartments = data.floors.flatMap(
        (floor) => floor.apartments,
    );

    // At least one apartment

    if (apartments.length === 0) {
        return "At least one apartment is required";
    }

    // No empty apartment numbers

    if (apartments.some((number) => !number.trim())) {
        return "Apartment numbers cannot be empty";
    }

    // No duplicated apartment numbers across the building

    const normalized = apartments.map(
        (number) => number.trim().toLowerCase(),
    );

    if (new Set(normalized).size !== normalized.length) {
        return "Duplicated apartment numbers";
    }

    // GPS coordinates must be provided together

    if (
        (data.latitude === undefined) !==
        (data.longitude === undefined)
    ) {
        return "Latitude and longitude must be provided together";
    }

    if (
        data.monthly_fee < 0 ||
        !Number.isFinite(data.monthly_fee)
    ) {
        return "Invalid monthly fee";
    }

    return null;
}


export function validateUpdateBuildingData(
    data: UpdateBuildingBody,
): string | null {
    if (
        data.name !== undefined &&
        !data.name.trim()
    ) {
        return "Building name cannot be empty";
    }

    if (
        data.city !== undefined &&
        !data.city.trim()
    ) {
        return "City cannot be empty";
    }

    if (
        data.neighborhood !== undefined &&
        !data.neighborhood.trim()
    ) {
        return "Neighborhood cannot be empty";
    }

    if (
        data.street !== undefined &&
        !data.street.trim()
    ) {
        return "Street cannot be empty";
    }

    if (
        data.latitude !== undefined &&
        data.latitude !== null &&
        !Number.isFinite(data.latitude)
    ) {
        return "Invalid latitude";
    }

    if (
        data.longitude !== undefined &&
        data.longitude !== null &&
        !Number.isFinite(data.longitude)
    ) {
        return "Invalid longitude";
    }

    return null;
}
