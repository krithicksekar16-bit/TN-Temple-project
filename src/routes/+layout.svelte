<script>
	import './layout.css';
	import Navbar from '$lib/components/Navbar.svelte';
	import Toast from '$lib/components/Toast.svelte';
	import ContactAdminModal from '$lib/components/ContactAdminModal.svelte';
	import TempleChat from '$lib/components/TempleChat.svelte';
	import favicon from '$lib/assets/favicon.svg';
	import { authState } from '$lib/authStore.svelte.js';
	import { page } from '$app/state';
	import { Landmark, Lock, ShieldAlert } from 'lucide-svelte';

	let { children } = $props();

	// Strict Role-Based Auth Guard Effect
	$effect(() => {
		if (typeof window !== 'undefined' && !authState.loading) {
			const currentPath = page.url.pathname;
			
			// Protect all /admin routes (Role-Based Control)
			if (currentPath.startsWith('/admin') && currentPath !== '/admin/login') {
				if (!authState.user || !authState.isAdmin) {
					window.location.href = '/admin/login';
				}
			} else if (!authState.user && currentPath !== '/login' && currentPath !== '/admin/login' && currentPath !== '/' && currentPath !== '/intro') {
				// Require login for all features (Map, Festivals, Quiz, Planner, Virtual Tour, Reviews)
				window.location.href = '/login';
			}
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<!-- Premium Fonts for Cultural / Epic Theme -->
	<link rel="preconnect" href="https://fonts.googleapis.com">
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
	<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
	<title>Living Legacy of Tamil Nadu Temples and Identifier</title>
</svelte:head>

<div class="min-h-screen bg-[#070403] text-gold-50 flex flex-col font-sans select-none selection:bg-gold-500 selection:text-mystic-dark">
	
	<!-- Ambient Background Glows -->
	<div class="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-gold-900/10 blur-[120px] pointer-events-none ambient-glow"></div>
	<div class="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-amber-950/15 blur-[120px] pointer-events-none ambient-glow"></div>
	
	{#if authState.loading}
		<!-- Loading Screen -->
		<div class="min-h-screen flex flex-col items-center justify-center gap-4 text-center">
			<div class="p-4 bg-gradient-to-br from-gold-500 to-gold-700 rounded-2xl glow-gold text-mystic-dark animate-pulse">
				<Landmark class="w-10 h-10" />
			</div>
			<p class="text-xs font-mono tracking-widest text-gold-400 uppercase">Verifying Authorization & Session Role...</p>
		</div>
	{:else if page.url.pathname.startsWith('/admin') && page.url.pathname !== '/admin/login' && (!authState.user || !authState.isAdmin)}
		<!-- Restricted Admin Access Guard Screen -->
		<div class="min-h-screen flex items-center justify-center px-4 py-12 relative z-10 text-center">
			<div class="max-w-md w-full glass-panel p-8 rounded-2xl border-2 border-red-500/30 shadow-2xl flex flex-col items-center gap-4 animate-fade-in-up">
				<div class="p-4 bg-red-950/60 border border-red-500/40 rounded-2xl text-red-400 glow-red">
					<ShieldAlert class="w-10 h-10" />
				</div>
				<h2 class="text-2xl font-bold font-serif text-gold-400 uppercase">ADMIN ROLE REQUIRED</h2>
				<p class="text-xs text-gold-200/70 leading-relaxed">
					Access Denied. Only authorized users with the <span class="font-bold text-gold-300 font-mono">ADMIN</span> role can enter the Administrative Control Panel.
				</p>
				<a 
					href="/admin/login" 
					class="w-full py-3 mt-2 rounded-xl bg-gradient-to-r from-gold-600 to-gold-800 hover:from-gold-500 hover:to-gold-700 text-mystic-dark font-bold text-sm shadow-lg glow-gold transition-all uppercase tracking-wider">
					Go to Official Admin Login
				</a>
			</div>
		</div>
	{:else if !authState.user && page.url.pathname !== '/login' && page.url.pathname !== '/admin/login' && page.url.pathname !== '/' && page.url.pathname !== '/intro'}
		<!-- Restricted General User Guard Screen -->
		<div class="min-h-screen flex items-center justify-center px-4 py-12 relative z-10 text-center">
			<div class="max-w-md w-full glass-panel p-8 rounded-2xl border border-gold-500/20 shadow-2xl flex flex-col items-center gap-4 animate-fade-in-up">
				<div class="p-4 bg-gold-950/60 border border-gold-500/30 rounded-2xl text-gold-400">
					<Lock class="w-8 h-8" />
				</div>
				<h2 class="text-2xl font-bold font-serif text-gold-400 text-glow-gold uppercase">USER LOGIN REQUIRED</h2>
				<p class="text-xs text-gold-200/70 leading-relaxed">
					You must create an account or log in with your email and password before entering the Tamil Nadu Temple Archive.
				</p>
				<a 
					href="/login" 
					class="w-full py-3 mt-2 rounded-xl bg-gradient-to-r from-gold-600 to-gold-800 hover:from-gold-500 hover:to-gold-700 text-mystic-dark font-bold text-sm shadow-lg glow-gold transition-all">
					Proceed to User Login / Register
				</a>
			</div>
		</div>
	{:else}
		<!-- Authenticated Application Content: Navbar is ONLY shown to logged-in users -->
		{#if authState.user}
			<Navbar />
		{/if}

		<main class="flex-grow relative z-10">
			{@render children()}
		</main>

		<!-- User Floating Contact Admin Component -->
		<ContactAdminModal />

		<!-- 🤖 AI Temple Chatbot — visible on all authenticated pages -->
		<TempleChat />

		<!-- Footer -->
		<footer class="w-full py-8 mt-12 border-t border-gold-500/10 bg-mystic-dark/95 text-center text-xs text-gold-500/60 font-mono tracking-wider relative z-10">
			<div class="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
				<p>© 2026 Tamil Nadu Tourism Development Corporation. All rights reserved.</p>
				<p class="hover:text-gold-400 transition-colors">Managed by HR&CE Department, Government of Tamil Nadu</p>
			</div>
		</footer>
	{/if}

	<!-- Global Toast Overlay -->
	<Toast />
</div>
