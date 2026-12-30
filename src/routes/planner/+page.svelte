<script>
	import { defaultTemples } from '$lib/templeData.js';
	import { Compass, Plus, Trash2, Calendar, MapPin, Navigation, Clock, Check, Sparkles, Printer } from 'lucide-svelte';

	let selectedTemples = $state([
		defaultTemples[2], // Brihadisvara Temple
		defaultTemples[3], // Meenakshi Amman Temple
		defaultTemples[5]  // Shore Temple
	]);

	let searchFilter = $state('');

	let availableTemples = $derived(
		defaultTemples.filter(t => 
			!selectedTemples.some(s => s.name === t.name) &&
			(t.name.toLowerCase().includes(searchFilter.toLowerCase()) || (t.district || '').toLowerCase().includes(searchFilter.toLowerCase()))
		)
	);

	function addTemple(temple) {
		selectedTemples = [...selectedTemples, temple];
	}

	function removeTemple(name) {
		selectedTemples = selectedTemples.filter(t => t.name !== name);
	}

	function printItinerary() {
		window.print();
	}
</script>

<svelte:head>
	<title>Pilgrimage Trip Planner — Living Legacy</title>
</svelte:head>

<div class="max-w-7xl mx-auto px-4 py-8">
	
	<!-- Header -->
	<div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
		<div>
			<span class="px-3.5 py-1 rounded-full bg-[#F4B942]/10 border border-[#F4B942]/30 text-[10px] font-mono tracking-widest text-[#F4B942] uppercase shadow-sm">
				Custom Circuit Builder
			</span>
			<h1 class="text-3xl sm:text-4xl font-serif font-black text-[#F5ECD7] uppercase tracking-wide mt-2 text-glow-gold">
				Pilgrimage Itinerary Planner
			</h1>
			<p class="text-xs text-[#F4B942]/70 mt-1">
				Select temples to craft an optimized multi-day spiritual circuit with darshan timings, foods, and route guidance.
			</p>
		</div>

		<button 
			onclick={printItinerary}
			class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F4B942] to-[#b45309] text-[#050302] font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg hover:scale-105 transition-transform flex-shrink-0">
			<Printer class="w-4 h-4" /> Export / Print Circuit
		</button>
	</div>

	<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
		
		<!-- LEFT: Active Trip Timeline (8 cols) -->
		<div class="lg:col-span-7 space-y-6">
			<div class="flex items-center justify-between">
				<h2 class="font-serif font-bold text-lg text-[#F4B942] uppercase tracking-wide flex items-center gap-2">
					<Calendar class="w-5 h-5 text-[#F4B942]" /> Your Pilgrimage Circuit ({selectedTemples.length} Stops)
				</h2>
			</div>

			{#if selectedTemples.length === 0}
				<div class="glass-panel p-12 rounded-2xl border border-[#F4B942]/20 text-center text-[#F4B942]/50">
					<Compass class="w-10 h-10 mx-auto mb-2 opacity-40" />
					<p class="text-xs">Your route is empty. Select temples from the right panel to build your trip.</p>
				</div>
			{:else}
				<div class="relative border-l-2 border-[#F4B942]/30 ml-4 space-y-6 pl-6">
					{#each selectedTemples as temple, i (temple.name)}
						<div class="relative glass-card rounded-2xl border border-[#F4B942]/20 p-5 bg-[#140b07]/90 hover:border-[#F4B942]/50 transition-all">
							
							<!-- Step bubble on the timeline line -->
							<div class="absolute -left-[35px] top-5 w-6 h-6 rounded-full bg-gradient-to-br from-[#F4B942] to-[#b45309] border-2 border-[#0a0503] flex items-center justify-center font-mono text-[10px] text-[#050302] font-black">
								{i + 1}
							</div>

							<div class="flex justify-between items-start gap-4">
								<div class="flex-1">
									<div class="flex items-center gap-2 mb-1">
										<span class="text-[9px] font-mono px-2 py-0.5 rounded bg-[#F4B942]/15 text-[#F4B942] uppercase font-bold">
											Day {i + 1} Stop
										</span>
										<span class="text-[10px] font-mono text-[#F4B942]/60">{temple.district} • {temple.history?.dynasty}</span>
									</div>

									<h3 class="font-serif font-black text-base text-[#F5ECD7] uppercase tracking-wide">
										{temple.name}
									</h3>
									
									<p class="text-xs text-[#F4B942]/80 mt-1 line-clamp-2 leading-relaxed">
										{temple.history?.summary || temple.history?.architecture}
									</p>
								</div>

								<button 
									onclick={() => removeTemple(temple.name)}
									class="p-1.5 rounded-lg text-rose-400 hover:bg-rose-950/50 hover:text-rose-200 transition-colors"
									title="Remove from itinerary">
									<Trash2 class="w-4 h-4" />
								</button>
							</div>

							<!-- Quick Details Bar -->
							<div class="mt-4 pt-3 border-t border-[#F4B942]/15 grid grid-cols-3 gap-2 text-[10px] font-mono">
								<div class="p-2 rounded-lg bg-[#0e0704]">
									<span class="text-[#F4B942]/50 block">DEITY</span>
									<span class="text-[#F5ECD7] font-bold truncate block">{temple.mainDeity}</span>
								</div>
								<div class="p-2 rounded-lg bg-[#0e0704]">
									<span class="text-[#F4B942]/50 block">DARSHAN</span>
									<span class="text-[#F5ECD7] font-bold truncate block">{temple.timings?.opening || '06:00 AM'}</span>
								</div>
								<div class="p-2 rounded-lg bg-[#0e0704]">
									<span class="text-[#F4B942]/50 block">ENTRY</span>
									<span class="text-[#34D399] font-bold truncate block">{temple.timings?.entryFee || 'Free'}</span>
								</div>
							</div>

							<!-- Action Directions -->
							<div class="mt-3 flex justify-end">
								<a 
									href="https://www.google.com/maps/dir/?api=1&destination={temple.latitude},{temple.longitude}"
									target="_blank"
									class="text-[10px] font-mono uppercase text-[#F4B942] hover:underline flex items-center gap-1">
									<Navigation class="w-3 h-3" /> Navigate via Google Maps
								</a>
							</div>

						</div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- RIGHT: Add Temple Drawer (5 cols) -->
		<div class="lg:col-span-5 glass-panel rounded-2xl border border-[#F4B942]/20 p-5 bg-[#0f0906]/95 backdrop-blur-xl">
			<h3 class="font-serif font-bold text-sm text-[#F4B942] uppercase tracking-wider mb-3">
				+ Add Temples to Circuit
			</h3>

			<!-- Search -->
			<input 
				type="text" 
				bind:value={searchFilter}
				placeholder="Search candidate shrines..."
				class="w-full px-3 py-2 bg-[#080402] border border-[#F4B942]/20 rounded-xl text-xs text-[#F5ECD7] placeholder-[#F4B942]/30 outline-none focus:border-[#F4B942] mb-3"
			/>

			<!-- Scrollable Candidates List -->
			<div class="space-y-2 max-h-[500px] overflow-y-auto scrollbar-thin pr-1">
				{#each availableTemples.slice(0, 15) as candidate (candidate.name)}
					<div class="p-3 rounded-xl bg-[#170d08] border border-[#F4B942]/10 flex items-center justify-between gap-3 hover:border-[#F4B942]/30 transition-all">
						<div class="min-w-0">
							<span class="text-[9px] font-mono text-[#F4B942]/60 uppercase block">{candidate.district}</span>
							<h4 class="font-serif font-bold text-xs text-[#F5ECD7] truncate">{candidate.name}</h4>
						</div>

						<button 
							onclick={() => addTemple(candidate)}
							class="px-2.5 py-1 rounded-lg bg-[#F4B942]/15 text-[#F4B942] hover:bg-[#F4B942] hover:text-[#050302] transition-colors font-mono text-[10px] font-bold flex items-center gap-1 flex-shrink-0">
							<Plus class="w-3 h-3" /> Add
						</button>
					</div>
				{/each}
			</div>

		</div>

	</div>

</div>

