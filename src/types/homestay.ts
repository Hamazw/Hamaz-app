import type { Timestamp } from 'firebase/firestore';

export const roomTypes = ['Single', 'Shared', 'Self-Contained'] as const;
export type RoomType = (typeof roomTypes)[number];

export const accommodationAmenities = [
	'Borehole Water',
	'Solar Power',
	'Wi-Fi',
	'Security Gate',
] as const;
export type AccommodationAmenity = (typeof accommodationAmenities)[number];

export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';
export type UserRole = 'student' | 'landlord' | 'admin';
export type VerificationDocumentType = 'nationalId' | 'studentId';

export type User = {
	uid: string;
	fullName: string;
	email: string;
	phone: string;
	nationalId: string;
	role?: UserRole;
	verificationStatus: VerificationStatus;
	verificationDocuments?: Partial<Record<VerificationDocumentType, string>>;
	savedListings?: string[];
};

export type Accommodation = {
	id: string;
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
	status: 'active' | 'pending' | 'inactive';
	createdAt: Timestamp | null;
};

export type Chat = {
	id: string;
	participants: string[];
	participantNames?: Record<string, string>;
	listingId: string;
	listingTitle: string;
	lastMessage: string;
	lastMessageSenderId?: string;
	updatedAt: Timestamp | null;
	unreadBy: string[];
};

export type Message = {
	id: string;
	senderId: string;
	text: string;
	createdAt: Timestamp | null;
};