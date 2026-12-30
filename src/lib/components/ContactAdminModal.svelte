<script>
	import { messageStore } from '$lib/messageStore.svelte.js';
	import { authState } from '$lib/authStore.svelte.js';
	import { toast } from '$lib/toastStore.svelte.js';
	import { 
		MessageSquare, X, Send, Inbox, MessageCircle, Clock, CheckCircle2, 
		AlertCircle, HelpCircle, ChevronRight, User, ArrowLeft, Building2, Sparkles
	} from 'lucide-svelte';

	let isOpen = $state(false);
	let currentTab = $state('compose'); // 'compose' | 'history'
	let selectedMessage = $state(null);

	// Form fields
	let category = $state('COMMENT'); // 'COMMENT' | 'COMPLAINT' | 'GENERAL MESSAGE'
	let subject = $state('');
	let templeName = $state('');
	let message = $state('');
	let isSubmitting = $state(false);

	// User messages derived
	let userMessages = $derived(
		authState.user 
			? messageStore.getUserMessages(authState.user.uid, authState.user.email)
			: []
	);

	function togglePanel() {
		isOpen = !isOpen;
		if (isOpen) {
			selectedMessage = null;
		}
	}

	function handleSendMessage(e) {
		e.preventDefault();
		if (!authState.user) {
			toast.add('Please login to send a message to Admin.', 'error');
			return;
		}

		if (!subject.trim() || !message.trim()) {
			toast.add('Subject and Message cannot be empty.', 'error');
			return;
		}

		isSubmitting = true;
		try {
			const sentRecord = messageStore.sendMessage({
				userId: authState.user.uid,
				userName: authState.profile?.name || authState.user.email.split('@')[0],
				userEmail: authState.user.email,
				category,
				subject,
				templeName,
				message
			});

			toast.add(`Message sent successfully. ID: ${sentRecord.messageId}`, 'success');
			
			// Clear the form
			subject = '';
			templeName = '';
			message = '';
			category = 'COMMENT';

			// Switch to history tab to show the submitted record
			currentTab = 'history';
		} catch (err) {
			toast.add(err.message || 'Failed to send message', 'error');
		} finally {
			isSubmitting = false;
		}
	}

	function formatDate(dateString) {
		if (!dateString) return '';
		const d = new Date(dateString);
		return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
	}

	function formatDateTime(dateString) {
		if (!dateString) return '';
		const d = new Date(dateString);
		return d.toLocaleString('en-GB', { 
			day: '2-digit', 
			month: 'short', 
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}
</script>

{#if authState.user && !authState.isAdmin}
	<!-- FLOATING CONTACT ADMIN BUTTON (Bottom Right Corner) -->
	<div class="fixed bottom-6 right-6 z-50 select-none">
		<button 
			onclick={togglePanel}
			class="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-[#1A0F08] via-[#24140B] to-[#120A05] text-[#F4B942] border border-[#F4B942]/60 hover:border-[#F4B942] shadow-[0_4px_25px_rgba(244,185,66,0.35)] hover:shadow-[0_6px_30px_rgba(244,185,66,0.55)] transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0"
			aria-label="Contact Admin">
			<div class="w-8 h-8 rounded-full bg-gradient-to-br from-[#F4B942] to-[#E68A00] flex items-center justify-center text-[#0F0705] shadow-[0_0_10px_rgba(244,185,66,0.5)] group-hover:scale-105 transition-transform">
				{#if isOpen}
					<X class="w-4 h-4 stroke-[2.5]" />
				{:else}
					<MessageSquare class="w-4 h-4 stroke-[2.5]" />
				{/if}
			</div>
			<span class="font-serif font-bold text-xs sm:text-sm tracking-wider uppercase text-glow-gold pr-1">
				Contact Admin
			</span>
			{#if userMessages.some(m => m.adminReply && m.status === 'Resolved')}
				<span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
			{/if}
		</button>
	</div>

	<!-- CONTACT ADMIN COMPACT CHAT PANEL -->
	{#if isOpen}
		<div class="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[420px] max-h-[80vh] flex flex-col rounded-2xl bg-gradient-to-b from-[#180E09] via-[#120A05] to-[#0A0503] border border-[#F4B942]/40 shadow-[0_10px_40px_rgba(0,0,0,0.8),0_0_30px_rgba(244,185,66,0.15)] backdrop-blur-xl animate-fade-in-up overflow-hidden">
			
			<!-- PANEL HEADER -->
			<div class="px-5 py-4 bg-gradient-to-r from-[#2A160D] via-[#1F1008] to-[#140A05] border-b border-[#F4B942]/20 flex items-center justify-between">
				<div class="flex items-center gap-2.5">
					<div class="p-2 bg-gradient-to-br from-[#F4B942] to-[#D47A00] rounded-lg text-[#0F0705] shadow-[0_0_10px_rgba(244,185,66,0.4)]">
						<MessageCircle class="w-4 h-4" />
					</div>
					<div>
						<h3 class="font-serif font-bold text-sm tracking-wide text-[#F4B942] uppercase text-glow-gold">Contact Admin</h3>
						<p class="text-[10px] font-mono text-[#F4B942]/60 uppercase tracking-wider">Living Legacy TN Temple Archive</p>
					</div>
				</div>
				<button 
					onclick={togglePanel}
					class="p-1.5 rounded-lg text-[#F4B942]/70 hover:text-[#F4B942] hover:bg-[#F4B942]/10 transition-colors"
					aria-label="Close panel">
					<X class="w-5 h-5" />
				</button>
			</div>

			<!-- TAB SWITCHER -->
			<div class="px-4 pt-3 pb-2 grid grid-cols-2 gap-2 bg-[#0F0705]/80 border-b border-[#F4B942]/15">
				<button 
					onclick={() => { currentTab = 'compose'; selectedMessage = null; }}
					class="py-2 px-3 rounded-lg text-xs font-serif font-bold tracking-wider uppercase transition-all flex items-center justify-center gap-1.5
					{currentTab === 'compose' ? 'bg-gradient-to-r from-[#F4B942] to-[#E68A00] text-[#0F0705] shadow-[0_0_12px_rgba(244,185,66,0.3)]' : 'text-[#F4B942]/70 hover:bg-[#F4B942]/10'}">
					<Send class="w-3.5 h-3.5" /> Send Message
				</button>
				<button 
					onclick={() => { currentTab = 'history'; selectedMessage = null; }}
					class="py-2 px-3 rounded-lg text-xs font-serif font-bold tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 relative
					{currentTab === 'history' ? 'bg-gradient-to-r from-[#F4B942] to-[#E68A00] text-[#0F0705] shadow-[0_0_12px_rgba(244,185,66,0.3)]' : 'text-[#F4B942]/70 hover:bg-[#F4B942]/10'}">
					<Inbox class="w-3.5 h-3.5" /> My Messages
					{#if userMessages.length > 0}
						<span class="ml-1 px-1.5 py-0.2 text-[9px] font-mono rounded-full {currentTab === 'history' ? 'bg-[#0F0705] text-[#F4B942]' : 'bg-[#F4B942]/20 text-[#F4B942]'}">
							{userMessages.length}
						</span>
					{/if}
				</button>
			</div>

			<!-- PANEL CONTENT (Scrollable) -->
			<div class="p-5 overflow-y-auto max-h-[55vh] custom-scrollbar text-xs">

				<!-- TAB 1: COMPOSE / SEND MESSAGE FORM -->
				{#if currentTab === 'compose'}
					<form onsubmit={handleSendMessage} class="space-y-4">
						
						<!-- User Info Stamp (Automatic) -->
						<div class="p-2.5 rounded-xl bg-[#1A0E08]/60 border border-[#F4B942]/15 flex items-center justify-between">
							<div class="flex items-center gap-2">
								<div class="w-6 h-6 rounded-full bg-[#F4B942]/20 flex items-center justify-center text-[#F4B942]">
									<User class="w-3.5 h-3.5" />
								</div>
								<div class="flex flex-col">
									<span class="text-[11px] font-bold text-[#F4B942]">{authState.profile?.name || authState.user?.email.split('@')[0]}</span>
									<span class="text-[9px] font-mono text-[#F4B942]/60">{authState.user?.email}</span>
								</div>
							</div>
							<span class="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-[#F4B942]/10 text-[#F4B942] border border-[#F4B942]/20">Auto-Linked</span>
						</div>

						<!-- Category Selector -->
						<div>
							<label for="chat-category" class="block text-[11px] font-mono uppercase tracking-wider text-[#F4B942] mb-1.5 font-semibold">
								Category *
							</label>
							<div class="relative">
								<select 
									id="chat-category"
									bind:value={category}
									class="w-full bg-[#120804] border border-[#F4B942]/30 rounded-xl p-2.5 text-xs text-gold-100 outline-none focus:border-[#F4B942] focus:ring-1 focus:ring-[#F4B942]/40 transition-all font-sans cursor-pointer">
									<option value="COMMENT">1. COMMENT</option>
									<option value="COMPLAINT">2. COMPLAINT</option>
									<option value="GENERAL MESSAGE">3. GENERAL MESSAGE</option>
								</select>
							</div>
						</div>

						<!-- Subject Field -->
						<div>
							<label for="chat-subject" class="block text-[11px] font-mono uppercase tracking-wider text-[#F4B942] mb-1.5 font-semibold">
								Subject *
							</label>
							<input 
								id="chat-subject"
								type="text" 
								bind:value={subject}
								placeholder="e.g. Temple timing issue / Darshan query"
								class="w-full bg-[#120804] border border-[#F4B942]/30 rounded-xl p-2.5 text-xs text-gold-100 placeholder-gold-500/30 outline-none focus:border-[#F4B942] focus:ring-1 focus:ring-[#F4B942]/40 transition-all font-sans"
								required
							/>
						</div>

						<!-- Optional Temple Name Field -->
						<div>
							<label for="chat-temple" class="block text-[11px] font-mono uppercase tracking-wider text-[#F4B942] mb-1.5 font-semibold flex items-center justify-between">
								<span>Temple Name</span>
								<span class="text-[9px] font-mono text-gold-400/50 normal-case">(Optional)</span>
							</label>
							<input 
								id="chat-temple"
								type="text" 
								bind:value={templeName}
								placeholder="e.g. Meenakshi Amman Temple, Madurai"
								class="w-full bg-[#120804] border border-[#F4B942]/30 rounded-xl p-2.5 text-xs text-gold-100 placeholder-gold-500/30 outline-none focus:border-[#F4B942] focus:ring-1 focus:ring-[#F4B942]/40 transition-all font-sans"
							/>
						</div>

						<!-- Message Area -->
						<div>
							<label for="chat-message" class="block text-[11px] font-mono uppercase tracking-wider text-[#F4B942] mb-1.5 font-semibold">
								Message *
							</label>
							<textarea 
								id="chat-message"
								bind:value={message}
								rows="4"
								placeholder="Write your feedback, question, or complaint here..."
								class="w-full bg-[#120804] border border-[#F4B942]/30 rounded-xl p-2.5 text-xs text-gold-100 placeholder-gold-500/30 outline-none focus:border-[#F4B942] focus:ring-1 focus:ring-[#F4B942]/40 transition-all font-sans resize-none"
								required
							></textarea>
						</div>

						<!-- Submit Button -->
						<button 
							type="submit"
							disabled={isSubmitting}
							class="w-full py-3 rounded-xl bg-gradient-to-r from-[#F4B942] via-[#E68A00] to-[#D47A00] hover:from-[#f5c35b] hover:to-[#f09a1a] text-[#0F0705] font-serif font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(244,185,66,0.3)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer">
							<Send class="w-3.5 h-3.5" />
							<span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
						</button>

					</form>

				<!-- TAB 2: MY MESSAGES & DETAIL VIEW -->
				{:else if currentTab === 'history'}
					{#if selectedMessage}
						<!-- Detailed Single Message View -->
						<div class="space-y-4 animate-fade-in-up">
							<button 
								onclick={() => selectedMessage = null}
								class="flex items-center gap-1.5 text-xs font-mono text-[#F4B942] hover:underline mb-2">
								<ArrowLeft class="w-3.5 h-3.5" /> Back to My Messages
							</button>

							<div class="p-3.5 rounded-xl bg-[#1A0E08] border border-[#F4B942]/25 space-y-3">
								<div class="flex items-center justify-between border-b border-[#F4B942]/15 pb-2">
									<span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase
										{selectedMessage.category === 'COMPLAINT' ? 'bg-rose-950/80 text-rose-300 border border-rose-500/30' : 
										selectedMessage.category === 'COMMENT' ? 'bg-amber-950/80 text-amber-300 border border-amber-500/30' : 
										'bg-blue-950/80 text-blue-300 border border-blue-500/30'}">
										{selectedMessage.category}
									</span>
									<span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold
										{selectedMessage.status === 'Resolved' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' : 
										selectedMessage.status === 'Read' ? 'bg-sky-950 text-sky-300 border border-sky-500/40' : 
										'bg-amber-950 text-amber-300 border border-amber-500/40'}">
										● {selectedMessage.status}
									</span>
								</div>

								<div>
									<span class="text-[10px] font-mono text-[#F4B942]/60 uppercase block">Subject</span>
									<h4 class="text-sm font-serif font-bold text-gold-200 mt-0.5">{selectedMessage.subject}</h4>
								</div>

								{#if selectedMessage.templeName}
									<div class="flex items-center gap-1.5 text-[11px] text-gold-300/80">
										<Building2 class="w-3.5 h-3.5 text-[#F4B942]" />
										<span>{selectedMessage.templeName}</span>
									</div>
								{/if}

								<div class="bg-[#120804] p-3 rounded-lg border border-[#F4B942]/10">
									<span class="text-[10px] font-mono text-[#F4B942]/60 uppercase block mb-1">Your Message</span>
									<p class="text-xs text-gold-100/90 leading-relaxed whitespace-pre-wrap">{selectedMessage.message}</p>
									<span class="text-[9px] font-mono text-[#F4B942]/40 block mt-2">{formatDateTime(selectedMessage.createdAt)}</span>
								</div>

								<!-- Admin Reply Section -->
								{#if selectedMessage.adminReply}
									<div class="bg-gradient-to-br from-[#28160B] to-[#1C0F08] p-3.5 rounded-lg border border-[#F4B942]/40 shadow-inner">
										<div class="flex items-center justify-between mb-1.5">
											<span class="text-[10px] font-mono font-bold text-[#F4B942] uppercase flex items-center gap-1">
												<CheckCircle2 class="w-3.5 h-3.5 text-emerald-400" /> Admin Official Reply
											</span>
											{#if selectedMessage.repliedAt}
												<span class="text-[9px] font-mono text-[#F4B942]/60">{formatDate(selectedMessage.repliedAt)}</span>
											{/if}
										</div>
										<p class="text-xs text-gold-100 font-medium leading-relaxed whitespace-pre-wrap">{selectedMessage.adminReply}</p>
									</div>
								{:else}
									<div class="p-2.5 rounded-lg bg-[#140A05] border border-[#F4B942]/10 flex items-center gap-2 text-[#F4B942]/60 text-[11px]">
										<Clock class="w-3.5 h-3.5 text-[#F4B942]" />
										<span>Pending official review by administrator.</span>
									</div>
								{/if}
							</div>
						</div>
					{:else}
						<!-- List of User's Previous Messages -->
						{#if userMessages.length === 0}
							<div class="text-center py-8 px-4 flex flex-col items-center gap-2">
								<Inbox class="w-10 h-10 text-[#F4B942]/30 mb-1" />
								<p class="text-xs font-serif text-gold-200 uppercase font-bold">No Messages Yet</p>
								<p class="text-[11px] text-[#F4B942]/60 max-w-xs">You haven't submitted any comments or complaints yet. Click "Send Message" to reach out to the administrator.</p>
							</div>
						{:else}
							<div class="space-y-2.5">
								{#each userMessages as msg (msg.messageId)}
									<button 
										onclick={() => selectedMessage = msg}
										class="w-full text-left p-3 rounded-xl bg-[#1A0E08]/80 hover:bg-[#24140B] border border-[#F4B942]/20 hover:border-[#F4B942]/50 transition-all flex items-center justify-between group shadow-sm">
										<div class="space-y-1 flex-1 pr-2">
											<div class="flex items-center gap-2">
												<span class="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase
													{msg.category === 'COMPLAINT' ? 'bg-rose-950/80 text-rose-300' : 
													msg.category === 'COMMENT' ? 'bg-amber-950/80 text-amber-300' : 
													'bg-blue-950/80 text-blue-300'}">
													{msg.category}
												</span>
												<span class="text-[9px] font-mono text-[#F4B942]/60">{formatDate(msg.createdAt)}</span>
											</div>
											<h4 class="text-xs font-bold text-gold-200 group-hover:text-[#F4B942] transition-colors truncate">{msg.subject}</h4>
											{#if msg.templeName}
												<span class="text-[10px] text-gold-400/60 block truncate">{msg.templeName}</span>
											{/if}
										</div>

										<div class="flex flex-col items-end gap-1.5">
											<span class="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold
												{msg.status === 'Resolved' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30' : 
												msg.status === 'Read' ? 'bg-sky-950 text-sky-300 border border-sky-500/30' : 
												'bg-amber-950 text-amber-300 border border-amber-500/30'}">
												{msg.status}
											</span>
											<ChevronRight class="w-4 h-4 text-[#F4B942]/40 group-hover:text-[#F4B942] group-hover:translate-x-0.5 transition-all" />
										</div>
									</button>
								{/each}
							</div>
						{/if}
					{/if}
				{/if}

			</div>

			<!-- PANEL FOOTER -->
			<div class="px-4 py-2 bg-[#0C0604] border-t border-[#F4B942]/10 text-center">
				<span class="text-[9px] font-mono text-[#F4B942]/40 tracking-wider uppercase">Direct Portal Communication • HR&CE Tamil Nadu</span>
			</div>

		</div>
	{/if}
{/if}
