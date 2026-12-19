import type { ChatConversation, ChatMember, ChatMessage } from "./mock-chat";

export function isUnreadMessage(message: ChatMessage, currentUserId: string) {
	return !message.read && !message.deleted && message.senderId !== currentUserId;
}

export function getUnreadCount(conversation: ChatConversation, currentUserId: string) {
	return conversation.messages.filter((message) => isUnreadMessage(message, currentUserId)).length;
}

export function canSendMessages(conversation: ChatConversation, currentUser?: ChatMember) {
	if (!currentUser)
		return false;

	if (conversation.type === "announcements")
		return currentUser.role === "owner" || currentUser.role === "syndic";

	return true;
}

export function canDeleteMessage(conversation: ChatConversation, message: ChatMessage, currentUser?: ChatMember) {
	if (!currentUser || message.deleted)
		return false;

	if (message.senderId === currentUser.id)
		return true;

	if (conversation.type === "private")
		return false;

	return currentUser.role === "owner" || currentUser.role === "syndic";
}

export function markMessagesRead(conversation: ChatConversation, messageIds: string[], currentUserId: string) {
	const unreadIds = conversation.messages
		.filter((message) => messageIds.includes(message.id) && isUnreadMessage(message, currentUserId))
		.map((message) => message.id);

	if (unreadIds.length === 0)
		return conversation;

	return {
		...conversation,
		messages: conversation.messages.map((message) => (unreadIds.includes(message.id) ? { ...message, read: true } : message)),
	};
}

export function deleteMessage(conversation: ChatConversation, messageId: string, currentUser?: ChatMember) {
	const message = conversation.messages.find((item) => item.id === messageId);

	if (!message || !canDeleteMessage(conversation, message, currentUser))
		return conversation;

	return {
		...conversation,
		messages: conversation.messages.map((item) =>
			item.id === messageId ? { ...item, text: "", attachment: undefined, deleted: true } : item,
		),
	};
}
