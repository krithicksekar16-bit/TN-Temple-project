<script>
	import { authState } from '$lib/authStore.svelte.js';
	import { toast } from '$lib/toastStore.svelte.js';
	import { Compass, BookOpen, User, LogOut, Shield, Menu, X, Landmark, Sparkles, Map, Calendar, Award, Route, Eye, Star } from 'lucide-svelte';
	import TempleHistoryModal from '$lib/components/TempleHistoryModal.svelte';

	let mobileMenuOpen = $state(false);
	let showHistoryModal = $state(false);

	async function handleLogout() {
		try {
			await authState.logout();
			toast.add('Logged out successfully', 'success');
		} catch (error) {
			toast.add('Failed to log out: ' + error.message, 'error');
		}
	}
</script>

<nav class="glass-panel sticky top-0 z-50 px-4 py-3 md:px-8 border-b border-gold-500/10">
	<div class="max-w-7xl mx-auto flex items-center justify-between">
		
		<!-- Logo -->
		<a href="/" class="flex items-center gap-2 group">
			<div class="p-2 bg-gradient-to-br from-gold-500 to-gold-700 rounded-lg glow-gold text-mystic-dark">
				<Landmark class="w-6 h-6" />
			</div>
			<div class="flex flex-col">
				<span class="text-xs font-bold tracking-widest text-glow-gold text-gold-400 font-serif leading-none group-hover:text-gold-300 transition-colors uppercase">Living Legacy</span>
				<span class="text-[8px] tracking-widest text-gold-500/70 uppercase leading-tight">of Tamil Nadu Temples &amp; Identifier</span>
			</div>
		</a>

		<!-- Desktop Navigation Links (User features shown to regular logged-in users only, not on Admin view) -->
		<div class="hidden md:flex items-center gap-3">
			{#if authState.user && !authState.isAdmin}
				<!-- Explore Link -->
				<a href="/" class="flex items-center gap-1.5 text-xs font-semibold text-gold-100 hover:text-gold-300 transition-colors">
					<Compass class="w-3.5 h-3.5 text-gold-400" /> 
					<span>Explore</span>
				</a>

				<!-- State Map -->
				<a href="/map" class="flex items-center gap-1.5 text-xs font-semibold text-gold-100 hover:text-gold-300 transition-colors">
					<Map class="w-3.5 h-3.5 text-gold-400" /> 
					<span>Map</span>
				</a>

				<!-- Festivals Calendar -->
				<a href="/festivals" class="flex items-center gap-1.5 text-xs font-semibold text-gold-100 hover:text-gold-300 transition-colors">
					<Calendar class="w-3.5 h-3.5 text-gold-400" /> 
					<span>Festivals</span>
				</a>

				<!-- Trip Planner -->
				<a href="/planner" class="flex items-center gap-1.5 text-xs font-semibold text-gold-100 hover:text-gold-300 transition-colors">
					<Route class="w-3.5 h-3.5 text-gold-400" /> 
					<span>Trip Planner</span>
				</a>

				<!-- Architecture Quiz -->
				<a href="/quiz" class="flex items-center gap-1.5 text-xs font-semibold text-gold-100 hover:text-gold-300 transition-colors">
					<Award class="w-3.5 h-3.5 text-gold-400" /> 
					<span>Quiz</span>
				</a>

				<!-- Virtual Tour -->
				<a href="/virtual-tour" class="flex items-center gap-1.5 text-xs font-semibold text-gold-100 hover:text-gold-300 transition-colors">
					<Eye class="w-3.5 h-3.5 text-gold-400" /> 
					<span>Virtual Tour</span>
				</a>

				<!-- Reviews -->
				<a href="/reviews" class="flex items-center gap-1.5 text-xs font-semibold text-gold-100 hover:text-gold-300 transition-colors">
					<Star class="w-3.5 h-3.5 text-gold-400" /> 
					<span>Reviews</span>
				</a>

				<!-- Temple History Button -->
				<button 
					onclick={() => showHistoryModal = true} 
					class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-gold-300 hover:text-gold-100 bg-gold-500/10 hover:bg-gold-500/20 border border-gold-500/30 hover:border-gold-400 transition-all shadow-sm hover:scale-105 active:scale-95">
					<BookOpen class="w-3.5 h-3.5 text-gold-400" /> 
					<span>History</span>
				</button>
			{:else if authState.isAdmin}
				<a href="/admin" class="flex items-center gap-1.5 text-xs font-bold text-gold-400 hover:text-gold-300 transition-colors bg-gold-500/10 border border-gold-500/30 px-3 py-1.5 rounded-md">
					<Shield class="w-3.5 h-3.5 text-gold-400" /> Admin Control Panel
				</a>
			{/if}
		</div>

		<!-- User & Admin Actions (Exact Top-Right Position) -->
		<div class="hidden md:flex items-center gap-3">
			{#if authState.loading}
				<div class="w-8 h-8 rounded-full bg-gold-900/40 animate-pulse border border-gold-500/10"></div>
			{:else if authState.user}
				<div class="flex items-center gap-3">
					<div class="flex flex-col text-right">
						<span class="text-xs font-semibold text-gold-200">{authState.profile?.name || authState.user.email.split('@')[0]}</span>
						<span class="text-[9px] uppercase tracking-wider text-gold-500 font-mono">{authState.profile?.role || 'User'}</span>
					</div>

					<button 
						onclick={handleLogout} 
						class="p-2 hover:bg-gold-500/10 text-gold-400 hover:text-gold-200 rounded-full transition-all" 
						title="Logout">
						<LogOut class="w-5 h-5" />
					</button>
				</div>
			{:else}
				<!-- Explicit User Login & Admin Login in Top-Right Position -->
				<a 
					href="/login" 
					class="px-4 py-1.5 rounded-full border border-gold-500/30 bg-mystic-dark/80 hover:bg-gold-500/10 text-gold-200 font-medium text-xs flex items-center gap-1.5 transition-all">
					<User class="w-3.5 h-3.5 text-gold-400" /> User Login
				</a>
				
				<a 
					href="/admin/login" 
					class="px-4 py-1.5 rounded-full bg-gradient-to-r from-gold-600 via-gold-500 to-gold-700 hover:from-gold-500 hover:to-gold-600 text-mystic-dark font-bold text-xs shadow-md hover:shadow-lg hover:shadow-gold-500/20 flex items-center gap-1.5 transition-all border border-gold-400/30 glow-gold">
					<Shield class="w-3.5 h-3.5" /> Admin Login
				</a>
			{/if}
		</div>

		<!-- Mobile Menu Button -->
		<div class="flex items-center md:hidden">
			<button onclick={() => mobileMenuOpen = !mobileMenuOpen} class="text-gold-400 hover:text-gold-200 transition-colors">
				{#if mobileMenuOpen}
					<X class="w-6 h-6" />
				{:else}
					<Menu class="w-6 h-6" />
				{/if}
			</button>
		</div>
	</div>

	<!-- Mobile Menu Dropdown -->
	{#if mobileMenuOpen}
		<div class="md:hidden glass-panel mt-3 rounded-xl border border-gold-500/20 p-4 absolute left-4 right-4 animate-fade-in-up">
			<div class="flex flex-col gap-4">
				{#if authState.user}
					{#if !authState.isAdmin}
						<a href="/" onclick={() => mobileMenuOpen = false} class="flex items-center gap-2 text-gold-100 hover:text-gold-400 py-1 border-b border-gold-500/5 transition-colors">
							<Compass class="w-5 h-5 text-gold-500" /> Explore
						</a>

						<a href="/map" onclick={() => mobileMenuOpen = false} class="flex items-center gap-2 text-gold-100 hover:text-gold-400 py-1 border-b border-gold-500/5 transition-colors">
							<Map class="w-5 h-5 text-gold-500" /> State Map
						</a>

						<a href="/festivals" onclick={() => mobileMenuOpen = false} class="flex items-center gap-2 text-gold-100 hover:text-gold-400 py-1 border-b border-gold-500/5 transition-colors">
							<Calendar class="w-5 h-5 text-gold-500" /> Festivals Calendar
						</a>

						<a href="/planner" onclick={() => mobileMenuOpen = false} class="flex items-center gap-2 text-gold-100 hover:text-gold-400 py-1 border-b border-gold-500/5 transition-colors">
							<Route class="w-5 h-5 text-gold-500" /> Trip Planner
						</a>

						<a href="/quiz" onclick={() => mobileMenuOpen = false} class="flex items-center gap-2 text-gold-100 hover:text-gold-400 py-1 border-b border-gold-500/5 transition-colors">
							<Award class="w-5 h-5 text-gold-500" /> Temple Quiz
						</a>

						<a href="/virtual-tour" onclick={() => mobileMenuOpen = false} class="flex items-center gap-2 text-gold-100 hover:text-gold-400 py-1 border-b border-gold-500/5 transition-colors">
							<Eye class="w-5 h-5 text-gold-500" /> Virtual Tour
						</a>

						<a href="/reviews" onclick={() => mobileMenuOpen = false} class="flex items-center gap-2 text-gold-100 hover:text-gold-400 py-1 border-b border-gold-500/5 transition-colors">
							<Star class="w-5 h-5 text-gold-500" /> Pilgrim Reviews
						</a>

						<button 
							onclick={() => { showHistoryModal = true; mobileMenuOpen = false; }} 
							class="flex items-center gap-2 text-gold-300 hover:text-gold-100 py-1 border-b border-gold-500/5 transition-colors text-left font-semibold">
							<BookOpen class="w-5 h-5 text-gold-400" /> Temple History
						</button>
					{:else}
						<a href="/admin" onclick={() => mobileMenuOpen = false} class="flex items-center gap-2 text-gold-400 hover:text-gold-300 py-1 border-b border-gold-500/5 transition-colors font-bold">
							<Shield class="w-5 h-5" /> Admin Control Panel
						</a>
					{/if}
					
					<div class="flex items-center justify-between pt-2">
						<div class="flex items-center gap-2">
							<div class="w-8 h-8 rounded-full bg-gold-800 flex items-center justify-center text-mystic-dark font-bold font-serif text-sm">
								{(authState.profile?.name?.[0] || authState.user.email?.[0] || 'U').toUpperCase()}
							</div>
							<span class="text-sm font-semibold text-gold-200">{authState.profile?.name || authState.user.email}</span>
						</div>
						<button onclick={() => { handleLogout(); mobileMenuOpen = false; }} class="flex items-center gap-1 text-xs text-rose-400 border border-rose-500/20 px-2 py-1 rounded bg-rose-500/5">
							<LogOut class="w-3.5 h-3.5" /> Exit
						</button>
					</div>
				{:else}
					<div class="flex flex-col gap-2 pt-2">
						<a href="/login" onclick={() => mobileMenuOpen = false} class="w-full text-center py-2.5 rounded-lg border border-gold-500/30 text-gold-200 font-bold">
							User Login
						</a>
						<a href="/admin/login" onclick={() => mobileMenuOpen = false} class="w-full text-center py-2.5 rounded-lg bg-gradient-to-r from-gold-600 to-gold-800 text-mystic-dark font-bold shadow-md">
							Admin Login
						</a>
					</div>
				{/if}
			</div>
		</div>
	{/if}
</nav>

<!-- Tamil Nadu Temple History Modal -->
<TempleHistoryModal bind:isOpen={showHistoryModal} />

