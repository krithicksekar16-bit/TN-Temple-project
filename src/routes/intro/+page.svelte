<script>
	import { onMount } from 'svelte';
	import { Landmark, Sparkles, ShieldCheck, User, ArrowRight, ChevronDown } from 'lucide-svelte';

	// ── Particle System ──────────────────────────────────────────
	let particles = $state([]);
	let mounted = $state(false);

	// ── Typing Animation ─────────────────────────────────────────
	const taglines = [
		'Explore 1500 Years of Dravidian Heritage',
		'Discover Chola · Pallava · Pandya Dynasties',
		'AI-Powered Temple Recognition',
		'Your Sacred Digital Pilgrimage Starts Here'
	];
	let currentTagline = $state(0);
	let displayedText = $state('');
	let isDeleting = $state(false);
	let charIndex = $state(0);

	// ── Counter Animation ─────────────────────────────────────────
	let count1 = $state(0); // temples
	let count2 = $state(0); // dynasties
	let count3 = $state(0); // years of heritage
	let count4 = $state(0); // AI confidence

	// ── Scroll reveal sections ────────────────────────────────────
	let showFeatures = $state(false);
	let showStats = $state(false);
	let scrollY = $state(0);

	function animateCount(setter, target, duration = 2000, suffix = '') {
		const startTime = performance.now();
		function step(now) {
			const elapsed = now - startTime;
			const progress = Math.min(elapsed / duration, 1);
			const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
			setter(Math.floor(eased * target));
			if (progress < 1) requestAnimationFrame(step);
		}
		requestAnimationFrame(step);
	}

	function typewriterTick() {
		const full = taglines[currentTagline];
		if (!isDeleting) {
			displayedText = full.slice(0, charIndex + 1);
			charIndex++;
			if (charIndex === full.length) {
				setTimeout(() => { isDeleting = true; typewriterTick(); }, 2200);
				return;
			}
		} else {
			displayedText = full.slice(0, charIndex - 1);
			charIndex--;
			if (charIndex === 0) {
				isDeleting = false;
				currentTagline = (currentTagline + 1) % taglines.length;
				setTimeout(() => typewriterTick(), 400);
				return;
			}
		}
		setTimeout(typewriterTick, isDeleting ? 40 : 70);
	}

	onMount(() => {
		mounted = true;

		// Generate floating dust particles
		particles = Array.from({ length: 40 }, (_, i) => ({
			id: i,
			left: Math.random() * 100,
			size: Math.random() * 4 + 1,
			delay: Math.random() * 12,
			duration: Math.random() * 10 + 8
		}));

		// Start typewriter
		setTimeout(() => typewriterTick(), 1200);

		// Intersection observer for scroll reveals
		const observer = new IntersectionObserver((entries) => {
			entries.forEach(e => {
				if (e.target.dataset.reveal === 'features') showFeatures = e.isIntersecting;
				if (e.target.dataset.reveal === 'stats') {
					showStats = e.isIntersecting;
					if (e.isIntersecting) {
						animateCount(v => count1 = v, 38);
						animateCount(v => count2 = v, 5, 1200);
						animateCount(v => count3 = v, 1500, 2200);
						animateCount(v => count4 = v, 95, 1800);
					}
				}
			});
		}, { threshold: 0.25 });

		document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
		return () => observer.disconnect();
	});

	const features = [
		{
			icon: '🏛️',
			title: 'Temple Explorer',
			desc: 'Browse 38,000+ temples across Tamil Nadu with full history, photos, and Google Maps integration.',
			color: 'from-amber-600 to-yellow-500'
		},
		{
			icon: '🤖',
			title: 'AI Recognition',
			desc: 'Upload any temple photo. Gemini AI instantly identifies the temple, dynasty, history, and travel guide.',
			color: 'from-purple-600 to-indigo-500'
		},
		{
			icon: '🗺️',
			title: 'Interactive Maps',
			desc: 'Live Google Maps embedded for every temple. Get directions, see coordinates, explore the surroundings.',
			color: 'from-emerald-600 to-teal-500'
		},
		{
			icon: '🍛',
			title: 'Food & Culture',
			desc: 'Discover iconic local delicacies, traditional handicrafts, and Golu dolls tied to each temple.',
			color: 'from-rose-600 to-pink-500'
		},
		{
			icon: '🎭',
			title: 'Festival Calendar',
			desc: 'Never miss Karthigai Deepam, Chithirai Thiruvizha, or Maha Shivaratri. Plan your pilgrimage.',
			color: 'from-orange-600 to-amber-500'
		},
		{
			icon: '🔬',
			title: 'CNN Dynasty Classifier',
			desc: 'Our trained MobileNetV2 model classifies Chola, Pallava, Pandya, Vijayanagara & Nayak with 95.4% accuracy.',
			color: 'from-cyan-600 to-blue-500'
		}
	];

	const dynasties = [
		{ name: 'Chola', period: '9th–13th CE', icon: '👑', temple: 'Brihadisvara', color: '#F4B942' },
		{ name: 'Pallava', period: '6th–9th CE', icon: '🪨', temple: 'Shore Temple', color: '#7C6E5A' },
		{ name: 'Pandya', period: '12th–14th CE', icon: '🌸', temple: 'Meenakshi', color: '#C084FC' },
		{ name: 'Vijayanagara', period: '14th–16th CE', icon: '🐴', temple: 'Jalakandeswarar', color: '#34D399' },
		{ name: 'Nayak', period: '16th–18th CE', icon: '🕌', temple: 'Rameswaram', color: '#F97316' }
	];
</script>

<svelte:window bind:scrollY />

<!-- ═══════════════════════════════════════════════════════ -->
<!--  SECTION 1 · CINEMATIC HERO                           -->
<!-- ═══════════════════════════════════════════════════════ -->
<section class="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">

	<!-- Background temple image with parallax feel -->
	<div
		class="absolute inset-0 bg-cover bg-center bg-no-repeat scale-110 transition-transform duration-700"
		style="background-image: url('https://images.unsplash.com/photo-1600100397608-f010e42edaba?q=80&w=1920&auto=format&fit=crop'); transform: translateY({scrollY * 0.3}px) scale(1.1)"
	></div>

	<!-- Layered dark overlays for cinematic depth -->
	<div class="absolute inset-0 bg-gradient-to-t from-[#050302] via-[#050302]/70 to-[#0b0704]/40"></div>
	<div class="absolute inset-0 bg-gradient-to-r from-[#050302]/60 via-transparent to-[#050302]/60"></div>

	<!-- Golden light ray -->
	<div class="absolute top-0 left-1/4 w-1/2 h-full bg-gradient-to-b from-[#F4B942]/8 via-transparent to-transparent pointer-events-none blur-3xl"></div>

	<!-- Vignette -->
	<div class="absolute inset-0 bg-radial-[circle_at_center] from-transparent via-transparent to-[#050302]/80 pointer-events-none"></div>

	<!-- Floating dust particles -->
	<div class="absolute inset-0 pointer-events-none overflow-hidden z-10">
		{#each particles as p (p.id)}
			<div
				class="absolute rounded-full bg-[#F8E7B0]/30 blur-[1px]"
				style="
					left: {p.left}%;
					width: {p.size}px;
					height: {p.size}px;
					animation: float-dust {p.duration}s {p.delay}s linear infinite;
				"
			></div>
		{/each}
	</div>

	<!-- ── HERO CONTENT ── -->
	<div class="relative z-20 max-w-5xl w-full mx-auto px-6 text-center flex flex-col items-center gap-6">

		<!-- Animated Logo + Badge -->
		<div class="flex flex-col items-center gap-4 {mounted ? 'animate-drop-in' : 'opacity-0'}">
			<div class="relative">
				<div class="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-[#F4B942] via-[#E68A00] to-[#b45309] rounded-2xl flex items-center justify-center shadow-[0_0_60px_rgba(244,185,66,0.5)] border border-[#F4B942]/30 animate-logo-pulse">
					<Landmark class="w-10 h-10 sm:w-12 sm:h-12 text-[#050302]" />
				</div>
				<!-- Orbiting sparkle -->
				<div class="absolute -top-1 -right-1 w-5 h-5 bg-[#F4B942] rounded-full flex items-center justify-center shadow-[0_0_10px_#F4B942] animate-orbit">
					<Sparkles class="w-3 h-3 text-[#050302]" />
				</div>
			</div>

			<span class="px-5 py-1.5 rounded-full bg-[#F4B942]/10 border border-[#F4B942]/30 text-[11px] font-mono tracking-[0.3em] text-[#F4B942] uppercase shadow-sm">
				Living Legacy of Tamil Nadu Temples &amp; Identifier
			</span>
		</div>

		<!-- Main Title — staggered reveal -->
		<div class="{mounted ? 'animate-fade-in-up' : 'opacity-0'}" style="animation-delay: 0.3s">
			<h1 class="text-5xl sm:text-7xl md:text-8xl font-serif font-black tracking-wider leading-[0.95] uppercase">
				<span class="block text-[#F5ECD7]/90">Living Legacy of</span>
				<span class="block bg-gradient-to-r from-[#F4B942] via-[#FFD700] to-[#E68A00] bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(244,185,66,0.5)]">
					Tamil Nadu Temples
				</span>
				<span class="block text-[#F5ECD7]/70 text-3xl sm:text-4xl md:text-5xl mt-2">&amp; Identifier</span>
			</h1>
		</div>

		<!-- Typewriter tagline -->
		<div class="{mounted ? 'animate-fade-in-up' : 'opacity-0'} min-h-[2rem]" style="animation-delay: 0.5s">
			<p class="text-base sm:text-xl text-[#F4B942]/80 font-light tracking-wide">
				{displayedText}<span class="animate-blink border-r-2 border-[#F4B942] ml-0.5">&nbsp;</span>
			</p>
		</div>

		<!-- CTA Buttons -->
		<div class="{mounted ? 'animate-fade-in-up' : 'opacity-0'} flex flex-col sm:flex-row gap-4 mt-2 w-full max-w-lg" style="animation-delay: 0.8s">
			<a
				href="/login"
				class="flex-1 group relative overflow-hidden py-4 px-8 rounded-2xl bg-gradient-to-r from-[#F4B942] via-[#E68A00] to-[#b45309] text-[#050302] font-bold text-sm uppercase tracking-widest shadow-[0_0_40px_rgba(244,185,66,0.35)] hover:shadow-[0_0_60px_rgba(244,185,66,0.6)] transition-all duration-300 hover:scale-[1.03] flex items-center justify-center gap-2 border border-[#F4B942]/30"
			>
				<div class="absolute inset-0 bg-white/10 translate-x-[-110%] group-hover:translate-x-[110%] transition-transform duration-700 skew-x-12"></div>
				<User class="w-4 h-4" />
				Enter as Pilgrim
				<ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
			</a>
			<a
				href="/admin/login"
				class="flex-1 group py-4 px-8 rounded-2xl border border-[#F4B942]/40 text-[#F4B942] bg-[#F4B942]/5 hover:bg-[#F4B942]/15 font-bold text-sm uppercase tracking-widest transition-all duration-300 hover:scale-[1.03] hover:border-[#F4B942]/70 flex items-center justify-center gap-2 backdrop-blur-sm"
			>
				<ShieldCheck class="w-4 h-4" />
				Admin Portal
			</a>
		</div>

		<!-- Scroll hint -->
		<div class="{mounted ? 'animate-fade-in-up' : 'opacity-0'} flex flex-col items-center gap-1 mt-8 text-[#F4B942]/40" style="animation-delay: 1.2s">
			<span class="text-[10px] font-mono tracking-widest uppercase">Scroll to Explore</span>
			<ChevronDown class="w-5 h-5 animate-bounce" />
		</div>
	</div>

	<!-- Bottom fade into next section -->
	<div class="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#050302] to-transparent pointer-events-none"></div>
</section>

<!-- ═══════════════════════════════════════════════════════ -->
<!--  SECTION 2 · DYNASTY SHOWCASE                         -->
<!-- ═══════════════════════════════════════════════════════ -->
<section class="relative bg-[#050302] py-20 px-6 overflow-hidden">
	<div class="absolute inset-0 bg-gradient-to-b from-[#050302] via-[#0b0704] to-[#050302]"></div>

	<div class="relative z-10 max-w-6xl mx-auto">
		<div class="text-center mb-14">
			<span class="text-[11px] font-mono tracking-[0.3em] text-[#F4B942]/60 uppercase">1,500 Years of Legacy</span>
			<h2 class="text-3xl sm:text-5xl font-serif font-black text-[#F5ECD7] uppercase mt-2 text-glow-gold">
				Five Great Dynasties
			</h2>
			<p class="text-sm text-[#F4B942]/50 mt-3 max-w-xl mx-auto">Each dynasty carved its soul into stone — our AI can identify them all.</p>
		</div>

		<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
			{#each dynasties as d, i}
				<div
					class="group relative glass-panel rounded-2xl p-5 border border-[#F4B942]/10 hover:border-[#F4B942]/40 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_60px_rgba(244,185,66,0.1)] text-center cursor-default"
					style="animation-delay: {i * 0.1}s"
				>
					<!-- Colored glow on hover -->
					<div class="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
						style="background: radial-gradient(circle at 50% 50%, {d.color}10, transparent 70%)">
					</div>

					<div class="text-3xl mb-3 relative z-10">{d.icon}</div>
					<h3 class="font-serif font-black text-[#F4B942] text-sm uppercase tracking-wider relative z-10">{d.name}</h3>
					<p class="text-[10px] font-mono text-[#F4B942]/40 mt-1 relative z-10">{d.period}</p>
					<div class="mt-3 pt-3 border-t border-[#F4B942]/10 relative z-10">
						<span class="text-[9px] text-[#F5ECD7]/50 uppercase tracking-widest">{d.temple}</span>
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>

<!-- ═══════════════════════════════════════════════════════ -->
<!--  SECTION 3 · ANIMATED STATISTICS                      -->
<!-- ═══════════════════════════════════════════════════════ -->
<section class="relative bg-[#0b0704] py-20 px-6" data-reveal="stats">
	<!-- Decorative horizontal line -->
	<div class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#F4B942]/40 to-transparent"></div>

	<div class="max-w-5xl mx-auto">
		<div class="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
			{#each [
				{ label: 'Temples Documented', value: count1, suffix: 'K+', icon: '🏛️' },
				{ label: 'Royal Dynasties', value: count2, suffix: '', icon: '👑' },
				{ label: 'Years of Heritage', value: count3, suffix: '+', icon: '📜' },
				{ label: 'AI Accuracy %', value: count4, suffix: '%', icon: '🤖' }
			] as stat}
				<div class="flex flex-col items-center gap-2 {showStats ? 'animate-fade-in-up' : 'opacity-0'}">
					<span class="text-4xl">{stat.icon}</span>
					<div class="text-4xl sm:text-5xl font-black font-serif text-[#F4B942] text-glow-gold tabular-nums">
						{stat.value}{stat.suffix}
					</div>
					<span class="text-[11px] font-mono tracking-widest text-[#F5ECD7]/50 uppercase">{stat.label}</span>
				</div>
			{/each}
		</div>
	</div>
</section>

<!-- ═══════════════════════════════════════════════════════ -->
<!--  SECTION 4 · FEATURES GRID                            -->
<!-- ═══════════════════════════════════════════════════════ -->
<section class="relative bg-[#050302] py-24 px-6 overflow-hidden" data-reveal="features">
	<div class="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#F4B942]/30 to-transparent"></div>

	<!-- Background glow -->
	<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#F4B942]/3 rounded-full blur-[100px] pointer-events-none"></div>

	<div class="relative z-10 max-w-6xl mx-auto">
		<div class="text-center mb-14">
			<span class="text-[11px] font-mono tracking-[0.3em] text-[#F4B942]/60 uppercase">Why Choose Us</span>
			<h2 class="text-3xl sm:text-5xl font-serif font-black text-[#F5ECD7] uppercase mt-2">
				Everything You Need
			</h2>
		</div>

		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
			{#each features as f, i}
				<div
					class="group relative glass-panel rounded-2xl p-6 border border-[#F4B942]/10 hover:border-[#F4B942]/30 transition-all duration-500 hover:-translate-y-2 overflow-hidden {showFeatures ? 'animate-fade-in-up' : 'opacity-0'}"
					style="animation-delay: {i * 0.1}s"
				>
					<!-- Gradient stripe at top on hover -->
					<div class="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r {f.color} opacity-0 group-hover:opacity-100 transition-opacity"></div>

					<div class="text-3xl mb-4">{f.icon}</div>
					<h3 class="font-serif font-bold text-[#F4B942] text-base uppercase tracking-wide mb-2">{f.title}</h3>
					<p class="text-xs text-[#F5ECD7]/55 leading-relaxed">{f.desc}</p>
				</div>
			{/each}
		</div>
	</div>
</section>

<!-- ═══════════════════════════════════════════════════════ -->
<!--  SECTION 5 · AI DEMO TEASER                           -->
<!-- ═══════════════════════════════════════════════════════ -->
<section class="relative py-24 px-6 overflow-hidden bg-[#0b0704]">
	<div class="absolute inset-0 bg-cover bg-center opacity-8"
		style="background-image: url('https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Brihadeeswarar_Temple_Thanjavur.jpg/1280px-Brihadeeswarar_Temple_Thanjavur.jpg')">
	</div>
	<div class="absolute inset-0 bg-gradient-to-t from-[#050302] via-[#0b0704]/95 to-[#050302]"></div>

	<div class="relative z-10 max-w-3xl mx-auto text-center flex flex-col items-center gap-8">
		<span class="px-4 py-1.5 rounded-full border border-[#F4B942]/30 text-[11px] font-mono tracking-[0.25em] text-[#F4B942]/80 uppercase">
			✨ Powered by Google Gemini AI + MobileNetV2 CNN
		</span>

		<h2 class="text-3xl sm:text-5xl font-serif font-black text-[#F5ECD7] uppercase leading-tight">
			Take a Photo.
			<span class="bg-gradient-to-r from-[#F4B942] to-[#E68A00] bg-clip-text text-transparent">
				Unlock History.
			</span>
		</h2>

		<p class="text-sm text-[#F5ECD7]/50 leading-relaxed max-w-xl">
			Point your camera at any Tamil Nadu temple. Our dual AI system — a CNN trained on thousands of temple images
			combined with Gemini's multimodal intelligence — instantly identifies the temple, its dynasty, festivals,
			local foods, handicrafts, and gives you a full travel guide. All in under a second.
		</p>

		<!-- Mock AI terminal card -->
		<div class="w-full max-w-lg glass-panel rounded-2xl p-5 border border-[#F4B942]/20 text-left font-mono text-xs space-y-1.5">
			<div class="flex items-center gap-2 mb-3">
				<div class="w-3 h-3 rounded-full bg-red-500"></div>
				<div class="w-3 h-3 rounded-full bg-yellow-500"></div>
				<div class="w-3 h-3 rounded-full bg-green-500"></div>
				<span class="text-[#F4B942]/40 ml-2 text-[10px] uppercase tracking-widest">AI Recognition Output</span>
			</div>
			<p class="text-[#34D399]">✓ Temple Identified: <span class="text-[#F5ECD7]">Brihadisvara Temple</span></p>
			<p class="text-[#34D399]">✓ Dynasty: <span class="text-[#F4B942]">Chola (9th–13th CE)</span></p>
			<p class="text-[#34D399]">✓ Confidence: <span class="text-[#F4B942]">94.2%</span></p>
			<p class="text-[#34D399]">✓ Main Deity: <span class="text-[#F5ECD7]">Lord Shiva (Peruvudaiyar)</span></p>
			<p class="text-[#34D399]">✓ UNESCO Status: <span class="text-cyan-400">World Heritage Site</span></p>
			<p class="text-[#34D399]">✓ Famous Food: <span class="text-[#F5ECD7]">Thanjavur Ashoka Halwa 🍮</span></p>
			<p class="text-[#34D399]">✓ Distance from you: <span class="text-[#F4B942] animate-pulse">Calculating... 📍</span></p>
		</div>

		<a
			href="/login"
			class="group relative overflow-hidden py-4 px-12 rounded-2xl bg-gradient-to-r from-[#F4B942] via-[#E68A00] to-[#b45309] text-[#050302] font-black text-sm uppercase tracking-widest shadow-[0_0_50px_rgba(244,185,66,0.4)] hover:shadow-[0_0_80px_rgba(244,185,66,0.7)] transition-all duration-300 hover:scale-105 flex items-center gap-3"
		>
			<div class="absolute inset-0 bg-white/10 translate-x-[-110%] group-hover:translate-x-[110%] transition-transform duration-700 skew-x-12"></div>
			<Sparkles class="w-5 h-5 relative z-10" />
			<span class="relative z-10">Start Your Pilgrimage</span>
			<ArrowRight class="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
		</a>
	</div>
</section>

<!-- ═══════════════════════════════════════════════════════ -->
<!--  SECTION 6 · FINAL CTA                                -->
<!-- ═══════════════════════════════════════════════════════ -->
<section class="relative bg-[#050302] py-20 px-6 text-center overflow-hidden">
	<div class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#F4B942]/40 to-transparent"></div>

	<div class="relative z-10 max-w-3xl mx-auto flex flex-col items-center gap-6">
		<div class="w-16 h-16 bg-gradient-to-br from-[#F4B942] to-[#b45309] rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(244,185,66,0.4)] animate-logo-pulse">
			<Landmark class="w-8 h-8 text-[#050302]" />
		</div>
		<h2 class="text-3xl sm:text-5xl font-serif font-black text-[#F5ECD7] uppercase">
			Begin Your Sacred Journey
		</h2>
		<p class="text-sm text-[#F5ECD7]/50 max-w-lg">
			Join thousands of pilgrims, tourists, and heritage researchers exploring Tamil Nadu's ancient temples with AI-powered guidance.
		</p>
		<div class="flex flex-col sm:flex-row gap-4 w-full max-w-md">
			<a href="/login" class="flex-1 group relative overflow-hidden py-4 rounded-2xl bg-gradient-to-r from-[#F4B942] to-[#E68A00] text-[#050302] font-black text-sm uppercase tracking-wider shadow-[0_0_30px_rgba(244,185,66,0.3)] hover:shadow-[0_0_50px_rgba(244,185,66,0.5)] transition-all hover:scale-[1.03] flex items-center justify-center gap-2">
				<div class="absolute inset-0 bg-white/10 translate-x-[-110%] group-hover:translate-x-[110%] transition-transform duration-700 skew-x-12"></div>
				<User class="w-4 h-4 relative z-10" />
				<span class="relative z-10">User Login / Register</span>
			</a>
			<a href="/admin/login" class="flex-1 py-4 rounded-2xl border border-[#F4B942]/30 text-[#F4B942] hover:bg-[#F4B942]/10 font-bold text-sm uppercase tracking-wider transition-all hover:scale-[1.03] flex items-center justify-center gap-2">
				<ShieldCheck class="w-4 h-4" />
				Admin Login
			</a>
		</div>
	</div>
</section>

<style>
	/* ── Particle float animation ── */
	@keyframes float-dust {
		0%   { transform: translateY(105vh) translateX(0) scale(1); opacity: 0; }
		10%  { opacity: 0.5; }
		90%  { opacity: 0.5; }
		100% { transform: translateY(-5vh) translateX(80px) scale(0.5); opacity: 0; }
	}

	/* ── Logo breathing pulse ── */
	@keyframes logo-pulse {
		0%, 100% { box-shadow: 0 0 40px rgba(244, 185, 66, 0.4), 0 0 80px rgba(244, 185, 66, 0.1); }
		50%       { box-shadow: 0 0 60px rgba(244, 185, 66, 0.7), 0 0 120px rgba(244, 185, 66, 0.25); }
	}
	.animate-logo-pulse { animation: logo-pulse 3s ease-in-out infinite; }

	/* ── Logo drop-in ── */
	@keyframes drop-in {
		from { opacity: 0; transform: translateY(-40px) scale(0.8); }
		to   { opacity: 1; transform: translateY(0) scale(1); }
	}
	.animate-drop-in { animation: drop-in 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

	/* ── Sparkle orbit ── */
	@keyframes orbit {
		from { transform: rotate(0deg) translateX(40px) rotate(0deg); }
		to   { transform: rotate(360deg) translateX(40px) rotate(-360deg); }
	}
	.animate-orbit { animation: orbit 4s linear infinite; }

	/* ── Cursor blink ── */
	@keyframes blink {
		0%, 100% { opacity: 1; }
		50%       { opacity: 0; }
	}
	.animate-blink { animation: blink 0.9s step-end infinite; }

	/* ── Fade-in-up base (Tailwind class already defined in layout.css) ── */
	.animate-fade-in-up {
		animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
	}
	@keyframes fadeInUp {
		from { opacity: 0; transform: translateY(30px); }
		to   { opacity: 1; transform: translateY(0); }
	}
</style>

