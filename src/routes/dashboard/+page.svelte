<script>
	import { authState } from '$lib/authStore.svelte.js';
	import { defaultTemples } from '$lib/templeData';
	import { toast } from '$lib/toastStore.svelte.js';
	import { Heart, Calendar, Landmark, MapPin, Search, ArrowRight, UserCheck, Star, Eye, X, Clock, Utensils, Gift, Hotel, Compass } from 'lucide-svelte';

	// Handle security redirect if not logged in
	$effect(() => {
		if (!authState.loading && !authState.user) {
			toast.add('Please login to access your user dashboard', 'info');
			window.location.href = '/login';
		}
	});

	// Default bookmarks for demo
	let favorites = $state(defaultTemples);
	let activeTempleModal = $state(null);
	let selectedGalleryImage = $state('');

	const upcomingFestivals = [
		{ name: 'Karthigai Deepam', month: 'Nov-Dec', temple: 'Arulmigu Arunachaleswarar Temple, Tiruvannamalai', ritual: 'Lighting of giant beacon on hilltop' },
		{ name: 'Chithirai Thiruvizha', month: 'Apr-May', temple: 'Meenakshi Amman Temple, Madurai', ritual: 'Celestial wedding ceremony' },
		{ name: 'Maha Shivaratri', month: 'Feb-Mar', temple: 'Brihadisvara Temple, Thanjavur', ritual: 'All-night prayers & Natyanjali dance festival' },
		{ name: 'Vaikunta Ekadasi', month: 'Dec-Jan', temple: 'Sri Ranganathaswamy Temple, Srirangam', ritual: 'Opening of Paramapada Vaasal' },
		{ name: 'Thaipusam', month: 'Jan-Feb', temple: 'Palani Murugan Temple, Palani', ritual: 'Grand festival where devotees carry Kavadi' }
	];

	function removeFavorite(id) {
		favorites = favorites.filter(f => f.id !== id);
		toast.add('Bookmark removed', 'info');
	}

	function openModal(temple) {
		activeTempleModal = temple;
		selectedGalleryImage = temple.thumbnail;
	}

	function closeModal() {
		activeTempleModal = null;
	}
</script>

{#if authState.user}
	<div class="max-w-7xl mx-auto px-4 py-12">
		
		<!-- Welcome Header -->
		<div class="glass-panel p-8 rounded-2xl border border-gold-500/10 mb-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
			<div class="relative z-10">
				<div class="flex items-center gap-2 text-gold-400 font-mono text-xs uppercase tracking-widest">
					<UserCheck class="w-4 h-4" /> USER SESSION SECURE
				</div>
				<h1 class="text-3xl font-black font-serif text-gold-200 mt-2 uppercase">WELCOME USER, {authState.profile?.name || 'User'}!</h1>
				<p class="text-xs text-gold-100/60 mt-1">Manage your spiritual bookmarks, festival timetables, and travel itineraries.</p>
			</div>
			
			<div class="flex items-center gap-3">
				<a href="/" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-600 to-gold-800 text-mystic-dark font-bold text-xs shadow-md flex items-center gap-1.5 hover:scale-105 transition-all">
					<Compass class="w-4 h-4" /> Explore All Temples
				</a>
				<div class="flex items-center gap-2 py-2 px-4 rounded-xl bg-gold-950/20 border border-gold-500/15 text-xs text-gold-400 font-mono">
					Role: <span class="font-bold text-gold-200 uppercase">{authState.profile?.role || 'user'}</span>
				</div>
			</div>
		</div>

		<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
			
			<!-- Favorites / Bookmarks Column -->
			<div class="lg:col-span-8 flex flex-col gap-6">
				<div class="flex justify-between items-center">
					<h2 class="text-xl font-bold font-serif tracking-wider text-gold-200 flex items-center gap-2">
						<Heart class="w-5 h-5 text-rose-500 fill-rose-500" /> FAVORITE SHRINES ({favorites.length})
					</h2>
					<span class="text-xs text-gold-500/70 font-mono">Click card to view map and information</span>
				</div>

				{#if favorites.length === 0}
					<div class="glass-panel p-12 rounded-xl text-center border border-gold-500/5">
						<Landmark class="w-12 h-12 text-gold-500/15 mx-auto mb-3" />
						<p class="text-sm text-gold-200/50">Your bookmark collection is empty.</p>
						<a href="/" class="text-xs text-gold-400 hover:text-gold-300 font-bold underline mt-2 block">Browse and bookmark temples</a>
					</div>
				{:else}
					<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
						{#each favorites as temple}
							<div 
								role="button" 
								tabindex="0" 
								class="glass-card rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer group" 
								onclick={() => openModal(temple)}
								onkeydown={(e) => e.key === 'Enter' && openModal(temple)}>
								
								<div class="relative aspect-video bg-mystic-dark">
									<img src={temple.thumbnail} alt={temple.name} class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
									<button 
										onclick={(e) => { e.stopPropagation(); removeFavorite(temple.id); }}
										class="absolute top-3 right-3 p-1.5 rounded-full bg-mystic-dark/95 border border-rose-500/30 text-rose-400 hover:bg-rose-950 transition-colors"
										title="Remove bookmark"
									>
										<Heart class="w-4 h-4 fill-rose-500 text-rose-500" />
									</button>
									<span class="absolute bottom-3 left-3 px-2.5 py-0.5 rounded bg-mystic-dark/85 border border-gold-500/20 text-[9px] font-mono text-gold-300 uppercase">
										{temple.district}
									</span>
								</div>
								
								<div class="p-5">
									<span class="text-[9px] tracking-widest uppercase font-mono text-gold-500">{temple.history.dynasty}</span>
									<h3 class="text-lg font-bold font-serif text-gold-200 uppercase mt-1 group-hover:text-gold-400 transition-colors">{temple.name}</h3>
									
									<div class="mt-4 pt-3 border-t border-gold-500/5 flex justify-between items-center text-xs text-gold-100/60 font-mono">
										<span>Hours: {temple.timings.opening} - {temple.timings.closing}</span>
										
										<button 
											onclick={(e) => { e.stopPropagation(); openModal(temple); }} 
											class="flex items-center gap-1 text-gold-400 hover:text-gold-200 font-bold font-sans">
											Map & Info <ArrowRight class="w-3.5 h-3.5" />
										</button>
									</div>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>

			<!-- Calendar Column -->
			<div class="lg:col-span-4 flex flex-col gap-6">
				<h2 class="text-xl font-bold font-serif tracking-wider text-gold-200 flex items-center gap-2">
					<Calendar class="w-5 h-5 text-gold-500" /> FESTIVAL CALENDAR
				</h2>

				<div class="glass-panel p-5 rounded-2xl border border-gold-500/10 flex flex-col gap-4">
					{#each upcomingFestivals as festival}
						<div class="p-4 bg-mystic-dark/60 border border-gold-500/5 rounded-xl flex flex-col gap-1 hover:border-gold-500/20 transition-all">
							<div class="flex justify-between items-center">
								<span class="text-xs font-bold text-gold-400 font-serif uppercase tracking-wide">{festival.name}</span>
								<span class="text-[10px] font-mono bg-gold-500/10 border border-gold-500/20 px-2 py-0.5 rounded text-gold-300">{festival.month}</span>
							</div>
							<span class="text-[11px] font-semibold text-gold-200/90">{festival.temple}</span>
							<p class="text-[10px] text-gold-100/50 italic leading-relaxed mt-1">{festival.ritual}</p>
						</div>
					{/each}
				</div>
			</div>

		</div>

		<!-- Standard Temple Details Modal with Left-Side Google Map -->
		{#if activeTempleModal}
			<div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-mystic-dark/95 backdrop-blur-md overflow-y-auto animate-fade-in-up">
				<div class="max-w-6xl w-full glass-panel border border-gold-500/20 rounded-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col">
					
					<!-- Modal Header -->
					<div class="p-6 border-b border-gold-500/10 flex justify-between items-center bg-mystic-dark/95">
						<div>
							<span class="text-xs text-gold-500 font-mono tracking-widest uppercase">{activeTempleModal.district} • {activeTempleModal.history.dynasty}</span>
							<h2 class="text-2xl md:text-3xl font-black font-serif text-gold-400 text-glow-gold uppercase">{activeTempleModal.name}</h2>
						</div>
						
						<button onclick={closeModal} class="p-2 rounded-full border border-gold-500/20 text-gold-400 hover:text-gold-200 hover:bg-gold-500/10">
							<X class="w-6 h-6" />
						</button>
					</div>

					<!-- Modal Body Split: Left-Side Map & Right-Side Pictures & Info -->
					<div class="p-6 overflow-y-auto flex-grow">
						<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
							
							<!-- LEFT SIDE: Interactive Google Map Display -->
							<div class="lg:col-span-5 flex flex-col gap-4">
								<div class="flex items-center justify-between">
									<h3 class="text-xs font-mono uppercase tracking-widest text-gold-400 flex items-center gap-1.5">
										<MapPin class="w-4 h-4 text-gold-500" /> Live Google Map Location
									</h3>
									<span class="text-[10px] text-gold-500/60 font-mono">{activeTempleModal.latitude}, {activeTempleModal.longitude}</span>
								</div>

								<!-- Embedded Google Map Frame -->
								<div class="w-full aspect-square sm:aspect-video lg:aspect-square rounded-2xl overflow-hidden border-2 border-gold-500/20 shadow-2xl relative bg-mystic-dark">
									<iframe 
										title="Google Map location for {activeTempleModal.name}"
										src="https://maps.google.com/maps?q={activeTempleModal.latitude},{activeTempleModal.longitude}&z=14&output=embed"
										width="100%" 
										height="100%" 
										style="border:0;" 
										allowfullscreen="" 
										loading="lazy" 
										referrerpolicy="no-referrer-when-downgrade"
										class="w-full h-full"
									></iframe>
								</div>

								<!-- Address & Navigation Button -->
								<div class="p-4 bg-mystic-dark/80 rounded-xl border border-gold-500/15 flex flex-col gap-2">
									<span class="text-[10px] text-gold-500 font-mono uppercase">Full Address</span>
									<p class="text-xs text-gold-200/90 leading-relaxed font-light">{activeTempleModal.address}</p>
									
									<a 
										href="https://www.google.com/maps/search/?api=1&query={activeTempleModal.latitude},{activeTempleModal.longitude}" 
										target="_blank" 
										class="w-full py-2.5 mt-2 rounded-xl bg-gradient-to-r from-gold-600 to-gold-800 hover:from-gold-500 hover:to-gold-700 text-mystic-dark font-bold text-xs shadow-md flex items-center justify-center gap-2">
										<MapPin class="w-4 h-4" /> Open in Google Maps App
									</a>
								</div>

								<!-- Photo Gallery Thumbnails -->
								{#if activeTempleModal.galleryImages?.length > 1}
									<div class="mt-2">
										<span class="text-xs font-mono uppercase tracking-widest text-gold-500 mb-2 block">Photo Gallery</span>
										<div class="flex gap-3 overflow-x-auto pb-2">
											{#each activeTempleModal.galleryImages as imgUrl}
												<button 
													onclick={() => selectedGalleryImage = imgUrl}
													class="w-24 h-16 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-transform hover:scale-105 {selectedGalleryImage === imgUrl ? 'border-gold-400' : 'border-gold-500/20 opacity-60'}">
													<img src={imgUrl} alt="Thumbnail" class="w-full h-full object-cover" />
												</button>
											{/each}
										</div>
									</div>
								{/if}
							</div>

							<!-- RIGHT SIDE: Pictures & Detailed Information -->
							<div class="lg:col-span-7 flex flex-col gap-6">
								
								<!-- Main High Res Image -->
								<div class="aspect-video w-full rounded-2xl overflow-hidden border border-gold-500/20 relative bg-mystic-dark shadow-xl group">
									<img src={selectedGalleryImage} alt={activeTempleModal.name} class="w-full h-full object-cover" />
								</div>

								<!-- Main Info Grid -->
								<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div class="p-4 bg-mystic-dark/60 rounded-xl border border-gold-500/10">
										<span class="text-xs text-gold-500 font-mono uppercase tracking-wider">Main Deity</span>
										<p class="text-sm font-bold text-gold-200 mt-1">{activeTempleModal.mainDeity}</p>
									</div>
									<div class="p-4 bg-mystic-dark/60 rounded-xl border border-gold-500/10">
										<span class="text-xs text-gold-500 font-mono uppercase tracking-wider">Opening Hours</span>
										<p class="text-sm font-bold text-gold-200 mt-1 flex items-center gap-1.5"><Clock class="w-4 h-4 text-gold-500" /> {activeTempleModal.timings.opening} - {activeTempleModal.timings.closing}</p>
									</div>
									<div class="p-4 bg-mystic-dark/60 rounded-xl border border-gold-500/10 sm:col-span-2">
										<span class="text-xs text-gold-500 font-mono uppercase tracking-wider">Best Time to Visit</span>
										<p class="text-sm font-bold text-gold-200 mt-1 flex items-center gap-1.5"><Star class="w-4 h-4 text-gold-500" /> {activeTempleModal.timings.bestTimeToVisit}</p>
									</div>
								</div>

								<!-- History & Architecture -->
								<div class="space-y-3">
									<h3 class="text-sm font-mono uppercase tracking-widest text-gold-400">History & Architecture</h3>
									<p class="text-sm text-gold-200/80 leading-relaxed font-light">{activeTempleModal.history.summary}</p>
									<div class="p-4 bg-gold-950/20 border border-gold-500/10 rounded-xl">
										<span class="text-xs font-mono text-gold-500 uppercase block mb-1">Architecture Style</span>
										<p class="text-xs text-gold-200/90 leading-relaxed">{activeTempleModal.history.architecture}</p>
									</div>
								</div>

								<!-- Famous Foods -->
								{#if activeTempleModal.foods?.length}
									<div>
										<h3 class="text-sm font-mono uppercase tracking-widest text-gold-400 mb-3 flex items-center gap-1.5"><Utensils class="w-4 h-4 text-gold-500" /> Nearby Famous Foods</h3>
										<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
											{#each activeTempleModal.foods as food}
												<div class="p-4 bg-mystic-dark/80 border border-gold-500/10 rounded-xl">
													<h4 class="text-xs font-bold text-gold-300 uppercase">{food.name}</h4>
													<p class="text-xs text-gold-200/70 mt-1">{food.description}</p>
													<span class="text-[10px] font-mono text-gold-500 block mt-2">Available at: {food.restaurant}</span>
												</div>
											{/each}
										</div>
									</div>
								{/if}

								<!-- Traditional Toys & Dolls -->
								{#if activeTempleModal.traditionalToys?.length}
									<div>
										<h3 class="text-sm font-mono uppercase tracking-widest text-gold-400 mb-3 flex items-center gap-1.5"><Gift class="w-4 h-4 text-gold-500" /> Traditional Dolls & Handicrafts</h3>
										<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
											{#each activeTempleModal.traditionalToys as toy}
												<div class="p-4 bg-mystic-dark/80 border border-gold-500/10 rounded-xl">
													<div class="flex justify-between items-start">
														<h4 class="text-xs font-bold text-gold-300 uppercase">{toy.name}</h4>
														<span class="text-[10px] font-mono text-gold-400 border border-gold-500/20 px-2 py-0.5 rounded">{toy.price}</span>
													</div>
													<p class="text-xs text-gold-200/70 mt-1">{toy.description}</p>
												</div>
											{/each}
										</div>
									</div>
								{/if}

								<!-- Nearby Hotels -->
								{#if activeTempleModal.hotels?.length}
									<div>
										<h3 class="text-sm font-mono uppercase tracking-widest text-gold-400 mb-3 flex items-center gap-1.5"><Hotel class="w-4 h-4 text-gold-500" /> Nearby Hotels</h3>
										<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
											{#each activeTempleModal.hotels as hotel}
												<div class="p-4 bg-mystic-dark/80 border border-gold-500/10 rounded-xl flex justify-between items-center">
													<div>
														<h4 class="text-xs font-bold text-gold-200 uppercase">{hotel.name}</h4>
														<span class="text-[10px] text-gold-500 font-mono">{hotel.distance} away • ⭐ {hotel.rating}</span>
														<p class="text-xs font-semibold text-gold-400 mt-1">{hotel.price}</p>
													</div>
													<span class="text-[10px] text-gold-300 border border-gold-500/20 px-2 py-1 rounded">{hotel.contact}</span>
												</div>
											{/each}
										</div>
									</div>
								{/if}

							</div>

						</div>
					</div>

				</div>
			</div>
		{/if}
	</div>
{/if}
