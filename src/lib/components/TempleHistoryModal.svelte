<script>
	import { Landmark, X, Sparkles, BookOpen, Clock, Award, Compass, ScrollText } from 'lucide-svelte';

	let { isOpen = $bindable(false) } = $props();

	function close() {
		isOpen = false;
	}
</script>

{#if isOpen}
	<div class="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-mystic-dark/95 backdrop-blur-md overflow-y-auto animate-fade-in-up">
		<div class="max-w-4xl w-full glass-panel border border-gold-500/30 rounded-3xl overflow-hidden my-6 max-h-[90vh] flex flex-col shadow-[0_10px_50px_rgba(0,0,0,0.9),0_0_40px_rgba(244,185,66,0.2)]">
			
			<!-- Modal Header -->
			<div class="p-6 border-b border-gold-500/20 flex justify-between items-center bg-gradient-to-r from-[#24130A] via-[#1A0E08] to-[#120804]">
				<div class="flex items-center gap-3">
					<div class="p-2.5 bg-gradient-to-br from-gold-500 to-gold-700 rounded-2xl text-mystic-dark shadow-md glow-gold">
						<Landmark class="w-6 h-6" />
					</div>
					<div>
						<div class="flex items-center gap-2">
							<span class="text-[10px] font-mono tracking-widest text-gold-400 uppercase">Living Legacy Heritage Archive</span>
							<span class="px-2 py-0.5 rounded text-[9px] font-mono bg-gold-500/10 text-gold-300 border border-gold-500/20">33,000+ Temples</span>
						</div>
						<h2 class="text-xl md:text-2xl font-black font-serif text-gold-200 text-glow-gold uppercase mt-0.5">Tamil Nadu Temple History & Cultural Legacy</h2>
					</div>
				</div>
				
				<button 
					onclick={close} 
					class="p-2 rounded-full border border-gold-500/30 text-gold-400 hover:text-gold-200 hover:bg-gold-500/10 transition-all"
					aria-label="Close modal">
					<X class="w-6 h-6" />
				</button>
			</div>

			<!-- Modal Body (Scrollable) -->
			<div class="p-6 md:p-8 overflow-y-auto custom-scrollbar space-y-8 bg-[#0C0604]/90 text-gold-100">
				
				<!-- Hero Overview Banner -->
				<div class="p-6 rounded-2xl bg-gradient-to-r from-[#1E0F07] via-[#28150A] to-[#170B05] border border-gold-500/30 relative overflow-hidden shadow-xl">
					<div class="absolute -right-8 -bottom-8 w-40 h-40 bg-gold-500/10 rounded-full blur-3xl pointer-events-none"></div>
					<h3 class="text-lg font-serif font-bold text-gold-300 uppercase mb-2 flex items-center gap-2">
						<Sparkles class="w-5 h-5 text-gold-400" /> The Cradle of Dravidian Sacred Architecture
					</h3>
					<p class="text-xs md:text-sm text-gold-100/80 leading-relaxed font-light">
						Tamil Nadu is globally revered as the <span class="text-gold-300 font-semibold font-serif">“Land of Temples”</span>. For over two millennia, the Tamil country developed a magnificent temple civilization where spiritual devotion, rock-carving engineering, classical arts, astronomy, water conservation, and civic welfare converged within monumental granite sacred structures.
					</p>
				</div>

				<!-- Chronological Evolution: 4 Major Eras -->
				<div>
					<div class="flex items-center gap-2 mb-4 border-b border-gold-500/15 pb-2">
						<Clock class="w-4 h-4 text-gold-400" />
						<h4 class="text-xs font-mono uppercase tracking-widest text-gold-300 font-bold">Chronological Timeline & Dynastic Epochs</h4>
					</div>

					<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
						
						<!-- 1. Sangam Era -->
						<div class="p-4 rounded-xl bg-[#140C07] border border-gold-500/20 flex flex-col justify-between hover:border-gold-500/40 transition-all">
							<div>
								<div class="flex items-center justify-between mb-2">
									<span class="text-xs font-bold font-serif text-gold-300 uppercase">1. Sangam Era & Sacred Groves</span>
									<span class="text-[9px] font-mono text-gold-500 px-2 py-0.5 rounded bg-gold-500/10">300 BCE – 300 CE</span>
								</div>
								<p class="text-xs text-gold-100/70 leading-relaxed font-light">
									Early Dravidian worship took place in sacred groves (Kavu), brick shrines, and open-air altars dedicated to Murugan, Kotravai, and guardian spirits as chronicled in classical Sangam anthologies (<span class="italic text-gold-200">Silappathikaram, Manimekalai</span>).
								</p>
							</div>
							<div class="mt-3 pt-2 border-t border-gold-500/10 text-[10px] font-mono text-gold-400">
								Material: Brick, Mortar, Wood, Clay
							</div>
						</div>

						<!-- 2. Pallava Era -->
						<div class="p-4 rounded-xl bg-[#140C07] border border-gold-500/20 flex flex-col justify-between hover:border-gold-500/40 transition-all">
							<div>
								<div class="flex items-center justify-between mb-2">
									<span class="text-xs font-bold font-serif text-gold-300 uppercase">2. Pallava Granite Rock Temples</span>
									<span class="text-[9px] font-mono text-gold-500 px-2 py-0.5 rounded bg-gold-500/10">6th – 9th Century</span>
								</div>
								<p class="text-xs text-gold-100/70 leading-relaxed font-light">
									King Mahendravarman I pioneered hard granite stone carving without brick or timber. Narasimhavarman I built the world-renowned monolithic rock-cut Rathas and Shore Temples at <span class="text-gold-200 font-medium">Mamallapuram</span>, laying the foundations of structural Dravidian art.
								</p>
							</div>
							<div class="mt-3 pt-2 border-t border-gold-500/10 text-[10px] font-mono text-gold-400">
								Key Monuments: Mahabalipuram, Kanchi Kailasanathar
							</div>
						</div>

						<!-- 3. Imperial Cholas -->
						<div class="p-4 rounded-xl bg-[#1D1009] border border-gold-500/35 flex flex-col justify-between shadow-inner">
							<div>
								<div class="flex items-center justify-between mb-2">
									<span class="text-xs font-bold font-serif text-gold-300 uppercase">3. Imperial Chola Vimana Pinnacle</span>
									<span class="text-[9px] font-mono text-gold-400 font-bold px-2 py-0.5 rounded bg-gold-500/20">9th – 13th Century</span>
								</div>
								<p class="text-xs text-gold-100/80 leading-relaxed font-light">
									The Golden Age of Tamil temple building under Raja Raja Chola I and Rajendra Chola I. Temples featured massive sanctum towers (<span class="text-gold-300 font-medium">Vimanas</span>) rising up to 216 feet, bronze sculpture mastery (Nataraja), and extensive administrative epigraphy.
								</p>
							</div>
							<div class="mt-3 pt-2 border-t border-gold-500/10 text-[10px] font-mono text-gold-400">
								Key Monuments: Thanjavur Brihadisvara, Gangaikonda Cholapuram
							</div>
						</div>

						<!-- 4. Pandyan & Nayak -->
						<div class="p-4 rounded-xl bg-[#140C07] border border-gold-500/20 flex flex-col justify-between hover:border-gold-500/40 transition-all">
							<div>
								<div class="flex items-center justify-between mb-2">
									<span class="text-xs font-bold font-serif text-gold-300 uppercase">4. Pandyan & Nayak Soaring Gopurams</span>
									<span class="text-[9px] font-mono text-gold-500 px-2 py-0.5 rounded bg-gold-500/10">13th – 17th Century</span>
								</div>
								<p class="text-xs text-gold-100/70 leading-relaxed font-light">
									Focus shifted from sanctum towers to towering multi-tiered gateway towers (<span class="text-gold-200">Raja Gopurams</span>), expansive concentric enclosure corridors (Prakarams), Thousand-Pillar halls, and musical stone pillars that resonate with swaras.
								</p>
							</div>
							<div class="mt-3 pt-2 border-t border-gold-500/10 text-[10px] font-mono text-gold-400">
								Key Monuments: Madurai Meenakshi Amman, Srirangam Ranganathaswamy
							</div>
						</div>

					</div>
				</div>

				<!-- Cultural Ecosystem & Social Life -->
				<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
					
					<div class="p-4 rounded-xl bg-[#160D07] border border-gold-500/15 space-y-2">
						<span class="text-xs font-mono text-gold-400 uppercase font-bold block">1. Civic & Economic Hubs</span>
						<p class="text-[11px] text-gold-100/70 leading-relaxed font-light">
							Ancient temples maintained public food granaries, managed agricultural canal networks, funded village education, and served as gold treasuries during times of famine.
						</p>
					</div>

					<div class="p-4 rounded-xl bg-[#160D07] border border-gold-500/15 space-y-2">
						<span class="text-xs font-mono text-gold-400 uppercase font-bold block">2. Classical Performing Arts</span>
						<p class="text-[11px] text-gold-100/70 leading-relaxed font-light">
							Bharatanatyam dance sculptures (108 Karanas), Pannisai hymn singing (Thevaram & Divya Prabandham), and Nadaswaram temple orchestration flourished in the Natana Mandapams.
						</p>
					</div>

					<div class="p-4 rounded-xl bg-[#160D07] border border-gold-500/15 space-y-2">
						<span class="text-xs font-mono text-gold-400 uppercase font-bold block">3. Sacred Cuisine & Toys</span>
						<p class="text-[11px] text-gold-100/70 leading-relaxed font-light">
							Centuries-old culinary traditions (Kanchipuram Idli, Palani Panchamirtham) and artisan crafts (Thanjavur Golu Thalaiyatti Bommai) emerged directly from temple festivals.
						</p>
					</div>

				</div>

				<!-- Sacred Wisdom Proverb -->
				<div class="p-4 rounded-xl bg-gradient-to-r from-gold-950/70 via-gold-900/40 to-gold-950/70 border border-gold-500/30 text-center">
					<p class="text-xs font-serif text-gold-300 font-bold tracking-wide">
						"கோயில் இல்லாத ஊரில் குடியிருக்க வேண்டாம்"
					</p>
					<span class="text-[10px] font-mono text-gold-400/70 mt-1 block">
						— "Do not dwell in a town that lacks a temple" (Avvaiyar, classical Tamil poetess)
					</span>
				</div>

			</div>

			<!-- Modal Footer -->
			<div class="p-4 border-t border-gold-500/15 bg-[#120804] flex justify-end">
				<button 
					onclick={close}
					class="px-6 py-2.5 rounded-xl bg-gradient-to-r from-gold-600 via-gold-500 to-gold-700 hover:from-gold-500 hover:to-gold-600 text-mystic-dark font-bold text-xs uppercase tracking-wider shadow-md transition-all">
					Close History Guide
				</button>
			</div>

		</div>
	</div>
{/if}
