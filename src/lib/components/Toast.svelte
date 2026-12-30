<script>
	import { toast } from '$lib/toastStore.svelte.js';
	import { Info, CheckCircle, AlertCircle, X } from 'lucide-svelte';
</script>

<div class="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 max-w-md w-full p-4 pointer-events-none">
	{#each toast.toasts as t (t.id)}
		<div
			class="pointer-events-auto flex items-center gap-3 p-4 rounded-xl shadow-2xl border backdrop-blur-md transition-all duration-300 animate-fade-in-up
			{t.type === 'success' ? 'bg-emerald-950/95 border-emerald-500/35 text-emerald-100 glow-emerald' : ''}
			{t.type === 'error' ? 'bg-rose-950/95 border-rose-500/35 text-rose-100 glow-rose' : ''}
			{t.type === 'info' ? 'bg-amber-950/95 border-amber-500/35 text-amber-100 glow-gold' : ''}"
		>
			<div class="flex-shrink-0">
				{#if t.type === 'success'}
					<CheckCircle class="w-5 h-5 text-emerald-400" />
				{:else if t.type === 'error'}
					<AlertCircle class="w-5 h-5 text-rose-400" />
				{:else}
					<Info class="w-5 h-5 text-amber-400" />
				{/if}
			</div>
			
			<div class="flex-grow text-sm font-medium tracking-wide">
				{t.message}
			</div>

			<button onclick={() => toast.remove(t.id)} class="text-gold-100/40 hover:text-gold-100 p-1 rounded-full hover:bg-gold-500/10 transition-colors">
				<X class="w-4 h-4" />
			</button>
		</div>
	{/each}
</div>
