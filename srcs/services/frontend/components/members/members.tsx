"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ReactQRCode } from "@lglab/react-qr-code";
import { messages } from "@/lib/langs/messages";
import { useRef } from "react";
import { developmentUserId } from "@/lib/buildings/buildings";
import { removeBuildingMember } from "@/lib/api/buildings";


import {
	ArrowDown,
	ArrowRightLeft,
	Building2,
	Check,
	ChevronDown,
	Copy,
	Download,
	Ellipsis,
	Eye,
	Search,
	Shield,
	Trash2,
	UserRound,
	UserRoundCog,
	Users,
	X,
} from "lucide-react";

type Tab = "members" | "requests" | "invitations";
// type TransferType = "owner" | "syndic";
type TransferType = "owner" | "syndic";


type Role = "Owner" | "Syndic" | "Resident";

type Member = {
	id: string;
	user_id: string;
	name: string;
	username: string;
	initials: string;
	avatar_url: string | null;
	role: Role;
	apartments: {
		id: string;
		number: string;
		floor_number: number;
	}[];
	joined: string;
	isYou?: boolean;
};

type JoinRequest = {
	id: string;
	user_id: string;
	name: string;
	username: string;
	initials: string;
	avatar_url: string | null;
	apartments: {
		id: string;
		number: string;
		floor_number: number;
	}[];
	requested: string;
};

type ApiJoinRequest = {
	id: string;
	user_id: string;
	name: string;
	username: string;
	avatar_url: string | null;
	status: "pending" | "accepted" | "rejected" | "cancelled";
	created_at: string;
	apartments: {
		id: string;
		number: string;
		floor_number: number;
	}[];
};

type ApiRoleTransfer = {
	id: string;
	building_id: string;
	requested_by_id: string;
	current_holder_id: string | null;
	new_holder_id: string;
	role: "owner" | "syndic";
	leave_building: boolean;
	status: "pending" | "accepted" | "rejected";
	created_at: string;
	reviewed_at: string | null;
};

type ApiMember = {
	id: string;
	user_id: string;
	name: string;
	username: string;
	avatar_url: string | null;
	role: "owner" | "syndic" | "resident";
	status: string;
	joined_at: string;
	apartments: {
		id: string;
		number: string;
		floor_number: number;
	}[];
};


function Avatar({
	initials,
	large = false,
}: {
	initials: string;
	large?: boolean;
}) {
	return (
		<div
			className={`grid shrink-0 place-items-center rounded-full bg-linear-to-br from-[#4d8764] to-[#18583d] font-medium text-white shadow-sm ${large ? "h-20 w-20 text-2xl" : "h-11 w-11 text-base"
				}`}
		>
			{initials}
		</div>
	);
}

function RolePill({ role, lang }: { role: Role; lang: "en" | "fr" | "ar" }) {
	const labels: Record<Role, string> = {
		Owner: messages[lang].members.filters.owner,
		Syndic: messages[lang].members.filters.syndic,
		Resident: messages[lang].members.filters.resident,
	};

	return (
		<span className="rounded-lg bg-[#eaf1eb] px-3 py-1.5 text-sm font-medium">
			{labels[role]}
		</span>
	);
}

function Tabs({
	active,
	onChange,
	requestCount,
	locale,
}: {
	active: Tab;
	onChange: (tab: Tab) => void;
	requestCount: number;
	locale: "en" | "fr" | "ar";
}) {
	const tabs: Array<{ id: Tab; label: string }> = [
		{
			id: "members",
			label: messages[locale].members.tabs.members,
		},
		{
			id: "requests",
			label: messages[locale].members.tabs.requests,
		},
		{
			id: "invitations",
			label: messages[locale].members.tabs.invitations,
		},
	];

	return (
		<div
			className="flex flex-wrap gap-2"
			role="tablist"
			aria-label="Member views"
		>
			{tabs.map((tab) => (
				<button
					key={tab.id}
					type="button"
					role="tab"
					aria-selected={active === tab.id}
					onClick={() => onChange(tab.id)}
					className={`flex h-11 items-center gap-3 rounded-xl border px-6 text-sm font-medium transition ${active === tab.id
						? "border-[#286344] bg-[#286344] text-white shadow-sm"
						: "border-[#dedfdd] bg-white text-[#484b48] hover:border-[#8eaa98]"
						}`}
				>
					{tab.label}

					{tab.id === "requests" && requestCount > 0 && (
						<span
							className={`rounded-full px-2 py-0.5 text-xs ${active === tab.id
								? "bg-white/90 text-[#24583d]"
								: "bg-[#deebdf] text-[#24583d]"
								}`}
						>
							{requestCount}
						</span>
					)}
				</button>
			))}
		</div>
	);
}

function MemberDetails({
	member,
	onClose,
	lang,
}: {
	member: Member;
	onClose: () => void;
	// onTransfer: () => void;
	lang: "en" | "fr" | "ar";
}) {
	return (
		<div className="fixed inset-0 z-40 bg-black/35" onMouseDown={onClose}>
			<aside
				className="absolute inset-y-0 right-0 w-full max-w-130 overflow-y-auto border-l border-[#86a493] bg-white p-7 shadow-2xl"
				onMouseDown={(event) => event.stopPropagation()}
				aria-label={messages[lang].members.details.title}
			>
				<div className="flex items-center justify-between">
					<h2 className="text-2xl font-bold">
						{messages[lang].members.details.title}
					</h2>

					<button
						type="button"
						onClick={onClose}
						className="grid h-11 w-11 place-items-center rounded-xl border-2 border-[#285d42] hover:bg-[#f2f7f3]"
						aria-label={messages[lang].members.details.close}
					>
						<X className="h-5 w-5" />
					</button>
				</div>

				<div className="mt-8 flex items-center gap-5">
					<Avatar initials={member.initials} large />

					<div>
						<h3 className="text-2xl font-bold">{member.name}</h3>
						<p className="text-[#5d625f]">{member.username}</p>

						<div className="mt-2">
							<RolePill role={member.role} lang={lang} />
						</div>
					</div>
				</div>

				<section className="mt-7 border-t border-[#d8dbd9] pt-5">
					<h3 className="text-xl font-bold">
						{messages[lang].members.details.membership}
					</h3>

					<dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-2 text-sm">
						<dt className="text-[#606560]">
							{messages[lang].members.details.status}
						</dt>

						<dd>
							<span className="rounded-md bg-[#dceedd] px-2 py-1 font-medium text-[#25613e]">
								{messages[lang].members.badges.active}
							</span>
						</dd>

						<dt className="text-[#606560]">
							{messages[lang].members.details.joined}
						</dt>
						<dd>{member.joined}</dd>

						<dt className="text-[#606560]">
							{messages[lang].members.details.building}
						</dt>
						<dd>مبنى سكني</dd>

						<dt className="text-[#606560]">
							{messages[lang].members.details.buildingCode}
						</dt>
						<dd>SL-KHO-001</dd>
					</dl>
				</section>

				<section className="mt-7 border-t border-[#d8dbd9] pt-5">
					<h3 className="text-xl font-bold">
						{messages[lang].members.details.assignedApartments}
					</h3>

					<p className="mt-1 text-sm text-[#666b67]">
						{messages[lang].members.details.apartmentsHint}
					</p>

					<div className="mt-3 overflow-hidden rounded-xl border border-[#dedfdd]">
						{member.apartments.length > 0 ? (
							member.apartments.map((apartment) => (
								<div
									key={apartment.id}
									className="flex justify-between border-b border-[#dedfdd] px-4 py-3 text-sm last:border-0"
								>
									<b>
										{messages[lang].members.details.apartment}{" "}
										{apartment.number}
									</b>

									<span className="text-[#666b67]">
										{apartment.floor_number === 0
											? messages[lang].members.details.groundFloor
											: `Floor ${apartment.floor_number}`}
									</span>
								</div>
							))
						) : (
							<div className="px-4 py-3 text-sm">—</div>
						)}
					</div>

					<button
						type="button"
						className="mt-4 flex w-full items-center justify-center gap-3 rounded-xl border border-[#356c50] py-3 font-medium text-[#285b42] hover:bg-[#f1f7f3]"
					>
						<Building2 className="h-5 w-5" />
						{messages[lang].members.details.manageApartments}
					</button>
				</section>
			</aside>
		</div>
	);
}

function TransferModal({
	member,
	currentHolder,
	onClose,
	onConfirm,
	lang,
	type,
	loading,
}: {
	member: Member;
	currentHolder: Member | null;
	onClose: () => void;
	onConfirm: (leaveBuilding: boolean) => void;
	lang: "en" | "fr" | "ar";
	type: TransferType;
	loading: boolean;
}) {
	const [leaveBuilding, setLeaveBuilding] = useState(false);

	const roleLabel = {
		Owner: messages[lang].members.filters.owner,
		Syndic: messages[lang].members.filters.syndic,
		Resident: messages[lang].members.filters.resident,
	};

	const targetRole = type === "syndic" ? "Syndic" : "Owner";

	return (
		<div
			className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
			onMouseDown={onClose}
		>
			<div
				className="w-full max-w-162.5 max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-7 shadow-2xl"
				onMouseDown={(event) => event.stopPropagation()}
				role="dialog"
				aria-modal="true"
				aria-labelledby="transfer-title"
			>
				<h2 id="transfer-title" className="text-2xl font-bold">
					{messages[lang].members.transfer.title}
				</h2>

				<p className="mt-1 text-[#626662]">
					{messages[lang].members.transfer.description}
				</p>

				{/* Current Holder */}
				{/* Current Holder */}
				<p className="mt-6 text-sm font-medium">
					{messages[lang].members.transfer.currentHolder}
				</p>

				{currentHolder ? (
					<div className="mt-2 flex items-center gap-3 rounded-xl border border-[#dfe1df] p-3">
						<Avatar initials={currentHolder.initials} />

						<div className="min-w-0 flex-1">
							<b>{currentHolder.name}</b>
							<p className="text-sm text-[#626662]">
								{currentHolder.username}
							</p>
						</div>

						<span className="rounded-lg bg-[#f0f0f0] px-3 py-2 text-sm">
							{roleLabel[currentHolder.role]} → {roleLabel.Resident}
						</span>
					</div>
				) : (
					<div className="mt-2 rounded-xl border border-dashed border-[#dfe1df] p-4 text-sm text-[#626662]">
						No current role holder found.
					</div>
				)}

				{/* Arrow */}
				<div className="my-4 flex items-center gap-4 text-[#5f655f]">
					<span className="h-px flex-1 bg-[#e2e3e2]" />
					<ArrowDown className="h-5 w-5" />
					<span className="h-px flex-1 bg-[#e2e3e2]" />
				</div>

				{/* New Holder */}
				<p className="text-sm font-medium">
					{messages[lang].members.transfer.newHolder}
				</p>

				<div className="mt-2 flex items-center gap-3 rounded-xl border border-[#dfe1df] p-3">
					<Avatar initials={member.initials} />

					<div className="min-w-0 flex-1">
						<b>{member.name}</b>

						<p className="text-sm text-[#626662]">
							{member.username}
						</p>
					</div>

					<span className="rounded-lg bg-[#f0f0f0] px-3 py-2 text-sm">
						{roleLabel.Resident} → {roleLabel[targetRole]}
					</span>
				</div>

				{/* Acceptance Notice */}
				<div className="mt-6 rounded-xl bg-[#e7f1e7] p-4 text-sm leading-6">
					{member.name.split(" ")[0]}{" "}
					{messages[lang].members.transfer.acceptanceNotice}
				</div>

				{/* Leave Building */}
				<label className="mt-5 flex cursor-pointer items-start gap-3">
					<input
						type="checkbox"
						checked={leaveBuilding}
						onChange={(event) =>
							setLeaveBuilding(event.target.checked)
						}
						className="mt-1 h-5 w-5 accent-[#276344]"
					/>

					<span>
						<b className="text-sm">
							{messages[lang].members.transfer.leaveBuilding}
						</b>

						<span className="block text-xs text-[#666b67]">
							{messages[lang].members.transfer.leaveHint}
						</span>
					</span>
				</label>

				{/* Actions */}
				<div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#e1e2e1] pt-4 sm:flex-row sm:justify-end">
					<button
						type="button"
						onClick={onClose}
						disabled={loading}
						className="rounded-xl border-2 border-[#2d6949] px-7 py-3 font-semibold"
					>
						{messages[lang].members.transfer.cancel}
					</button>

					<button
						type="button"
						onClick={() => onConfirm(leaveBuilding)}
						disabled={loading}
						className="rounded-xl bg-[#286344] px-7 py-3 font-semibold text-white hover:bg-[#1d5037] disabled:opacity-50"
					>
						{loading ? "Processing..." : "Confirm"}
					</button>
				</div>
			</div>
		</div>
	);
}

function QrCode({
	value,
	qrRef,
}: {
	value: string;
	qrRef: React.RefObject<HTMLDivElement | null>;
}) {
	return (
		<div
			ref={qrRef}
			className="rounded-xl bg-white p-3 shadow-[0_0_0_1px_#e2e2e2]"
		>
			<ReactQRCode value={value} size={260} marginSize={4} level="H" />
		</div>
	);
}

export default function Members() {
	const { lang, buildingId } = useParams<{
		lang: string;
		buildingId: string;
	}>();

	const locale = lang as "en" | "fr" | "ar";
	const t = messages[locale].members;

	const [members, setMembers] = useState<Member[]>([]);
	const stats = [
		{
			label: t.stats.owner,
			value: members.filter((m) => m.role === "Owner").length,
			icon: UserRound,
		},
		{
			label: t.stats.syndic,
			value: members.filter((m) => m.role === "Syndic").length,
			icon: Shield,
		},
		{
			label: t.stats.residents,
			value: members.filter((m) => m.role === "Resident").length,
			icon: Users,
		},
	];
	const [loadingMembers, setLoadingMembers] = useState(true);
	const [membersError, setMembersError] = useState<string | null>(null);
	const router = useRouter();

	const [tab, setTab] = useState<Tab>("members");
	const [query, setQuery] = useState("");
	const [role, setRole] = useState("All roles");
	const [menuFor, setMenuFor] = useState<string | null>(null);
	const [selected, setSelected] = useState<Member | null>(null);
	const [transferType, setTransferType] =
		useState<TransferType | null>(null);

	const [transferTarget, setTransferTarget] =
		useState<Member | null>(null);

	const currentHolder = transferType
		? members.find((m) =>
			m.role === (transferType === "syndic" ? "Syndic" : "Owner")
		) ?? null
		: null;
	// const [transferType, setTransferType] = useState<"owner" | "syndic" | null>(
	// 	null,
	// );
	// const [transferTarget, setTransferTarget] = useState<Member | null>(null);
	const [pendingRequests, setPendingRequests] = useState<JoinRequest[]>([]);
	const [roleTransfers, setRoleTransfers] = useState<ApiRoleTransfer[]>([]);
	const [loadingTransfers, setLoadingTransfers] = useState(false);
	const [transfersError, setTransfersError] = useState<string | null>(null);
	const [processingTransferId, setProcessingTransferId] = useState<string | null>(null);
	const [loadingRequests, setLoadingRequests] = useState(true);
	const [requestsError, setRequestsError] = useState<string | null>(null);
	const [processingRequestId, setProcessingRequestId] = useState<string | null>(null);
	const [copied, setCopied] = useState(false);

	const filteredMembers = members.filter((member) => {
		const matchesQuery = `${member.name} ${member.username}`
			.toLowerCase()
			.includes(query.toLowerCase());

		const matchesRole = role === "All roles" || member.role === role;

		return matchesQuery && matchesRole;
	});

	const invitationLink =
		typeof window !== "undefined"
			? `${window.location.origin}/${lang}/buildings/${buildingId}`
			: "";

	const copyInvite = async () => {
		if (!invitationLink) return;

		try {
			await navigator.clipboard.writeText(invitationLink);
			setCopied(true);

			window.setTimeout(() => {
				setCopied(false);
			}, 1600);
		} catch (error) {
			console.error("Failed to copy invitation link:", error);
		}
	};
	const handleConfirmTransfer = async () => {
		if (!transferTarget || !transferType) return;

		await handleChangeRole(transferTarget, transferType);
	};
	const handleOpenTransfer = (
		member: Member,
		type: TransferType,
	) => {
		if (member.role !== "Resident") return;

		if (type === "syndic" && myRole !== "Owner") return;

		if (type === "owner" && !isManager) return;

		setTransferType(type);
		setTransferTarget(member);
	};

	// const statLabels = [t.stats.owner, t.stats.syndic, t.stats.residents];


	const myRole = members.find((value) => value.isYou === true)?.role;
	const currentMember = members.find((member) => member.isYou);
	const isManager = myRole === "Owner" || myRole === "Syndic";
	// const currentHolder = transferType
	// 	? members.find((m) =>
	// 		m.role === (transferType === "syndic" ? "Syndic" : "Owner")
	// 	) ?? null
	// 	: null;
	const qrRef = useRef<HTMLDivElement>(null);

	const downloadQr = () => {
		const svg = qrRef.current?.querySelector("svg");
		if (!svg) return;

		const svgData = new XMLSerializer().serializeToString(svg);
		const svgBlob = new Blob([svgData], {
			type: "image/svg+xml;charset=utf-8",
		});

		const url = URL.createObjectURL(svgBlob);
		const img = new Image();

		img.onload = () => {
			const canvas = document.createElement("canvas");
			const size = 1024;

			canvas.width = size;
			canvas.height = size;

			const ctx = canvas.getContext("2d");
			if (!ctx) return;

			ctx.fillStyle = "#ffffff";
			ctx.fillRect(0, 0, size, size);

			ctx.drawImage(img, 0, 0, size, size);

			const pngUrl = canvas.toDataURL("image/png");

			const link = document.createElement("a");
			link.href = pngUrl;
			link.download = "SyndiLink-QR.png";
			link.click();

			URL.revokeObjectURL(url);
		};

		img.onerror = () => URL.revokeObjectURL(url);
		img.src = url;
	};

	const API_URL = process.env.NEXT_PUBLIC_BUILDINGS_WS_ORIGIN;

	//ajouuuuuuuuuuuuuuuuuuuuuuuuut
	const [changingRole, setChangingRole] = useState(false);

	const handleChangeRole = async (
		member: Member,
		newRole: "owner" | "syndic",
	) => {
		if (changingRole) return;

		try {
			setChangingRole(true);
			setMembersError(null);

			const response = await fetch(
				`${API_URL}/api/buildings/${encodeURIComponent(buildingId)}/members/${encodeURIComponent(member.id)}/role`,
				{
					method: "PATCH",
					headers: {
						"Content-Type": "application/json",
						"x-user-id": developmentUserId,
					},
					credentials: "include",
					body: JSON.stringify({
						role: newRole,
					}),
				},
			);

			const result = await response.json();

			if (!response.ok || !result.success) {
				throw new Error(result.message || "Failed to update member role.");
			}

			// Actualiser les membres
			const refreshResponse = await fetch(
				`${API_URL}/api/buildings/${encodeURIComponent(buildingId)}/members`,
				{
					headers: {
						"x-user-id": developmentUserId,
					},
					credentials: "include",
				},
			);

			const refreshResult = await refreshResponse.json();

			if (!refreshResponse.ok || !refreshResult.success) {
				throw new Error("Failed to refresh members.");
			}

			setMembers(
				refreshResult.data.map((item: ApiMember) =>
					mapMember(item, developmentUserId, locale),
				),
			);

			setTransferTarget(null);
			setTransferType(null);
			setMenuFor(null);

		} catch (error) {
			console.error("Failed to create role transfer:", error);

			setMembersError(
				error instanceof Error
					? error.message
					: "Something went wrong.",
			);
		} finally {
			setChangingRole(false);
		}
	};

	const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);

	const handleRemoveResident = async (member: Member) => {
		if (member.role !== "Resident" || !isManager) return;

		const confirmed = window.confirm(
			`Are you sure you want to remove ${member.name} from this building?`
		);

		if (!confirmed) return;

		try {
			setRemovingMemberId(member.id);
			setMembersError(null);

			await removeBuildingMember(buildingId, member.user_id);

			setMembers((previous) =>
				previous.filter((item) => item.id !== member.id)
			);

			setMenuFor(null);
			setSelected(null);
		} catch (error) {
			setMembersError(
				error instanceof Error
					? error.message
					: "Failed to remove resident."
			);
		} finally {
			setRemovingMemberId(null);
		}
	};


	const handleReviewRequest = async (
		requestId: string,
		action: "approve" | "reject",
	) => {
		try {
			setProcessingRequestId(requestId);
			setRequestsError(null);

			const response = await fetch(
				`${API_URL}/api/buildings/${encodeURIComponent(buildingId)}/requests/${requestId}/${action}`,
				{
					method: "PATCH",
					headers: {
						"x-user-id": developmentUserId,
					},
					credentials: "include",
				},
			);

			const result = await response.json();

			if (!response.ok || !result.success) {
				throw new Error(
					result.message || `Failed to ${action} request`,
				);
			}

			// Actualiser les demandes depuis le backend
			const refreshResponse = await fetch(
				`${API_URL}/api/buildings/${encodeURIComponent(buildingId)}/requests`,
				{
					headers: {
						"x-user-id": developmentUserId,
					},
					credentials: "include",
				},
			);

			const refreshResult = await refreshResponse.json();

			if (!refreshResponse.ok || !refreshResult.success) {
				throw new Error(
					refreshResult.message || "Failed to refresh requests",
				);
			}

			const data: ApiJoinRequest[] = refreshResult.data;

			const mappedRequests: JoinRequest[] = data.map((request) => {
				const name = request.name || "Unknown applicant";

				return {
					id: request.id,
					user_id: request.user_id,
					name,
					username: request.username
						? `@${request.username.replace(/^@/, "")}`
						: "",
					initials: name
						.split(" ")
						.filter(Boolean)
						.map((part) => part[0])
						.join("")
						.slice(0, 2)
						.toUpperCase(),
					avatar_url: request.avatar_url,
					apartments: request.apartments,
					requested: new Date(request.created_at).toLocaleString(locale),
				};
			});

			setPendingRequests(mappedRequests);

			// Après approbation, actualiser également les membres
			if (action === "approve") {
				window.location.reload();
			}
		} catch (error) {
			console.error(`Failed to ${action} request:`, error);

			setRequestsError(
				error instanceof Error
					? error.message
					: "Something went wrong",
			);
		} finally {
			setProcessingRequestId(null);
		}
	};

	function mapMember(
		member: ApiMember, currentUserId: string, locale: string,
	): Member {
		const name = member.name || "Unknown member";

		const roleMap: Record<ApiMember["role"], Role> = {
			owner: "Owner",
			syndic: "Syndic",
			resident: "Resident",
		};

		return {
			id: member.id,
			user_id: member.user_id,
			name,
			username: member.username
				? `@${member.username.replace(/^@/, "")}`
				: "",
			initials: name
				.split(" ")
				.filter(Boolean)
				.map((part) => part[0])
				.join("")
				.slice(0, 2)
				.toUpperCase(),
			avatar_url: member.avatar_url,
			role: roleMap[member.role],
			apartments: member.apartments,
			joined: new Date(member.joined_at).toLocaleDateString(locale),
			isYou: member.user_id === currentUserId,
		};
	}
	const fetchRoleTransfers = async () => {
		try {
			setLoadingTransfers(true);
			setTransfersError(null);

			const response = await fetch(
				`${API_URL}/api/buildings/${encodeURIComponent(buildingId)}/role-transfers`,
				{
					headers: {
						"x-user-id": developmentUserId,
					},
					credentials: "include",
				},
			);

			const result = await response.json();

			if (!response.ok || !result.success) {
				throw new Error(
					result.message || "Failed to fetch role transfer requests.",
				);
			}

			setRoleTransfers(result.data);
		} catch (error) {
			console.error("Failed to fetch role transfers:", error);

			setTransfersError(
				error instanceof Error
					? error.message
					: "Unable to load role transfer requests.",
			);
		} finally {
			setLoadingTransfers(false);
		}
	};
	const handleReviewTransfer = async (
		requestId: string,
		action: "accept" | "reject",
	) => {
		if (processingTransferId) return;

		try {
			setProcessingTransferId(requestId);
			setTransfersError(null);

			const response = await fetch(
				`${API_URL}/api/buildings/${encodeURIComponent(buildingId)}/role-transfers/${encodeURIComponent(requestId)}/${action}`,
				{
					method: "PATCH",
					headers: {
						"x-user-id": developmentUserId,
					},
					credentials: "include",
				},
			);

			const result = await response.json();

			if (!response.ok || !result.success) {
				throw new Error(
					result.message || `Failed to ${action} transfer request.`,
				);
			}

			// Recharger les demandes.
			await fetchRoleTransfers();

			// Si le résident accepte, recharger également les membres.
			if (action === "accept") {
				const refreshResponse = await fetch(
					`${API_URL}/api/buildings/${encodeURIComponent(buildingId)}/members`,
					{
						headers: {
							"x-user-id": developmentUserId,
						},
						credentials: "include",
					},
				);

				const refreshResult = await refreshResponse.json();

				if (!refreshResponse.ok || !refreshResult.success) {
					throw new Error(
						refreshResult.message || "Failed to refresh members.",
					);
				}

				const updatedMembers: ApiMember[] = refreshResult.data;

				setMembers(
					updatedMembers.map((item) =>
						mapMember(item, developmentUserId, locale),
					),
				);
			}
		} catch (error) {
			console.error(`Failed to ${action} role transfer:`, error);

			setTransfersError(
				error instanceof Error
					? error.message
					: "Something went wrong.",
			);
		} finally {
			setProcessingTransferId(null);
		}
	};
	useEffect(() => {
		fetchRoleTransfers();
	}, [buildingId, developmentUserId]);
	useEffect(() => {
		async function fetchMembers() {
			try {
				setLoadingMembers(true);
				setMembersError(null);

				const response = await fetch(
					`${API_URL}/api/buildings/${buildingId}/members`,
					{
						headers: {
							// Utiliser le même mécanisme d'authentification
							// que dans tes autres appels API.
							"x-user-id": developmentUserId,
						},
						credentials: "include",
					},
				);

				const result = await response.json();

				if (!response.ok) {
					throw new Error(
						result.message || "Failed to fetch members",
					);
				}

				const data = result.data;

				const mappedMembers = data.map((member: ApiMember) =>
					mapMember(member, developmentUserId, locale)
				);

				setMembers(mappedMembers);
			} catch (error) {
				console.error(error);
				setMembersError("Unable to load members.");
			} finally {
				setLoadingMembers(false);
			}
		}

		fetchMembers();
	}, [buildingId, developmentUserId]);

	useEffect(() => {
		async function fetchJoinRequests() {
			try {
				setLoadingRequests(true);
				setRequestsError(null);

				const response = await fetch(
					`${API_URL}/api/buildings/${encodeURIComponent(buildingId)}/requests`,
					{
						headers: {
							"x-user-id": developmentUserId,
						},
						credentials: "include",
					},
				);

				const result = await response.json();

				if (!response.ok) {
					throw new Error(
						result.message || "Failed to fetch join requests",
					);
				}

				const data: ApiJoinRequest[] = result.data;

				const mappedRequests: JoinRequest[] = data.map((request) => {
					const name = request.name || "Unknown applicant";

					return {
						id: request.id,
						user_id: request.user_id,
						name,
						username: request.username
							? `@${request.username.replace(/^@/, "")}`
							: "",
						initials: name
							.split(" ")
							.filter(Boolean)
							.map((part) => part[0])
							.join("")
							.slice(0, 2)
							.toUpperCase(),
						avatar_url: request.avatar_url,
						apartments: request.apartments,
						requested: new Date(
							request.created_at,
						).toLocaleString(locale),
					};
				});

				setPendingRequests(mappedRequests);

			} catch (error) {
				console.error("Failed to fetch join requests:", error);
				setRequestsError(
					error instanceof Error
						? error.message
						: "Unable to load join requests.",
				);
			} finally {
				setLoadingRequests(false);
			}
		}

		fetchJoinRequests();
	}, [buildingId, locale]);

	return (
		<main className="min-h-screen bg-[#f6f9f6] text-[#101713]">
			<div className="mx-auto max-w-7xl">
				<h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>

				<p className="mt-2 text-[#5e645f]">{t.intro}</p>

				<section className="mt-8 grid gap-3 md:grid-cols-3">
					{stats.map((stat) => {
						const StatIcon = stat.icon;

						return (
							<div
								key={stat.label}
								className="flex min-h-20 items-center gap-5 rounded-2xl border border-[#e0e3e0] bg-white px-6 shadow-sm"
							>
								<StatIcon className="h-7 w-7" />

								<div>
									<p className="text-[#515652]">{stat.label}</p>
									<p className="text-3xl font-semibold">{stat.value}</p>
								</div>
							</div>
						);
					})}
				</section>

				<div className="mt-8">
					<Tabs
						active={tab}
						onChange={setTab}
						requestCount={pendingRequests.length}
						locale={locale}
					/>
				</div>

				{tab === "members" && (
					<section className="mt-5 overflow-visible rounded-2xl border border-[#e0e3e0] bg-white shadow-sm">
						<div className="flex flex-col gap-3 border-b border-[#e5e7e5] p-5 sm:flex-row">
							<label className="flex h-12 max-w-md flex-1 items-center gap-3 rounded-xl border border-[#d6d9d6] px-4 focus-within:border-[#397354]">
								<Search className="h-5 w-5" />

								<input
									value={query}
									onChange={(event) =>
										setQuery(event.target.value)
									}
									placeholder={t.searchPlaceholder}
									className="min-w-0 flex-1 bg-transparent text-sm outline-none"
								/>
							</label>

							<label className="relative">
								<select
									value={role}
									onChange={(event) =>
										setRole(event.target.value)
									}
									className="h-12 w-full appearance-none rounded-xl border border-[#d6d9d6] bg-white px-5 pr-12 text-sm outline-none sm:w-52"
								>
									<option value="All roles">
										{t.filters.allRoles}
									</option>
									<option value="Owner">
										{t.filters.owner}
									</option>
									<option value="Syndic">
										{t.filters.syndic}
									</option>
									<option value="Resident">
										{t.filters.resident}
									</option>
								</select>

								<ChevronDown className="pointer-events-none absolute right-4 top-3.5 h-5 w-5" />
							</label>
						</div>

						{loadingMembers && (
							<p className="p-8 text-center text-[#69706b]">
								Loading members...
							</p>
						)}

						{membersError && (
							<p className="p-8 text-center text-red-600">
								{membersError}
							</p>
						)}
						{!loadingMembers && !membersError && (
							<div className="w-full overflow-x-auto xl:overflow-visible">
								<table
									className={`w-full min-w-207.5 ${lang === "ar" ? "text-right" : "text-left"} text-sm`}
								>
									<thead className="border-b border-[#e3e5e3] bg-[#fbfcfb] text-[#464b47]">
										<tr>
											<th className="px-6 py-3 font-semibold">
												{t.table.member}
											</th>

											<th className="px-4 py-3 font-semibold">
												{t.table.role}
											</th>

											<th className="px-4 py-3 font-semibold">
												{t.table.apartments}
											</th>

											<th className="px-4 py-3 font-semibold">
												{t.table.joined}
											</th>

											<th
												className="w-20 px-4 py-3"
												aria-label={t.table.actions}
											/>
										</tr>
									</thead>

									<tbody>
										{filteredMembers.map((member) => (
											<tr
												key={member.id}
												className="border-b border-[#e7e8e7] last:border-0 hover:bg-[#fafcfa]"
											>
												<td className="px-6 py-3">
													<div className="flex items-center gap-3">
														<Avatar
															initials={
																member.initials
															}
														/>

														<div>
															<div className="font-semibold">
																{member.name}

																{member.isYou && (
																	<span className="ms-2 rounded-md bg-[#deebdf] px-2 py-1 text-xs font-medium text-[#286044]">
																		{
																			t.badges
																				.you
																		}
																	</span>
																)}
															</div>

															<div className="text-[#69706b] flex ms-auto">
																{member.username}
															</div>
														</div>
													</div>
												</td>

												<td className="px-4 py-3">
													<RolePill
														role={member.role}
														lang={locale}
													/>
												</td>

												<td className="px-4 py-3">
													<div className="flex gap-2">
														{member.apartments.length >
															0
															? member.apartments.map((apartment) => (
																<span key={apartment.id}>
																	{apartment.number}
																</span>
															))

															: "—"}
													</div>
												</td>

												<td className="px-4 py-3">
													{member.joined}
												</td>

												<td className="relative px-4 py-3">
													<button
														type="button"
														onClick={() =>
															setMenuFor(
																menuFor ===
																	member.user_id
																	? null
																	: member.user_id,
															)
														}
														className="grid h-10 w-12 place-items-center rounded-xl border border-[#dce0dc] hover:border-[#80a08c]"
														aria-label={`${t.table.actions} ${member.name}`}
													>
														<Ellipsis className="h-5 w-5" />
													</button>

													{menuFor ===
														member.user_id && (
															<div className="absolute inset-e-4 top-12 z-20 w-56 rounded-xl border border-[#e0e2e0] bg-white p-2 shadow-xl">
																{/* Visible pour tous les rôles */}
																<button
																	type="button"
																	onClick={() => {
																		setSelected(
																			member,
																		);
																		setMenuFor(
																			null,
																		);
																	}}
																	className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-[#f1f5f2]"
																>
																	<Eye className="h-5 w-5" />
																	{t.menu.viewDetails}
																</button>

																{/* Visible pour Owner et Syndic */}
																{isManager && (
																	<>
																		<button
																			type="button"
																			className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-[#f1f5f2]"
																			onClick={() => router.push(`/${lang}/buildings/${buildingId}/apartments`)}

																		>

																			<Building2 className="h-5 w-5" />
																			{
																				t.menu
																					.manageApartments
																			}
																		</button>
																		{myRole === "Owner" && member.role === "Resident" && (
																			<button
																				type="button"
																				disabled={changingRole}
																				className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-[#f1f5f2] disabled:opacity-50"
																				onClick={() => {
																					handleOpenTransfer(member, "syndic");
																					setMenuFor(null);
																				}}
																			>
																				<ArrowRightLeft className="h-5 w-5" />
																				{t.menu.replaceSyndic}
																			</button>
																		)}

																		{isManager && member.role === "Resident" && (
																			<button
																				type="button"
																				disabled={changingRole}
																				onClick={() => {
																					handleOpenTransfer(member, "owner");
																					setMenuFor(null);
																				}}
																				className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-[#f1f5f2] disabled:cursor-not-allowed disabled:opacity-50"
																			>
																				<UserRoundCog className="h-5 w-5" />
																				{t.menu.transferOwner}
																			</button>
																		)}

																		<div className="my-1 border-t border-[#e4e5e4]" />

																		{member.role === "Resident" && !member.isYou && (
																			<button
																				type="button"
																				disabled={removingMemberId === member.id}
																				onClick={() => handleRemoveResident(member)}
																				className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[#a8322d] hover:bg-red-50 disabled:opacity-50"
																			>
																				<Trash2 className="h-5 w-5" />
																				{removingMemberId === member.id
																					? "Removing..."
																					: t.menu.removeResident}
																			</button>
																		)}
																	</>
																)}
															</div>
														)}
												</td>
											</tr>
										))}
									</tbody>
								</table>

								{filteredMembers.length === 0 && (
									<p className="p-10 text-center text-[#69706b]">
										{t.table.noResults}
									</p>
								)}
							</div>
						)}
					</section>
				)}

				{tab === "requests" && (
					<section className="mt-5 rounded-2xl border border-[#e0e3e0] bg-white p-5 shadow-sm">
						<h2 className="text-2xl font-bold">
							Role transfer requests
						</h2>

						<p className="mt-1 text-[#626862]">
							Review requests to transfer building roles.
						</p>

						{loadingTransfers && (
							<p className="py-8 text-center text-[#687069]">
								Loading transfer requests...
							</p>
						)}

						{transfersError && (
							<p className="py-4 text-red-600">
								{transfersError}
							</p>
						)}

						{!loadingTransfers && !transfersError && (
							<div className="mt-5 space-y-3">
								{roleTransfers
									.filter((request) => request.status === "pending")
									.map((request) => {
										const requester = members.find(
											(member) =>
												member.id === request.requested_by_id,
										);

										const target = members.find(
											(member) =>
												member.id === request.new_holder_id,
										);

										const isTarget =
											currentMember?.id === request.new_holder_id;

										return (
											<div
												key={request.id}
												className="rounded-xl border border-[#e0e3e0] p-4"
											>
												<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
													<div>
														<p className="font-semibold">
															{request.role === "syndic"
																? "Transfer to Syndic"
																: "Transfer to Owner"}
														</p>

														<p className="mt-1 text-sm text-[#626862]">
															From: {requester?.name ?? "Unknown member"}
														</p>

														<p className="text-sm text-[#626862]">
															To: {target?.name ?? "Unknown member"}
														</p>

														<p className="mt-2 text-xs text-[#777]">
															{new Date(
																request.created_at,
															).toLocaleString(locale)}
														</p>
													</div>

													{isTarget && (
														<div className="flex gap-2">
															<button
																type="button"
																disabled={
																	processingTransferId === request.id
																}
																onClick={() =>
																	handleReviewTransfer(
																		request.id,
																		"accept",
																	)
																}
																className="rounded-xl bg-[#286344] px-4 py-2 font-semibold text-white disabled:opacity-50"
															>
																Accept
															</button>

															<button
																type="button"
																disabled={
																	processingTransferId === request.id
																}
																onClick={() =>
																	handleReviewTransfer(
																		request.id,
																		"reject",
																	)
																}
																className="rounded-xl border border-red-300 px-4 py-2 font-semibold text-red-600 disabled:opacity-50"
															>
																Reject
															</button>
														</div>
													)}
												</div>

												{request.leave_building && (
													<p className="mt-3 text-xs text-[#777]">
														The requester wants to leave the building after acceptance.
													</p>
												)}
											</div>
										);
									})}

								{roleTransfers.filter(
									(request) => request.status === "pending",
								).length === 0 && (
										<p className="py-8 text-center text-[#687069]">
											No pending role transfer requests.
										</p>
									)}
							</div>
						)}
					</section>
				)}

				{tab === "requests" && isManager && (
					<section className="mt-5 rounded-2xl border border-[#e0e3e0] bg-white p-5 shadow-sm">
						<h2 className="text-2xl font-bold">
							{t.requests.title}
						</h2>

						<p className="mt-1 text-[#626862]">
							{t.requests.description}
						</p>
						{loadingRequests && (
							<p className="py-10 text-center text-[#687069]">
								Loading requests...
							</p>
						)}

						{requestsError && (
							<p className="py-10 text-center text-red-600">
								{requestsError}
							</p>
						)}
						{!loadingRequests && !requestsError && (
							<div className="mt-5 w-full overflow-x-auto">
								<table
									className={`w-full min-w-200 table-fixed ${lang === "ar" ? "text-right" : "text-left"} text-sm`}
								>
									<thead className="border-b border-[#dfe2df] text-[#4c514d]">
										<tr>
											<th className="py-3 font-semibold">
												{t.requests.applicant}
											</th>

											<th className="py-3 font-semibold">
												{t.requests.requestedApartments}
											</th>

											<th className="py-3 font-semibold">
												{t.requests.requested}
											</th>

											<th className="py-3 font-semibold">
												{t.requests.actions}
											</th>
										</tr>
									</thead>

									<tbody>
										{!loadingRequests && !requestsError && pendingRequests.map((request) => (
											<tr
												key={request.id}
												className="border-b border-[#e5e7e5] last:border-0"
											>
												<td className="py-3">
													<div className="flex items-center gap-2">
														<Avatar
															initials={
																request.initials
															}
														/>

														<div>
															<b>{request.name}</b>

															<p className="text-[#687069]">
																{request.username}
															</p>
														</div>
													</div>
												</td>

												<td className="py-3">
													<div className="flex gap-1">
														{request.apartments.length > 0
															? request.apartments.map((apartment) => (
																<span
																	key={apartment.id}
																	className="rounded-lg bg-[#efefef] px-3 py-1.5"
																>
																	{apartment.number}
																</span>
															))
															: "—"}
													</div>
												</td>

												<td className="py-3">
													{request.requested}
												</td>

												<td className="py-2">
													<div className="flex gap-2">
														<button
															type="button"
															onClick={() => handleReviewRequest(request.id, "approve")}
															disabled={processingRequestId === request.id}
															className="flex items-center gap-2 rounded-xl bg-[#286344] px-5 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
														>
															<Check className="h-5 w-5" />
															{processingRequestId === request.id
																? "Processing..."
																: t.requests.approve}
														</button>

														<button
															type="button"
															onClick={() => handleReviewRequest(request.id, "reject")}
															disabled={processingRequestId === request.id}
															className="flex items-center gap-2 rounded-xl border border-[#ad3934] px-5 py-2 font-semibold text-[#a8322d] disabled:cursor-not-allowed disabled:opacity-50"
														>
															<X className="h-5 w-5" />
															{processingRequestId === request.id
																? "Processing..."
																: t.requests.reject}
														</button>
													</div>
												</td>
											</tr>
										))}
									</tbody>
								</table>

								{pendingRequests.length === 0 && (
									<p className="py-12 text-center text-[#687069]">
										{t.requests.empty}
									</p>
								)}
							</div>
						)}
					</section>
				)}

				{tab === "invitations" && (
					<section className="mt-5 grid rounded-2xl border border-[#e0e3e0] bg-white p-7 shadow-sm lg:grid-cols-[1fr_420px]">
						<div className="py-5 lg:pr-10">
							<h2 className="text-3xl font-bold">
								{t.invitations.title}
							</h2>

							<p className="mt-3 text-[#626862]">
								{t.invitations.description}
							</p>

							<label
								htmlFor="invitation-link"
								className="mt-10 block text-sm font-semibold"
							>
								{t.invitations.linkLabel}
							</label>

							<div className="mt-4 flex flex-col gap-3 sm:flex-row">
								<input
									id="invitation-link"
									readOnly
									value={invitationLink}
									className="h-12 min-w-0 flex-1 rounded-xl border border-[#ced3cf] px-4 outline-none"
								/>

								<button
									type="button"
									onClick={copyInvite}
									className="flex h-12 items-center justify-center gap-3 rounded-xl bg-[#286344] px-6 font-semibold text-white"
								>
									{copied ? (
										<Check className="h-5 w-5" />
									) : (
										<Copy className="h-5 w-5" />
									)}

									{copied
										? t.invitations.copied
										: t.invitations.copyLink}
								</button>
							</div>

							<p className="mt-10 text-sm text-[#626862]">
								{t.invitations.reviewNotice}
							</p>
						</div>

						<div className="flex flex-col items-center border-t border-[#e2e4e2] pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
							<h3 className="font-semibold">
								{t.invitations.scan}
							</h3>

							<div className="mt-5">
								<QrCode value={invitationLink} qrRef={qrRef} />
							</div>

							<button
								type="button"
								className="mt-6 flex w-full max-w-72.5 items-center justify-center gap-3 rounded-xl border border-[#bec4bf] py-3 font-semibold"
								onClick={downloadQr}
							>
								<Download className="h-5 w-5" />
								{t.invitations.downloadQr}
							</button>
						</div>
					</section>
				)}
			</div>

			{/* {
				selected && (
					<MemberDetails
						member={selected}
						lang={locale}
						onClose={() => setSelected(null)}
						onTransfer={() => {
							setTransferTarget(selected);
							setSelected(null);
						}}
					/>
				)
			} */}
			{selected && (
				<MemberDetails
					member={selected}
					lang={locale}
					onClose={() => setSelected(null)}
				/>
			)}

			{transferTarget && transferType && (
				<TransferModal
					member={transferTarget}
					currentHolder={currentHolder}
					type={transferType}
					lang={locale}
					loading={changingRole}
					onClose={() => {
						setTransferTarget(null);
						setTransferType(null);
					}}
					onConfirm={handleConfirmTransfer}
				/>
			)}
		</main >
	);
}