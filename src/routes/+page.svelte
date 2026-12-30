<script>
	import { defaultTemples } from '$lib/templeData';
	import { authState } from '$lib/authStore.svelte.js';
	import { goto } from '$app/navigation';
	import { browser } from '$app/environment';
	import { 
		Compass, Search, MapPin, Landmark, ArrowRight, ShieldCheck, Star, Lock, Eye, X, 
		Clock, Heart, Phone, Globe, Utensils, Gift, Hotel, User, Sparkles 
	} from 'lucide-svelte';
	import AIIdentifier from '$lib/components/AIIdentifier.svelte';

	let searchQuery = $state('');
	let selectedCategory = $state('All');
	let activeTempleModal = $state(null);
	let selectedGalleryImage = $state('');
	let showAIIdentifier = $state(false);

	let scrollY = $state(0);
	const categories = ['All', 'Chola', 'Pandya', 'Nayak', 'UNESCO World Heritage'];

	// Filter temples in real time
	let filteredTemples = $derived(
		defaultTemples.filter(temple => {
			const query = searchQuery.toLowerCase();
			const matchesSearch = 
				temple.name.toLowerCase().includes(query) ||
				temple.district.toLowerCase().includes(query) ||
				temple.mainDeity.toLowerCase().includes(query) ||
				temple.history.architecture.toLowerCase().includes(query) ||
				temple.foods.some(f => f.name.toLowerCase().includes(query)) ||
				temple.traditionalToys.some(t => t.name.toLowerCase().includes(query)) ||
				temple.festivals.some(f => f.name.toLowerCase().includes(query));

			const matchesCategory = 
				selectedCategory === 'All' ||
				(selectedCategory === 'UNESCO World Heritage' && (temple.id === 'thanjavur-brihadisvara' || temple.id === 'mahabalipuram-shore-temple')) ||
				(selectedCategory === 'Chola' && temple.history.dynasty.includes('Chola')) ||
				(selectedCategory === 'Pandya' && temple.history.dynasty.includes('Pandyan')) ||
				(selectedCategory === 'Nayak' && temple.history.dynasty.includes('Nayak'));

			return matchesSearch && matchesCategory;
		})
	);

	function openModal(temple) {
		activeTempleModal = temple;
		selectedGalleryImage = temple.thumbnail;
	}

	function closeModal() {
		activeTempleModal = null;
	}

	// Redirect unauthenticated visitors to the animated intro page
	$effect(() => {
		if (browser && !authState.loading && !authState.user) {
			goto('/intro');
		}
	});
</script>

<svelte:window bind:scrollY={scrollY} />

{#if !authState.user}
	<!-- Premium Fixed Top Navigation Bar -->
	<header class="fixed top-0 left-0 right-0 h-[80px] z-[100] bg-gradient-to-b from-[#0F0705] to-[#1A0F08]/95 backdrop-blur-md border-b border-[#F4B942]/30 shadow-[0_4px_30px_rgba(244,185,66,0.1)] flex items-center justify-between px-4 sm:px-8 lg:px-12 transition-all">
		<!-- Logo -->
		<div class="flex items-center gap-4">
			<div class="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-[#F4B942] to-[#E68A00] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(244,185,66,0.3)]">
				<Landmark class="w-6 h-6 sm:w-7 sm:h-7 text-[#0F0705]" />
			</div>
			<div class="flex flex-col">
				<h1 class="font-serif font-bold text-lg sm:text-2xl tracking-wider text-[#F4B942] uppercase leading-none">Living Legacy</h1>
				<span class="font-mono text-[8px] sm:text-[10px] tracking-[0.2em] text-[#F4B942]/80 uppercase mt-1">TN Temple Archive</span>
			</div>
		</div>

		<!-- Actions -->
		<div class="flex items-center gap-3 sm:gap-4">
			<a href="/login" class="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full border border-[#F4B942]/50 hover:border-[#F4B942] bg-transparent text-[#F4B942] hover:bg-[#F4B942]/10 transition-all font-sans font-semibold text-xs sm:text-sm tracking-wide">
				<User class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
				<span class="hidden sm:inline">User Login</span>
				<span class="inline sm:hidden">Login</span>
			</a>
			<a href="/admin/login" class="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-[#F4B942] to-[#E68A00] hover:from-[#f5c35b] hover:to-[#f09a1a] text-[#0F0705] transition-all font-sans font-bold text-xs sm:text-sm tracking-wide shadow-[0_0_20px_rgba(244,185,66,0.2)] border border-transparent">
				<ShieldCheck class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
				<span class="hidden sm:inline">Admin Login</span>
				<span class="inline sm:hidden">Admin</span>
			</a>
		</div>
		
		<!-- Bottom Golden Glow -->
		<div class="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#F4B942]/60 to-transparent shadow-[0_0_15px_#F4B942]"></div>
	</header>

	<!-- Unauthenticated Landing Page -->
	<section class="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-20">
		<div class="absolute inset-0 bg-cover bg-center bg-no-repeat bg-[url('https://images.unsplash.com/photo-1600100397608-f010e42edaba?q=80&w=1620&auto=format&fit=crop')] scale-105 duration-1000"></div>
		<div class="absolute inset-0 bg-gradient-to-t from-[#070403] via-[#070403]/70 to-[#0F0705]/50"></div>
		
		<div class="relative z-10 max-w-3xl w-full mx-auto px-4 text-center animate-fade-in-up flex flex-col items-center">
			<span class="inline-block px-4 py-1.5 rounded-full bg-gold-500/10 border border-gold-400/25 text-xs text-gold-400 font-mono tracking-widest uppercase mb-4 shadow-sm">
				Explore The Sacred Past
			</span>
			<h2 class="text-4xl sm:text-6xl font-serif font-black tracking-wider text-glow-gold text-gold-200 uppercase leading-[1.1] mb-6">
				TAMIL NADU <br/><span class="text-gold-400">TEMPLE ARCHIVE</span>
			</h2>
			<p class="text-sm md:text-base text-gold-100/70 max-w-2xl mx-auto font-light leading-relaxed mb-8">
				Please sign in or create an account to explore the rich history, architecture, local delicacies, and traditional handicrafts of Tamil Nadu's ancient temples.
			</p>
			
			<div class="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md">
				<a 
					href="/login" 
					class="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-[#F4B942] to-[#E68A00] hover:from-[#f5c35b] hover:to-[#f09a1a] text-[#0F0705] font-bold text-sm shadow-lg shadow-[#F4B942]/20 transition-all uppercase text-center flex items-center justify-center gap-2">
					<User class="w-4 h-4" /> Get Started
				</a>
			</div>
		</div>
	</section>
{:else}
	<!-- Authenticated Temple Explorer View -->
	<section class="relative min-h-[75vh] flex items-center justify-center overflow-hidden border-b border-gold-500/10">
		<div class="absolute inset-0 bg-cover bg-center bg-no-repeat bg-[url('https://images.unsplash.com/photo-1600100397608-f010e42edaba?q=80&w=1620&auto=format&fit=crop')] scale-105 duration-1000"></div>
		<div class="absolute inset-0 bg-gradient-to-t from-[#070403] via-[#070403]/85 to-transparent"></div>
		
		<div class="relative z-10 max-w-5xl mx-auto px-4 text-center mt-8 animate-fade-in-up">
			<span class="inline-block px-4 py-1.5 rounded-full bg-gold-500/10 border border-gold-400/25 text-xs text-gold-400 font-mono tracking-widest uppercase mb-4 shadow-sm">
				SACRED HERITAGE ARCHIVE
			</span>
			<h1 class="text-4xl sm:text-6xl md:text-7xl font-serif font-black tracking-wider text-glow-gold text-gold-200 uppercase leading-[1.1] mb-6">
				EXPLORE TAMIL NADU <br/><span class="text-gold-400">TEMPLES & MAPS</span>
			</h1>
			<p class="text-sm md:text-base text-gold-100/70 max-w-2xl mx-auto font-light leading-relaxed mb-8">
				Welcome user! Browse historical temple photographs, embedded Google Maps, Dravidian architecture, holy delicacies, and dolls.
			</p>

			<!-- Search Bar -->
			<div class="max-w-2xl mx-auto relative glass-panel p-2 rounded-2xl border border-gold-500/25 shadow-2xl glow-gold/10">
				<div class="flex items-center">
					<Search class="w-6 h-6 text-gold-500/60 ml-3" />
					<input 
						type="text" 
						bind:value={searchQuery}
						placeholder="Search by deity, temple name, food, district, architecture..."
						class="w-full bg-transparent border-0 outline-none text-sm text-gold-100 placeholder-gold-500/40 py-3 px-3 focus:outline-none"
					/>
					<button class="hidden sm:block px-6 py-2.5 rounded-xl bg-gradient-to-r from-gold-600 to-gold-800 text-mystic-dark font-bold text-sm shadow transition-all hover:scale-[1.02]">
						Filter
					</button>
				</div>
			</div>
			
			<div class="mt-8">
				<button 
					onclick={() => showAIIdentifier = true}
					class="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-gold-600 via-gold-500 to-gold-700 text-mystic-dark font-bold text-sm shadow-[0_0_20px_rgba(244,185,66,0.3)] transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(244,185,66,0.5)] border border-gold-400">
					<Sparkles class="w-5 h-5" />
					Identify Temple by Photo
				</button>
			</div>
		</div>
	</section>

	<!-- Sticky Header & Category Filter Bar on Scroll -->
	<section class="sticky top-[57px] z-40 bg-[#070403]/90 backdrop-blur-md border-y border-gold-500/15 py-3 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
		<div class="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-3">
			<div class="flex items-center gap-3">
				<div class="p-1.5 rounded-lg bg-gold-500/10 border border-gold-500/20 text-gold-400">
					<Landmark class="w-4 h-4" />
				</div>
				<div class="flex items-baseline gap-2">
					<span class="text-sm font-serif font-bold text-gold-300 uppercase tracking-wider">
						{selectedCategory === 'All' ? 'All Temples' : `${selectedCategory} Temples`}
					</span>
					<span class="text-[11px] font-mono text-gold-500/70">
						({filteredTemples.length} {filteredTemples.length === 1 ? 'Shrine' : 'Shrines'})
					</span>
				</div>
			</div>

			<!-- Categories Pills -->
			<div class="flex flex-wrap justify-center items-center gap-2">
				{#each categories as category}
					<button 
						onclick={() => selectedCategory = category}
						class="px-4 py-1.5 rounded-full border text-xs tracking-wider font-semibold transition-all uppercase
						{selectedCategory === category 
							? 'bg-gradient-to-r from-gold-500 to-gold-700 border-gold-400 text-mystic-dark shadow-md shadow-gold-500/20 scale-105' 
							: 'bg-mystic-dark/80 border-gold-500/20 text-gold-300/80 hover:border-gold-500/50 hover:text-gold-100'}">
						{category}
					</button>
				{/each}
			</div>
		</div>
	</section>

	<!-- Temples Photo Cards Grid -->
	<section class="max-w-7xl mx-auto px-4 py-10 border-t border-gold-500/5">
		<div class="flex justify-between items-end mb-8">
			<div>
				<h2 class="text-2xl md:text-4xl font-serif font-black text-gold-400 tracking-wide uppercase text-glow-gold">Sacred Shrines & Pictures</h2>
				<p class="text-xs text-gold-100/50 mt-1">Click card to view map and detailed information</p>
			</div>
			<span class="text-xs text-gold-500/80 font-mono">{filteredTemples.length} shrines loaded</span>
		</div>

		{#if filteredTemples.length === 0}
			<div class="glass-panel p-16 rounded-3xl border border-gold-500/5 text-center">
				<Landmark class="w-16 h-16 text-gold-500/20 mx-auto mb-4" />
				<h3 class="text-lg font-bold font-serif text-gold-500/80">No Temples Match Your Query</h3>
				<p class="text-xs text-gold-200/40 mt-1">Try querying different keyword searches such as "Ashoka Halwa", "Nayak", "Madurai", or "Shiva".</p>
			</div>
		{:else}
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
				{#each filteredTemples as temple}
					<div 
						role="button" 
						tabindex="0" 
						class="glass-card rounded-2xl overflow-hidden flex flex-col justify-between group h-full cursor-pointer" 
						onclick={() => openModal(temple)}
						onkeydown={(e) => e.key === 'Enter' && openModal(temple)}>
						
						<!-- High Res Picture Cover -->
						<div class="aspect-video w-full overflow-hidden relative bg-mystic-dark">
							<img 
								src={temple.thumbnail} 
								alt={temple.name} 
								class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
							/>
							<div class="absolute inset-0 bg-gradient-to-t from-mystic-dark via-mystic-dark/20 to-transparent"></div>
							
							<span class="absolute bottom-3 left-3 px-3 py-1 rounded bg-mystic-dark/85 border border-gold-500/20 text-[10px] font-mono text-gold-300 uppercase tracking-widest flex items-center gap-1">
								<MapPin class="w-3 h-3 text-gold-500" /> {temple.district}
							</span>
						</div>

						<!-- Details snippet -->
						<div class="p-6 flex-grow flex flex-col justify-between gap-4">
							<div>
								<span class="text-[10px] tracking-widest text-gold-500/70 font-mono block uppercase">{temple.history.dynasty}</span>
								<h3 class="text-xl font-bold font-serif text-gold-200 group-hover:text-gold-400 transition-colors mt-1 uppercase">{temple.name}</h3>
								<p class="text-xs text-gold-100/60 leading-relaxed mt-2 font-light line-clamp-2">{temple.history.summary}</p>
							</div>

							<div class="border-t border-gold-500/10 pt-4 flex items-center justify-between">
								<div class="flex flex-col">
									<span class="text-[9px] uppercase tracking-wider font-mono text-gold-500/70">Main Deity</span>
									<span class="text-xs text-gold-100 font-semibold">{temple.mainDeity}</span>
								</div>
								
								<button 
									onclick={(e) => { e.stopPropagation(); openModal(temple); }} 
									class="inline-flex items-center gap-1 text-xs font-bold text-mystic-dark py-1.5 px-4 rounded-lg bg-gradient-to-r from-gold-500 to-gold-700 hover:from-gold-400 hover:to-gold-600 shadow-md">
									Map & Photos <ArrowRight class="w-3.5 h-3.5" />
								</button>
							</div>
						</div>

					</div>
				{/each}
			</div>
		{/if}
	</section>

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
					
					<button onclick={closeModal} class="p-2 rounded-full border border-gold-500/20 text-gold-400 hover:text-gold-200 hover:bg-gold-500/10" aria-label="Close modal">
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

	{#if showAIIdentifier}
		<AIIdentifier onClose={() => showAIIdentifier = false} />
	{/if}
{/if}
