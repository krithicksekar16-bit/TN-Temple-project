<script>
	import { HelpCircle, Award, CheckCircle2, XCircle, RotateCcw, Sparkles, ChevronRight } from 'lucide-svelte';

	const questions = [
		{
			id: 1,
			question: 'Which Chola king constructed the world-famous Brihadisvara Temple (Big Temple) in Thanjavur?',
			options: ['Rajaraja Chola I', 'Rajendra Chola I', 'Karikala Chola', 'Kulothunga Chola I'],
			correct: 0,
			explanation: 'Rajaraja Chola I commissioned the monument between 1003 and 1010 CE. The vimana tower rises 216 feet and is crowned by an 80-tonne monolithic cupola.'
		},
		{
			id: 2,
			question: 'What architectural element is the primary focal tower built over the sanctum sanctorum in Dravidian temples?',
			options: ['Rajagopuram', 'Vimana', 'Mandapam', 'Prakaram'],
			correct: 1,
			explanation: 'The Vimana is the spire or tower erected directly above the Garbhagriha (inner sanctum). In Chola architecture, the vimana dominates, whereas in Nayak style the entrance gopurams are taller.'
		},
		{
			id: 3,
			question: 'The Shore Temple and monolithic rock-cut Rathas at Mahabalipuram were built by which dynasty?',
			options: ['Chola Dynasty', 'Pandya Dynasty', 'Pallava Dynasty', 'Vijayanagara Dynasty'],
			correct: 2,
			explanation: 'The Pallava dynasty, particularly under King Narasimhavarman II (Rajasimha) in the 7th–8th centuries CE, pioneered granite rock-cut architecture in Mahabalipuram.'
		},
		{
			id: 4,
			question: 'Which sacred prasadam offering from the Palani Murugan Temple holds a prestigious Geographical Indication (GI) tag?',
			options: ['Tirunelveli Halwa', 'Palani Panchamrutham', 'Thanjavur Ashoka Halwa', 'Kovilpatti Kadalai Mittai'],
			correct: 1,
			explanation: 'Palani Panchamrutham, crafted from five natural ingredients (banana, jaggery, cow ghee, honey, and cardamom), received a GI tag for its centuries-old sacred recipe.'
		},
		{
			id: 5,
			question: 'Which legendary temple features the "Hall of Thousand Pillars" and is guarded by 14 monumental Gopurams?',
			options: ['Madurai Meenakshi Amman Temple', 'Ramanathaswamy Temple, Rameswaram', 'Kapaleeswarar Temple, Mylapore', 'Annamalaiyar Temple, Tiruvannamalai'],
			correct: 0,
			explanation: 'Madurai Meenakshi Amman Temple has 14 multi-tiered entrance towers (gopurams) and the exquisite 985-pillar Mandapam built during the Nayak era.'
		},
		{
			id: 6,
			question: 'Which Tamil Nadu temple boasts the longest pillared corridor in the world, with over 1,200 elaborately sculpted granite columns?',
			options: ['Brihadisvara Temple', 'Ramanathaswamy Temple (Rameswaram)', 'Vellore Jalakandeswarar', 'Chidambaram Nataraja Temple'],
			correct: 1,
			explanation: 'The outer corridor of Ramanathaswamy Temple in Rameswaram stretches over 3,850 feet in total length with 1,212 granite pillars carved with intricate motifs.'
		}
	];

	let currentIndex = $state(0);
	let selectedOption = $state(null);
	let isAnswered = $state(false);
	let score = $state(0);
	let quizFinished = $state(false);

	function selectAnswer(index) {
		if (isAnswered) return;
		selectedOption = index;
		isAnswered = true;
		if (index === questions[currentIndex].correct) {
			score++;
		}
	}

	function nextQuestion() {
		if (currentIndex < questions.length - 1) {
			currentIndex++;
			selectedOption = null;
			isAnswered = false;
		} else {
			quizFinished = true;
		}
	}

	function restartQuiz() {
		currentIndex = 0;
		selectedOption = null;
		isAnswered = false;
		score = 0;
		quizFinished = false;
	}
</script>

<svelte:head>
	<title>Dravidian Heritage Quiz — Living Legacy</title>
</svelte:head>

<div class="max-w-3xl mx-auto px-4 py-12">
	
	<!-- Header -->
	<div class="text-center mb-8">
		<span class="px-4 py-1.5 rounded-full bg-[#F4B942]/10 border border-[#F4B942]/30 text-[11px] font-mono tracking-widest text-[#F4B942] uppercase shadow-sm">
			Gamified Heritage Challenge
		</span>
		<h1 class="text-3xl sm:text-5xl font-serif font-black text-[#F5ECD7] uppercase tracking-wide mt-3 text-glow-gold">
			Temple Architecture Quiz
		</h1>
		<p class="text-xs text-[#F4B942]/70 mt-2">
			Test your knowledge on Chola, Pallava, and Pandya temple history, iconography, and sacred traditions.
		</p>
	</div>

	{#if !quizFinished}
		<!-- Progress Bar -->
		<div class="mb-6">
			<div class="flex justify-between text-xs font-mono text-[#F4B942]/70 mb-2">
				<span>Question {currentIndex + 1} of {questions.length}</span>
				<span>Score: {score}</span>
			</div>
			<div class="w-full h-2 rounded-full bg-[#180e08] border border-[#F4B942]/20 overflow-hidden">
				<div 
					class="h-full bg-gradient-to-r from-[#F4B942] to-[#b45309] transition-all duration-300"
					style="width: {((currentIndex + 1) / questions.length) * 100}%">
				</div>
			</div>
		</div>

		<!-- Question Box -->
		<div class="glass-panel rounded-2xl border border-[#F4B942]/30 p-6 sm:p-8 shadow-2xl bg-[#120a06]/95 backdrop-blur-xl">
			
			<h2 class="font-serif font-bold text-lg sm:text-xl text-[#F5ECD7] leading-relaxed mb-6">
				{questions[currentIndex].question}
			</h2>

			<!-- Options Grid -->
			<div class="space-y-3">
				{#each questions[currentIndex].options as opt, idx}
					<button 
						onclick={() => selectAnswer(idx)}
						disabled={isAnswered}
						class="w-full text-left p-4 rounded-xl border font-sans text-xs sm:text-sm font-semibold transition-all flex items-center justify-between
							{isAnswered && idx === questions[currentIndex].correct
								? 'bg-emerald-950/80 border-emerald-400 text-emerald-200 shadow-[0_0_15px_rgba(52,211,153,0.3)]'
								: isAnswered && selectedOption === idx && idx !== questions[currentIndex].correct
								? 'bg-rose-950/80 border-rose-500 text-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.3)]'
								: selectedOption === idx
								? 'bg-[#F4B942]/20 border-[#F4B942] text-[#F4B942]'
								: 'bg-[#180e08]/90 border-[#F4B942]/15 text-[#F5ECD7]/80 hover:border-[#F4B942]/50 hover:bg-[#22130b]'}">
						
						<div class="flex items-center gap-3">
							<span class="w-6 h-6 rounded-full border border-[#F4B942]/30 flex items-center justify-center font-mono text-xs text-[#F4B942]">
								{String.fromCharCode(65 + idx)}
							</span>
							<span>{opt}</span>
						</div>

						{#if isAnswered && idx === questions[currentIndex].correct}
							<CheckCircle2 class="w-5 h-5 text-emerald-400 flex-shrink-0" />
						{:else if isAnswered && selectedOption === idx}
							<XCircle class="w-5 h-5 text-rose-400 flex-shrink-0" />
						{/if}
					</button>
				{/each}
			</div>

			<!-- Explanation on Answer -->
			{#if isAnswered}
				<div class="mt-6 p-4 rounded-xl bg-[#1c0f08] border border-[#F4B942]/25 animate-fade-in-up">
					<span class="text-[10px] font-mono text-[#F4B942] uppercase tracking-wider block font-bold mb-1">
						💡 Historical Fact:
					</span>
					<p class="text-xs text-[#F5ECD7]/90 leading-relaxed font-light">
						{questions[currentIndex].explanation}
					</p>
				</div>

				<button 
					onclick={nextQuestion}
					class="w-full mt-6 py-3.5 rounded-xl bg-gradient-to-r from-[#F4B942] to-[#b45309] text-[#050302] font-serif font-black text-xs uppercase tracking-widest shadow-[0_0_20px_rgba(244,185,66,0.4)] hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
					<span>{currentIndex < questions.length - 1 ? 'Next Question' : 'Complete Challenge'}</span>
					<ChevronRight class="w-4 h-4" />
				</button>
			{/if}

		</div>
	{:else}
		<!-- Quiz Result Screen -->
		<div class="glass-panel rounded-3xl border border-[#F4B942]/40 p-8 sm:p-12 text-center bg-[#120a06]/95 backdrop-blur-xl animate-fade-in-up">
			<div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#F4B942] to-[#b45309] mx-auto flex items-center justify-center shadow-[0_0_30px_rgba(244,185,66,0.5)] mb-4">
				<Award class="w-10 h-10 text-[#050302]" />
			</div>

			<span class="text-xs font-mono text-[#F4B942] uppercase tracking-widest">Assessment Completed</span>
			
			<h2 class="text-3xl sm:text-4xl font-serif font-black text-[#F5ECD7] uppercase mt-2">
				You Scored {score} / {questions.length}
			</h2>

			<p class="text-xs text-[#F4B942]/80 mt-2 max-w-sm mx-auto">
				{#if score === questions.length}
					🏆 Flawless! You possess profound mastery of Tamil Nadu temple architecture and royal dynasties.
				{:else if score >= 4}
					🎖️ Impressive! You have strong understanding of Dravidian heritage monuments.
				{:else}
					🏛️ Good effort! Explore our Temple Explorer and State Map to discover more sacred history.
				{/if}
			</p>

			<div class="mt-8 flex justify-center gap-4">
				<button 
					onclick={restartQuiz}
					class="px-6 py-3 rounded-xl bg-gradient-to-r from-[#F4B942] to-[#b45309] text-[#050302] font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg hover:scale-105 transition-transform">
					<RotateCcw class="w-4 h-4" /> Try Again
				</button>
				<a 
					href="/map"
					class="px-6 py-3 rounded-xl border border-[#F4B942]/40 text-[#F4B942] hover:bg-[#F4B942]/10 font-bold text-xs uppercase tracking-wider transition-colors">
					Explore Shrines on Map
				</a>
			</div>
		</div>
	{/if}

</div>

