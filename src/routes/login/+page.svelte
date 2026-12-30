<script>
	import { authState } from '$lib/authStore.svelte.js';
	import { toast } from '$lib/toastStore.svelte.js';
	import { speakWelcome } from '$lib/voiceService.js';
	import { Landmark, Mail, Lock, User, Shield, ArrowRight } from 'lucide-svelte';

	let isLogin = $state(true);
	let name = $state('');
	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let loading = $state(false);

	// Redirect if already logged in
	$effect(() => {
		if (typeof window !== 'undefined' && !authState.loading && authState.user) {
			window.location.href = authState.isAdmin ? '/admin' : '/';
		}
	});

	async function handleSubmit(e) {
		e.preventDefault();
		if (!email || !password) {
			toast.add('Please fill in all credentials', 'error');
			return;
		}

		if (!isLogin) {
			if (!name) {
				toast.add('Full name is required', 'error');
				return;
			}
			if (password !== confirmPassword) {
				toast.add('Passwords do not match', 'error');
				return;
			}
		}

		loading = true;

		try {
			let profile;
			if (isLogin) {
				profile = await authState.login(email, password);
				toast.add('Welcome back pilgrim!', 'success');
			} else {
				profile = await authState.register(name, email, password);
				toast.add('Pilgrim account created successfully!', 'success');
			}

			// Automatically play dynamic welcome voice using actual login name
			const userName = profile?.name || name || email.split('@')[0];
			speakWelcome(userName, profile?.role || 'user');

			// Smooth redirect after triggering speech
			setTimeout(() => {
				window.location.href = authState.isAdmin ? '/admin' : '/';
			}, 300);
		} catch (error) {
			console.error('Authentication Error:', error);
			toast.add(error.message || 'Authentication failed', 'error');
		} finally {
			loading = false;
		}
	}

	function loadPilgrimDemo() {
		email = 'pilgrim@gmail.com';
		password = 'TnTemplePilgrim#2026';
		isLogin = true;
		toast.add('Loaded Pilgrim Demo credentials. Press login!', 'info');
	}
</script>

<div class="min-h-screen w-full flex items-center justify-center px-4 py-12 relative overflow-hidden bg-cover bg-center bg-no-repeat bg-fixed" style="background-image: linear-gradient(rgba(0, 0, 0, 0.45), rgba(40, 20, 5, 0.55)), url('/uploaded-temple-background.png');">
	
	<!-- Soft Vignette Overlay -->
	<div class="vignette-overlay"></div>
	
	<!-- Golden Light Ray -->
	<div class="golden-light-ray"></div>
	
	<!-- Dust Particle Container -->
	<div class="dust-particle-container">
		<div class="dust-particle" style="left: 10%; width: 4px; height: 4px; animation-duration: 18s; animation-delay: 0s;"></div>
		<div class="dust-particle" style="left: 30%; width: 6px; height: 6px; animation-duration: 22s; animation-delay: 2s;"></div>
		<div class="dust-particle" style="left: 55%; width: 3px; height: 3px; animation-duration: 15s; animation-delay: 4s;"></div>
		<div class="dust-particle" style="left: 75%; width: 5px; height: 5px; animation-duration: 25s; animation-delay: 1s;"></div>
		<div class="dust-particle" style="left: 90%; width: 4px; height: 4px; animation-duration: 20s; animation-delay: 3s;"></div>
	</div>

	<!-- Pilgrim Login Card -->
	<div class="w-full max-w-md glass-panel p-8 rounded-2xl border border-gold-500/20 relative z-10 animate-fade-in-up">
		
		<!-- Logo / Header -->
		<div class="text-center mb-8">
			<div class="inline-flex p-3 bg-gradient-to-br from-gold-500 to-gold-700 rounded-2xl glow-gold text-mystic-dark mb-4">
				<Landmark class="w-8 h-8" />
			</div>
			<h2 class="text-2xl font-bold tracking-wider font-serif text-gold-400 text-glow-gold uppercase">PILGRIM LOGIN PORTAL</h2>
			<p class="text-xs text-gold-200/60 mt-1">Access sacred temple archives, maps, & guides</p>
		</div>

		<!-- Tabs -->
		<div class="flex border-b border-gold-500/10 mb-6">
			<button 
				onclick={() => { isLogin = true; }} 
				class="flex-1 pb-2.5 text-sm font-semibold tracking-wider transition-all border-b-2 {isLogin ? 'border-gold-500 text-gold-400' : 'border-transparent text-gold-200/40 hover:text-gold-200'}">
				USER LOGIN
			</button>
			<button 
				onclick={() => { isLogin = false; }} 
				class="flex-1 pb-2.5 text-sm font-semibold tracking-wider transition-all border-b-2 {!isLogin ? 'border-gold-500 text-gold-400' : 'border-transparent text-gold-200/40 hover:text-gold-200'}">
				CREATE ACCOUNT
			</button>
		</div>

		<!-- Form -->
		<form onsubmit={handleSubmit} class="space-y-4">
			{#if !isLogin}
				<div>
					<label class="block text-xs font-mono uppercase tracking-widest text-gold-500 mb-1.5" for="user-name">Full Name</label>
					<div class="relative">
						<User class="absolute left-3 top-3 w-4 h-4 text-gold-500/60" />
						<input 
							id="user-name"
							type="text" 
							bind:value={name}
							placeholder="Rajaraja Cholan" 
							class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-lg py-2 pl-10 pr-4 text-sm text-gold-100 placeholder-gold-500/40 focus:outline-none focus:border-gold-400 transition-colors"
						/>
					</div>
				</div>
			{/if}

			<div>
				<label class="block text-xs font-mono uppercase tracking-widest text-gold-500 mb-1.5" for="user-email">Gmail Address</label>
				<div class="relative">
					<Mail class="absolute left-3 top-3 w-4 h-4 text-gold-500/60" />
					<input 
						id="user-email"
						type="email" 
						bind:value={email}
						placeholder="pilgrim@gmail.com" 
						class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-lg py-2 pl-10 pr-4 text-sm text-gold-100 placeholder-gold-500/40 focus:outline-none focus:border-gold-400 transition-colors"
					/>
				</div>
			</div>

			<div>
				<label class="block text-xs font-mono uppercase tracking-widest text-gold-500 mb-1.5" for="user-password">Password</label>
				<div class="relative">
					<Lock class="absolute left-3 top-3 w-4 h-4 text-gold-500/60" />
					<input 
						id="user-password"
						type="password" 
						bind:value={password}
						placeholder="••••••••" 
						class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-lg py-2 pl-10 pr-4 text-sm text-gold-100 placeholder-gold-500/40 focus:outline-none focus:border-gold-400 transition-colors"
					/>
				</div>
			</div>

			{#if !isLogin}
				<div>
					<label class="block text-xs font-mono uppercase tracking-widest text-gold-500 mb-1.5" for="user-confirmPassword">Confirm Password</label>
					<div class="relative">
						<Lock class="absolute left-3 top-3 w-4 h-4 text-gold-500/60" />
						<input 
							id="user-confirmPassword"
							type="password" 
							bind:value={confirmPassword}
							placeholder="••••••••" 
							class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-lg py-2 pl-10 pr-4 text-sm text-gold-100 placeholder-gold-500/40 focus:outline-none focus:border-gold-400 transition-colors"
						/>
					</div>
				</div>
			{/if}

			<button 
				type="submit" 
				disabled={loading}
				class="w-full py-2.5 rounded-lg bg-gradient-to-r from-gold-600 to-gold-800 hover:from-gold-500 hover:to-gold-700 text-mystic-dark font-bold shadow-md hover:shadow-lg transition-all border border-gold-400/20 disabled:opacity-50">
				{#if loading}
					Logging in...
				{:else if isLogin}
					Login as Pilgrim
				{:else}
					Create Pilgrim Account
				{/if}
			</button>
		</form>

		<!-- Demo Quick Fill -->
		<div class="mt-4 text-center">
			<button 
				onclick={loadPilgrimDemo}
				class="text-[11px] font-mono text-gold-400/80 hover:text-gold-200 underline">
				Load Pilgrim Demo Credentials
			</button>
		</div>

		<!-- Switch to Admin Official Login -->
		<div class="mt-6 pt-6 border-t border-gold-500/10 text-center">
			<span class="text-xs text-gold-200/50 block mb-2">Are you a Temple Administration Official?</span>
			<a href="/admin/login" class="inline-flex items-center gap-1.5 text-xs text-gold-400 hover:text-gold-200 font-bold hover:underline">
				<Shield class="w-3.5 h-3.5 text-gold-500" /> Go to Separate Admin Portal <ArrowRight class="w-3.5 h-3.5" />
			</a>
		</div>

	</div>
</div>
