<script>
	import { authState } from '$lib/authStore.svelte.js';
	import { toast } from '$lib/toastStore.svelte.js';
	import { speakWelcome } from '$lib/voiceService.js';
	import { Shield, Mail, Lock, User, Landmark, ArrowRight, UserCheck, CheckSquare } from 'lucide-svelte';

	let isLogin = $state(true);
	let name = $state('');
	let email = $state('admin@tntemples.gov.in');
	let password = $state('TnTempleAdmin#2026');
	let confirmPassword = $state('');
	let loading = $state(false);

	// Redirect to /admin if already logged in as Admin
	$effect(() => {
		if (typeof window !== 'undefined' && !authState.loading && authState.user && authState.isAdmin) {
			window.location.href = '/admin';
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
				toast.add('Full Admin Name is required', 'error');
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
				if (profile.role !== 'admin') {
					toast.add('Access Denied: Standard user account detected. Admin portal requires admin credentials.', 'error');
					await authState.logout();
					return;
				}
				toast.add('Admin Authorization Verified!', 'success');
			} else {
				profile = await authState.registerAdmin(name, email, password);
				toast.add('Admin Account Created & Authorized!', 'success');
			}

			// Automatically play dynamic welcome voice: “Welcome [AdminName]. You are logged in as an administrator.”
			const adminName = profile?.name || name || email.split('@')[0];
			speakWelcome(adminName, 'admin');

			setTimeout(() => {
				window.location.href = '/admin';
			}, 300);
		} catch (error) {
			console.error('Admin Auth Error:', error);
			toast.add(error.message || 'Admin authentication failed', 'error');
		} finally {
			loading = false;
		}
	}

	function loadAdminDemo() {
		email = 'admin@tntemples.gov.in';
		password = 'TnTempleAdmin#2026';
		isLogin = true;
		toast.add('Loaded Admin Demo credentials!', 'info');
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

	<!-- Admin Card -->
	<div class="w-full max-w-md glass-panel p-8 rounded-2xl border-2 border-gold-500/30 relative z-10 shadow-2xl animate-fade-in-up">
		
		<!-- Official Admin Header -->
		<div class="text-center mb-6">
			<div class="inline-flex p-3 bg-gradient-to-br from-gold-500 via-gold-600 to-gold-800 rounded-2xl glow-gold text-mystic-dark mb-3">
				<Shield class="w-8 h-8 text-mystic-dark" />
			</div>
			<div class="flex justify-center items-center gap-1.5 text-xs text-gold-400 font-mono tracking-widest uppercase mb-1">
				<UserCheck class="w-3.5 h-3.5 text-gold-400" /> OFFICIAL GOVERNMENT PORTAL
			</div>
			<h2 class="text-2xl font-black tracking-wider font-serif text-gold-400 text-glow-gold uppercase">ADMINISTRATION PORTAL</h2>
			<p class="text-xs text-gold-200/60 mt-1">Manage, modify, & update temple data & images</p>
		</div>

		<!-- Tabs: Admin Login vs Create Admin Account -->
		<div class="flex border-b border-gold-500/10 mb-6">
			<button 
				onclick={() => { isLogin = true; }} 
				class="flex-1 pb-2.5 text-xs font-bold tracking-wider transition-all border-b-2 uppercase {isLogin ? 'border-gold-500 text-gold-400' : 'border-transparent text-gold-200/40 hover:text-gold-200'}">
				ADMIN LOGIN
			</button>
			<button 
				onclick={() => { isLogin = false; }} 
				class="flex-1 pb-2.5 text-xs font-bold tracking-wider transition-all border-b-2 uppercase {!isLogin ? 'border-gold-500 text-gold-400' : 'border-transparent text-gold-200/40 hover:text-gold-200'}">
				CREATE ADMIN ACCOUNT
			</button>
		</div>

		<!-- Form -->
		<form onsubmit={handleSubmit} class="space-y-4">
			{#if !isLogin}
				<div>
					<label class="block text-xs font-mono uppercase tracking-widest text-gold-500 mb-1.5" for="admin-name">Admin Name</label>
					<div class="relative">
						<User class="absolute left-3 top-3 w-4 h-4 text-gold-500/60" />
						<input 
							id="admin-name"
							type="text" 
							bind:value={name}
							placeholder="Official Admin Name" 
							class="w-full bg-mystic-dark/90 border border-gold-500/30 rounded-lg py-2 pl-10 pr-4 text-sm text-gold-100 placeholder-gold-500/40 focus:outline-none focus:border-gold-400 transition-colors"
						/>
					</div>
				</div>
			{/if}

			<div>
				<label class="block text-xs font-mono uppercase tracking-widest text-gold-500 mb-1.5" for="admin-email">Official Gmail Address</label>
				<div class="relative">
					<Mail class="absolute left-3 top-3 w-4 h-4 text-gold-500/60" />
					<input 
						id="admin-email"
						type="email" 
						bind:value={email}
						placeholder="admin@tntemples.gov.in" 
						class="w-full bg-mystic-dark/90 border border-gold-500/30 rounded-lg py-2 pl-10 pr-4 text-sm text-gold-100 placeholder-gold-500/40 focus:outline-none focus:border-gold-400 transition-colors"
					/>
				</div>
			</div>

			<div>
				<label class="block text-xs font-mono uppercase tracking-widest text-gold-500 mb-1.5" for="admin-password">Admin Password</label>
				<div class="relative">
					<Lock class="absolute left-3 top-3 w-4 h-4 text-gold-500/60" />
					<input 
						id="admin-password"
						type="password" 
						bind:value={password}
						placeholder="••••••••••••" 
						class="w-full bg-mystic-dark/90 border border-gold-500/30 rounded-lg py-2 pl-10 pr-4 text-sm text-gold-100 placeholder-gold-500/40 focus:outline-none focus:border-gold-400 transition-colors"
					/>
				</div>
			</div>

			{#if !isLogin}
				<div>
					<label class="block text-xs font-mono uppercase tracking-widest text-gold-500 mb-1.5" for="admin-confirmPassword">Confirm Admin Password</label>
					<div class="relative">
						<Lock class="absolute left-3 top-3 w-4 h-4 text-gold-500/60" />
						<input 
							id="admin-confirmPassword"
							type="password" 
							bind:value={confirmPassword}
							placeholder="••••••••••••" 
							class="w-full bg-mystic-dark/90 border border-gold-500/30 rounded-lg py-2 pl-10 pr-4 text-sm text-gold-100 placeholder-gold-500/40 focus:outline-none focus:border-gold-400 transition-colors"
						/>
					</div>
				</div>
			{/if}

			<button 
				type="submit" 
				disabled={loading}
				class="w-full py-3 rounded-lg bg-gradient-to-r from-gold-600 via-gold-500 to-gold-700 hover:from-gold-500 hover:to-gold-600 text-mystic-dark font-black text-sm uppercase tracking-wider shadow-lg hover:shadow-gold-500/20 transition-all disabled:opacity-50 mt-2">
				{#if loading}
					Processing...
				{:else if isLogin}
					Authorize & Open Admin Panel
				{:else}
					Create Admin Account
				{/if}
			</button>
		</form>

		<!-- Demo Quick Fill -->
		<div class="mt-4 text-center">
			<button 
				onclick={loadAdminDemo}
				class="text-[11px] font-mono text-gold-400/80 hover:text-gold-200 underline">
				Load Default Admin Credentials
			</button>
		</div>

		<!-- Switch to User Login -->
		<div class="mt-6 pt-6 border-t border-gold-500/15 text-center">
			<span class="text-xs text-gold-200/50 block mb-2">Are you a general user?</span>
			<a href="/login" class="inline-flex items-center gap-1.5 text-xs text-gold-400 hover:text-gold-200 font-bold hover:underline">
				<Landmark class="w-3.5 h-3.5 text-gold-500" /> Go to User Login <ArrowRight class="w-3.5 h-3.5" />
			</a>
		</div>

	</div>
</div>
