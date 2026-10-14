import {
	addDoc,
	arrayRemove,
	arrayUnion,
	collection,
	doc,
	getDoc,
	getDocs,
	onSnapshot,
	orderBy,
	query,
	serverTimestamp,
	setDoc,
	updateDoc,
	where,
	writeBatch,
	type DocumentData,
	type DocumentSnapshot,
	type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, storage } from '../config/firebase';
import type { Accommodation, AccommodationAmenity, Chat, Message, RoomType, User, VerificationDocumentType } from '../types/homestay';

export type NewAccommodation = {
	title: string;
	universityId: string;
	suburb: string;
	city: string;
	rentUSD: number;
	depositUSD: number;
	roomType: RoomType;
	distanceToCampusKm: number;
	amenities: AccommodationAmenity[];
	images: string[];
	landlordId: string;
	landlordName: string;
	landlordPhone: string;
};

function requireSignedInUserId() {
	const uid = auth.currentUser?.uid;
	if (!uid) throw new Error('Your session has expired. Sign in again to continue.');
	return uid;
}

function toAccommodation(snapshot: QueryDocumentSnapshot<DocumentData> | DocumentSnapshot<DocumentData>): Accommodation {
	return { ...snapshot.data(), id: snapshot.id } as Accommodation;
}

function toChat(snapshot: QueryDocumentSnapshot<DocumentData>): Chat {
	const data = snapshot.data();
	return {
		...data,
		id: snapshot.id,
		participants: Array.isArray(data.participants) ? data.participants : [],
		unreadBy: Array.isArray(data.unreadBy) ? data.unreadBy : [],
	} as Chat;
}

function toMessage(snapshot: QueryDocumentSnapshot<DocumentData>): Message {
	return { ...snapshot.data(), id: snapshot.id } as Message;
}

function fileExtension(file: File) {
	const extensions: Record<string, string> = {
		'image/jpeg': 'jpg',
		'image/png': 'png',
		'image/webp': 'webp',
		'image/heic': 'heic',
		'image/heif': 'heif',
		'application/pdf': 'pdf',
	};
	return extensions[file.type] || file.name.split('.').pop()?.toLowerCase() || 'bin';
}

export function subscribeAccommodations(
	universityId: string,
	onData: (accommodations: Accommodation[]) => void,
	onError: (error: Error) => void,
) {
	const accommodationsQuery = query(
		collection(db, 'accommodations'),
		where('universityId', '==', universityId),
	);
	return onSnapshot(accommodationsQuery, (snapshot) => {
		const activeListings = snapshot.docs
			.map(toAccommodation)
			.filter((listing) => listing.status === 'active')
			.sort((first, second) => (second.createdAt?.toMillis() ?? 0) - (first.createdAt?.toMillis() ?? 0));
		onData(activeListings);
	}, onError);
}

export function subscribeUser(uid: string, onData: (user: User | null) => void, onError: (error: Error) => void) {
	return onSnapshot(doc(db, 'users', uid), (snapshot) => {
		if (!snapshot.exists()) {
			onData(null);
			return;
		}
		const data = snapshot.data();
		onData({
			uid,
			fullName: data.fullName ?? auth.currentUser?.displayName ?? '',
			email: data.email ?? auth.currentUser?.email ?? '',
			phone: data.phone ?? '',
			nationalId: data.nationalId ?? '',
			role: data.role,
			verificationStatus: data.verificationStatus ?? 'unverified',
			verificationDocuments: data.verificationDocuments ?? {},
			savedListings: Array.isArray(data.savedListings) ? data.savedListings : [],
		});
	}, onError);
}

export async function saveUserProfile(
	uid: string,
	profile: Pick<User, 'fullName' | 'phone' | 'nationalId'>,
) {
	await setDoc(doc(db, 'users', uid), {
		uid,
		...profile,
		email: auth.currentUser?.email ?? '',
		updatedAt: serverTimestamp(),
	}, { merge: true });
}

export async function toggleSavedListing(uid: string, listingId: string, isSaved: boolean) {
	const userReference = doc(db, 'users', uid);
	const userSnapshot = await getDoc(userReference);
	if (userSnapshot.exists()) {
		await updateDoc(userReference, { savedListings: isSaved ? arrayRemove(listingId) : arrayUnion(listingId) });
		return;
	}
	await setDoc(userReference, {
		uid,
		email: auth.currentUser?.email ?? '',
		savedListings: isSaved ? [] : [listingId],
	}, { merge: true });
}

export async function fetchSavedAccommodations(listingIds: string[]) {
	const snapshots = await Promise.all(listingIds.map((listingId) => getDoc(doc(db, 'accommodations', listingId))));
	return snapshots
		.filter((snapshot) => snapshot.exists() && snapshot.data().status === 'active')
		.map((snapshot) => ({ ...snapshot.data(), id: snapshot.id }) as Accommodation);
}

export async function uploadAccommodationImages(uid: string, files: File[]) {
	const urls: string[] = [];
	for (const [index, file] of files.entries()) {
		if (!file.type.startsWith('image/')) throw new Error(`${file.name} is not an image.`);
		const imageReference = ref(storage, `accommodations/${uid}/${Date.now()}-${index}.${fileExtension(file)}`);
		const result = await uploadBytes(imageReference, file, { contentType: file.type });
		urls.push(await getDownloadURL(result.ref));
	}
	return urls;
}

export async function createAccommodation(input: Omit<NewAccommodation, 'images'>, files: File[]) {
	const uid = requireSignedInUserId();
	if (uid !== input.landlordId) throw new Error('You can only create listings for your own account.');
	if (files.length === 0) throw new Error('Add at least one property photo.');
	const images = await uploadAccommodationImages(uid, files);
	const result = await addDoc(collection(db, 'accommodations'), {
		...input,
		images,
		status: 'active',
		createdAt: serverTimestamp(),
		updatedAt: serverTimestamp(),
	});
	return result.id;
}

export async function uploadVerificationDocument(uid: string, type: VerificationDocumentType, file: File) {
	if (requireSignedInUserId() !== uid) throw new Error('You can only upload documents for your own account.');
	const documentReference = ref(storage, `verifications/${uid}/${type}-${Date.now()}.${fileExtension(file)}`);
	const result = await uploadBytes(documentReference, file, { contentType: file.type || 'application/octet-stream' });
	const url = await getDownloadURL(result.ref);
	await setDoc(doc(db, 'users', uid), {
		uid,
		verificationDocuments: { [type]: url },
		verificationStatus: 'pending',
		updatedAt: serverTimestamp(),
	}, { merge: true });
	return url;
}

export async function openChatForListing(listing: Accommodation, uid: string, senderName: string) {
	if (!listing.landlordId) throw new Error('This listing does not have a landlord account to message.');
	if (listing.landlordId === uid) throw new Error('You cannot message yourself about your own listing.');
	const chatsQuery = query(collection(db, 'chats'), where('participants', 'array-contains', uid));
	const existingChats = await getDocs(chatsQuery);
	const existing = existingChats.docs.find((snapshot) => {
		const chat = snapshot.data();
		return chat.listingId === listing.id && Array.isArray(chat.participants) && chat.participants.includes(listing.landlordId);
	});
	if (existing) return existing.id;

	const result = await addDoc(collection(db, 'chats'), {
		participants: [uid, listing.landlordId],
		participantNames: { [uid]: senderName, [listing.landlordId]: listing.landlordName },
		listingId: listing.id,
		listingTitle: listing.title,
		lastMessage: '',
		unreadBy: [listing.landlordId],
		createdAt: serverTimestamp(),
		updatedAt: serverTimestamp(),
	});
	return result.id;
}

export function subscribeChats(uid: string, onData: (chats: Chat[]) => void, onError: (error: Error) => void) {
	const chatsQuery = query(collection(db, 'chats'), where('participants', 'array-contains', uid));
	return onSnapshot(chatsQuery, (snapshot) => {
		const chats = snapshot.docs.map(toChat).sort((first, second) =>
			(second.updatedAt?.toMillis() ?? 0) - (first.updatedAt?.toMillis() ?? 0),
		);
		onData(chats);
	}, onError);
}

export function subscribeMessages(chatId: string, onData: (messages: Message[]) => void, onError: (error: Error) => void) {
	const messagesQuery = query(collection(db, 'chats', chatId, 'messages'), orderBy('createdAt', 'asc'));
	return onSnapshot(messagesQuery, (snapshot) => onData(snapshot.docs.map(toMessage)), onError);
}

export async function markChatRead(chatId: string, uid: string) {
	await updateDoc(doc(db, 'chats', chatId), { unreadBy: arrayRemove(uid) });
}

export async function sendChatMessage(chatId: string, uid: string, text: string) {
	const chatReference = doc(db, 'chats', chatId);
	const chatSnapshot = await getDoc(chatReference);
	if (!chatSnapshot.exists()) throw new Error('This conversation no longer exists.');
	const chat = chatSnapshot.data();
	const participants = Array.isArray(chat.participants) ? chat.participants as string[] : [];
	if (!participants.includes(uid)) throw new Error('You are not a participant in this conversation.');
	const batch = writeBatch(db);
	const messageReference = doc(collection(db, 'chats', chatId, 'messages'));
	batch.set(messageReference, { senderId: uid, text: text.trim(), createdAt: serverTimestamp() });
	batch.update(chatReference, {
		lastMessage: text.trim(),
		lastMessageSenderId: uid,
		updatedAt: serverTimestamp(),
		unreadBy: participants.filter((participantId) => participantId !== uid),
	});
	await batch.commit();
}