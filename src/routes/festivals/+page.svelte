<script>
	import { Calendar, Clock, MapPin, Sparkles, Search, Filter, ExternalLink, Bookmark, CheckCircle2 } from 'lucide-svelte';

	let searchQuery = $state('');
	let selectedMonth = $state('All');

	const months = ['All', 'Jan-Feb (Thai)', 'Feb-Mar (Masi)', 'Apr-May (Chithirai)', 'Jul-Aug (Aadi)', 'Sep-Oct (Purattasi)', 'Nov-Dec (Karthigai)', 'Dec-Jan (Margazhi)'];

	const festivals = [
		{
			id: 'karthigai-deepam',
			name: 'Karthigai Deepam',
			tamilName: 'கார்த்திகை தீபம்',
			temple: 'Arulmigu Arunachaleswarar Temple',
			city: 'Tiruvannamalai',
			month: 'Nov-Dec (Karthigai)',
			duration: '10 Days Festival',
			significance: 'Celebrates Lord Shiva manifesting as an infinite column of fire (Agni Lingam). A colossal Mahadeepam cauldron with 3,500 kg of ghee and 1,000 meters of wick is lit atop the sacred 2,668-foot Arunachala Hill.',
			rituals: ['Bharani Deepam dawn ritual in sanctum', 'Girivalam (14 km barefoot circumambulation of hill)', 'Maha Deepam lighting at 6:00 PM sunset'],
			specialFood: 'Pori Urundai (Puffed rice sweet), Appam, Nel Pori',
			crowdSize: 'Over 2.5 Million Pilgrims',
			bestViewTime: 'Full moon Karthigai Pournami evening'
		},
		{
			id: 'chithirai-thiruvizha',
			name: 'Madurai Chithirai Thiruvizha',
			tamilName: 'சித்திரை திருவிழா',
			temple: 'Meenakshi Sundareswarar Temple & Alagar Temple',
			city: 'Madurai',
			month: 'Apr-May (Chithirai)',
			duration: '12 Days Festival',
			significance: 'One of the grandest temple pageants on earth. Commemorates the divine coronation and wedding of Goddess Meenakshi to Lord Sundareswarar, followed by Lord Kallazhagar entering the Vaigai River atop a golden horse.',
			rituals: ['Pattabhishekam (Divine Coronation)', 'Thirukalyanam (Celestial Wedding)', 'Ther Thiruvizha (Grand Temple Chariot procession)', 'Kallazhagar Vaigai River Entry'],
			specialFood: 'Madurai Jigarthanda, Paruthi Paal, Halwa',
			crowdSize: '1.5 Million Pilgrims',
			bestViewTime: 'Kallazhagar River Entry morning (dawn)'
		},
		{
			id: 'maha-shivaratri',
			name: 'Maha Shivaratri & Natyanjali',
			tamilName: 'மகா சிவராத்திரி',
			temple: 'Brihadisvara Temple & Thillai Nataraja Temple',
			city: 'Thanjavur & Chidambaram',
			month: 'Feb-Mar (Masi)',
			duration: 'All Night Vigil & 5 Days Dance',
			significance: 'The night of the cosmic dance of Lord Nataraja. Renowned classical dancers from across the world perform at the 1,000-year-old Big Temple courtyard as an offering to Peruvudaiyar.',
			rituals: ['4 Kaala Abhishekam (Pujas throughout the 4 quarters of night)', 'Natyanjali Classical Bharatanatyam Dance', 'Bilva Leaf Archana'],
			specialFood: 'Thanjavur Ashoka Halwa, Sweet Pongal',
			crowdSize: '500,000 Devotees',
			bestViewTime: 'Midnight Lingodbhava Darshan'
		},
		{
			id: 'thaipusam',
			name: 'Thaipusam',
			tamilName: 'தைப்பூசம்',
			temple: 'Palani Dhandayuthapani Swamy Temple',
			city: 'Palani',
			month: 'Jan-Feb (Thai)',
			duration: '10 Days',
			significance: 'Commemorates Goddess Parvati gifting the divine Vel (lance) to Lord Murugan to conquer evil forces. Millions of devotees walk hundreds of kilometers barefoot (Pada Yatra) carrying Kavadi.',
			rituals: ['Kavadi Aattam (Bearing decorated wooden arch burdens)', 'Paal Kudam (carrying holy milk pots)', 'Tonsuring hair as a vow offering'],
			specialFood: 'Palani Panchamrutham (GI Tag sacred offering)',
			crowdSize: '2 Million Pilgrims',
			bestViewTime: 'Thai Poosam Star day dawn'
		},
		{
			id: 'vaikunta-ekadasi',
			name: 'Vaikunta Ekadasi',
			tamilName: 'வைகுண்ட ஏகாதசி',
			temple: 'Sri Ranganathaswamy Temple',
			city: 'Srirangam, Tiruchirappalli',
			month: 'Dec-Jan (Margazhi)',
			duration: '21 Days (Pagal Pathu & Raa Pathu)',
			significance: 'The opening of the celestial "Paramapada Vaasal" (Gate of Vaikunta). Passing through this golden doorway on this sacred day is believed to grant salvation (Moksha).',
			rituals: ['Opening of the Paramapada Vaasal door at 4:30 AM', 'Arayar Sevai (Ancient musical recitation of Divya Prabandham)', 'Namperumal procession in pearl armor (Muthangi Sevai)'],
			specialFood: 'Srirangam Puliyodharai (Tamarind Rice), Kakaratti sweet',
			crowdSize: '1 Million Devotees',
			bestViewTime: 'Early morning 4:00 AM doorway opening'
		},
		{
			id: 'aadi-pooram',
			name: 'Aadi Pooram',
			tamilName: 'ஆடிப் பூரம்',
			temple: 'Andal Temple & Andal Sannidhi',
			city: 'Srivilliputhur',
			month: 'Jul-Aug (Aadi)',
			duration: '10 Days (Car Festival)',
			significance: 'Celebrates the birth anniversary of Andal, the only female Alvar saint who authored Tiruppavai. Features the mammoth Srivilliputhur wooden chariot — one of the largest in Asia.',
			rituals: ['Grand Chariot procession (Rathotsavam)', 'Andal Thirukalyanam', 'Offering of the historic giant floral garland (Kili Malai)'],
			specialFood: 'Srivilliputhur Palkova (GI Tag rich milk sweet)',
			crowdSize: '600,000 Devotees',
			bestViewTime: 'Morning 9:00 AM Chariot pulling'
		},
		{
			id: 'navaratri-golu',
			name: 'Navaratri & Dussehra Festival',
			tamilName: 'நவராத்திரி கொலு',
			temple: 'Kulasekharapatnam Mutharamman Temple & Madurai Meenakshi',
			city: 'Kulasekharapatnam & Madurai',
			month: 'Sep-Oct (Purattasi)',
			duration: '10 Nights',
			significance: 'In Kulasekharapatnam, devotees wear dramatic costumes of Goddess Kali, kings, beggars, and deities in trance. In Madurai, the thousand-pillar halls display astronomical tiers of cultural Golu dolls.',
			rituals: ['Soorasamharam (Slaying of Demon Mahishasura on beach)', 'Alankaram transformations of Goddess Meenakshi each night', 'Vedic Chanting and Lalitha Sahasranama archana'],
			specialFood: 'Nine varieties of Sundal, Sakkarai Pongal',
			crowdSize: '1.5 Million Devotees',
			bestViewTime: 'Tenth night Soorasamharam on sea shore'
		}
	];

	let filteredFestivals = $derived(
		festivals.filter(f => {
			const q = searchQuery.toLowerCase();
			const matchQ = f.name.toLowerCase().includes(q) || 
				f.temple.toLowerCase().includes(q) || 
				f.city.toLowerCase().includes(q) ||
				f.significance.toLowerCase().includes(q);
			
			const matchMonth = selectedMonth === 'All' || f.month.includes(selectedMonth.split(' ')[0]);
			return matchQ && matchMonth;
		})
	);
</script>

<svelte:head>
	<title>Sacred Festival Calendar — Living Legacy</title>
</svelte:head>

<div class="max-w-7xl mx-auto px-4 py-8">
	
	<!-- Header -->
	<div class="text-center mb-10">
		<span class="px-4 py-1.5 rounded-full bg-[#F4B942]/10 border border-[#F4B942]/30 text-[11px] font-mono tracking-widest text-[#F4B942] uppercase shadow-sm">
			Devotional Timetable & Rituals
		</span>
		<h1 class="text-3xl sm:text-5xl font-serif font-black text-[#F5ECD7] uppercase tracking-wide mt-3 text-glow-gold">
			Tamil Nadu Temple Festivals
		</h1>
		<p class="text-sm text-[#F4B942]/70 max-w-2xl mx-auto mt-2">
			Explore the celestial weddings, chariot pageants, and deepam celebrations that have taken place across centuries in Dravidian shrines.
		</p>
	</div>

	<!-- Search & Month Filter -->
	<div class="glass-panel p-4 rounded-2xl border border-[#F4B942]/20 shadow-xl mb-8 flex flex-col md:flex-row items-center gap-4 bg-[#120a06]/80">
		<div class="relative flex-1 w-full">
			<Search class="w-4 h-4 text-[#F4B942]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
			<input 
				type="text" 
				bind:value={searchQuery}
				placeholder="Search by festival, temple, city, or ritual..."
				class="w-full pl-10 pr-4 py-2.5 bg-[#0a0503] border border-[#F4B942]/20 rounded-xl text-xs text-[#F5ECD7] placeholder-[#F4B942]/30 outline-none focus:border-[#F4B942] transition-all font-sans"
			/>
		</div>

		<!-- Months Pills -->
		<div class="flex flex-wrap gap-1.5 justify-center">
			{#each months as m}
				<button 
					onclick={() => selectedMonth = m}
					class="text-[10px] px-3 py-1.5 rounded-full font-mono uppercase tracking-wider transition-all
						{selectedMonth === m 
							? 'bg-gradient-to-r from-[#F4B942] to-[#b45309] text-[#050302] font-bold shadow-md' 
							: 'border border-[#F4B942]/20 text-[#F4B942]/70 hover:bg-[#F4B942]/10'}">
					{m}
				</button>
			{/each}
		</div>
	</div>

	<!-- Festival Cards Grid -->
	<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
		{#each filteredFestivals as f (f.id)}
			<div class="glass-card rounded-2xl border border-[#F4B942]/20 p-6 flex flex-col justify-between hover:border-[#F4B942]/50 transition-all bg-[#150c07]/80 hover:bg-[#1a0f09]">
				<div>
					<!-- Top tag badge -->
					<div class="flex items-center justify-between gap-2 mb-3">
						<span class="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#F4B942]/15 text-[#F4B942] border border-[#F4B942]/30 uppercase font-bold">
							🗓️ {f.month}
						</span>
						<span class="text-[11px] font-serif text-[#F4B942]/70 italic">{f.tamilName}</span>
					</div>

					<h2 class="text-xl sm:text-2xl font-serif font-black text-[#F5ECD7] uppercase tracking-wide group-hover:text-[#F4B942] transition-colors">
						{f.name}
					</h2>

					<p class="text-xs font-mono text-[#F4B942]/80 mt-1 flex items-center gap-1.5">
						<MapPin class="w-3.5 h-3.5 text-[#F4B942]" /> {f.temple}, {f.city}
					</p>

					<p class="text-xs text-[#F5ECD7]/80 leading-relaxed mt-3 font-light">
						{f.significance}
					</p>

					<!-- Ritual Highlights -->
					<div class="mt-4 pt-4 border-t border-[#F4B942]/10 space-y-2">
						<span class="text-[10px] font-mono uppercase tracking-widest text-[#F4B942]/60 block font-bold">
							Key Ceremonies & Rituals:
						</span>
						<ul class="space-y-1.5">
							{#each f.rituals as r}
								<li class="text-xs text-[#F5ECD7]/90 flex items-start gap-2">
									<CheckCircle2 class="w-3.5 h-3.5 text-[#F4B942] flex-shrink-0 mt-0.5" />
									<span>{r}</span>
								</li>
							{/each}
						</ul>
					</div>
				</div>

				<!-- Card Footer Stats -->
				<div class="mt-5 pt-4 border-t border-[#F4B942]/15 grid grid-cols-2 gap-2 text-[10px] font-mono bg-[#0c0604] p-3 rounded-xl">
					<div>
						<span class="text-[#F4B942]/50 block">SPECIAL PRASADAM</span>
						<span class="text-[#F5ECD7] font-semibold truncate block">🍛 {f.specialFood}</span>
					</div>
					<div>
						<span class="text-[#F4B942]/50 block">ANNUAL ATTENDANCE</span>
						<span class="text-[#F4B942] font-bold block">👥 {f.crowdSize}</span>
					</div>
				</div>

			</div>
		{/each}
	</div>

</div>

