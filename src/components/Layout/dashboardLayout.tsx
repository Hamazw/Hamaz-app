import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
	ArrowLeft,
	ArrowRight,
	BedDouble,
	Bookmark,
	Check,
	CheckCircle2,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	CircleAlert,
	Compass,
	Heart,
	Home,
	ImagePlus,
	LogOut,
	MapPin,
	MessageCircle,
	Plus,
	Search,
	ShieldCheck,
	SlidersHorizontal,
	Sparkles,
	Upload,
	UserRound,
	X,
	LoaderCircle,
	type LucideIcon,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../../config/firebase.js';
import { signOutUser } from '../../lib/auth';
import {
	createAccommodation,
	fetchSavedAccommodations,
	markChatRead,
	openChatForListing,
	saveUserProfile,
	sendChatMessage,
	subscribeAccommodations,
	subscribeChats,
	subscribeMessages,
	subscribeUser,
	toggleSavedListing,
	uploadVerificationDocument,
} from '../../lib/homestay';
import { useAuth } from '../../hooks/useAuth';
import {
	accommodationAmenities,
	roomTypes,
	type Accommodation,
	type AccommodationAmenity,
	type Chat,
	type Message,
	type RoomType,
	type User,
	type VerificationDocumentType,
} from '../../types/homestay';
import './dashboardLayout.css';
import './dashboardData.css';

type Tab = 'Explore' | 'Saved' | 'List House' | 'Messages' | 'Account';
type MessageFilter = 'ALL' | 'UNREAD' | 'READ';
type ListingDraft = {
	title: string;
	universityId: string;
	suburb: string;
	city: string;
	rentUSD: string;
	depositUSD: string;
	roomType: RoomType;
	distanceToCampusKm: string;
	amenities: AccommodationAmenity[];
};
type ProfileDraft = Pick<User, 'fullName' | 'phone' | 'nationalId'>;

const universities = ['BUSE', 'UZ', 'MSU', 'HIT', 'NUST', 'CUT', 'GZU'];
const tabs: { name: Tab; icon: LucideIcon }[] = [
	{ name: 'Explore', icon: Compass },
	{ name: 'Saved', icon: Bookmark },
	{ name: 'List House', icon: Plus },
	{ name: 'Messages', icon: MessageCircle },
	{ name: 'Account', icon: UserRound },
];
const emptyListingDraft: ListingDraft = {
	title: '',
	universityId: 'UZ',
	suburb: '',
	city: '',
	rentUSD: '',
	depositUSD: '',
	roomType: 'Single',
	distanceToCampusKm: '',
	amenities: [],
};
const emptyProfileDraft: ProfileDraft = { fullName: '', phone: '', nationalId: '' };

function errorMessage(error: unknown) {
	return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

function formatDate(timestamp: Message['createdAt'] | Chat['updatedAt']) {
	if (!timestamp) return '';
	return timestamp.toDate().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function LoadingState({ label }: { label: string }) {
	return <div className="dashboard-loading" role="status"><LoaderCircle size={21} /><span>{label}</span></div>;
}

function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
	return <div className="dashboard-empty-state"><div className="dashboard-empty-state__icon"><Home size={23} /></div><h3>{title}</h3><p>{description}</p>{action}</div>;
}

export default function DashboardLayout() {
	const navigate = useNavigate();
	const { user: authUser, loading: authLoading } = useAuth();
	const uid = authUser?.uid;
	const [activeTab, setActiveTab] = useState<Tab>('Explore');
	const [university, setUniversity] = useState('UZ');
	const [search, setSearch] = useState('');
	const [minimumRent, setMinimumRent] = useState('');
	const [maximumRent, setMaximumRent] = useState('');
	const [roomFilter, setRoomFilter] = useState<RoomType | 'All'>('All');
	const [amenityFilters, setAmenityFilters] = useState<AccommodationAmenity[]>([]);
	const [allListings, setAllListings] = useState<Accommodation[]>([]);
	const [savedListings, setSavedListings] = useState<Accommodation[]>([]);
	const [profile, setProfile] = useState<User | null>(null);
	const [chats, setChats] = useState<Chat[]>([]);
	const [chatMessages, setChatMessages] = useState<Message[]>([]);
	const [selectedListing, setSelectedListing] = useState<Accommodation | null>(null);
	const [selectedImageIndex, setSelectedImageIndex] = useState(0);
	const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
	const [messageFilter, setMessageFilter] = useState<MessageFilter>('ALL');
	const [messageDraft, setMessageDraft] = useState('');
	const [listingDraft, setListingDraft] = useState<ListingDraft>({ ...emptyListingDraft });
	const [propertyImages, setPropertyImages] = useState<File[]>([]);
	const [profileDraft, setProfileDraft] = useState<ProfileDraft>({ ...emptyProfileDraft });
	const [listingsLoading, setListingsLoading] = useState(true);
	const [savedLoading, setSavedLoading] = useState(false);
	const [profileLoading, setProfileLoading] = useState(true);
	const [chatsLoading, setChatsLoading] = useState(true);
	const [messagesLoading, setMessagesLoading] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isSavingProfile, setIsSavingProfile] = useState(false);
	const [uploadingDocument, setUploadingDocument] = useState<VerificationDocumentType | null>(null);
	const [error, setError] = useState('');
	const [notice, setNotice] = useState('');

	useEffect(() => {
		if (!uid) return;
		setListingsLoading(true);
		return subscribeAccommodations(university, (listings) => {
			setAllListings(listings);
			setListingsLoading(false);
			setError('');
		}, (listenerError) => {
			setListingsLoading(false);
			setError(`Unable to load accommodations: ${listenerError.message}`);
		});
	}, [uid, university]);

	useEffect(() => {
		if (!uid) return;
		setProfileLoading(true);
		return subscribeUser(uid, (nextProfile) => {
			setProfile(nextProfile);
			setProfileLoading(false);
		}, (listenerError) => {
			setProfileLoading(false);
			setError(`Unable to load your profile: ${listenerError.message}`);
		});
	}, [uid]);

	useEffect(() => {
		if (!uid) return;
		setChatsLoading(true);
		return subscribeChats(uid, (nextChats) => {
			setChats(nextChats);
			setChatsLoading(false);
		}, (listenerError) => {
			setChatsLoading(false);
			setError(`Unable to load conversations: ${listenerError.message}`);
		});
	}, [uid]);

	useEffect(() => {
		if (!profile) {
			setProfileDraft({ ...emptyProfileDraft });
			return;
		}
		setProfileDraft({ fullName: profile.fullName, phone: profile.phone, nationalId: profile.nationalId });
	}, [profile]);

	useEffect(() => {
		if (activeTab !== 'Saved' || !uid) return;
		const listingIds = profile?.savedListings ?? [];
		let cancelled = false;
		setSavedLoading(true);
		if (listingIds.length === 0) {
			setSavedListings([]);
			setSavedLoading(false);
			return;
		}
		void fetchSavedAccommodations(listingIds).then((listings) => {
			if (!cancelled) setSavedListings(listings);
		}).catch((fetchError: unknown) => {
			if (!cancelled) setError(`Unable to load saved homes: ${errorMessage(fetchError)}`);
		}).finally(() => {
			if (!cancelled) setSavedLoading(false);
		});
		return () => { cancelled = true; };
	}, [activeTab, profile?.savedListings, uid]);

	useEffect(() => {
		if (!uid || !selectedChatId) {
			setChatMessages([]);
			return;
		}
		setMessagesLoading(true);
		const unsubscribe = subscribeMessages(selectedChatId, (messages) => {
			setChatMessages(messages);
			setMessagesLoading(false);
		}, (listenerError) => {
			setMessagesLoading(false);
			setError(`Unable to load chat messages: ${listenerError.message}`);
		});
		void markChatRead(selectedChatId, uid).catch((readError: unknown) => setError(errorMessage(readError)));
		return unsubscribe;
	}, [selectedChatId, uid]);

	useEffect(() => {
		if (!notice) return;
		const timeoutId = window.setTimeout(() => setNotice(''), 4000);
		return () => window.clearTimeout(timeoutId);
	}, [notice]);

	useEffect(() => {
		if (!selectedListing) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setSelectedListing(null);
			if (event.key === 'ArrowRight') setSelectedImageIndex((index) => Math.min(index + 1, selectedListing.images.length - 1));
			if (event.key === 'ArrowLeft') setSelectedImageIndex((index) => Math.max(index - 1, 0));
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [selectedListing]);

	const savedIds = profile?.savedListings ?? [];
	const unreadCount = chats.filter((chat) => chat.unreadBy.includes(uid ?? '')).length;
	const filteredListings = useMemo(() => {
		const listings = activeTab === 'Saved' ? savedListings : allListings;
		const searchTerm = search.trim().toLowerCase();
		const min = minimumRent ? Number(minimumRent) : 0;
		const max = maximumRent ? Number(maximumRent) : Number.POSITIVE_INFINITY;
		return listings.filter((listing) => {
			const matchesText = !searchTerm || `${listing.title} ${listing.suburb} ${listing.city} ${listing.universityId}`.toLowerCase().includes(searchTerm);
			return matchesText && listing.rentUSD >= min && listing.rentUSD <= max &&
				(roomFilter === 'All' || listing.roomType === roomFilter) &&
				amenityFilters.every((amenity) => listing.amenities.includes(amenity));
		});
	}, [activeTab, allListings, amenityFilters, maximumRent, minimumRent, roomFilter, savedListings, search]);
	const filteredChats = chats.filter((chat) => messageFilter === 'ALL' ||
		(messageFilter === 'UNREAD' ? chat.unreadBy.includes(uid ?? '') : !chat.unreadBy.includes(uid ?? '')),
	);
	const selectedChat = chats.find((chat) => chat.id === selectedChatId) ?? null;
	const otherParticipantId = selectedChat?.participants.find((participantId) => participantId !== uid);
	const conversationTitle = selectedChat?.participantNames?.[otherParticipantId ?? ''] || selectedChat?.listingTitle || 'Conversation';
	const currentName = profile?.fullName || authUser?.displayName || authUser?.email || 'Account';
	const listingLoading = activeTab === 'Saved' ? savedLoading : listingsLoading;
	const displayedListings = filteredListings;
	const verifiedCount = displayedListings.filter((listing) => listing.verificationStatus === 'verified').length;
	const averageRent = displayedListings.length
		? Math.round(displayedListings.reduce((total, listing) => total + listing.rentUSD, 0) / displayedListings.length)
		: 0;

	const changeTab = (tab: Tab) => {
		setActiveTab(tab);
		setSearch('');
		setError('');
		if (tab !== 'Messages') setSelectedChatId(null);
	};

	const handleSavedToggle = async (listing: Accommodation) => {
		if (!uid) return setError('Sign in again to save homes.');
		setError('');
		try {
			const isSaved = savedIds.includes(listing.id);
			await toggleSavedListing(uid, listing.id, isSaved);
			setNotice(isSaved ? 'Removed from saved homes.' : 'Home saved to your collection.');
		} catch (saveError) {
			setError(`Unable to update saved homes: ${errorMessage(saveError)}`);
		}
	};

	const handleCreateListing = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!uid) return setError('Sign in again to create a listing.');
		if (!profile?.fullName.trim() || !profile.phone.trim()) {
			setError('Add your full name and +263 phone number in Account before creating a listing.');
			return;
		}
		if (propertyImages.length === 0) {
			setError('Add at least one property photo before submitting.');
			return;
		}
		setIsSubmitting(true);
		setError('');
		try {
			await createAccommodation({
				title: listingDraft.title.trim(),
				universityId: listingDraft.universityId,
				suburb: listingDraft.suburb.trim(),
				city: listingDraft.city.trim(),
				rentUSD: Number(listingDraft.rentUSD),
				depositUSD: Number(listingDraft.depositUSD),
				roomType: listingDraft.roomType,
				distanceToCampusKm: Number(listingDraft.distanceToCampusKm),
				amenities: listingDraft.amenities,
				landlordId: uid,
				landlordName: profile.fullName,
				landlordPhone: profile.phone,
			}, propertyImages);
			setListingDraft({ ...emptyListingDraft, universityId: listingDraft.universityId });
			setPropertyImages([]);
			changeTab('Explore');
			setNotice('Your accommodation has been published.');
		} catch (submitError) {
			setError(`Unable to publish your listing: ${errorMessage(submitError)}`);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleImagesChange = (event: ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(event.target.files ?? []);
		setPropertyImages(files);
	};

	const handleProfileSave = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!uid) return setError('Sign in again to update your profile.');
		setIsSavingProfile(true);
		setError('');
		try {
			await saveUserProfile(uid, profileDraft);
			setNotice('Profile details saved.');
		} catch (saveError) {
			setError(`Unable to save your profile: ${errorMessage(saveError)}`);
		} finally {
			setIsSavingProfile(false);
		}
	};

	const handleDocumentUpload = async (type: VerificationDocumentType, event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (!file || !uid) return;
		if (file.size > 10 * 1024 * 1024) return setError('Verification files must be 10 MB or smaller.');
		setUploadingDocument(type);
		setError('');
		try {
			await uploadVerificationDocument(uid, type, file);
			setNotice('Verification document uploaded for review.');
		} catch (uploadError) {
			setError(`Unable to upload document: ${errorMessage(uploadError)}`);
		} finally {
			setUploadingDocument(null);
		}
	};

	const handleStartChat = async (listing: Accommodation) => {
		if (!uid) return setError('Sign in again to message a landlord.');
		setIsSubmitting(true);
		setError('');
		try {
			const chatId = await openChatForListing(listing, uid, currentName);
			setSelectedChatId(chatId);
			setActiveTab('Messages');
			setSelectedListing(null);
		} catch (chatError) {
			setError(`Unable to start this conversation: ${errorMessage(chatError)}`);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleSendMessage = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!uid || !selectedChatId || !messageDraft.trim()) return;
		setIsSubmitting(true);
		setError('');
		try {
			await sendChatMessage(selectedChatId, uid, messageDraft);
			setMessageDraft('');
		} catch (sendError) {
			setError(`Unable to send your message: ${errorMessage(sendError)}`);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleSignOut = async () => {
		try {
			await signOutUser();
			navigate('/', { replace: true });
		} catch (signOutError) {
			setError(`Unable to sign out: ${errorMessage(signOutError)}`);
		}
	};

	const toggleAmenity = (amenity: AccommodationAmenity) => {
		setAmenityFilters((current) => current.includes(amenity)
			? current.filter((item) => item !== amenity)
			: [...current, amenity]);
	};

	const toggleListingAmenity = (amenity: AccommodationAmenity) => {
		setListingDraft((current) => ({
			...current,
			amenities: current.amenities.includes(amenity)
				? current.amenities.filter((item) => item !== amenity)
				: [...current.amenities, amenity],
		}));
	};

	const renderListingGrid = (listings: Accommodation[]) => listings.length > 0 ? (
		<div className={`dashboard-listing-grid${listings.length === 1 ? ' is-single' : ''}`}>
			{listings.map((listing, index) => (
				<article className="dashboard-listing" key={listing.id} style={{ animationDelay: `${index * 55}ms` }}>
					<button className="dashboard-listing__image-button" type="button" onClick={() => { setSelectedListing(listing); setSelectedImageIndex(0); }} aria-label={`View ${listing.title}`}>
						{listing.images[0]
							? <img className="dashboard-listing__image" src={listing.images[0]} alt={listing.title} />
							: <span className="dashboard-listing__no-image"><ImagePlus size={25} />Photo not added</span>}
						{listing.verificationStatus === 'verified' && <span className="dashboard-listing__verified"><ShieldCheck size={14} /> Verified home</span>}
						<span className="dashboard-listing__campus">{listing.universityId}</span>
					</button>
					<div className="dashboard-listing__body">
						<div className="dashboard-listing__heading">
							<button className="dashboard-listing__title" type="button" onClick={() => { setSelectedListing(listing); setSelectedImageIndex(0); }}>{listing.title}</button>
							<button className={`dashboard-icon-button dashboard-listing__save${savedIds.includes(listing.id) ? ' is-saved' : ''}`} type="button" aria-label={savedIds.includes(listing.id) ? 'Remove from saved homes' : 'Save home'} aria-pressed={savedIds.includes(listing.id)} onClick={() => void handleSavedToggle(listing)}>
								<Heart size={19} fill={savedIds.includes(listing.id) ? 'currentColor' : 'none'} />
							</button>
						</div>
						<p className="dashboard-listing__area"><MapPin size={15} />{listing.suburb}, {listing.city}</p>
						<div className="dashboard-listing__footer">
							<span className="dashboard-listing__beds"><BedDouble size={16} />{listing.roomType} · {listing.distanceToCampusKm} km</span>
							<p className="dashboard-listing__price"><strong>${listing.rentUSD}</strong><span>/ month</span></p>
						</div>
					</div>
				</article>
			))}
		</div>
	) : <EmptyState title={activeTab === 'Saved' ? 'No saved homes yet' : 'No homes match these filters'} description={activeTab === 'Saved' ? 'Tap the heart on a home to add it to your collection.' : 'Adjust your search or filters, or check another university.'} />;

	const renderListingFilters = () => (
		<details className="dashboard-filter-panel">
			<summary><SlidersHorizontal size={16} />Filters<ChevronDown size={15} /></summary>
			<div className="dashboard-filter-panel__content">
				<label>Minimum rent <span className="dashboard-input-prefix"><span>$</span><input type="number" min="0" value={minimumRent} onChange={(event) => setMinimumRent(event.target.value)} placeholder="No minimum" /></span></label>
				<label>Maximum rent <span className="dashboard-input-prefix"><span>$</span><input type="number" min="0" value={maximumRent} onChange={(event) => setMaximumRent(event.target.value)} placeholder="No maximum" /></span></label>
				<label>Room type <span className="dashboard-select-wrap"><select value={roomFilter} onChange={(event) => setRoomFilter(event.target.value as RoomType | 'All')}><option>All</option>{roomTypes.map((type) => <option key={type}>{type}</option>)}</select><ChevronDown size={16} /></span></label>
				<fieldset><legend>Amenities</legend>{accommodationAmenities.slice(0, 3).map((amenity) => <label className="dashboard-checkbox" key={amenity}><input type="checkbox" checked={amenityFilters.includes(amenity)} onChange={() => toggleAmenity(amenity)} /><span>{amenity}</span></label>)}</fieldset>
				<button className="dashboard-filter-reset" type="button" onClick={() => { setMinimumRent(''); setMaximumRent(''); setRoomFilter('All'); setAmenityFilters([]); }}>Clear filters</button>
			</div>
		</details>
	);

	const renderExplore = () => (
		<div className="dashboard-view" key={activeTab}>
			{activeTab === 'Explore' ? (
				<>
					<section className="dashboard-hero" aria-labelledby="dashboard-hero-title">
						<div className="dashboard-hero__shade" />
						<div className="dashboard-hero__content">
							<p className="dashboard-kicker dashboard-kicker--light"><Sparkles size={15} /> Find your next chapter</p>
							<h1 id="dashboard-hero-title">A place to settle in.<br /><em>Room to grow.</em></h1>
							<p className="dashboard-hero__description">Explore available homes close to your campus in Zimbabwe.</p>
							<form className="dashboard-search" onSubmit={(event) => event.preventDefault()} role="search">
								<Search size={19} aria-hidden="true" />
								<input aria-label="Search homes and areas" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a home, suburb, or city" />
								<button type="submit">Search <ArrowRight size={16} /></button>
							</form>
							<div className="dashboard-hero__trust"><CheckCircle2 size={16} /><span>Listings update as homes become available</span></div>
						</div>
						<div className="dashboard-hero__location"><MapPin size={15} /><span>Zimbabwe · USD</span></div>
					</section>
					<section className="dashboard-insights" aria-label="Accommodation results">
						<div className="dashboard-insight"><span className="dashboard-insight__icon"><Home size={18} /></span><div><strong>{listingsLoading ? '—' : displayedListings.length}</strong><span>available homes</span></div></div>
						<div className="dashboard-insight"><span className="dashboard-insight__icon dashboard-insight__icon--green"><ShieldCheck size={18} /></span><div><strong>{listingsLoading ? '—' : verifiedCount}</strong><span>verified listings</span></div></div>
						<div className="dashboard-insight"><span className="dashboard-insight__icon dashboard-insight__icon--gold"><Sparkles size={18} /></span><div><strong>{listingsLoading || !averageRent ? '—' : `$${averageRent}`}</strong><span>average monthly rent</span></div></div>
					</section>
				</>
			) : (
				<section className="dashboard-page-heading"><p className="dashboard-kicker"><Bookmark size={15} /> Your collection</p><h1>Saved homes</h1><p>Keep the places that feel right close at hand.</p></section>
			)}

			<section className="dashboard-section" aria-labelledby="homes-heading">
				<div className="dashboard-section__heading">
					<div><p className="dashboard-kicker">{activeTab === 'Saved' ? 'Your shortlist' : 'Available accommodation'}</p><h2 id="homes-heading">{activeTab === 'Saved' ? 'Places you saved' : `Homes near ${university}`}</h2><p>{activeTab === 'Saved' ? 'Your saved homes across all campuses.' : 'Current listings published by local landlords.'}</p></div>
					{activeTab === 'Explore' && <label className="dashboard-campus dashboard-campus--section"><span>Campus</span><select aria-label="Filter by university" value={university} onChange={(event) => setUniversity(event.target.value)}>{universities.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15} /></label>}
				</div>
				<div className="dashboard-listing-toolbar">{renderListingFilters()}<span className="dashboard-results-count">{listingLoading ? 'Loading…' : `${displayedListings.length} ${displayedListings.length === 1 ? 'place' : 'places'}`}</span></div>
				{listingLoading ? <LoadingState label={activeTab === 'Saved' ? 'Loading your saved homes…' : 'Loading available homes…'} /> : renderListingGrid(displayedListings)}
			</section>
		</div>
	);

	const renderMessages = () => (
		<div className="dashboard-view dashboard-view--narrow" key={activeTab}>
			<section className="dashboard-page-heading"><p className="dashboard-kicker"><MessageCircle size={15} /> Your conversations</p><h1>Messages</h1><p>Talk directly with landlords about a place you are considering.</p></section>
			<div className="dashboard-message-filters" role="group" aria-label="Filter conversations">
				{(['ALL', 'UNREAD', 'READ'] as const).map((filter) => <button key={filter} type="button" aria-pressed={messageFilter === filter} onClick={() => setMessageFilter(filter)}>{filter}<span>{filter === 'ALL' ? chats.length : chats.filter((chat) => filter === 'UNREAD' ? chat.unreadBy.includes(uid ?? '') : !chat.unreadBy.includes(uid ?? '')).length}</span></button>)}
			</div>
			{chatsLoading ? <LoadingState label="Loading conversations…" /> : (
				<div className={`dashboard-chat-layout${selectedChatId ? ' has-thread' : ''}`}>
					<section className="dashboard-message-list" aria-label="Conversations">
						{filteredChats.map((chat, index) => {
							const otherId = chat.participants.find((participantId) => participantId !== uid);
							const title = chat.participantNames?.[otherId ?? ''] || chat.listingTitle || 'Conversation';
							return <button className={`dashboard-message${selectedChatId === chat.id ? ' is-selected' : ''}`} type="button" key={chat.id} style={{ animationDelay: `${index * 50}ms` }} onClick={() => setSelectedChatId(chat.id)}><span className="dashboard-message__avatar">{title.slice(0, 2).toUpperCase()}</span><span className="dashboard-message__copy"><strong>{title}</strong><span>{chat.lastMessage || chat.listingTitle}</span></span><span className="dashboard-message__meta"><time>{formatDate(chat.updatedAt)}</time>{chat.unreadBy.includes(uid ?? '') && <span className="dashboard-message__unread">Unread</span>}</span></button>;
						})}
						{filteredChats.length === 0 && <p className="dashboard-message-list__empty">{messageFilter === 'UNREAD' ? 'No unread conversations.' : 'Your conversations with landlords will appear here.'}</p>}
					</section>
					{selectedChatId && (
						<section className="dashboard-thread" aria-label={`Conversation with ${conversationTitle}`}>
							<header className="dashboard-thread__header"><button type="button" className="dashboard-thread__back" aria-label="Back to conversations" onClick={() => setSelectedChatId(null)}><ArrowLeft size={18} /></button><span className="dashboard-message__avatar">{conversationTitle.slice(0, 2).toUpperCase()}</span><div><strong>{conversationTitle}</strong><span>{selectedChat?.listingTitle}</span></div></header>
							<div className="dashboard-thread__messages" aria-live="polite">{messagesLoading ? <LoadingState label="Loading messages…" /> : chatMessages.map((message) => <article key={message.id} className={`dashboard-chat-bubble${message.senderId === uid ? ' is-mine' : ''}`}><p>{message.text}</p><time>{formatDate(message.createdAt)}</time></article>)}{!messagesLoading && chatMessages.length === 0 && <p className="dashboard-thread__empty">Start the conversation by sending a message.</p>}</div>
							<form className="dashboard-thread__composer" onSubmit={handleSendMessage}><label className="sr-only" htmlFor="chat-message">Write a message</label><input id="chat-message" value={messageDraft} onChange={(event) => setMessageDraft(event.target.value)} placeholder="Write a message…" maxLength={2000} required /><button className="dashboard-primary-button" type="submit" disabled={isSubmitting || !messageDraft.trim()} aria-label="Send message">{isSubmitting ? <LoaderCircle size={17} className="dashboard-spinner" /> : <ArrowRight size={17} />}</button></form>
						</section>
					)}
				</div>
			)}
		</div>
	);

	const renderListHouse = () => (
		<div className="dashboard-view dashboard-view--narrow" key={activeTab}>
			<section className="dashboard-page-heading"><p className="dashboard-kicker"><Home size={15} /> For property owners</p><h1>List your home.</h1><p>Share accurate details so students can decide if your place is right for them.</p></section>
			<form className="dashboard-property-form" onSubmit={handleCreateListing}>
				<div className="dashboard-form-heading"><span><Plus size={18} /></span><div><h2>Property details</h2><p>All fields marked required must be completed before publishing.</p></div></div>
				<label className="dashboard-form-field">Property title<input required maxLength={100} value={listingDraft.title} onChange={(event) => setListingDraft({ ...listingDraft, title: event.target.value })} placeholder="e.g. Campus View Apartments" /></label>
				<div className="dashboard-form-row">
					<label className="dashboard-form-field">Nearby university<span className="dashboard-select-wrap"><select required value={listingDraft.universityId} onChange={(event) => setListingDraft({ ...listingDraft, universityId: event.target.value })}>{universities.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={16} /></span></label>
					<label className="dashboard-form-field">Room type<span className="dashboard-select-wrap"><select required value={listingDraft.roomType} onChange={(event) => setListingDraft({ ...listingDraft, roomType: event.target.value as RoomType })}>{roomTypes.map((type) => <option key={type}>{type}</option>)}</select><ChevronDown size={16} /></span></label>
				</div>
				<div className="dashboard-form-row">
					<label className="dashboard-form-field">Suburb<input required value={listingDraft.suburb} onChange={(event) => setListingDraft({ ...listingDraft, suburb: event.target.value })} placeholder="e.g. Mount Pleasant" /></label>
					<label className="dashboard-form-field">City<input required value={listingDraft.city} onChange={(event) => setListingDraft({ ...listingDraft, city: event.target.value })} placeholder="e.g. Harare" /></label>
				</div>
				<div className="dashboard-form-row">
					<label className="dashboard-form-field">Monthly rent (USD)<span className="dashboard-input-prefix"><span>$</span><input required min="1" type="number" value={listingDraft.rentUSD} onChange={(event) => setListingDraft({ ...listingDraft, rentUSD: event.target.value })} placeholder="150" /></span></label>
					<label className="dashboard-form-field">Required deposit (USD)<span className="dashboard-input-prefix"><span>$</span><input required min="0" type="number" value={listingDraft.depositUSD} onChange={(event) => setListingDraft({ ...listingDraft, depositUSD: event.target.value })} placeholder="150" /></span></label>
				</div>
				<label className="dashboard-form-field dashboard-form-field--distance">Distance to campus (km)<input required min="0" step="0.1" type="number" value={listingDraft.distanceToCampusKm} onChange={(event) => setListingDraft({ ...listingDraft, distanceToCampusKm: event.target.value })} placeholder="2.5" /></label>
				<fieldset className="dashboard-amenity-picker"><legend>Amenities</legend><div>{accommodationAmenities.map((amenity) => <label className="dashboard-checkbox" key={amenity}><input type="checkbox" checked={listingDraft.amenities.includes(amenity)} onChange={() => toggleListingAmenity(amenity)} /><span>{amenity}</span></label>)}</div></fieldset>
				<label className="dashboard-form-field">Property photos <span className="dashboard-upload-control"><Upload size={18} /><span>{propertyImages.length ? `${propertyImages.length} photo${propertyImages.length === 1 ? '' : 's'} selected` : 'Choose photos to upload'}</span><input type="file" accept="image/*" multiple onChange={handleImagesChange} /></span><small>Original image files are uploaded to your Firebase Storage listing folder.</small></label>
				{propertyImages.length > 0 && <ul className="dashboard-file-list">{propertyImages.map((file) => <li key={`${file.name}-${file.lastModified}`}>{file.name}</li>)}</ul>}
				<p className="dashboard-form-note"><ShieldCheck size={17} /><span>Listings are published as active. Verification is shown only after it is confirmed.</span></p>
				<button className="dashboard-primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? <><LoaderCircle size={16} className="dashboard-spinner" />Uploading and publishing…</> : <>Publish accommodation <ArrowRight size={16} /></>}</button>
			</form>
		</div>
	);

	const renderAccount = () => (
		<div className="dashboard-view dashboard-view--narrow" key={activeTab}>
			<section className="dashboard-page-heading"><p className="dashboard-kicker"><UserRound size={15} /> Your member space</p><h1>Account &amp; settings</h1><p>Keep your contact and verification details current.</p></section>
			{profileLoading ? <LoadingState label="Loading profile…" /> : (
				<>
					<form className="dashboard-property-form dashboard-account-form" onSubmit={handleProfileSave}>
						<div className="dashboard-account-profile"><span className="dashboard-account-avatar">{profileDraft.fullName ? profileDraft.fullName.slice(0, 1).toUpperCase() : <UserRound size={21} />}</span><div><h2>{profileDraft.fullName || 'Complete your profile'}</h2><p>{authUser?.email || profile?.email || 'Email unavailable'}</p></div><span className={`dashboard-account-status is-${profile?.verificationStatus ?? 'unverified'}`}>{profile?.verificationStatus ?? 'Unverified'}</span></div>
						<label className="dashboard-form-field">Full name<input required autoComplete="name" value={profileDraft.fullName} onChange={(event) => setProfileDraft({ ...profileDraft, fullName: event.target.value })} placeholder="Your full name" /></label>
						<label className="dashboard-form-field">Telephone number<input required type="tel" autoComplete="tel" pattern="\+263[0-9]{9}" value={profileDraft.phone} onChange={(event) => setProfileDraft({ ...profileDraft, phone: event.target.value })} placeholder="+263771234567" /><small>Use Zimbabwe country code and 9 digits, for example +263771234567.</small></label>
						<label className="dashboard-form-field">National ID number<input autoComplete="off" value={profileDraft.nationalId} onChange={(event) => setProfileDraft({ ...profileDraft, nationalId: event.target.value })} placeholder="Enter your national ID number" /></label>
						<div className="dashboard-account-preferences"><div><span>Default region</span><strong>Zimbabwe</strong></div><div><span>Currency</span><strong>USD ($) · Locked</strong></div><div><span>Account role</span><strong>{profile?.role ? profile.role[0].toUpperCase() + profile.role.slice(1) : 'Not set'}</strong></div></div>
						<button className="dashboard-primary-button" type="submit" disabled={isSavingProfile}>{isSavingProfile ? <><LoaderCircle size={16} className="dashboard-spinner" />Saving profile…</> : <>Save profile <Check size={16} /></>}</button>
					</form>
					<section className="dashboard-verification-panel"><div className="dashboard-form-heading"><span><ShieldCheck size={18} /></span><div><h2>Document verification</h2><p>Documents are stored privately for account review.</p></div></div>
						<VerificationUpload label="National ID" type="nationalId" url={profile?.verificationDocuments?.nationalId} uploading={uploadingDocument === 'nationalId'} onSelect={handleDocumentUpload} />
						{profile?.role === 'student' && <VerificationUpload label="Student ID" type="studentId" url={profile.verificationDocuments?.studentId} uploading={uploadingDocument === 'studentId'} onSelect={handleDocumentUpload} />}
						{profile?.role === 'landlord' && <p className="dashboard-verification-note">Landlord accounts can submit a National ID. Student ID upload is reserved for student accounts.</p>}
						{!profile?.role && <p className="dashboard-verification-note">Your account role has not been set in your users document. Ask an administrator to assign Student or Landlord before uploading role-specific documents.</p>}
					</section>
				</>
			)}
			<button className="dashboard-signout dashboard-signout--page" type="button" onClick={() => void handleSignOut()}><LogOut size={17} /> Sign out</button>
		</div>
	);

	if (authLoading) return <LoadingState label="Checking your secure session…" />;

	const activeContent = activeTab === 'Explore' || activeTab === 'Saved'
		? renderExplore()
		: activeTab === 'Messages'
			? renderMessages()
			: activeTab === 'List House'
				? renderListHouse()
				: renderAccount();

	return (
		<div className="dashboard-app">
			<aside className="dashboard-sidebar">
				<button className="dashboard-brand" type="button" onClick={() => changeTab('Explore')} aria-label="Hamaz Homes dashboard"><span className="dashboard-brand__mark"><Home size={21} /></span><span className="dashboard-brand__wordmark">hamaz<span>_homes</span></span></button>
				<p className="dashboard-sidebar__label">YOUR SPACE</p>
				<nav className="dashboard-sidebar__nav" aria-label="Dashboard navigation">
					{tabs.map(({ name, icon: Icon }) => <button key={name} className={`dashboard-nav-item${activeTab === name ? ' is-active' : ''}`} type="button" aria-current={activeTab === name ? 'page' : undefined} onClick={() => changeTab(name)}><Icon size={19} strokeWidth={1.8} /><span>{name}</span>{name === 'Saved' && savedIds.length > 0 && <span className="dashboard-nav-item__count">{savedIds.length}</span>}{name === 'Messages' && unreadCount > 0 && <span className="dashboard-nav-item__count">{unreadCount}</span>}</button>)}
				</nav>
				<div className="dashboard-sidebar__bottom"><div className="dashboard-sidebar__tip"><Sparkles size={17} /><p><strong>Find a place that feels right.</strong><span>Keep your profile up to date to connect with landlords.</span></p></div><div className="dashboard-sidebar__member"><span>{currentName.slice(0, 1).toUpperCase()}</span><div><strong>{currentName}</strong><small>{authUser?.email}</small></div><button type="button" aria-label="Sign out" onClick={() => void handleSignOut()}><LogOut size={17} /></button></div></div>
			</aside>

			<div className="dashboard-main">
				<header className="dashboard-topbar"><button className="dashboard-mobile-brand" type="button" onClick={() => changeTab('Explore')}><span><Home size={18} /></span>hamaz_homes</button><div className="dashboard-topbar__crumb"><span>MEMBER SPACE</span><strong>{activeTab}</strong></div><div className="dashboard-topbar__actions"><label className="dashboard-campus"><span>Campus</span><select aria-label="Select university" value={university} onChange={(event) => setUniversity(event.target.value)}>{universities.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15} /></label><button className="dashboard-topbar__profile" type="button" aria-label="Open account" onClick={() => changeTab('Account')}>{currentName.slice(0, 1).toUpperCase()}</button></div></header>
				<main className="dashboard-content">
					{error && <div className="dashboard-alert" role="alert"><CircleAlert size={18} /><span>{error}</span><button type="button" aria-label="Dismiss error" onClick={() => setError('')}><X size={17} /></button></div>}
					{notice && <div className="dashboard-success" role="status"><CheckCircle2 size={18} /><span>{notice}</span><button type="button" aria-label="Dismiss notice" onClick={() => setNotice('')}><X size={17} /></button></div>}
					{activeContent}
				</main>
			</div>

			<nav className="dashboard-mobile-nav" aria-label="Main navigation">{tabs.map(({ name, icon: Icon }) => <button key={name} className={`dashboard-mobile-nav__item${activeTab === name ? ' is-active' : ''}`} type="button" aria-current={activeTab === name ? 'page' : undefined} onClick={() => changeTab(name)}><Icon size={19} strokeWidth={1.8} /><span>{name === 'List House' ? 'List' : name}</span></button>)}</nav>

			{selectedListing && <ListingModal listing={selectedListing} imageIndex={selectedImageIndex} busy={isSubmitting} onClose={() => setSelectedListing(null)} onImageChange={setSelectedImageIndex} onMessage={() => void handleStartChat(selectedListing)} />}
		</div>
	);
}

function VerificationUpload({
	label,
	type,
	url,
	uploading,
	onSelect,
}: {
	label: string;
	type: VerificationDocumentType;
	url?: string;
	uploading: boolean;
	onSelect: (type: VerificationDocumentType, event: ChangeEvent<HTMLInputElement>) => void;
}) {
	return <div className="dashboard-verification-row"><div><strong>{label}</strong><p>{url ? 'Uploaded · pending administrator review' : 'Photo or PDF, up to 10 MB.'}</p>{url && <a href={url} target="_blank" rel="noreferrer">View uploaded file</a>}</div><label className="dashboard-file-button">{uploading ? <LoaderCircle size={16} className="dashboard-spinner" /> : <Upload size={16} />}{uploading ? 'Uploading…' : url ? 'Replace' : 'Upload'}<input type="file" accept="image/*,.pdf,application/pdf" disabled={uploading} onChange={(event) => onSelect(type, event)} /></label></div>;
}

function ListingModal({
	listing,
	imageIndex,
	busy,
	onClose,
	onImageChange,
	onMessage,
}: {
	listing: Accommodation;
	imageIndex: number;
	busy: boolean;
	onClose: () => void;
	onImageChange: (index: number) => void;
	onMessage: () => void;
}) {
	const images = listing.images ?? [];
	const phone = listing.landlordPhone;
	return <div className="dashboard-modal-backdrop" role="presentation" onClick={onClose}><section className="dashboard-modal" role="dialog" aria-modal="true" aria-labelledby="listing-dialog-title" onClick={(event) => event.stopPropagation()}>
		<div className="dashboard-modal__image-wrap">{images.length > 0 ? <img src={images[imageIndex]} alt={`${listing.title}, photo ${imageIndex + 1} of ${images.length}`} /> : <div className="dashboard-modal__no-image"><ImagePlus size={32} />No photos uploaded</div>}<button className="dashboard-modal__close" type="button" aria-label="Close home details" onClick={onClose}><X size={20} /></button>{images.length > 1 && <><button className="dashboard-gallery-arrow is-previous" type="button" aria-label="Previous photo" disabled={imageIndex === 0} onClick={() => onImageChange(Math.max(0, imageIndex - 1))}><ChevronLeft size={22} /></button><button className="dashboard-gallery-arrow is-next" type="button" aria-label="Next photo" disabled={imageIndex >= images.length - 1} onClick={() => onImageChange(Math.min(images.length - 1, imageIndex + 1))}><ChevronRight size={22} /></button><span className="dashboard-gallery-count">{imageIndex + 1} / {images.length}</span></>}</div>
		<div className="dashboard-modal__body"><p className="dashboard-kicker"><MapPin size={15} />{listing.universityId} · {listing.distanceToCampusKm} km from campus</p><h2 id="listing-dialog-title">{listing.title}</h2><p className="dashboard-modal__area"><MapPin size={16} />{listing.suburb}, {listing.city}</p><div className="dashboard-modal__facts"><span><BedDouble size={17} />{listing.roomType}</span><span><ShieldCheck size={17} />{listing.verificationStatus === 'verified' ? 'Verified home' : 'Verification not confirmed'}</span></div><div className="dashboard-amenity-badges">{listing.amenities?.length ? listing.amenities.map((amenity) => <span key={amenity}><Check size={14} />{amenity}</span>) : <p>No amenities provided.</p>}</div><div className="dashboard-landlord-contact"><div><span>Landlord contact</span><strong>{listing.landlordName || 'Landlord'}</strong></div>{phone ? <a href={`tel:${phone}`}>{phone}</a> : <span>Phone not provided</span>}</div><p className="dashboard-modal__description">{listing.distanceToCampusKm} km from campus · {listing.roomType} accommodation. Monthly rent ${listing.rentUSD} USD; required deposit ${listing.depositUSD} USD.</p><div className="dashboard-modal__actions"><p><strong>${listing.rentUSD}</strong><span>/ month · ${listing.depositUSD} deposit</span></p><button className="dashboard-primary-button" type="button" disabled={busy || !listing.landlordId} onClick={onMessage}>{busy ? <><LoaderCircle size={16} className="dashboard-spinner" />Opening…</> : <>Send Message <MessageCircle size={16} /></>}</button></div></div>
	</section></div>;
}