import type { Lang } from "@/lib/langs/messages";
import type { BuildingMembership, BuildingRole } from "@/lib/workspace/mock-memberships";

export type ChatMember = { id: string; name: string; apartment: string | null; role: BuildingRole; initials: string };
export type ChatAttachment = { type: "image" | "pdf"; name: string; url: string; size: number };
export type ChatMessage = {
	id: string;
	senderId: string;
	text: string;
	createdAt: string;
	dateLabel?: string;
	timeLabel?: string;
	attachment?: ChatAttachment;
};
export type ChatConversation = { id: string; memberId: string | null; unread: number; messages: ChatMessage[] };
export type ChatData = { currentUserId: string; members: ChatMember[]; conversations: ChatConversation[] };
export type ChatDraft = { text: string; attachment: ChatAttachment | null };
export type ChatDialog = { type: "members" } | { type: "new" } | { type: "attachment"; attachment: ChatAttachment };

export function getMockBuildingChat({ role }: BuildingMembership, lang: Lang): ChatData {
	const data: ChatData = {
		currentUserId: "me",
		members: [
			{ id: "me", name: "Younes Oubellal", apartment: "A-09", role, initials: "YO" },
			{ id: "wissal", name: "Wissal Kannoufi", apartment: "A-12", role: "resident", initials: "WK" },
			{ id: "amine", name: "Amine Alaoui", apartment: "A-08", role: "resident", initials: "AA" },
			{ id: "yasmine", name: "Yasmine Ettalib", apartment: null, role: "syndic", initials: "YE" },
			{ id: "omar", name: "Omar El Fassi", apartment: "A-03", role: "resident", initials: "OE" },
		],
		conversations: [
			{
				id: "building-group",
				memberId: null,
				unread: 0,
				messages: [
					{
						id: "group-1",
						senderId: "yasmine",
						text: "Bonjour tout le monde ! Juste pour vous rappeler qu'on a une réunion demain à 18h.",
						createdAt: "2026-12-04T08:30:00Z",
						attachment: { type: "pdf", name: "building-meeting-agenda.pdf", url: "/documents/building-meeting-agenda.pdf", size: 2092 },
					},
					{
						id: "group-2",
						senderId: "wissal",
						text: "السلام عليكم، واش ضروري نجيوا كاملين للاجتماع؟",
						createdAt: "2026-12-04T08:35:00Z",
					},
					{
						id: "group-3",
						senderId: "amine",
						text: "وعليكم السلام، أنا إن شاء الله نكون حاضر 👍",
						createdAt: "2026-12-04T08:42:00Z",
					},
					{
						id: "group-4",
						senderId: "omar",
						text: "Good morning everyone! The new lights at the entrance look great 😄",
						createdAt: "2026-12-04T08:45:00Z",
						attachment: { type: "image", name: "building-entrance.webp", url: "/images/residential-hero.webp", size: 261114 },
					},
					{
						id: "group-5",
						senderId: "wissal",
						text: "آه حتى أنا شفتهم الصباح، جاو زوينين ههههه",
						createdAt: "2026-12-04T08:48:00Z",
					},
					{
						id: "group-6",
						senderId: "me",
						text: "Nice! Thanks for the update. بالمناسبة واش كاين شي جديد على الأسانسور؟",
						createdAt: "2026-12-04T09:02:00Z",
					},
					{
						id: "group-7",
						senderId: "yasmine",
						text: "Le technicien va passer demain matin normalement.",
						createdAt: "2026-12-04T09:05:00Z",
					},
					{
						id: "group-8",
						senderId: "me",
						text: "واخا مزيان، شكراً بزاف!",
						createdAt: "2026-12-04T09:07:00Z",
					},
					{
						id: "group-9",
						senderId: "wissal",
						text: "وبالنسبة للنظافة ديال الدروج، واش غادي نهضرو عليها حتى هي فالاجتماع؟",
						createdAt: "2026-12-04T09:10:00Z",
					},
					{
						id: "group-10",
						senderId: "yasmine",
						text: "Oui bien sûr, on va discuter de tout ça demain.",
						createdAt: "2026-12-04T09:12:00Z",
					},
				],
			},
			{
				id: "private-wissal",
				memberId: "wissal",
				unread: 2,
				messages: [
					{ id: "wissal-1", senderId: "wissal", text: "سلام youbella 😂", createdAt: "2026-12-04T08:10:00Z" },
					{ id: "wissal-2", senderId: "me", text: "ههههه وعليكم السلام wkannouf، لاباس عليك؟", createdAt: "2026-12-04T08:12:00Z" },
					{ id: "wissal-3", senderId: "wissal", text: "الحمد لله، نتا لاباس؟", createdAt: "2026-12-04T08:13:00Z" },
					{ id: "wissal-4", senderId: "me", text: "الحمد لله، كلشي مزيان. غادي تجي للاجتماع غدا؟", createdAt: "2026-12-04T08:15:00Z" },
					{ id: "wissal-5", senderId: "wissal", text: "غالباً آه، ولكن مازال ما متأكداش ههههه 😂", createdAt: "2026-12-04T08:16:00Z" },
					{ id: "wissal-6", senderId: "wissal", text: "ونتا غادي تجي؟", createdAt: "2026-12-04T08:17:00Z" },
				],
			},
			{
				id: "private-amine",
				memberId: "amine",
				unread: 1,
				messages: [
					{
						id: "amine-1",
						senderId: "me",
						text: "السلام أمين، واش الباركينغ عامر دابا؟",
						createdAt: "2026-12-03T17:20:00Z",
					},
					{
						id: "amine-2",
						senderId: "amine",
						text: "وعليكم السلام خويا، لا باقي كاينة شي بلاصة حدا الباب.",
						createdAt: "2026-12-03T17:25:00Z",
					},
					{
						id: "amine-3",
						senderId: "me",
						text: "واخا شكراً خويا!",
						createdAt: "2026-12-03T17:26:00Z",
					},
					{
						id: "amine-4",
						senderId: "amine",
						text: "مرحبا خويا، فأي وقت 😄",
						createdAt: "2026-12-04T07:50:00Z",
					},
				],
			},
			{
				id: "private-yasmine",
				memberId: "yasmine",
				unread: 0,
				messages: [
					{ id: "yasmine-1", senderId: "yasmine", text: "Bonjour Younes, vous avez reçu le document pour la réunion ?", createdAt: "2026-12-03T16:10:00Z" },
					{ id: "yasmine-2", senderId: "me", text: "Bonjour yettalib, oui je l'ai reçu. Merci beaucoup !", createdAt: "2026-12-03T16:15:00Z" },
					{ id: "yasmine-3", senderId: "yasmine", text: "Parfait, à demain alors.", createdAt: "2026-12-03T16:17:00Z" },
					{ id: "yasmine-4", senderId: "me", text: "À demain, bonne soirée !", createdAt: "2026-12-03T16:20:00Z" },
				],
			},
		],
	};
	const date = new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Casablanca" });
	const time = new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Casablanca" });
	for (const conversation of data.conversations) {
		for (const message of conversation.messages) {
			message.dateLabel = date.format(new Date(message.createdAt));
			message.timeLabel = time.format(new Date(message.createdAt));
		}
	}
	return data;
}
