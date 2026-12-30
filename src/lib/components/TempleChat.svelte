<script>
	import { authState } from '$lib/authStore.svelte.js';
	import { Sparkles, X, Send, Loader, Bot, User, ChevronDown } from 'lucide-svelte';
	import { onMount, tick } from 'svelte';

	// ── State ──────────────────────────────────────────────────────
	let isOpen = $state(false);
	let inputText = $state('');
	let loading = $state(false);
	let messagesEl = $state(null);

	let messages = $state([
		{
			role: 'bot',
			text: `🙏 Vanakkam! I am your **Living Legacy AI Guide** for Tamil Nadu Temples.\n\nAsk me anything about:\n- Temple history & architecture\n- Dynasty identification (Chola, Pallava, Pandya...)\n- Festivals & timings\n- Local foods & handicrafts\n- Travel tips & directions`,
			time: now()
		}
	]);

	// Suggested quick prompts
	const quickPrompts = [
		'Tell me about Brihadeeswarar Temple',
		'What is Chola architecture?',
		'Best time to visit Madurai Meenakshi?',
		'What is Dravidian architecture?',
		'Famous foods near Thanjavur?'
	];

	function now() {
		return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
	}

	async function scrollToBottom() {
		await tick();
		if (messagesEl) {
			messagesEl.scrollTop = messagesEl.scrollHeight;
		}
	}

	async function sendMessage(text = inputText.trim()) {
		if (!text || loading) return;
		inputText = '';

		// Add user message
		messages = [...messages, { role: 'user', text, time: now() }];
		loading = true;
		await scrollToBottom();

		try {
			const res = await fetch('/api/chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ message: text })
			});

			const data = await res.json();
			messages = [...messages, {
				role: 'bot',
				text: data.reply || 'Sorry, I could not understand that. Please try again.',
				time: now()
			}];
		} catch (e) {
			messages = [...messages, {
				role: 'bot',
				text: '⚠️ Network error. Please check your connection and try again.',
				time: now()
			}];
		} finally {
			loading = false;
			await scrollToBottom();
		}
	}

	function handleKeydown(e) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			sendMessage();
		}
	}

	// Render markdown-style bold, bullet points, italics and line breaks
	function renderText(text) {
		if (!text) return '';
		return text
			.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
			.replace(/\*(.*?)\*/g, '<em>$1</em>')
			.replace(/^\s*[-•]\s+(.*)$/gm, '• $1')
			.replace(/\n/g, '<br/>');
	}

	$effect(() => {
		if (isOpen) scrollToBottom();
	});
</script>

<!-- ── Floating Chatbot Button ── -->
{#if authState.user && !authState.isAdmin}
	<!-- Bubble trigger — sits ABOVE the Contact Admin button (bottom-20) -->
	{#if !isOpen}
		<button
			onclick={() => isOpen = true}
			class="fixed bottom-20 right-6 z-[200] group flex items-center gap-2 px-4 py-3.5 rounded-full bg-gradient-to-r from-[#F4B942] via-[#E68A00] to-[#b45309] text-[#050302] font-bold text-xs shadow-[0_0_30px_rgba(244,185,66,0.5)] hover:shadow-[0_0_50px_rgba(244,185,66,0.8)] transition-all hover:scale-110 border border-[#F4B942]/40 animate-chat-bounce"
			aria-label="Open Temple AI Chat"
		>
			<Bot class="w-5 h-5" />
			<span class="hidden sm:block uppercase tracking-widest">Temple AI Guide</span>
			<!-- Ping indicator -->
			<span class="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-green-400 border-2 border-[#050302] animate-ping-slow"></span>
		</button>
	{/if}

	<!-- ── Chat Window — opens above both floating buttons ── -->
	{#if isOpen}
		<div
			class="fixed bottom-20 right-6 z-[200] w-[92vw] sm:w-[400px] max-h-[75vh] flex flex-col rounded-2xl overflow-hidden shadow-[0_20px_80px_rgba(0,0,0,0.8)] border border-[#F4B942]/25 animate-chat-slide-up"
			style="background: rgba(10, 6, 4, 0.97); backdrop-filter: blur(20px);"
		>
			<!-- Header -->
			<div class="flex items-center justify-between px-4 py-3.5 border-b border-[#F4B942]/15 bg-gradient-to-r from-[#1a0f05] to-[#0f0804]">
				<div class="flex items-center gap-3">
					<div class="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F4B942] to-[#b45309] flex items-center justify-center shadow-[0_0_15px_rgba(244,185,66,0.4)]">
						<Bot class="w-5 h-5 text-[#050302]" />
					</div>
					<div>
						<p class="text-xs font-bold text-[#F4B942] uppercase tracking-widest font-serif">Temple AI Guide</p>
						<p class="text-[9px] text-[#F4B942]/50 font-mono uppercase tracking-wider flex items-center gap-1">
							<span class="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-ping-slow"></span>
							Online · Powered by Gemini AI
						</p>
					</div>
				</div>
				<button
					onclick={() => isOpen = false}
					class="p-1.5 rounded-lg text-[#F4B942]/50 hover:text-[#F4B942] hover:bg-[#F4B942]/10 transition-all"
					aria-label="Close chat"
				>
					<X class="w-4 h-4" />
				</button>
			</div>

			<!-- Messages Area -->
			<div
				bind:this={messagesEl}
				class="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0 max-h-[50vh] scrollbar-thin"
			>
				{#each messages as msg}
					<div class="flex gap-2.5 {msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end">
						<!-- Avatar -->
						<div class="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[10px]
							{msg.role === 'bot'
								? 'bg-gradient-to-br from-[#F4B942] to-[#b45309] text-[#050302]'
								: 'bg-[#F4B942]/10 border border-[#F4B942]/20 text-[#F4B942]'}">
							{#if msg.role === 'bot'}
								<Bot class="w-4 h-4" />
							{:else}
								<User class="w-3.5 h-3.5" />
							{/if}
						</div>

						<!-- Bubble -->
						<div class="max-w-[78%] flex flex-col gap-1 {msg.role === 'user' ? 'items-end' : 'items-start'}">
							<div
								class="px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed
									{msg.role === 'bot'
										? 'bg-[#1a0f05] border border-[#F4B942]/10 text-[#F5ECD7]/90 rounded-bl-none'
										: 'bg-gradient-to-br from-[#F4B942] to-[#E68A00] text-[#050302] font-semibold rounded-br-none'}"
							>
								<!-- eslint-disable-next-line svelte/no-at-html-tags -->
								{@html renderText(msg.text)}
							</div>
							<span class="text-[9px] text-[#F4B942]/30 font-mono px-1">{msg.time}</span>
						</div>
					</div>
				{/each}

				<!-- Typing indicator -->
				{#if loading}
					<div class="flex gap-2.5 items-end">
						<div class="w-7 h-7 rounded-full bg-gradient-to-br from-[#F4B942] to-[#b45309] flex items-center justify-center flex-shrink-0">
							<Bot class="w-4 h-4 text-[#050302]" />
						</div>
						<div class="px-4 py-3 rounded-2xl rounded-bl-none bg-[#1a0f05] border border-[#F4B942]/10 flex items-center gap-1.5">
							<span class="w-1.5 h-1.5 rounded-full bg-[#F4B942] animate-bounce" style="animation-delay:0ms"></span>
							<span class="w-1.5 h-1.5 rounded-full bg-[#F4B942] animate-bounce" style="animation-delay:150ms"></span>
							<span class="w-1.5 h-1.5 rounded-full bg-[#F4B942] animate-bounce" style="animation-delay:300ms"></span>
						</div>
					</div>
				{/if}
			</div>

			<!-- Quick Prompts -->
			<div class="px-3 py-2 border-t border-[#F4B942]/8 flex gap-1.5 overflow-x-auto scrollbar-none flex-shrink-0">
				{#each quickPrompts as prompt}
					<button
						onclick={() => sendMessage(prompt)}
						disabled={loading}
						class="flex-shrink-0 text-[9px] px-2.5 py-1.5 rounded-full border border-[#F4B942]/20 text-[#F4B942]/70 hover:border-[#F4B942]/50 hover:text-[#F4B942] hover:bg-[#F4B942]/5 transition-all font-mono uppercase tracking-wider whitespace-nowrap disabled:opacity-40"
					>
						{prompt}
					</button>
				{/each}
			</div>

			<!-- Input -->
			<div class="px-3 pb-3 pt-2 flex gap-2 border-t border-[#F4B942]/10 flex-shrink-0">
				<textarea
					bind:value={inputText}
					onkeydown={handleKeydown}
					placeholder="Ask about any Tamil Nadu temple..."
					rows="1"
					disabled={loading}
					class="flex-1 bg-[#1a0f05] border border-[#F4B942]/20 focus:border-[#F4B942]/50 rounded-xl px-3 py-2.5 text-xs text-[#F5ECD7] placeholder-[#F4B942]/30 outline-none resize-none transition-all font-sans leading-relaxed disabled:opacity-50"
				></textarea>
				<button
					onclick={() => sendMessage()}
					disabled={loading || !inputText.trim()}
					class="flex-shrink-0 w-9 h-9 self-end rounded-xl bg-gradient-to-br from-[#F4B942] to-[#b45309] text-[#050302] flex items-center justify-center shadow-[0_0_15px_rgba(244,185,66,0.3)] hover:shadow-[0_0_25px_rgba(244,185,66,0.5)] transition-all hover:scale-105 disabled:opacity-40 disabled:scale-100 disabled:cursor-not-allowed"
					aria-label="Send"
				>
					{#if loading}
						<Loader class="w-4 h-4 animate-spin" />
					{:else}
						<Send class="w-4 h-4" />
					{/if}
				</button>
			</div>
		</div>
	{/if}
{/if}

<style>
	/* Chat bubble bounce */
	@keyframes chat-bounce {
		0%, 100% { transform: translateY(0); }
		50%       { transform: translateY(-6px); }
	}
	.animate-chat-bounce { animation: chat-bounce 3s ease-in-out infinite; }

	/* Chat window slide up */
	@keyframes chat-slide-up {
		from { opacity: 0; transform: translateY(30px) scale(0.95); }
		to   { opacity: 1; transform: translateY(0) scale(1); }
	}
	.animate-chat-slide-up { animation: chat-slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

	/* Slow ping for status dot */
	@keyframes ping-slow {
		0%, 100% { opacity: 1; transform: scale(1); }
		50%       { opacity: 0.5; transform: scale(1.4); }
	}
	.animate-ping-slow { animation: ping-slow 2s ease-in-out infinite; }

	/* Thin scrollbar for messages */
	.scrollbar-thin::-webkit-scrollbar { width: 4px; }
	.scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
	.scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(244,185,66,0.2); border-radius: 4px; }
	.scrollbar-none::-webkit-scrollbar { display: none; }
</style>

