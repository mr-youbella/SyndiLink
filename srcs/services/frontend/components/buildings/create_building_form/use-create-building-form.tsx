"use client";

import {
	useEffect,
	useMemo,
	useRef,
	useState,
	type ChangeEvent,
	type SubmitEvent,
} from "react";
import { useRouter } from "next/navigation";
import { developmentUserId } from "@/lib/buildings/buildings";
import { messages } from "@/lib/langs/messages";
import { useLanguage } from "@/lib/langs/language-provider";
import {
	ground,
	initial,
	interpolate,
	type GpsStatus,
	type ImageError,
	type PluralForms,
	type Role,
	type SectionId,
	type SubmitStatus,
} from "./create-building-shared";

export default function useCreateBuildingForm() {
	const [submitting, setSubmitting] = useState(false);
	const router = useRouter();
	const { lang: locale } = useLanguage();
	const t = messages[locale].createBuilding;
	const direction: "ltr" | "rtl" = locale === "ar" ? "rtl" : "ltr";

	const [data, setData] = useState(initial);
	const [role, setRole] = useState<Role>("owner");
	const [floors, setFloors] = useState(ground);
	const [active, setActive] = useState<SectionId>("details");
	const [photo, setPhoto] = useState<File | null>(null);
	const [imageError, setImageError] = useState<ImageError | null>(null);
	const [gps, setGps] = useState<GpsStatus | null>(null);
	const [locating, setLocating] = useState(false);
	const [message, setMessage] = useState<SubmitStatus | null>(null);
	const [serverError, setServerError] = useState<string | null>(null);

	const fileRef = useRef<HTMLInputElement>(null);
	const dialog = useRef<HTMLDialogElement>(null);
	const nextId = useRef(1);
	const locationRequest = useRef(0);

	const url = useMemo(() => {
		if (!photo) return "";

		return URL.createObjectURL(photo);
	}, [photo]);

	useEffect(() => {
		return () => {
			if (url) {
				URL.revokeObjectURL(url);
			}
		};
	}, [url]);

	const numbers = new Intl.NumberFormat(locale, {
		useGrouping: false,
	});

	const plurals = new Intl.PluralRules(locale);

	const money = new Intl.NumberFormat(locale, {
		style: "currency",
		currency: "MAD",
		currencyDisplay: "code",
	});

	const formatCount = (forms: PluralForms, value: number) =>
		interpolate(forms[plurals.select(value)] ?? forms.other, {
			count: numbers.format(value),
		});

	const floorName = (index: number) =>
		index === 0
			? t.groundFloor
			: interpolate(t.floorName, {
				number: numbers.format(index),
			});

	const bind = (key: keyof typeof initial) => ({
		value: data[key],
		onChange: (
			event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
		) => {
			const value = event.currentTarget.value;

			setData((previous) => ({
				...previous,
				[key]: value,
			}));

			setMessage(null);
			setServerError(null);
		},
	});

	const count = floors.reduce((sum, floor) => sum + floor.units.length, 0);

	const apartmentCount = formatCount(t.apartmentCount, count);

	const fee = Number(data.fee);

	const hasFee = data.fee.trim() !== "" && Number.isFinite(fee) && fee >= 0;

	const total = hasFee ? money.format(fee * count) : "—";

	const address = [data.street, data.neighborhood, data.city]
		.map((value) => value.trim())
		.filter(Boolean)
		.join(locale === "ar" ? "، " : ", ");

	async function readResponse(response: Response) {
		const text = await response.text();

		let result;

		try {
			result = text ? JSON.parse(text) : {};
		} catch {
			throw new Error(
				`Réponse serveur invalide (${response.status}): ${text}`
			);
		}

		if (!response.ok) {
			throw new Error(result.message || `Erreur HTTP ${response.status}`);
		}

		return result;
	}
	async function uploadCover(file: File): Promise<string> {
		const API_URL = process.env.NEXT_PUBLIC_BUILDINGS_WS_ORIGIN;

		if (!API_URL) {
			throw new Error("BUILDINGS API URL is not configured");
		}

		const formData = new FormData();
		formData.append("file", file);

		const response = await fetch(
			`${API_URL}/api/buildings/upload-cover`,
			{
				method: "POST",
				headers: {
					"x-user-id": developmentUserId,
				},
				body: formData,
			}
		);

		const result = await readResponse(response);

		return result.data.url;
	}

	function updateUnits(id: number, units: string[]) {
		setMessage(null);

		setFloors((items) =>
			items.map((floor) =>
				floor.id === id
					? {
						...floor,
						units,
					}
					: floor,
			),
		);
	}

	function resize(index: number, units: string[], size: number) {
		const taken = new Set(
			floors
				.flatMap((floor) => floor.units)
				.map((unit) => unit.trim().toLowerCase()),
		);

		const result = units.slice(0, size);
		let cursor = 1;

		while (result.length < size) {
			const candidate = `${index || ""}${String(cursor++).padStart(
				2,
				"0",
			)}`;

			if (!taken.has(candidate)) {
				result.push(candidate);
			}
		}

		return result;
	}

	function chooseCover(event: ChangeEvent<HTMLInputElement>) {
		const file = event.currentTarget.files?.[0];

		event.currentTarget.value = "";

		if (!file) {
			return;
		}

		if (
			!["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
			file.size > 5 * 1024 * 1024
		) {
			setImageError("invalidImage");
			return;
		}

		setImageError(null);
		setPhoto(file);
	}

	function locate() {
		if (!navigator.geolocation) {
			setGps("gpsUnavailable");
			return;
		}

		const request = ++locationRequest.current;

		setLocating(true);
		setGps("gpsFinding");

		navigator.geolocation.getCurrentPosition(
			({ coords }) => {
				if (request !== locationRequest.current) {
					return;
				}

				setData((previous) => ({
					...previous,
					lat: coords.latitude.toFixed(6),
					lng: coords.longitude.toFixed(6),
				}));

				setLocating(false);
				setGps("gpsSuccess");
				setMessage(null);
			},
			() => {
				if (request !== locationRequest.current) {
					return;
				}

				setLocating(false);
				setGps("gpsError");
			},
			{
				timeout: 10_000,
			},
		);
	}

	async function submit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();

		if (submitting) return;

		setServerError(null);
		setMessage(null);
		const units = floors.flatMap((floor) =>
			floor.units.map((unit) => unit.trim().toLowerCase()),
		);

		if (
			![data.name, data.city, data.neighborhood, data.street]
				.every((value) => value.trim())
		) {
			setMessage("missingDetails");
			return;
		}

		if (
			!units.length ||
			units.some((unit) => !unit) ||
			new Set(units).size !== units.length
		) {
			setMessage("invalidApartments");
			return;
		}

		if (Boolean(data.lat) !== Boolean(data.lng)) {
			setMessage("incompleteGps");
			return;
		}

		if (
			!data.fee.trim() ||
			!Number.isFinite(Number(data.fee)) ||
			Number(data.fee) < 0
		) {
			setMessage("missingDetails");
			return;
		}

		setSubmitting(true);

		try {
			const API_URL = process.env.NEXT_PUBLIC_BUILDINGS_WS_ORIGIN;

			if (!API_URL) {
				throw new Error("BUILDINGS API URL is not configured");
			}
			let coverImageUrl: string | undefined;

			if (photo) {
				coverImageUrl = await uploadCover(photo);
			}

			const payload = {
				name: data.name.trim(),
				description: data.description.trim(),
				role,

				city: data.city.trim(),
				neighborhood: data.neighborhood.trim(),
				street: data.street.trim(),

				building_number: data.number.trim() || undefined,
				postal_code: data.postal.trim() || undefined,

				latitude: data.lat ? Number(data.lat) : undefined,
				longitude: data.lng ? Number(data.lng) : undefined,

				monthly_fee: Number(data.fee),
				cover_image_url: coverImageUrl,

				floors: floors.map((floor, index) => ({
					floor_number: index,
					apartments: floor.units.map((unit) => unit.trim()),
				})),
			};

			const response = await fetch(`${API_URL}/api/buildings/`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-user-id": developmentUserId,
				},
				body: JSON.stringify(payload),
			});
			const result: { data: { code: string } } = await readResponse(response);
			setMessage("validated");
			router.push(`/${locale}/buildings/${result.data.code}`);

		} catch (error) {
			console.error("Create building error:", error);

			const errorMessage =
				error instanceof Error
					? error.message
					: "An unexpected error occurred.";

			setServerError(errorMessage);
		} finally {
			setSubmitting(false);
		}
	}

	function removeFloor(id: number) {
		setFloors((items) => items.filter((item) => item.id !== id));

		setMessage(null);
	}

	function addFloor() {
		const id = nextId.current++;

		setFloors((previous) => [
			...previous,
			{
				id,
				units: resize(previous.length, [], 2),
			},
		]);

		setMessage(null);
	}

	function clearMessage() {
		setMessage(null);
	}

	function discard() {
		locationRequest.current += 1;
		nextId.current = 1;

		setData(initial);
		setRole("owner");
		setFloors(ground);
		setPhoto(null);
		setImageError(null);
		setGps(null);
		setLocating(false);
		setMessage(null);
		setActive("details");
		setServerError(null);

		dialog.current?.close();
	}

	return {
		locale,
		t,
		direction,
		data,
		role,
		floors,
		active,
		photo,
		url,
		imageError,
		gps,
		locating,
		message,
		fileRef,
		dialog,
		numbers,
		count,
		apartmentCount,
		hasFee,
		total,
		address,
		setRole,
		setActive,
		setPhoto,
		setImageError,
		bind,
		formatCount,
		floorName,
		updateUnits,
		resize,
		chooseCover,
		locate,
		submit,
		removeFloor,
		addFloor,
		clearMessage,
		discard,
		submitting,
		serverError,
	};
}
