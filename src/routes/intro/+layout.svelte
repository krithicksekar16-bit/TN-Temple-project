<script>
	import '../layout.css';
	import Toast from '$lib/components/Toast.svelte';
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preconnect" href="https://fonts.googleapis.com">
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
	<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
	<title>Living Legacy of Tamil Nadu Temples and Identifier</title>
</svelte:head>

<!-- Full-page layout with NO navbar for the intro experience -->
<div class="min-h-screen bg-[#050302] text-gold-50 font-sans overflow-x-hidden selection:bg-gold-500 selection:text-[#050302]">

	<!-- Subtle ambient glows -->
	<div class="fixed top-0 left-0 w-1/2 h-1/2 rounded-full bg-gold-900/8 blur-[150px] pointer-events-none -z-0"></div>
	<div class="fixed bottom-0 right-0 w-1/2 h-1/2 rounded-full bg-amber-950/10 blur-[150px] pointer-events-none -z-0"></div>

	<main class="relative z-10">
		{@render children()}
	</main>

	<!-- Footer -->
	<footer class="w-full py-8 bg-[#050302] border-t border-[#F4B942]/10 text-center">
		<div class="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
			<p class="text-[11px] font-mono text-[#F4B942]/40 tracking-wider">
				© 2026 Living Legacy of Tamil Nadu Temples &amp; Identifier · All rights reserved.
			</p>
			<p class="text-[11px] font-mono text-[#F4B942]/30">
				Managed by HR&CE Department, Government of Tamil Nadu
			</p>
		</div>
	</footer>

	<Toast />
</div>

