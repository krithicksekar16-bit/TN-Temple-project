<script>
	import { onMount } from 'svelte';
	import { defaultTemples } from '$lib/templeData.js';
	import { MapPin, Landmark, Compass, Search, Filter, Layers, Navigation, Star, X, ExternalLink } from 'lucide-svelte';

	let mapContainer;
	let leafletMap = null;
	let markers = [];
	let selectedTemple = $state(null);
	let searchQuery = $state('');
	let selectedDynasty = $state('All');
	let isLoaded = $state(false);

	const dynasties = ['All', 'Chola', 'Pallava', 'Pandya', 'Vijayanagara', 'Nayak'];

	// Filter temples with valid lat/long
	let templesWithCoords = $derived(
		defaultTemples.filter(t => t.latitude && t.longitude && !isNaN(t.latitude) && !isNaN(t.longitude))
	);

	let filteredTemples = $derived(
		templesWithCoords.filter(t => {
			const q = searchQuery.toLowerCase();
			const matchSearch = t.name.toLowerCase().includes(q) || 
				(t.district || '').toLowerCase().includes(q) ||
				(t.mainDeity || '').toLowerCase().includes(q);
			
			const matchDynasty = selectedDynasty === 'All' || 
				(t.history?.dynasty && t.history.dynasty.toLowerCase().includes(selectedDynasty.toLowerCase()));

			return matchSearch && matchDynasty;
		})
	);

	function getDynastyColor(dynasty = '') {
		const d = dynasty.toLowerCase();
		if (d.includes('chola')) return '#F4B942'; // Gold
		if (d.includes('pallava')) return '#38BDF8'; // Sky blue
		if (d.includes('pandya')) return '#F472B6'; // Pink
		if (d.includes('vijayanagara')) return '#34D399'; // Emerald
		if (d.includes('nayak')) return '#FB923C'; // Orange
		return '#EAB308';
	}

	function createCustomIcon(L, dynasty) {
		const color = getDynastyColor(dynasty);
		return L.divIcon({
			className: 'custom-temple-marker',
			html: `
				<div style="
					background: linear-gradient(135deg, ${color}, #78350f);
					width: 32px;
					height: 32px;
					border-radius: 50% 50% 50% 0;
					transform: rotate(-45deg);
					display: flex;
					align-items: center;
					justify-content: center;
					border: 2px solid #fff;
					box-shadow: 0 4px 14px rgba(0,0,0,0.6);
				">
					<span style="transform: rotate(45deg); font-size: 14px;">🛕</span>
				</div>
			`,
			iconSize: [32, 32],
			iconAnchor: [16, 32],
			popupAnchor: [0, -32]
		});
	}

	function updateMarkers(L) {
		if (!leafletMap || !L) return;

		// Clear old markers
		markers.forEach(m => leafletMap.removeLayer(m));
		markers = [];

		filteredTemples.forEach(temple => {
			const marker = L.marker([temple.latitude, temple.longitude], {
				icon: createCustomIcon(L, temple.history?.dynasty)
			}).addTo(leafletMap);

			marker.on('click', () => {
				selectedTemple = temple;
				leafletMap.flyTo([temple.latitude, temple.longitude], 13, { duration: 1.2 });
			});

			marker.bindTooltip(`<b>${temple.name}</b><br/><span style="font-size: 10px; color: #fbbf24;">${temple.district} • ${temple.history?.dynasty || 'Dravidian'}</span>`, {
				direction: 'top',
				className: 'temple-map-tooltip'
			});

			markers.push(marker);
		});
	}

	onMount(() => {
		// Dynamically inject Leaflet CSS & JS from CDN (avoids heavy node bundling issues)
		const link = document.createElement('link');
		link.rel = 'stylesheet';
		link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
		document.head.appendChild(link);

		const script = document.createElement('script');
		script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
		script.onload = () => {
			const L = window.L;
			if (!L || !mapContainer) return;

			// Center on Tamil Nadu (approx 11.1271° N, 78.6569° E)
			leafletMap = L.map(mapContainer, {
				zoomControl: false
			}).setView([11.1271, 78.6569], 7);

			// Add Zoom Control at bottom right
			L.control.zoom({ position: 'bottomright' }).addTo(leafletMap);

			// High-reliability OSM standard tiles (no API key required)
			L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
				attribution: '&copy; OpenStreetMap contributors',
				maxZoom: 19
			}).addTo(leafletMap);

			// Force Leaflet to recalculate container geometry
			setTimeout(() => {
				leafletMap.invalidateSize();
			}, 250);

			updateMarkers(L);
			isLoaded = true;
		};
		document.body.appendChild(script);

		return () => {
			if (leafletMap) {
				leafletMap.remove();
			}
		};
	});

	// Trigger marker updates on reactive change
	$effect(() => {
		if (typeof window !== 'undefined' && window.L && leafletMap) {
			filteredTemples; // Dependency
			updateMarkers(window.L);
		}
	});

	function focusTemple(temple) {
		selectedTemple = temple;
		if (leafletMap) {
			leafletMap.flyTo([temple.latitude, temple.longitude], 14, { duration: 1.2 });
		}
	}
</script>

<svelte:head>
	<title>Interactive Tamil Nadu Temple Map — Living Legacy</title>
</svelte:head>

<div class="relative w-full h-[calc(100vh-80px)] overflow-hidden bg-[#0a0604] flex flex-col md:flex-row">

	<!-- ── LEFT SIDEBAR: FILTERS & TEMPLE LIST ── -->
	<div class="w-full md:w-[380px] lg:w-[420px] h-full flex flex-col glass-panel border-r border-[#F4B942]/20 z-20 flex-shrink-0 bg-[#0f0906]/95 backdrop-blur-xl">
		
		<!-- Header -->
		<div class="p-4 border-b border-[#F4B942]/15 flex items-center justify-between">
			<div class="flex items-center gap-2.5">
				<div class="p-2 rounded-xl bg-gradient-to-br from-[#F4B942] to-[#b45309] text-[#050302] shadow-[0_0_15px_rgba(244,185,66,0.3)]">
					<Compass class="w-5 h-5" />
				</div>
				<div>
					<h2 class="font-serif font-black text-sm text-[#F4B942] uppercase tracking-wider">Tamil Nadu Temple Map</h2>
					<p class="text-[10px] font-mono text-[#F4B942]/60 uppercase">{filteredTemples.length} of {templesWithCoords.length} Pinned</p>
				</div>
			</div>
		</div>

		<!-- Search & Filter Controls -->
		<div class="p-4 space-y-3 border-b border-[#F4B942]/10 bg-[#160c07]/50">
			<!-- Search Bar -->
			<div class="relative">
				<Search class="w-4 h-4 text-[#F4B942]/50 absolute left-3 top-1/2 -translate-y-1/2" />
				<input 
					type="text" 
					bind:value={searchQuery}
					placeholder="Search by temple, deity, district..."
					class="w-full pl-9 pr-3 py-2 bg-[#0a0503] border border-[#F4B942]/20 rounded-xl text-xs text-[#F5ECD7] placeholder-[#F4B942]/30 outline-none focus:border-[#F4B942]/60 transition-all font-sans"
				/>
				{#if searchQuery}
					<button onclick={() => searchQuery = ''} class="absolute right-3 top-1/2 -translate-y-1/2 text-[#F4B942]/50 hover:text-[#F4B942]">
						<X class="w-3.5 h-3.5" />
					</button>
				{/if}
			</div>

			<!-- Dynasty Filter Pills -->
			<div>
				<span class="text-[10px] font-mono text-[#F4B942]/60 uppercase tracking-widest block mb-1.5 flex items-center gap-1">
					<Filter class="w-3 h-3" /> Filter by Dynasty:
				</span>
				<div class="flex flex-wrap gap-1.5">
					{#each dynasties as dynasty}
						<button 
							onclick={() => selectedDynasty = dynasty}
							class="text-[10px] px-2.5 py-1 rounded-full font-mono uppercase tracking-wider transition-all
								{selectedDynasty === dynasty
									? 'bg-gradient-to-r from-[#F4B942] to-[#b45309] text-[#050302] font-bold shadow-[0_0_10px_rgba(244,185,66,0.4)]'
									: 'border border-[#F4B942]/20 text-[#F4B942]/70 hover:bg-[#F4B942]/10'}">
							{dynasty}
						</button>
					{/each}
				</div>
			</div>
		</div>

		<!-- List of temples -->
		<div class="flex-1 overflow-y-auto p-3 space-y-2.5 scrollbar-thin">
			{#if filteredTemples.length === 0}
				<div class="text-center py-12 px-4 text-[#F4B942]/50">
					<Landmark class="w-8 h-8 mx-auto mb-2 opacity-40" />
					<p class="text-xs">No temples found matching your filter.</p>
				</div>
			{:else}
				{#each filteredTemples as temple (temple.id || temple.name)}
					<div 
						role="button"
						tabindex="0"
						onclick={() => focusTemple(temple)}
						onkeydown={(e) => e.key === 'Enter' && focusTemple(temple)}
						class="w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex gap-3 group
							{selectedTemple?.name === temple.name 
								? 'bg-[#2a170b] border-[#F4B942] shadow-[0_0_15px_rgba(244,185,66,0.2)]' 
								: 'bg-[#150c07]/80 border-[#F4B942]/15 hover:border-[#F4B942]/40 hover:bg-[#1f1008]'}">
						
						<!-- Thumbnail -->
						<div class="w-14 h-14 rounded-lg overflow-hidden bg-black flex-shrink-0 border border-[#F4B942]/20 relative">
							<img src={temple.thumbnail} alt={temple.name} class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
						</div>

						<!-- Info -->
						<div class="flex-1 min-w-0">
							<div class="flex items-center gap-1.5">
								<span class="text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase tracking-wider"
									style="background: {getDynastyColor(temple.history?.dynasty)}20; color: {getDynastyColor(temple.history?.dynasty)}; border: 1px solid {getDynastyColor(temple.history?.dynasty)}40;">
									{temple.history?.dynasty || 'Dravidian'}
								</span>
								<span class="text-[10px] font-mono text-[#F4B942]/50 truncate">{temple.district}</span>
							</div>
							<h3 class="font-serif font-bold text-xs text-[#F5ECD7] group-hover:text-[#F4B942] transition-colors truncate mt-1">
								{temple.name}
							</h3>
							<p class="text-[10px] text-[#F4B942]/60 truncate mt-0.5">
								🕉️ {temple.mainDeity}
							</p>
						</div>
					</div>
				{/each}
			{/if}
		</div>

	</div>

	<!-- ── MAP CONTAINER ── -->
	<div class="flex-1 h-full relative">
		<div bind:this={mapContainer} class="w-full h-full z-10"></div>

		<!-- Loading overlay -->
		{#if !isLoaded}
			<div class="absolute inset-0 bg-[#0a0604] flex flex-col items-center justify-center gap-3 z-30">
				<div class="w-10 h-10 border-2 border-[#F4B942] border-t-transparent rounded-full animate-spin"></div>
				<p class="text-xs font-mono text-[#F4B942] tracking-widest uppercase">Rendering Tamil Nadu Cartography...</p>
			</div>
		{/if}

		<!-- Selected Temple Modal / Card Overlay on Map -->
		{#if selectedTemple}
			<div class="absolute bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-[380px] z-[500] glass-panel rounded-2xl border border-[#F4B942]/40 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.9)] animate-fade-in-up bg-[#0f0906]/95 backdrop-blur-xl">
				
				<!-- Close button -->
				<button 
					onclick={() => selectedTemple = null}
					class="absolute top-3 right-3 p-1.5 rounded-full bg-black/50 text-[#F4B942] hover:bg-[#F4B942] hover:text-black transition-colors"
					aria-label="Close details">
					<X class="w-4 h-4" />
				</button>

				<!-- Image Cover -->
				<div class="w-full h-36 rounded-xl overflow-hidden relative border border-[#F4B942]/20 mb-3 bg-black">
					<img src={selectedTemple.thumbnail} alt={selectedTemple.name} class="w-full h-full object-cover" />
					<div class="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/80 border border-[#F4B942]/30 text-[9px] font-mono text-[#F4B942] uppercase">
						{selectedTemple.district} • {selectedTemple.history?.dynasty}
					</div>
				</div>

				<h3 class="font-serif font-black text-sm text-[#F5ECD7] uppercase tracking-wide">
					{selectedTemple.name}
				</h3>

				<p class="text-[11px] text-[#F4B942]/80 mt-1 line-clamp-2 leading-relaxed">
					{selectedTemple.history?.summary || selectedTemple.history?.architecture || 'Historic Dravidian temple monument.'}
				</p>

				<div class="grid grid-cols-2 gap-2 mt-3 text-[10px] font-mono">
					<div class="p-2 rounded-lg bg-[#180e08] border border-[#F4B942]/15">
						<span class="text-[#F4B942]/50 block">DEITY</span>
						<span class="text-[#F5ECD7] font-bold truncate block">{selectedTemple.mainDeity}</span>
					</div>
					<div class="p-2 rounded-lg bg-[#180e08] border border-[#F4B942]/15">
						<span class="text-[#F4B942]/50 block">DARSHAN</span>
						<span class="text-[#F5ECD7] font-bold truncate block">{selectedTemple.timings?.opening || '6:00 AM'}</span>
					</div>
				</div>

				<div class="flex gap-2 mt-3 pt-3 border-t border-[#F4B942]/15">
					<a 
						href="https://www.google.com/maps/dir/?api=1&destination={selectedTemple.latitude},{selectedTemple.longitude}"
						target="_blank"
						class="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#F4B942] to-[#b45309] text-[#050302] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md hover:scale-[1.02] transition-transform">
						<Navigation class="w-3.5 h-3.5" /> Directions
					</a>
					<a 
						href="https://www.google.com/maps?q={selectedTemple.latitude},{selectedTemple.longitude}"
						target="_blank"
						class="p-2 rounded-xl border border-[#F4B942]/30 text-[#F4B942] hover:bg-[#F4B942]/10 transition-colors flex items-center justify-center"
						title="Open in Google Maps">
						<ExternalLink class="w-4 h-4" />
					</a>
				</div>

			</div>
		{/if}

	</div>

</div>

<style>
	/* Marker Tooltip Style */
	:global(.temple-map-tooltip) {
		background: #0f0906 !important;
		border: 1px solid #F4B942 !important;
		color: #F5ECD7 !important;
		font-family: 'Outfit', sans-serif !important;
		font-size: 11px !important;
		border-radius: 8px !important;
		box-shadow: 0 4px 20px rgba(0,0,0,0.6) !important;
		padding: 6px 10px !important;
	}
	:global(.temple-map-tooltip::before) {
		border-top-color: #F4B942 !important;
	}
</style>

