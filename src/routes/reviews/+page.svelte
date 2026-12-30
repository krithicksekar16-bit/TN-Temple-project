<script>
	import { defaultTemples } from '$lib/templeData.js';
	import { Star, MessageSquare, User, ThumbsUp, Plus, Sparkles } from 'lucide-svelte';

	let selectedTempleName = $state(defaultTemples[2].name); // Brihadisvara
	let newRating = $state(5);
	let newComment = $state('');
	let newAuthor = $state('');

	let reviews = $state([
		{
			id: 1,
			templeName: 'Brihadisvara Temple',
			author: 'Karthik Subramanian',
			rating: 5,
			date: '28 Oct 2026',
			comment: 'Standing before the 216-foot Vimana in Thanjavur is breathtaking. The 80-tonne granite capstone lifted over 1,000 years ago without cranes is a timeless testament to Raja Raja Chola’s engineering genius!'
		},
		{
			id: 2,
			templeName: 'Meenakshi Amman Temple',
			author: 'Ananya Meenakshi',
			rating: 5,
			date: '25 Oct 2026',
			comment: 'The Hall of Thousand Pillars is mesmerizing. You can spend hours examining the musical pillars and stone carvings of Yalis. The energy during the evening puja is pure divine bliss.'
		},
		{
			id: 3,
			templeName: 'Shore Temple',
			author: 'Dr. Vignesh Raghavan',
			rating: 5,
			date: '22 Oct 2026',
			comment: 'Rock-cut Pallava legacy overlooking the Bay of Bengal. Hearing the ocean waves crashing against these 8th-century granite stones creates an unforgettable spiritual atmosphere.'
		}
	]);

	function submitReview(e) {
		e.preventDefault();
		if (!newComment.trim() || !newAuthor.trim()) return;

		reviews = [
			{
				id: Date.now(),
				templeName: selectedTempleName,
				author: newAuthor.trim(),
				rating: newRating,
				date: 'Just now',
				comment: newComment.trim()
			},
			...reviews
		];

		newComment = '';
		newAuthor = '';
	}
</script>

<svelte:head>
	<title>Pilgrim Reviews & Ratings — Living Legacy</title>
</svelte:head>

<div class="max-w-5xl mx-auto px-4 py-8">
	
	<!-- Header -->
	<div class="text-center mb-10">
		<span class="px-4 py-1.5 rounded-full bg-[#F4B942]/10 border border-[#F4B942]/30 text-[11px] font-mono tracking-widest text-[#F4B942] uppercase shadow-sm">
			Community Voices & Experiences
		</span>
		<h1 class="text-3xl sm:text-5xl font-serif font-black text-[#F5ECD7] uppercase tracking-wide mt-3 text-glow-gold">
			Pilgrim Reviews & Testimonials
		</h1>
		<p class="text-xs text-[#F4B942]/70 max-w-xl mx-auto mt-2">
			Read authentic experiences from devotees and cultural travelers visiting Tamil Nadu temples.
		</p>
	</div>

	<div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
		
		<!-- LEFT: Submit Review Form (5 cols) -->
		<div class="md:col-span-5 glass-panel rounded-2xl border border-[#F4B942]/20 p-6 bg-[#120a06]/95 backdrop-blur-xl">
			<h3 class="font-serif font-bold text-base text-[#F4B942] uppercase tracking-wider mb-4 flex items-center gap-2">
				<Plus class="w-4 h-4 text-[#F4B942]" /> Share Your Experience
			</h3>

			<form onsubmit={submitReview} class="space-y-4 text-xs font-sans">
				<div>
					<label for="review-temple" class="block font-mono text-[#F4B942]/80 uppercase mb-1 text-[10px]">Select Temple *</label>
					<select 
						id="review-temple"
						bind:value={selectedTempleName}
						class="w-full p-2.5 rounded-xl bg-[#0a0503] border border-[#F4B942]/20 text-[#F5ECD7] outline-none focus:border-[#F4B942]">
						{#each defaultTemples.slice(0, 20) as t}
							<option value={t.name}>{t.name} ({t.district})</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="review-author" class="block font-mono text-[#F4B942]/80 uppercase mb-1 text-[10px]">Your Name *</label>
					<input 
						id="review-author"
						type="text" 
						bind:value={newAuthor} 
						placeholder="e.g. Priyadharshini K"
						class="w-full p-2.5 rounded-xl bg-[#0a0503] border border-[#F4B942]/20 text-[#F5ECD7] placeholder-[#F4B942]/30 outline-none focus:border-[#F4B942]" 
						required 
					/>
				</div>

				<div>
					<span class="block font-mono text-[#F4B942]/80 uppercase mb-1 text-[10px]">Rating *</span>
					<div class="flex gap-2 text-amber-400">
						{#each [1, 2, 3, 4, 5] as star}
							<button 
								type="button" 
								onclick={() => newRating = star}
								class="text-lg transition-transform hover:scale-125 {newRating >= star ? 'opacity-100' : 'opacity-30'}">
								⭐
							</button>
						{/each}
					</div>
				</div>

				<div>
					<label for="review-comment" class="block font-mono text-[#F4B942]/80 uppercase mb-1 text-[10px]">Your Review *</label>
					<textarea 
						id="review-comment"
						bind:value={newComment} 
						rows="4" 
						placeholder="Write about the darshan, carvings, atmosphere..."
						class="w-full p-2.5 rounded-xl bg-[#0a0503] border border-[#F4B942]/20 text-[#F5ECD7] placeholder-[#F4B942]/30 outline-none focus:border-[#F4B942] resize-none"
						required></textarea>
				</div>

				<button 
					type="submit"
					class="w-full py-3 rounded-xl bg-gradient-to-r from-[#F4B942] to-[#b45309] text-[#050302] font-bold uppercase tracking-wider text-xs shadow-md hover:scale-[1.02] transition-transform">
					Submit Review
				</button>
			</form>
		</div>

		<!-- RIGHT: Reviews Stream (7 cols) -->
		<div class="md:col-span-7 space-y-4">
			<div class="flex justify-between items-center mb-2">
				<h3 class="font-serif font-bold text-sm text-[#F4B942] uppercase tracking-wider">
					Recent Pilgrim Feedback ({reviews.length})
				</h3>
			</div>

			{#each reviews as r (r.id)}
				<div class="glass-card rounded-2xl border border-[#F4B942]/15 p-5 bg-[#140b07]/90 hover:border-[#F4B942]/40 transition-all">
					<div class="flex justify-between items-start gap-2 mb-2">
						<div>
							<h4 class="font-serif font-bold text-sm text-[#F5ECD7]">{r.author}</h4>
							<span class="text-[10px] font-mono text-[#F4B942]/70 block mt-0.5">Visited: {r.templeName}</span>
						</div>
						<div class="text-right">
							<div class="flex text-amber-400 text-xs">
								{'⭐'.repeat(r.rating)}
							</div>
							<span class="text-[9px] font-mono text-[#F4B942]/40 block mt-0.5">{r.date}</span>
						</div>
					</div>

					<p class="text-xs text-[#F5ECD7]/80 leading-relaxed font-light mt-2">
						"{r.comment}"
					</p>
				</div>
			{/each}
		</div>

	</div>

</div>

