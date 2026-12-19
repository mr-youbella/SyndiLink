'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { messages } from '@/lib/langs/messages';
import { useLanguage } from '@/lib/langs/language-provider';
import { ground, initial, interpolate, type GpsStatus, type ImageError, type PluralForms, type Role, type SectionId, type SubmitStatus } from './create-building-shared';

export default function useCreateBuildingForm() {
	const { lang: locale } = useLanguage();
	const t = messages[locale].createBuilding;
	const direction: 'ltr' | 'rtl' =
		locale === 'ar' ? 'rtl' : 'ltr';

	const [data, setData] = useState(initial);
	const [role, setRole] =
		useState<Role>('owner');
	const [floors, setFloors] =
		useState(ground);
	const [active, setActive] =
		useState<SectionId>('details');
	const [photo, setPhoto] =
		useState<File | null>(null);
	const [url, setUrl] = useState('');
	const [imageError, setImageError] =
		useState<ImageError | null>(null);
	const [gps, setGps] =
		useState<GpsStatus | null>(null);
	const [locating, setLocating] =
		useState(false);
	const [message, setMessage] =
		useState<SubmitStatus | null>(null);

	const fileRef =
		useRef<HTMLInputElement>(null);
	const dialog =
		useRef<HTMLDialogElement>(null);
	const nextId = useRef(1);
	const locationRequest = useRef(0);

	useEffect(() => {
		if (!photo) {
			setUrl('');
			return;
		}

		const preview =
			URL.createObjectURL(photo);

		setUrl(preview);

		return () => {
			URL.revokeObjectURL(preview);
		};
	}, [photo]);

	const numbers = new Intl.NumberFormat(
		locale,
		{
			useGrouping: false,
		},
	);

	const plurals =
		new Intl.PluralRules(locale);

	const money = new Intl.NumberFormat(
		locale,
		{
			style: 'currency',
			currency: 'MAD',
			currencyDisplay: 'code',
		},
	);

	const formatCount = (
		forms: PluralForms,
		value: number,
	) =>
		interpolate(
			forms[plurals.select(value)] ??
			forms.other,
			{
				count: numbers.format(value),
			},
		);

	const floorName = (index: number) =>
		index === 0
			? t.groundFloor
			: interpolate(t.floorName, {
				number: numbers.format(index),
			});

	const bind = (
		key: keyof typeof initial,
	) => ({
		value: data[key],
		onChange: (
			event: ChangeEvent<
				HTMLInputElement | HTMLTextAreaElement
			>,
		) => {
			const value =
				event.currentTarget.value;

			setData((previous) => ({
				...previous,
				[key]: value,
			}));

			setMessage(null);
		},
	});

	const count = floors.reduce(
		(sum, floor) =>
			sum + floor.units.length,
		0,
	);

	const apartmentCount = formatCount(
		t.apartmentCount,
		count,
	);

	const fee = Number(data.fee);

	const hasFee =
		data.fee.trim() !== '' &&
		Number.isFinite(fee) &&
		fee >= 0;

	const total = hasFee
		? money.format(fee * count)
		: '—';

	const address = [
		data.street,
		data.neighborhood,
		data.city,
	]
		.map((value) => value.trim())
		.filter(Boolean)
		.join(
			locale === 'ar' ? '، ' : ', ',
		);

	function updateUnits(
		id: number,
		units: string[],
	) {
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

	function resize(
		index: number,
		units: string[],
		size: number,
	) {
		const taken = new Set(
			floors
				.flatMap(
					(floor) => floor.units,
				)
				.map((unit) =>
					unit.trim().toLowerCase(),
				),
		);

		const result = units.slice(0, size);
		let cursor = 1;

		while (result.length < size) {
			const candidate = `${index || ''
				}${String(cursor++).padStart(
					2,
					'0',
				)}`;

			if (!taken.has(candidate)) {
				result.push(candidate);
			}
		}

		return result;
	}

	function chooseCover(
		event: ChangeEvent<HTMLInputElement>,
	) {
		const file =
			event.currentTarget.files?.[0];

		event.currentTarget.value = '';

		if (!file) {
			return;
		}

		if (
			![
				'image/jpeg',
				'image/png',
				'image/webp',
			].includes(file.type) ||
			file.size > 5 * 1024 * 1024
		) {
			setImageError('invalidImage');
			return;
		}

		setImageError(null);
		setPhoto(file);
	}

	function locate() {
		if (!navigator.geolocation) {
			setGps('gpsUnavailable');
			return;
		}

		const request =
			++locationRequest.current;

		setLocating(true);
		setGps('gpsFinding');

		navigator.geolocation.getCurrentPosition(
			({ coords }) => {
				if (
					request !==
					locationRequest.current
				) {
					return;
				}

				setData((previous) => ({
					...previous,
					lat: coords.latitude.toFixed(
						6,
					),
					lng: coords.longitude.toFixed(
						6,
					),
				}));

				setLocating(false);
				setGps('gpsSuccess');
				setMessage(null);
			},
			() => {
				if (
					request !==
					locationRequest.current
				) {
					return;
				}

				setLocating(false);
				setGps('gpsError');
			},
			{
				timeout: 10_000,
			},
		);
	}

	function submit(
		event: FormEvent<HTMLFormElement>,
	) {
		event.preventDefault();

		const units = floors.flatMap(
			(floor) =>
				floor.units.map((unit) =>
					unit.trim().toLowerCase(),
				),
		);

		if (
			![
				data.name,
				data.city,
				data.neighborhood,
				data.street,
			].every((value) => value.trim())
		) {
			setMessage('missingDetails');
			return;
		}

		if (
			!units.length ||
			units.some((unit) => !unit) ||
			new Set(units).size !==
			units.length
		) {
			setMessage('invalidApartments');
			return;
		}

		if (
			Boolean(data.lat) !==
			Boolean(data.lng)
		) {
			setMessage('incompleteGps');
			return;
		}

		setMessage('validated');
	}

	function removeFloor(id: number) {
		setFloors((items) =>
			items.filter(
				(item) => item.id !== id,
			),
		);

		setMessage(null);
	}

	function addFloor() {
		const id = nextId.current++;

		setFloors((previous) => [
			...previous,
			{
				id,
				units: resize(
					previous.length,
					[],
					2,
				),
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
		setRole('owner');
		setFloors(ground);
		setPhoto(null);
		setImageError(null);
		setGps(null);
		setLocating(false);
		setMessage(null);
		setActive('details');

		dialog.current?.close();
	}

	return {
		locale, t, direction, data, role, floors, active, photo, url, imageError, gps,
		locating, message, fileRef, dialog, numbers, count, apartmentCount, hasFee,
		total, address,
		setRole, setActive, setPhoto, setImageError, bind, formatCount, floorName,
		updateUnits, resize, chooseCover, locate, submit, removeFloor, addFloor,
		clearMessage, discard,
	};
}
