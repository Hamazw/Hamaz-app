import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

type Tab = 'Explore' | 'Saved' | 'List House' | 'Messages' | 'Account';
type Listing = {
	id: number;
	title: string;
	area: string;
	price: number;
	beds: number;
	verified: boolean;
	university: string;
	image: string;
};

const universities = ['BUSE', 'UZ', 'MSU', 'HIT', 'NUST', 'CUT', 'GZU'];
const tabs: { name: Tab; icon: string }[] = [
	{ name: 'Explore', icon: '🏠' },
	{ name: 'Saved', icon: '🖤' },
	{ name: 'List House', icon: '➕' },
	{ name: 'Messages', icon: '💬' },
	{ name: 'Account', icon: '👤' },
];

const initialListings: Listing[] = [
	{ id: 1, title: 'Sunnyvale Student Residence', area: 'Mount Pleasant, Harare', price: 180, beds: 2, verified: true, university: 'UZ', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85' },
	{ id: 2, title: 'Modern Shared Apartment', area: 'Belvedere, Harare', price: 125, beds: 3, verified: true, university: 'UZ', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85' },
	{ id: 3, title: 'The Garden Rooms', area: 'Gweru, Midlands', price: 95, beds: 1, verified: false, university: 'MSU', image: 'https://images.unsplash.com/photo-160004跳000000000000?auto=format&fit=crop&w=1000&q=85' },
	{ id: 4, title: 'Campus View Cottage', area: 'Chinhoyi, Mashonaland West', price: 140, beds: 2, verified: true, university: 'CUT', image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85' },
	{ id: 5, title: 'Quiet Study House', area: 'Bulawayo, Matabeleland', price: 110, beds: 2, verified: true, university: 'NUST', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85' },
	{ id: 6, title: 'The Loft at Hillside', area: 'Bulawayo, Matabeleland', price: 160, beds: 1, verified: false, university: 'HIT', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85' },
];

export default function DashboardLayout() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState<Tab>('Explore');
	const [university, setUniversity] = useState('UZ');
	const [search, setSearch] = useState('');
	const [saved, setSaved] = useState<number[]>([]);
	const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
	const [messageFilter, setMessageFilter] = useState<'All' | 'Unread' | 'Read'>('All');
	const [notice, setNotice] = useState('');
	const [listings, setListings] = useState(initialListings);
	const [houseTitle, setHouseTitle] = useState('');
	const [housePrice, setHousePrice] = useState('');

	const visibleListings = useMemo(() => {
		const source = activeTab === 'Saved' ? listings.filter((item) => saved.includes(item.id)) : listings;
		const query = search.trim().toLowerCase();
		return source.filter((item) =>
			(item.university === university || activeTab === 'Saved') &&
			(!query || `${item.title} ${item.area} ${item.university}`.toLowerCase().includes(query)),
		);
	}, [activeTab, listings, saved, search, university]);

	const toggleSaved = (id: number) => {
		setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
	};

	const submitHouse = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!houseTitle.trim() || !housePrice) return;
		const newListing: Listing = {
			id: Date.now(),
			title: houseTitle.trim(),
			area: 'New listing · Harare',
			price: Number(housePrice),
			beds: 1,
			verified: false,
			university,
			image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85',
		};
		setListings((current) => [newListing, ...current]);
		setHouseTitle('');
		setHousePrice('');
		setNotice('Your house has been added to your listings.');
		window.setTimeout(() => setNotice(''), 3500);
	};

	const renderExplore = () => (
		<>
			<section className="mb-8 rounded-3xl bg-gradient-to-r from-blue-700 to-blue-500 px-6 py-8 text-white sm:px-10 sm:py-10">
				<p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-blue-100">Find your place</p>
				<h1 className="max-w-xl text-3xl font-bold leading-tight sm:text-4xl">A home that makes student life feel like home.</h1>
				<p className="mt-3 max-w-lg text-blue-100">Discover trusted student accommodation near your campus.</p>
			</section>
			<div className="mb-5 flex items-end justify-between gap-3">
				<div><h2 className="text-xl font-bold text-slate-900">Homes near {university}</h2><p className="mt-1 text-sm text-slate-500">Handpicked stays for your next chapter</p></div>
				<span className="hidden rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 sm:inline-flex">{visibleListings.length} places</span>
			</div>
			{visibleListings.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
				{visibleListings.map((listing) => <article key={listing.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
					<button type="button" onClick={() => setSelectedListing(listing)} className="relative block h-52 w-full overflow-hidden text-left">
						<img src={listing.image} alt={listing.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
						{listing.verified && <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">✓ Verified</span>}
						<span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700">{listing.university}</span>
					</button>
					<div className="p-4">
						<div className="flex items-start justify-between gap-3"><button type="button" onClick={() => setSelectedListing(listing)} className="text-left font-bold text-slate-900 hover:text-blue-700">{listing.title}</button>
							<button type="button" aria-label={saved.includes(listing.id) ? 'Remove from saved' : 'Save home'} onClick={() => toggleSaved(listing.id)} className={`text-xl ${saved.includes(listing.id) ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'}`}>{saved.includes(listing.id) ? '♥' : '♡'}</button></div>
						<p className="mt-1 text-sm text-slate-500">⌖ {listing.area}</p>
						<div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"><span className="text-sm text-slate-500">{listing.beds} bedroom{listing.beds === 1 ? '' : 's'}</span><p className="font-bold text-slate-900"><span className="text-lg">${listing.price}</span><span className="text-xs font-normal text-slate-500"> / month</span></p></div>
					</div>
				</article>)}
			</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">No homes found. Try another search or university.</div>}
		</>
	);

	const renderMessages = () => {
		const messages = [
			{ name: 'Tariro M.', detail: 'Is the room still available?', time: '10:42 AM', unread: true, initials: 'TM' },
			{ name: 'Brighton Properties', detail: 'Thanks for your enquiry!', time: 'Yesterday', unread: false, initials: 'BP' },
			{ name: 'Nyasha K.', detail: 'Can I schedule a viewing this week?', time: 'Mon', unread: true, initials: 'NK' },
		].filter((message) => messageFilter === 'All' || (messageFilter === 'Unread' ? message.unread : !message.unread));
		return <section><div className="mb-6"><h1 className="text-2xl font-bold text-slate-900">Messages</h1><p className="mt-1 text-slate-500">Keep in touch with landlords and housemates.</p></div>
			<div className="mb-4 flex gap-2">{(['All', 'Unread', 'Read'] as const).map((filter) => <button key={filter} onClick={() => setMessageFilter(filter)} className={`rounded-full px-4 py-2 text-sm font-semibold ${messageFilter === filter ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{filter}</button>)}</div>
			<div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">{messages.map((message) => <button key={message.name} onClick={() => setNotice(`Opening your conversation with ${message.name}…`)} className="flex w-full items-center gap-4 border-b border-slate-100 p-4 text-left last:border-0 hover:bg-slate-50"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">{message.initials}</span><span className="min-w-0 flex-1"><span className="flex justify-between gap-3"><strong className="text-slate-900">{message.name}</strong><small className="text-slate-400">{message.time}</small></span><span className="mt-1 block truncate text-sm text-slate-500">{message.detail}</span></span>{message.unread && <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />}</button>)}{!messages.length && <p className="p-8 text-center text-slate-500">No {messageFilter.toLowerCase()} messages.</p>}</div>
		</section>;
	};

	const renderContent = () => {
		if (activeTab === 'Explore' || activeTab === 'Saved') return <>{activeTab === 'Saved' && <div className="mb-6"><h1 className="text-2xl font-bold text-slate-900">Saved homes</h1><p className="mt-1 text-slate-500">Your shortlist, all in one place.</p></div>}{renderExplore()}</>;
		if (activeTab === 'Messages') return renderMessages();
		if (activeTab === 'List House') return <section className="mx-auto max-w-2xl"><h1 className="text-2xl font-bold text-slate-900">List your house</h1><p className="mb-6 mt-1 text-slate-500">Connect your property with students looking for a place to call home.</p><form onSubmit={submitHouse} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"><label className="block text-sm font-semibold text-slate-700">Property name<input required value={houseTitle} onChange={(event) => setHouseTitle(event.target.value)} placeholder="e.g. Campus View Apartments" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label><div className="grid gap-5 sm:grid-cols-2"><label className="block text-sm font-semibold text-slate-700">Monthly rent (USD)<input required min="1" type="number" value={housePrice} onChange={(event) => setHousePrice(event.target.value)} placeholder="150" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label><label className="block text-sm font-semibold text-slate-700">Nearby university<select value={university} onChange={(event) => setUniversity(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-normal">{universities.map((item) => <option key={item}>{item}</option>)}</select></label></div><label className="block text-sm font-semibold text-slate-700">Property photos<input type="file" accept="image/*" multiple className="mt-2 block w-full rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-semibold file:text-blue-700" /></label><label className="block text-sm font-semibold text-slate-700">Description<textarea rows={4} placeholder="Share what makes your place special…" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label><button className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 sm:w-auto">Publish listing</button></form></section>;
		return <section className="mx-auto max-w-3xl"><h1 className="text-2xl font-bold text-slate-900">Account</h1><p className="mb-6 mt-1 text-slate-500">Manage your profile and preferences.</p><div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="flex items-center gap-4 border-b border-slate-100 p-5"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">HM</span><div><h2 className="font-bold text-slate-900">Hamaz Member</h2><p className="text-sm text-slate-500">Student account</p></div><button className="ml-auto rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Edit profile</button></div><div className="divide-y divide-slate-100"><div className="flex items-center justify-between p-5"><div><p className="font-semibold text-slate-800">National ID verification</p><p className="mt-1 text-sm text-slate-500">Verify your identity to build trust.</p></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">Not verified</span></div><div className="flex items-center justify-between p-5"><div><p className="font-semibold text-slate-800">Currency</p><p className="mt-1 text-sm text-slate-500">Prices are displayed in US dollars.</p></div><span className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">USD $</span></div><button onClick={() => navigate('/login')} className="w-full p-5 text-left font-semibold text-rose-600 hover:bg-rose-50">Sign out</button></div></div></section>;
	};

	return <div className="min-h-screen bg-slate-50 text-slate-900">
		<header className="fixed inset-x-0 top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
			<div className="mx-auto flex h-[72px] max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
				<button onClick={() => { setActiveTab('Explore'); navigate('/dashboard'); }} className="flex shrink-0 items-center gap-2 text-left"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-lg text-white">⌂</span><span className="hidden text-lg font-extrabold tracking-tight sm:inline">Hamaz <span className="text-blue-600">Homes</span></span></button>
				<select aria-label="Select university" value={university} onChange={(event) => setUniversity(event.target.value)} className="ml-1 max-w-[105px] rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm font-semibold text-slate-700 outline-none focus:border-blue-500 sm:ml-5 sm:max-w-none sm:px-3">{universities.map((item) => <option key={item} value={item}>{item}</option>)}</select>
				<label className="ml-auto flex min-w-0 max-w-md flex-1 items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5 text-slate-400 focus-within:ring-2 focus-within:ring-blue-200"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search homes or areas" className="w-full min-w-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" /></label>
				<button onClick={() => setActiveTab('Account')} aria-label="Open account" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 ring-2 ring-white">HM</button>
			</div>
		</header>
		<main className="mx-auto min-h-screen max-w-7xl px-4 pb-28 pt-24 sm:px-6 lg:px-8">{renderContent()}</main>
		<nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"><div className="mx-auto flex max-w-3xl items-center justify-around px-2 py-2 sm:py-3">{tabs.map((tab) => <button key={tab.name} onClick={() => { setActiveTab(tab.name); setSearch(''); }} className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-semibold transition sm:text-xs ${activeTab === tab.name ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'}`}><span className={`flex h-8 w-10 items-center justify-center rounded-xl text-lg ${activeTab === tab.name ? 'bg-blue-50' : ''}`}>{tab.icon}</span><span className="truncate">{tab.name}</span></button>)}</div></nav>
		{notice && <div role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-lg">{notice}</div>}
		{selectedListing && <div role="dialog" aria-modal="true" aria-label={selectedListing.title} className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 p-4 sm:p-8" onClick={() => setSelectedListing(null)}><div className="mx-auto my-4 max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="relative h-64 sm:h-[420px]"><img src={selectedListing.image} alt={selectedListing.title} className="h-full w-full object-cover"/><button onClick={() => setSelectedListing(null)} aria-label="Close details" className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl text-slate-800 shadow">×</button></div><div className="p-6 sm:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold text-blue-700">Near {selectedListing.university}</p><h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{selectedListing.title}</h2><p className="mt-2 text-slate-500">⌖ {selectedListing.area}</p></div><p className="text-xl font-bold">${selectedListing.price}<span className="text-sm font-normal text-slate-500"> / month</span></p></div><div className="mt-6 flex flex-wrap items-center gap-3"><span className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700">{selectedListing.beds} bedroom{selectedListing.beds === 1 ? '' : 's'}</span>{selectedListing.verified && <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">✓ Verified property</span>}</div><p className="mt-6 leading-relaxed text-slate-600">A welcoming student home with comfortable spaces to study, relax, and feel at home. Contact the host to arrange a viewing and learn more.</p><button onClick={() => { setSelectedListing(null); setActiveTab('Messages'); }} className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700">Message host</button></div></div></div>}
	</div>;
}
