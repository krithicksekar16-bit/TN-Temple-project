<script>
	import { defaultTemples } from '$lib/templeData.js';
	import { Eye, Compass, RotateCw, ZoomIn, Info, MapPin } from 'lucide-svelte';

	let activeTemple = $state(defaultTemples[2]); // Brihadeeswarar Temple

	const virtualTemples = [
		defaultTemples[2], // Brihadisvara
		defaultTemples[3], // Meenakshi
		defaultTemples[5], // Shore Temple
		defaultTemples[4]  // Ranganathaswamy
	];

	let isFullscreen = $state(false);
</script>

<svelte:head>
	<title>Virtual Panoramic Tour — Living Legacy</title>
</svelte:head>

<div class="max-w-7xl mx-auto px-4 py-8">
	
	<!-- Header -->
	<div class="text-center mb-8">
		<span class="px-4 py-1.5 rounded-full bg-[#F4B942]/10 border border-[#F4B942]/30 text-[11px] font-mono tracking-widest text-[#F4B942] uppercase shadow-sm">
			Digital Preservation Experience
		</span>
		<h1 class="text-3xl sm:text-5xl font-serif font-black text-[#F5ECD7] uppercase tracking-wide mt-3 text-glow-gold">
			Virtual Architectural Tour
		</h1>
		<p class="text-xs text-[#F4B942]/70 max-w-xl mx-auto mt-2">
			Experience high-resolution visual exploration of UNESCO World Heritage Dravidian monuments from your browser.
		</p>
	</div>

	<!-- Selector Pills -->
	<div class="flex flex-wrap justify-center gap-2 mb-6">
		{#each virtualTemples as t}
			<button 
				onclick={() => activeTemple = t}
				class="px-4 py-2 rounded-xl text-xs font-serif font-bold uppercase tracking-wider transition-all flex items-center gap-2
					{activeTemple.name === t.name 
						? 'bg-gradient-to-r from-[#F4B942] to-[#b45309] text-[#050302] shadow-lg scale-105' 
						: 'glass-panel border border-[#F4B942]/20 text-[#F4B942]/70 hover:bg-[#F4B942]/10'}">
				<span>🏛️ {t.name.split(' ')[0]}</span>
			</button>
		{/each}
	</div>

	<!-- Main Tour Viewport -->
	<div class="relative w-full aspect-[16/9] max-h-[650px] rounded-3xl overflow-hidden border-2 border-[#F4B942]/30 shadow-[0_20px_80px_rgba(0,0,0,0.8)] bg-black group">
		
		<!-- High Res Panorama Image -->
		<img 
			src={activeTemple.thumbnail} 
			alt={activeTemple.name} 
			class="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
		/>

		<!-- Vignette & lighting gradient -->
		<div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none"></div>

		<!-- Top Overlay Pill -->
		<div class="absolute top-4 left-4 z-20 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/75 border border-[#F4B942]/40 backdrop-blur-md">
			<span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
			<span class="text-[10px] font-mono text-[#F4B942] uppercase tracking-widest">Interactive Visual Tour</span>
		</div>

		<!-- Bottom Description Card -->
		<div class="absolute bottom-6 left-6 right-6 z-20 glass-panel rounded-2xl border border-[#F4B942]/30 p-5 bg-[#0e0704]/90 backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
			<div class="max-w-2xl">
				<div class="flex items-center gap-2 text-[10px] font-mono text-[#F4B942]/80 uppercase mb-1">
					<MapPin class="w-3.5 h-3.5 text-[#F4B942]" />
					<span>{activeTemple.district} • {activeTemple.history?.dynasty}</span>
				</div>
				<h2 class="text-xl sm:text-2xl font-serif font-black text-[#F5ECD7] uppercase tracking-wide">
					{activeTemple.name}
				</h2>
				<p class="text-xs text-[#F5ECD7]/80 leading-relaxed mt-1 font-light line-clamp-2">
					{activeTemple.history?.architecture || activeTemple.history?.summary}
				</p>
			</div>

			<a 
				href="/map"
				class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F4B942] to-[#b45309] text-[#050302] font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md hover:scale-105 transition-transform flex-shrink-0">
				<Compass class="w-4 h-4" /> Locate on State Map
			</a>
		</div>

	</div>

</div>

