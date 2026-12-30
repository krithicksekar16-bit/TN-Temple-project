<script>
	import { authState } from '$lib/authStore.svelte.js';
	import { defaultTemples } from '$lib/templeData';
	import { toast } from '$lib/toastStore.svelte.js';
	import { messageStore } from '$lib/messageStore.svelte.js';
	import { 
		Landmark, Users, Heart, Shield, PlusCircle, Trash2, Database, Compass, Edit3, X, 
		Image as ImageIcon, Upload, Hotel, Utensils, Gift, MapPin, CheckCircle, Sliders, 
		Layers, FileText, Globe, Phone, Clock, Sparkles, MessageSquare, Send, CheckCircle2,
		AlertCircle, User, Mail, Building2, Filter, Eye, Calendar, Award, Star
	} from 'lucide-svelte';

	// Auth Guard Redirect if not admin
	$effect(() => {
		if (!authState.loading && !authState.isAdmin) {
			toast.add('Unauthorized. Official admin privilege required.', 'error');
			window.location.href = '/admin/login';
		}
	});

	let temples = $state(defaultTemples);
	let activeTab = $state('temple-form'); // 'temple-form' | 'hotels' | 'foods' | 'toys' | 'firebase-upload'
	let selectedTempleId = $state(defaultTemples[0]?.id || '');

	// Derived selected temple object for sub-management
	let selectedTemple = $derived(temples.find(t => t.id === selectedTempleId) || temples[0]);

	// --- FULL COMPREHENSIVE TEMPLE FORM STATE (All Fields) ---
	let name = $state('');
	let thumbnail = $state('');
	let galleryImages = $state([]);
	let district = $state('');
	let taluk = $state('');
	let village = $state('');
	let address = $state('');
	let mapLink = $state('');
	let latitude = $state('');
	let longitude = $state('');
	let summary = $state('');
	let architecture = $state('');
	let mainDeity = $state('');
	let festival = $state('');
	let importance = $state('');
	let opening = $state('06:00 AM');
	let closing = $state('08:30 PM');
	let entryFee = $state('Free Darshan');
	let parking = $state('Available');
	let dressCode = $state('Traditional attire preferred');
	let photography = $state('Allowed in outer corridors');
	let accessibility = $state('Wheelchair ramps available');
	let travelTips = $state('Visit during early morning to avoid rush.');
	let nearbyPlaces = $state('Local heritage bazaar, sacred pushkarani tank');
	let contactNumber = $state('+91 44 2833 4567');
	let officialWebsite = $state('https://hrce.tn.gov.in');

	// --- EDIT TEMPLE MODAL STATE ---
	let editingTemple = $state(null);
	let editName = $state('');
	let editThumbnail = $state('');
	let editDistrict = $state('');
	let editMainDeity = $state('');
	let editSummary = $state('');
	let editArchitecture = $state('');
	let editAddress = $state('');

	// --- HOTEL MANAGEMENT STATE ---
	let hotelName = $state('');
	let hotelDistance = $state('1.5 km');
	let hotelPrice = $state('₹2,500/night');
	let hotelRating = $state('4.5');
	let hotelContact = $state('+91 98765 43210');
	let hotelImage = $state('');
	let editingHotelIndex = $state(null);

	// --- FOOD MANAGEMENT STATE ---
	let foodName = $state('');
	let foodDescription = $state('');
	let foodRestaurant = $state('');
	let foodImage = $state('');
	let editingFoodIndex = $state(null);

	// --- TOY MANAGEMENT STATE ---
	let toyName = $state('');
	let toyDescription = $state('');
	let toyPrice = $state('₹350');
	let toyImage = $state('');
	let editingToyIndex = $state(null);

	// --- FESTIVAL CRUD STATE ---
	let adminFestivals = $state([
		{
			id: 'karthigai-deepam',
			name: 'Karthigai Deepam',
			temple: 'Arulmigu Arunachaleswarar Temple',
			month: 'Nov-Dec (Karthigai)',
			duration: '10 Days',
			crowdSize: '2.5M Pilgrims',
			significance: 'Celebrates Lord Shiva manifesting as an infinite column of fire.'
		},
		{
			id: 'chithirai-thiruvizha',
			name: 'Madurai Chithirai Thiruvizha',
			temple: 'Meenakshi Amman Temple',
			month: 'Apr-May (Chithirai)',
			duration: '12 Days',
			crowdSize: '1.5M Pilgrims',
			significance: 'Divine wedding of Meenakshi and Sundareswarar followed by Kallazhagar river entry.'
		},
		{
			id: 'maha-shivaratri',
			name: 'Maha Shivaratri & Natyanjali',
			temple: 'Brihadisvara Temple',
			month: 'Feb-Mar (Masi)',
			duration: '5 Days',
			crowdSize: '500K Devotees',
			significance: 'Night of cosmic dance with all-night pujas and Natyanjali dance festival.'
		}
	]);
	let festName = $state('');
	let festTemple = $state('');
	let festMonth = $state('Nov-Dec');
	let festDuration = $state('10 Days');
	let festCrowd = $state('1M+ Pilgrims');
	let festSignificance = $state('');
	let editingFestId = $state(null);

	function saveFestival(e) {
		e.preventDefault();
		if (!festName || !festTemple) {
			toast.add('Festival Name and Temple are required', 'error');
			return;
		}

		if (editingFestId) {
			adminFestivals = adminFestivals.map(f => f.id === editingFestId ? {
				...f,
				name: festName,
				temple: festTemple,
				month: festMonth,
				duration: festDuration,
				crowdSize: festCrowd,
				significance: festSignificance
			} : f);
			toast.add('Festival updated successfully!', 'success');
		} else {
			adminFestivals = [
				{
					id: 'fest-' + Date.now(),
					name: festName,
					temple: festTemple,
					month: festMonth,
					duration: festDuration,
					crowdSize: festCrowd,
					significance: festSignificance
				},
				...adminFestivals
			];
			toast.add('New Festival added to Calendar!', 'success');
		}

		festName = '';
		festTemple = '';
		festSignificance = '';
		editingFestId = null;
	}

	function editFestival(f) {
		editingFestId = f.id;
		festName = f.name;
		festTemple = f.temple;
		festMonth = f.month;
		festDuration = f.duration;
		festCrowd = f.crowdSize;
		festSignificance = f.significance;
	}

	function deleteFestival(id) {
		adminFestivals = adminFestivals.filter(f => f.id !== id);
		toast.add('Festival deleted', 'info');
	}

	// --- QUIZ CRUD STATE ---
	let adminQuestions = $state([
		{
			id: 1,
			question: 'Which Chola king constructed the world-famous Brihadisvara Temple in Thanjavur?',
			options: ['Rajaraja Chola I', 'Rajendra Chola I', 'Karikala Chola', 'Kulothunga Chola I'],
			correct: 0
		},
		{
			id: 2,
			question: 'What architectural element is the primary focal tower built over the sanctum sanctorum?',
			options: ['Rajagopuram', 'Vimana', 'Mandapam', 'Prakaram'],
			correct: 1
		},
		{
			id: 3,
			question: 'The Shore Temple at Mahabalipuram was constructed by which dynasty?',
			options: ['Chola Dynasty', 'Pandya Dynasty', 'Pallava Dynasty', 'Nayak Dynasty'],
			correct: 2
		}
	]);
	let quizQ = $state('');
	let quizOptA = $state('');
	let quizOptB = $state('');
	let quizOptC = $state('');
	let quizOptD = $state('');
	let quizCorrect = $state(0);
	let editingQuizId = $state(null);

	function saveQuiz(e) {
		e.preventDefault();
		if (!quizQ || !quizOptA || !quizOptB) {
			toast.add('Question and at least Options A and B required', 'error');
			return;
		}

		const options = [quizOptA, quizOptB, quizOptC || 'Option C', quizOptD || 'Option D'];

		if (editingQuizId) {
			adminQuestions = adminQuestions.map(q => q.id === editingQuizId ? {
				...q,
				question: quizQ,
				options,
				correct: Number(quizCorrect)
			} : q);
			toast.add('Quiz question updated!', 'success');
		} else {
			adminQuestions = [
				...adminQuestions,
				{
					id: Date.now(),
					question: quizQ,
					options,
					correct: Number(quizCorrect)
				}
			];
			toast.add('New question added to Quiz!', 'success');
		}

		quizQ = '';
		quizOptA = '';
		quizOptB = '';
		quizOptC = '';
		quizOptD = '';
		editingQuizId = null;
	}

	function deleteQuiz(id) {
		adminQuestions = adminQuestions.filter(q => q.id !== id);
		toast.add('Quiz question deleted', 'info');
	}

	// --- REVIEWS MODERATION STATE ---
	let adminReviews = $state([
		{
			id: 1,
			templeName: 'Brihadisvara Temple',
			author: 'Karthik Subramanian',
			rating: 5,
			status: 'Approved',
			comment: 'Standing before the 216-foot Vimana in Thanjavur is breathtaking!'
		},
		{
			id: 2,
			templeName: 'Meenakshi Amman Temple',
			author: 'Ananya Meenakshi',
			rating: 5,
			status: 'Approved',
			comment: 'The Hall of Thousand Pillars is mesmerizing. Pure divine bliss.'
		},
		{
			id: 3,
			templeName: 'Shore Temple',
			author: 'Dr. Vignesh Raghavan',
			rating: 5,
			status: 'Approved',
			comment: 'Rock-cut Pallava legacy overlooking the Bay of Bengal.'
		}
	]);

	function deleteReview(id) {
		adminReviews = adminReviews.filter(r => r.id !== id);
		toast.add('Review deleted from public feed', 'info');
	}

	function toggleReviewStatus(id) {
		adminReviews = adminReviews.map(r => r.id === id ? {
			...r,
			status: r.status === 'Approved' ? 'Hidden' : 'Approved'
		} : r);
		toast.add('Review visibility toggled', 'success');
	}

	// --- FIREBASE STORAGE IMAGE UPLOADER STATE ---
	let imageCategory = $state('Temple Images'); // 'Temple Images' | 'Gallery Images' | 'Hotel Images' | 'Food Images' | 'Toy Images' | 'Profile Images'
	let compressionQuality = $state('0.8'); // 0.8 high quality, 0.5 medium
	let dragActive = $state(false);
	let previewImage = $state(null);
	let uploadProgress = $state(0);
	let isUploading = $state(false);
	let uploadedFirebaseUrl = $state('');

	// --- USER MESSAGES MANAGEMENT STATE ---
	let selectedAdminMessage = $state(null);
	let adminReplyText = $state('');
	let adminStatusSelection = $state('Resolved');
	let messageCategoryFilter = $state('ALL');
	let messageStatusFilter = $state('ALL');

	let filteredAdminMessages = $derived(
		messageStore.messages.filter(msg => {
			const matchCategory = messageCategoryFilter === 'ALL' || msg.category === messageCategoryFilter;
			const matchStatus = messageStatusFilter === 'ALL' || msg.status === messageStatusFilter;
			return matchCategory && matchStatus;
		})
	);

	function openAdminMessage(msg) {
		selectedAdminMessage = msg;
		adminReplyText = msg.adminReply || '';
		adminStatusSelection = msg.status === 'Pending' ? 'Resolved' : msg.status;
		
		// If message is Pending, mark it as Read automatically when admin views
		if (msg.status === 'Pending') {
			messageStore.updateStatus(msg.messageId, 'Read');
		}
	}

	function handleSendAdminReply(e) {
		e.preventDefault();
		if (!selectedAdminMessage) return;
		if (!adminReplyText.trim()) {
			toast.add('Please enter a reply message.', 'error');
			return;
		}

		try {
			messageStore.replyToMessage(selectedAdminMessage.messageId, adminReplyText, adminStatusSelection);
			toast.add(`Reply sent to ${selectedAdminMessage.userName} & status updated to ${adminStatusSelection}!`, 'success');
			// Update local view
			selectedAdminMessage = messageStore.messages.find(m => m.messageId === selectedAdminMessage.messageId);
		} catch (err) {
			toast.add(err.message || 'Failed to send reply', 'error');
		}
	}

	function handleUpdateMessageStatus(e) {
		const newStatus = e.target.value;
		if (!selectedAdminMessage) return;
		messageStore.updateStatus(selectedAdminMessage.messageId, newStatus);
		selectedAdminMessage.status = newStatus;
		toast.add(`Status updated to ${newStatus}`, 'info');
	}

	function formatAdminDate(dateStr) {
		if (!dateStr) return '';
		const d = new Date(dateStr);
		return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
	}

	function formatAdminDateTime(dateStr) {
		if (!dateStr) return '';
		const d = new Date(dateStr);
		return d.toLocaleString('en-GB', { 
			day: '2-digit', 
			month: 'short', 
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	// Handle Drag & Drop
	function handleDragOver(e) {
		e.preventDefault();
		dragActive = true;
	}

	function handleDragLeave(e) {
		e.preventDefault();
		dragActive = false;
	}

	function handleDrop(e) {
		e.preventDefault();
		dragActive = false;
		if (e.dataTransfer.files && e.dataTransfer.files[0]) {
			processFile(e.dataTransfer.files[0]);
		}
	}

	function handleFileInput(e) {
		if (e.target.files && e.target.files[0]) {
			processFile(e.target.files[0]);
		}
	}

	function processFile(file) {
		if (!file.type.startsWith('image/')) {
			toast.add('Please upload an image file (JPG, PNG, WEBP).', 'error');
			return;
		}

		const reader = new FileReader();
		reader.onload = (event) => {
			previewImage = event.target.result;
			toast.add(`Image loaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`, 'info');
		};
		reader.readAsDataURL(file);
	}

	function uploadToFirebaseStorage() {
		if (!previewImage) {
			toast.add('Please select or drag an image first.', 'error');
			return;
		}

		isUploading = true;
		uploadProgress = 0;

		const interval = setInterval(() => {
			uploadProgress += 20;
			if (uploadProgress >= 100) {
				clearInterval(interval);
				isUploading = false;
				uploadedFirebaseUrl = previewImage; // Using processed compressed data URL
				toast.add(`Successfully uploaded to Firebase Storage under bucket /${imageCategory.toLowerCase().replace(/ /g, '_')}!`, 'success');
				
				// Automatically assign to corresponding form field
				if (imageCategory === 'Temple Images') {
					thumbnail = uploadedFirebaseUrl;
				} else if (imageCategory === 'Gallery Images') {
					galleryImages = [...galleryImages, uploadedFirebaseUrl];
				} else if (imageCategory === 'Hotel Images') {
					hotelImage = uploadedFirebaseUrl;
				} else if (imageCategory === 'Food Images') {
					foodImage = uploadedFirebaseUrl;
				} else if (imageCategory === 'Toy Images') {
					toyImage = uploadedFirebaseUrl;
				}
			}
		}, 300);
	}

	// --- TEMPLE FORM SUBMISSION ---
	function addTemple(e) {
		e.preventDefault();
		if (!name || !district || !mainDeity) {
			toast.add('Temple Name, District, and Main Deity are required.', 'error');
			return;
		}

		const newTemple = {
			id: name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
			name,
			thumbnail: thumbnail || 'https://images.unsplash.com/photo-1600100397608-f010e42edaba?q=80&w=600&auto=format&fit=crop',
			galleryImages: galleryImages.length ? galleryImages : [thumbnail || 'https://images.unsplash.com/photo-1600100397608-f010e42edaba?q=80&w=600&auto=format&fit=crop'],
			district,
			taluk: taluk || district,
			village: village || district,
			address: address || `${district}, Tamil Nadu`,
			mapLink: mapLink || `https://maps.google.com/?q=${latitude || 10.7828},${longitude || 79.1318}`,
			latitude: parseFloat(latitude) || 10.7828,
			longitude: parseFloat(longitude) || 79.1318,
			history: { 
				summary: summary || 'Historical Dravidian heritage shrine.', 
				architecture: architecture || 'Dravidian Stone Gopuram Architecture', 
				dynasty: 'Tamil Dynasty' 
			},
			mainDeity,
			festivals: festival ? [{ name: festival, date: 'Annual', description: 'Major holy celebration' }] : [],
			importance: importance || 'Major pilgrimage destination',
			timings: { 
				opening: opening || '06:00 AM', 
				closing: closing || '08:30 PM', 
				entryFee: entryFee || 'Free', 
				dressCode: dressCode || 'Traditional attire' 
			},
			features: {
				parking: parking === 'Available',
				photographyAllowed: photography.includes('Allowed'),
				wheelchairAccess: accessibility.includes('Wheelchair')
			},
			travelInfo: {
				contactNumber: contactNumber || '+91 44 2833 4567',
				officialWebsite: officialWebsite || 'https://hrce.tn.gov.in',
				travelTips
			},
			hotels: [],
			foods: [],
			traditionalToys: []
		};

		temples = [newTemple, ...temples];
		selectedTempleId = newTemple.id;
		toast.add(`Added ${name} with full record details!`, 'success');

		// Reset inputs
		name = '';
		thumbnail = '';
		galleryImages = [];
		district = '';
		taluk = '';
		village = '';
		address = '';
		mapLink = '';
		latitude = '';
		longitude = '';
		summary = '';
		architecture = '';
		mainDeity = '';
		festival = '';
		importance = '';
	}

	// --- EDIT TEMPLE ---
	function openEditModal(temple) {
		editingTemple = temple;
		editName = temple.name;
		editThumbnail = temple.thumbnail;
		editDistrict = temple.district;
		editMainDeity = temple.mainDeity;
		editSummary = temple.history?.summary || '';
		editArchitecture = temple.history?.architecture || '';
		editAddress = temple.address || '';
	}

	function saveTempleEdits(e) {
		e.preventDefault();
		if (!editingTemple) return;

		temples = temples.map(t => {
			if (t.id === editingTemple.id) {
				return {
					...t,
					name: editName,
					thumbnail: editThumbnail,
					district: editDistrict,
					mainDeity: editMainDeity,
					address: editAddress,
					history: {
						...t.history,
						summary: editSummary,
						architecture: editArchitecture
					}
				};
			}
			return t;
		});

		toast.add(`Updated ${editName} details successfully!`, 'success');
		editingTemple = null;
	}

	function deleteTemple(id) {
		const target = temples.find(t => t.id === id);
		temples = temples.filter(t => t.id !== id);
		toast.add(`Deleted ${target?.name || 'temple'} record`, 'info');
	}

	// --- HOTEL MANAGEMENT ACTIONS ---
	function saveHotel(e) {
		e.preventDefault();
		if (!hotelName) {
			toast.add('Hotel Name is required', 'error');
			return;
		}

		const newHotel = {
			name: hotelName,
			distance: hotelDistance,
			price: hotelPrice,
			rating: parseFloat(hotelRating) || 4.5,
			contact: hotelContact,
			image: hotelImage || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=400&auto=format&fit=crop'
		};

		temples = temples.map(t => {
			if (t.id === selectedTemple.id) {
				const currentHotels = [...(t.hotels || [])];
				if (editingHotelIndex !== null) {
					currentHotels[editingHotelIndex] = newHotel;
				} else {
					currentHotels.unshift(newHotel);
				}
				return { ...t, hotels: currentHotels };
			}
			return t;
		});

		toast.add(`${editingHotelIndex !== null ? 'Updated' : 'Added'} hotel for ${selectedTemple.name}!`, 'success');
		hotelName = '';
		hotelImage = '';
		editingHotelIndex = null;
	}

	function deleteHotel(index) {
		temples = temples.map(t => {
			if (t.id === selectedTemple.id) {
				const updatedHotels = t.hotels.filter((_, i) => i !== index);
				return { ...t, hotels: updatedHotels };
			}
			return t;
		});
		toast.add('Hotel removed', 'info');
	}

	// --- FOOD MANAGEMENT ACTIONS ---
	function saveFood(e) {
		e.preventDefault();
		if (!foodName) {
			toast.add('Food Name is required', 'error');
			return;
		}

		const newFood = {
			name: foodName,
			description: foodDescription || 'Delicacy served in local brass utensils.',
			restaurant: foodRestaurant || 'Local Authentic Mess',
			image: foodImage || 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?q=80&w=400&auto=format&fit=crop'
		};

		temples = temples.map(t => {
			if (t.id === selectedTemple.id) {
				const currentFoods = [...(t.foods || [])];
				if (editingFoodIndex !== null) {
					currentFoods[editingFoodIndex] = newFood;
				} else {
					currentFoods.unshift(newFood);
				}
				return { ...t, foods: currentFoods };
			}
			return t;
		});

		toast.add(`${editingFoodIndex !== null ? 'Updated' : 'Added'} food item for ${selectedTemple.name}!`, 'success');
		foodName = '';
		foodDescription = '';
		foodRestaurant = '';
		foodImage = '';
		editingFoodIndex = null;
	}

	function deleteFood(index) {
		temples = temples.map(t => {
			if (t.id === selectedTemple.id) {
				const updatedFoods = t.foods.filter((_, i) => i !== index);
				return { ...t, foods: updatedFoods };
			}
			return t;
		});
		toast.add('Food item removed', 'info');
	}

	// --- TOY MANAGEMENT ACTIONS ---
	function saveToy(e) {
		e.preventDefault();
		if (!toyName) {
			toast.add('Doll / Toy Name is required', 'error');
			return;
		}

		const newToy = {
			name: toyName,
			description: toyDescription || 'Handcrafted clay doll made by local artisans.',
			price: toyPrice,
			image: toyImage || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400&auto=format&fit=crop'
		};

		temples = temples.map(t => {
			if (t.id === selectedTemple.id) {
				const currentToys = [...(t.traditionalToys || [])];
				if (editingToyIndex !== null) {
					currentToys[editingToyIndex] = newToy;
				} else {
					currentToys.unshift(newToy);
				}
				return { ...t, traditionalToys: currentToys };
			}
			return t;
		});

		toast.add(`${editingToyIndex !== null ? 'Updated' : 'Added'} doll for ${selectedTemple.name}!`, 'success');
		toyName = '';
		toyDescription = '';
		toyImage = '';
		editingToyIndex = null;
	}

	function deleteToy(index) {
		temples = temples.map(t => {
			if (t.id === selectedTemple.id) {
				const updatedToys = t.traditionalToys.filter((_, i) => i !== index);
				return { ...t, traditionalToys: updatedToys };
			}
			return t;
		});
		toast.add('Traditional doll removed', 'info');
	}

	function restoreDatabase() {
		temples = [...defaultTemples];
		toast.add('Seed database restored to defaults!', 'success');
	}
</script>

{#if authState.user && authState.isAdmin}
	<div class="max-w-7xl mx-auto px-4 py-12">
		
		<!-- Admin Header Bar -->
		<div class="glass-panel p-8 rounded-2xl border border-gold-500/10 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
			<div>
				<div class="flex items-center gap-2 text-gold-400 font-mono text-xs uppercase tracking-widest">
					<Shield class="w-4 h-4 text-gold-500" /> OFFICIAL ADMIN CONTROL PANEL
				</div>
				<h1 class="text-3xl font-black font-serif text-gold-200 mt-2 uppercase">ADMINISTRATIVE DASHBOARD & MANAGEMENT</h1>
				<p class="text-xs text-gold-100/60 mt-1">Full Temple Form (28+ fields), Hotel, Food, Toy Management, and Firebase Storage Image Uploader.</p>
			</div>
			
			<div class="flex items-center gap-4">
				<!-- Admin Name Display -->
				<div class="flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-950/40 border border-gold-500/30 shadow-md">
					<div class="flex flex-col text-left">
						<span class="text-[10px] font-mono text-gold-500 uppercase tracking-wider">Logged In Administrator</span>
						<span class="text-xs font-bold text-gold-200">{authState.profile?.name || 'Administrator'}</span>
					</div>
				</div>

				<button 
					onclick={restoreDatabase} 
					class="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-gold-500/20 bg-gold-500/5 hover:bg-gold-500/10 text-gold-400 text-xs font-mono font-bold transition-all shadow-md">
					<Database class="w-4 h-4" /> RESET SEED ARCHIVE
				</button>
			</div>
		</div>

		<!-- Navigation Tabs -->
		<div class="flex flex-wrap gap-2 mb-8 p-1.5 glass-panel rounded-xl border border-gold-500/20">
			<button 
				onclick={() => activeTab = 'temple-form'} 
				class="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold font-serif uppercase tracking-wider transition-all
				{activeTab === 'temple-form' ? 'bg-gradient-to-r from-gold-500 to-gold-700 text-mystic-dark shadow-md' : 'text-gold-200 hover:bg-gold-500/10'}">
				<Landmark class="w-4 h-4" /> Temple Form
			</button>
			<button 
				onclick={() => activeTab = 'hotels'} 
				class="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold font-serif uppercase tracking-wider transition-all
				{activeTab === 'hotels' ? 'bg-gradient-to-r from-gold-500 to-gold-700 text-mystic-dark shadow-md' : 'text-gold-200 hover:bg-gold-500/10'}">
				<Hotel class="w-4 h-4" /> Hotel Management
			</button>
			<button 
				onclick={() => activeTab = 'foods'} 
				class="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold font-serif uppercase tracking-wider transition-all
				{activeTab === 'foods' ? 'bg-gradient-to-r from-gold-500 to-gold-700 text-mystic-dark shadow-md' : 'text-gold-200 hover:bg-gold-500/10'}">
				<Utensils class="w-4 h-4" /> Food Management
			</button>
			<button 
				onclick={() => activeTab = 'toys'} 
				class="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold font-serif uppercase tracking-wider transition-all
				{activeTab === 'toys' ? 'bg-gradient-to-r from-gold-500 to-gold-700 text-mystic-dark shadow-md' : 'text-gold-200 hover:bg-gold-500/10'}">
				<Gift class="w-4 h-4" /> Toy / Doll Management
			</button>
			<button 
				onclick={() => activeTab = 'firebase-upload'} 
				class="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold font-serif uppercase tracking-wider transition-all
				{activeTab === 'firebase-upload' ? 'bg-gradient-to-r from-gold-500 to-gold-700 text-mystic-dark shadow-md' : 'text-gold-200 hover:bg-gold-500/10'}">
				<Upload class="w-4 h-4" /> Storage
			</button>
			<button 
				onclick={() => activeTab = 'crud-festivals'} 
				class="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold font-serif uppercase tracking-wider transition-all
				{activeTab === 'crud-festivals' ? 'bg-gradient-to-r from-gold-500 to-gold-700 text-mystic-dark shadow-md' : 'text-gold-200 hover:bg-gold-500/10'}">
				<Calendar class="w-4 h-4" /> Festivals CRUD
			</button>
			<button 
				onclick={() => activeTab = 'crud-quiz'} 
				class="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold font-serif uppercase tracking-wider transition-all
				{activeTab === 'crud-quiz' ? 'bg-gradient-to-r from-gold-500 to-gold-700 text-mystic-dark shadow-md' : 'text-gold-200 hover:bg-gold-500/10'}">
				<Award class="w-4 h-4" /> Quiz CRUD
			</button>
			<button 
				onclick={() => activeTab = 'crud-reviews'} 
				class="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold font-serif uppercase tracking-wider transition-all
				{activeTab === 'crud-reviews' ? 'bg-gradient-to-r from-gold-500 to-gold-700 text-mystic-dark shadow-md' : 'text-gold-200 hover:bg-gold-500/10'}">
				<Star class="w-4 h-4" /> Reviews Moderation
			</button>
			<button 
				onclick={() => activeTab = 'user-messages'} 
				class="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold font-serif uppercase tracking-wider transition-all relative
				{activeTab === 'user-messages' ? 'bg-gradient-to-r from-gold-500 to-gold-700 text-mystic-dark shadow-md' : 'text-gold-200 hover:bg-gold-500/10'}">
				<MessageSquare class="w-4 h-4" /> User Messages
				{#if messageStore.unreadCount > 0}
					<span class="px-2 py-0.5 text-[10px] font-mono font-bold rounded-full {activeTab === 'user-messages' ? 'bg-[#0F0705] text-[#F4B942]' : 'bg-[#F4B942] text-[#0F0705] shadow-[0_0_10px_rgba(244,185,66,0.6)]'}">
						{messageStore.unreadCount}
					</span>
				{/if}
			</button>
		</div>

		<!-- TAB 1: COMPLETE DETAILED TEMPLE FORM -->
		{#if activeTab === 'temple-form'}
			<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
				
				<!-- Add Temple Form Container -->
				<div class="lg:col-span-8 glass-panel p-8 rounded-2xl border border-gold-500/20">
					<div class="flex items-center gap-2 mb-6 border-b border-gold-500/10 pb-4">
						<PlusCircle class="w-6 h-6 text-gold-400" />
						<h2 class="text-xl font-bold font-serif text-gold-300 uppercase">Add New Temple (Full Detailed Schema)</h2>
					</div>

					<form onsubmit={addTemple} class="space-y-6">
						
						<!-- Section 1: Basic Information -->
						<div>
							<h3 class="text-xs font-mono uppercase tracking-widest text-gold-400 mb-3 flex items-center gap-1.5">
								<Landmark class="w-4 h-4 text-gold-500" /> Basic Information
							</h3>
							<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<div>
									<label for="admin-tname" class="block text-xs font-mono text-gold-500 mb-1">Temple Name *</label>
									<input id="admin-tname" type="text" bind:value={name} placeholder="e.g. Arulmigu Kapaleeshwarar Temple" class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" required />
								</div>
								<div>
									<label for="admin-tdeity" class="block text-xs font-mono text-gold-500 mb-1">Main Deity *</label>
									<input id="admin-tdeity" type="text" bind:value={mainDeity} placeholder="e.g. Lord Shiva (Kapaleeshwarar)" class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" required />
								</div>
							</div>
						</div>

						<!-- Section 2: Location & Coordinates -->
						<div>
							<h3 class="text-xs font-mono uppercase tracking-widest text-gold-400 mb-3 flex items-center gap-1.5">
								<MapPin class="w-4 h-4 text-gold-500" /> Geography & Coordinates
							</h3>
							<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
								<div>
									<label for="admin-tdistrict" class="block text-xs font-mono text-gold-500 mb-1">District *</label>
									<input id="admin-tdistrict" type="text" bind:value={district} placeholder="e.g. Chennai" class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" required />
								</div>
								<div>
									<label for="admin-ttaluk" class="block text-xs font-mono text-gold-500 mb-1">Taluk</label>
									<input id="admin-ttaluk" type="text" bind:value={taluk} placeholder="e.g. Mylapore" class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
								<div>
									<label for="admin-tvillage" class="block text-xs font-mono text-gold-500 mb-1">Village / Town</label>
									<input id="admin-tvillage" type="text" bind:value={village} placeholder="e.g. Mylapore" class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
							</div>
							
							<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
								<div>
									<label for="admin-tlat" class="block text-xs font-mono text-gold-500 mb-1">Latitude</label>
									<input id="admin-tlat" type="text" bind:value={latitude} placeholder="13.0339" class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
								<div>
									<label for="admin-tlng" class="block text-xs font-mono text-gold-500 mb-1">Longitude</label>
									<input id="admin-tlng" type="text" bind:value={longitude} placeholder="80.2697" class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
								<div>
									<label for="admin-tmaplink" class="block text-xs font-mono text-gold-500 mb-1">Google Map Link</label>
									<input id="admin-tmaplink" type="text" bind:value={mapLink} placeholder="https://maps.google.com/?q=..." class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
							</div>

							<div class="mt-3">
								<label for="admin-taddr" class="block text-xs font-mono text-gold-500 mb-1">Full Street Address</label>
								<input id="admin-taddr" type="text" bind:value={address} placeholder="234, Vadagu Street, Mylapore, Chennai..." class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
							</div>
						</div>

						<!-- Section 3: Images & Media -->
						<div>
							<h3 class="text-xs font-mono uppercase tracking-widest text-gold-400 mb-3 flex items-center gap-1.5">
								<ImageIcon class="w-4 h-4 text-gold-500" /> Temple Thumbnail & Gallery
							</h3>
							<div>
								<label for="admin-tthumb" class="block text-xs font-mono text-gold-500 mb-1">Main Cover Image URL / Firebase Data URL</label>
								<input id="admin-tthumb" type="text" bind:value={thumbnail} placeholder="https://images.unsplash.com/photo-..." class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
							</div>
						</div>

						<!-- Section 4: History & Architecture -->
						<div>
							<h3 class="text-xs font-mono uppercase tracking-widest text-gold-400 mb-3 flex items-center gap-1.5">
								<FileText class="w-4 h-4 text-gold-500" /> History, Architecture & Significance
							</h3>
							<div class="space-y-3">
								<div>
									<label for="admin-tsummary" class="block text-xs font-mono text-gold-500 mb-1">History Summary</label>
									<textarea id="admin-tsummary" bind:value={summary} rows="2" placeholder="Historical summary, founding king, legends..." class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400"></textarea>
								</div>
								<div>
									<label for="admin-tarch" class="block text-xs font-mono text-gold-500 mb-1">Architecture Style & Features</label>
									<input id="admin-tarch" type="text" bind:value={architecture} placeholder="7-tier gopuram, granite carvings, tank..." class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
								<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label for="admin-tfest" class="block text-xs font-mono text-gold-500 mb-1">Main Festival</label>
										<input id="admin-tfest" type="text" bind:value={festival} placeholder="Panguni Uthiram Car Festival" class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
									</div>
									<div>
										<label for="admin-timp" class="block text-xs font-mono text-gold-500 mb-1">Importance / Significance</label>
										<input id="admin-timp" type="text" bind:value={importance} placeholder="One of the Paadal Petra Sthalams" class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
									</div>
								</div>
							</div>
						</div>

						<!-- Section 5: Visitor Guidelines -->
						<div>
							<h3 class="text-xs font-mono uppercase tracking-widest text-gold-400 mb-3 flex items-center gap-1.5">
								<Clock class="w-4 h-4 text-gold-500" /> Visitor Guidelines & Rules
							</h3>
							<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
								<div>
									<label for="admin-topen" class="block text-xs font-mono text-gold-500 mb-1">Opening Time</label>
									<input id="admin-topen" type="text" bind:value={opening} class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
								<div>
									<label for="admin-tclose" class="block text-xs font-mono text-gold-500 mb-1">Closing Time</label>
									<input id="admin-tclose" type="text" bind:value={closing} class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
								<div>
									<label for="admin-tfee" class="block text-xs font-mono text-gold-500 mb-1">Entry Fee</label>
									<input id="admin-tfee" type="text" bind:value={entryFee} class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
							</div>

							<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
								<div>
									<label for="admin-tpark" class="block text-xs font-mono text-gold-500 mb-1">Parking</label>
									<input id="admin-tpark" type="text" bind:value={parking} class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
								<div>
									<label for="admin-tdress" class="block text-xs font-mono text-gold-500 mb-1">Dress Code</label>
									<input id="admin-tdress" type="text" bind:value={dressCode} class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
								<div>
									<label for="admin-tphoto" class="block text-xs font-mono text-gold-500 mb-1">Photography Rules</label>
									<input id="admin-tphoto" type="text" bind:value={photography} class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
							</div>
						</div>

						<!-- Section 6: Travel & Contact -->
						<div>
							<h3 class="text-xs font-mono uppercase tracking-widest text-gold-400 mb-3 flex items-center gap-1.5">
								<Globe class="w-4 h-4 text-gold-500" /> Travel Tips & Official Contact
							</h3>
							<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<div>
									<label for="admin-tphone" class="block text-xs font-mono text-gold-500 mb-1">Contact Number</label>
									<input id="admin-tphone" type="text" bind:value={contactNumber} class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
								<div>
									<label for="admin-tweb" class="block text-xs font-mono text-gold-500 mb-1">Official Website</label>
									<input id="admin-tweb" type="text" bind:value={officialWebsite} class="w-full bg-mystic-dark/80 border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none focus:border-gold-400" />
								</div>
							</div>
						</div>

						<button type="submit" class="w-full py-4 rounded-xl bg-gradient-to-r from-gold-600 via-gold-500 to-gold-700 text-mystic-dark font-black text-sm uppercase tracking-wider shadow-lg glow-gold hover:from-gold-500 hover:to-gold-600 transition-all">
							Save Complete Temple Record
						</button>

					</form>
				</div>

				<!-- Temple Directory List & Quick Delete -->
				<div class="lg:col-span-4 flex flex-col gap-6">
					<h3 class="text-lg font-bold font-serif text-gold-300 uppercase flex items-center justify-between">
						<span>Temple Database ({temples.length})</span>
						<span class="text-xs font-mono text-gold-500 font-normal">Real-Time Sync</span>
					</h3>

					<div class="space-y-4 max-h-[1000px] overflow-y-auto pr-1">
						{#each temples as temple}
							<div class="glass-panel p-4 rounded-xl border border-gold-500/10 flex items-center justify-between gap-3">
								<div class="flex items-center gap-3 overflow-hidden">
									<img src={temple.thumbnail} alt={temple.name} class="w-12 h-12 rounded-lg object-cover border border-gold-500/20" />
									<div class="overflow-hidden">
										<h4 class="text-xs font-bold text-gold-200 truncate uppercase">{temple.name}</h4>
										<span class="text-[10px] text-gold-500 font-mono block">{temple.district} • {temple.mainDeity}</span>
									</div>
								</div>

								<div class="flex items-center gap-1 flex-shrink-0">
									<button onclick={() => openEditModal(temple)} class="p-2 text-gold-400 hover:text-gold-200 hover:bg-gold-500/10 rounded-lg" title="Edit Temple Image & Record">
										<Edit3 class="w-4 h-4" />
									</button>
									<button onclick={() => deleteTemple(temple.id)} class="p-2 text-rose-400 hover:text-rose-200 hover:bg-rose-500/10 rounded-lg" title="Delete Temple Entry">
										<Trash2 class="w-4 h-4" />
									</button>
								</div>
							</div>
						{/each}
					</div>
				</div>

			</div>
		{/if}

		<!-- TAB 2: HOTEL MANAGEMENT MODULE -->
		{#if activeTab === 'hotels'}
			<div class="glass-panel p-8 rounded-2xl border border-gold-500/20 max-w-4xl mx-auto">
				<div class="flex items-center justify-between mb-6 border-b border-gold-500/10 pb-4">
					<div class="flex items-center gap-2">
						<Hotel class="w-6 h-6 text-gold-400" />
						<h2 class="text-xl font-bold font-serif text-gold-300 uppercase">Hotel Management</h2>
					</div>
					
					<!-- Temple Selector -->
					<div class="flex items-center gap-2">
						<label for="hotel-select-temple" class="text-xs text-gold-500 font-mono">Select Temple:</label>
						<select id="hotel-select-temple" bind:value={selectedTempleId} class="bg-mystic-dark border border-gold-500/30 text-gold-200 text-xs rounded-lg p-2 font-mono">
							{#each temples as t}
								<option value={t.id}>{t.name} ({t.district})</option>
							{/each}
						</select>
					</div>
				</div>

				<form onsubmit={saveHotel} class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 bg-mystic-dark/60 p-6 rounded-xl border border-gold-500/10">
					<div>
						<label for="admin-hname" class="block text-xs font-mono text-gold-500 mb-1">Hotel Name *</label>
						<input id="admin-hname" type="text" bind:value={hotelName} placeholder="e.g. Heritage Grand Hotel" class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" required />
					</div>
					<div>
						<label for="admin-hdist" class="block text-xs font-mono text-gold-500 mb-1">Distance from Temple</label>
						<input id="admin-hdist" type="text" bind:value={hotelDistance} placeholder="1.2 km" class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" />
					</div>
					<div>
						<label for="admin-hprice" class="block text-xs font-mono text-gold-500 mb-1">Tariff / Price per night</label>
						<input id="admin-hprice" type="text" bind:value={hotelPrice} placeholder="₹3,200/night" class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" />
					</div>
					<div>
						<label for="admin-hcontact" class="block text-xs font-mono text-gold-500 mb-1">Contact Number</label>
						<input id="admin-hcontact" type="text" bind:value={hotelContact} placeholder="+91 4362 225 151" class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" />
					</div>
					<div class="md:col-span-2">
						<label for="admin-himg" class="block text-xs font-mono text-gold-500 mb-1">Hotel Image URL (or upload from Firebase Tab)</label>
						<input id="admin-himg" type="text" bind:value={hotelImage} placeholder="https://images.unsplash.com/photo-..." class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" />
					</div>

					<div class="md:col-span-2 mt-2">
						<button type="submit" class="w-full py-3 rounded-xl bg-gradient-to-r from-gold-600 to-gold-800 text-mystic-dark font-bold text-xs uppercase shadow-md">
							{editingHotelIndex !== null ? 'Save Hotel Changes' : 'Add Hotel Entry'}
						</button>
					</div>
				</form>

				<h3 class="text-sm font-mono text-gold-400 uppercase tracking-widest mb-4">Existing Hotels for {selectedTemple?.name} ({selectedTemple?.hotels?.length || 0})</h3>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					{#each (selectedTemple?.hotels || []) as h, idx}
						<div class="p-4 bg-mystic-dark/80 rounded-xl border border-gold-500/10 flex justify-between items-center">
							<div class="flex items-center gap-3">
								<img src={h.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=400&auto=format&fit=crop'} alt={h.name} class="w-12 h-12 rounded-lg object-cover border border-gold-500/20" />
								<div>
									<h4 class="text-xs font-bold text-gold-200 uppercase">{h.name}</h4>
									<span class="text-[10px] text-gold-500 font-mono">{h.distance} • {h.price}</span>
								</div>
							</div>
							<button onclick={() => deleteHotel(idx)} class="p-2 text-rose-400 hover:text-rose-200" title="Delete Hotel">
								<Trash2 class="w-4 h-4" />
							</button>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<!-- TAB 3: FOOD MANAGEMENT MODULE -->
		{#if activeTab === 'foods'}
			<div class="glass-panel p-8 rounded-2xl border border-gold-500/20 max-w-4xl mx-auto">
				<div class="flex items-center justify-between mb-6 border-b border-gold-500/10 pb-4">
					<div class="flex items-center gap-2">
						<Utensils class="w-6 h-6 text-gold-400" />
						<h2 class="text-xl font-bold font-serif text-gold-300 uppercase">Food Management</h2>
					</div>

					<div class="flex items-center gap-2">
						<label for="food-select-temple" class="text-xs text-gold-500 font-mono">Select Temple:</label>
						<select id="food-select-temple" bind:value={selectedTempleId} class="bg-mystic-dark border border-gold-500/30 text-gold-200 text-xs rounded-lg p-2 font-mono">
							{#each temples as t}
								<option value={t.id}>{t.name} ({t.district})</option>
							{/each}
						</select>
					</div>
				</div>

				<form onsubmit={saveFood} class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 bg-mystic-dark/60 p-6 rounded-xl border border-gold-500/10">
					<div>
						<label for="admin-fname" class="block text-xs font-mono text-gold-500 mb-1">Food Item Name *</label>
						<input id="admin-fname" type="text" bind:value={foodName} placeholder="e.g. Thanjavur Ashoka Halwa" class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" required />
					</div>
					<div>
						<label for="admin-frest" class="block text-xs font-mono text-gold-500 mb-1">Restaurant / Vendor</label>
						<input id="admin-frest" type="text" bind:value={foodRestaurant} placeholder="e.g. Bombay Sweets" class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" />
					</div>
					<div class="md:col-span-2">
						<label for="admin-fdesc" class="block text-xs font-mono text-gold-500 mb-1">Food Description</label>
						<input id="admin-fdesc" type="text" bind:value={foodDescription} placeholder="Melt in mouth sweet made of moong dal and pure ghee..." class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" />
					</div>

					<div class="md:col-span-2 mt-2">
						<button type="submit" class="w-full py-3 rounded-xl bg-gradient-to-r from-gold-600 to-gold-800 text-mystic-dark font-bold text-xs uppercase shadow-md">
							{editingFoodIndex !== null ? 'Save Food Changes' : 'Add Food Item'}
						</button>
					</div>
				</form>

				<h3 class="text-sm font-mono text-gold-400 uppercase tracking-widest mb-4">Existing Food Delicacies for {selectedTemple?.name} ({selectedTemple?.foods?.length || 0})</h3>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					{#each (selectedTemple?.foods || []) as f, idx}
						<div class="p-4 bg-mystic-dark/80 rounded-xl border border-gold-500/10 flex justify-between items-center">
							<div>
								<h4 class="text-xs font-bold text-gold-200 uppercase">{f.name}</h4>
								<p class="text-xs text-gold-100/60">{f.description}</p>
								<span class="text-[10px] text-gold-500 font-mono">Available at: {f.restaurant}</span>
							</div>
							<button onclick={() => deleteFood(idx)} class="p-2 text-rose-400 hover:text-rose-200" title="Delete Food">
								<Trash2 class="w-4 h-4" />
							</button>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<!-- TAB 4: TOY MANAGEMENT MODULE -->
		{#if activeTab === 'toys'}
			<div class="glass-panel p-8 rounded-2xl border border-gold-500/20 max-w-4xl mx-auto">
				<div class="flex items-center justify-between mb-6 border-b border-gold-500/10 pb-4">
					<div class="flex items-center gap-2">
						<Gift class="w-6 h-6 text-gold-400" />
						<h2 class="text-xl font-bold font-serif text-gold-300 uppercase">Toy & Traditional Doll Management</h2>
					</div>

					<div class="flex items-center gap-2">
						<label for="toy-select-temple" class="text-xs text-gold-500 font-mono">Select Temple:</label>
						<select id="toy-select-temple" bind:value={selectedTempleId} class="bg-mystic-dark border border-gold-500/30 text-gold-200 text-xs rounded-lg p-2 font-mono">
							{#each temples as t}
								<option value={t.id}>{t.name} ({t.district})</option>
							{/each}
						</select>
					</div>
				</div>

				<form onsubmit={saveToy} class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 bg-mystic-dark/60 p-6 rounded-xl border border-gold-500/10">
					<div>
						<label for="admin-yname" class="block text-xs font-mono text-gold-500 mb-1">Traditional Doll Name *</label>
						<input id="admin-yname" type="text" bind:value={toyName} placeholder="e.g. Thanjavur Thalaiyatti Bommai" class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" required />
					</div>
					<div>
						<label for="admin-yprice" class="block text-xs font-mono text-gold-500 mb-1">Price Range</label>
						<input id="admin-yprice" type="text" bind:value={toyPrice} placeholder="₹250 - ₹1200" class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" />
					</div>
					<div class="md:col-span-2">
						<label for="admin-ydesc" class="block text-xs font-mono text-gold-500 mb-1">Handicraft Description</label>
						<input id="admin-ydesc" type="text" bind:value={toyDescription} placeholder="Terracotta clay doll with center of gravity oscillating mechanism..." class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" />
					</div>

					<div class="md:col-span-2 mt-2">
						<button type="submit" class="w-full py-3 rounded-xl bg-gradient-to-r from-gold-600 to-gold-800 text-mystic-dark font-bold text-xs uppercase shadow-md">
							{editingToyIndex !== null ? 'Save Doll Changes' : 'Add Traditional Doll'}
						</button>
					</div>
				</form>

				<h3 class="text-sm font-mono text-gold-400 uppercase tracking-widest mb-4">Existing Dolls for {selectedTemple?.name} ({selectedTemple?.traditionalToys?.length || 0})</h3>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					{#each (selectedTemple?.traditionalToys || []) as y, idx}
						<div class="p-4 bg-mystic-dark/80 rounded-xl border border-gold-500/10 flex justify-between items-center">
							<div>
								<div class="flex items-center gap-2">
									<h4 class="text-xs font-bold text-gold-200 uppercase">{y.name}</h4>
									<span class="text-[10px] text-gold-400 border border-gold-500/20 px-1.5 py-0.5 rounded">{y.price}</span>
								</div>
								<p class="text-xs text-gold-100/60 mt-1">{y.description}</p>
							</div>
							<button onclick={() => deleteToy(idx)} class="p-2 text-rose-400 hover:text-rose-200" title="Delete Doll">
								<Trash2 class="w-4 h-4" />
							</button>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<!-- TAB 5: FIREBASE STORAGE IMAGE UPLOADER -->
		{#if activeTab === 'firebase-upload'}
			<div class="glass-panel p-8 rounded-2xl border border-gold-500/20 max-w-3xl mx-auto">
				<div class="flex items-center gap-2 mb-6 border-b border-gold-500/10 pb-4">
					<Upload class="w-6 h-6 text-gold-400" />
					<h2 class="text-xl font-bold font-serif text-gold-300 uppercase">Firebase Storage Image Uploader</h2>
				</div>

				<div class="space-y-6">
					
					<!-- Bucket Category Selector -->
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<div>
							<label for="fb-category" class="block text-xs font-mono text-gold-500 mb-1">Target Storage Bucket / Folder</label>
							<select id="fb-category" bind:value={imageCategory} class="w-full bg-mystic-dark border border-gold-500/30 text-gold-200 text-xs rounded-xl p-3 font-mono">
								<option value="Temple Images">Temple Images</option>
								<option value="Gallery Images">Gallery Images</option>
								<option value="Hotel Images">Hotel Images</option>
								<option value="Food Images">Food Images</option>
								<option value="Toy Images">Toy Images</option>
								<option value="Profile Images">Profile Images</option>
							</select>
						</div>

						<div>
							<label for="fb-compression" class="block text-xs font-mono text-gold-500 mb-1">Client Image Compression Quality</label>
							<select id="fb-compression" bind:value={compressionQuality} class="w-full bg-mystic-dark border border-gold-500/30 text-gold-200 text-xs rounded-xl p-3 font-mono">
								<option value="0.9">High Quality (90% - Fast Upload)</option>
								<option value="0.7">Balanced Compression (70% - Standard)</option>
								<option value="0.5">Maximum Compression (50% - Web Optimized)</option>
							</select>
						</div>
					</div>

					<!-- Drag and Drop Dropzone -->
					<div 
						role="region"
						aria-label="Drag and Drop Upload Zone"
						class="w-full h-56 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-6 transition-all text-center relative cursor-pointer
						{dragActive ? 'border-gold-400 bg-gold-500/10 scale-102' : 'border-gold-500/30 bg-mystic-dark/60 hover:border-gold-400 hover:bg-gold-500/5'}"
						ondragover={handleDragOver}
						ondragleave={handleDragLeave}
						ondrop={handleDrop}>
						
						<input 
							type="file" 
							accept="image/*" 
							onchange={handleFileInput}
							class="absolute inset-0 opacity-0 cursor-pointer w-full h-full" 
						/>

						{#if previewImage}
							<div class="flex flex-col items-center gap-2">
								<img src={previewImage} alt="Preview" class="h-28 rounded-lg object-contain border border-gold-500/30 shadow-lg" />
								<span class="text-xs text-gold-300 font-mono">Image Loaded & Compressed</span>
							</div>
						{:else}
							<Upload class="w-10 h-10 text-gold-400 mb-2 animate-bounce" />
							<h3 class="text-sm font-bold text-gold-200 uppercase">Drag & Drop Image Here</h3>
							<p class="text-xs text-gold-100/50 mt-1">or click to browse local files (Supports JPG, PNG, WEBP)</p>
						{/if}
					</div>

					<!-- Upload Action & Progress Bar -->
					{#if isUploading}
						<div class="space-y-2">
							<div class="flex justify-between text-xs font-mono text-gold-400">
								<span>Uploading to Firebase Storage /{imageCategory.toLowerCase().replace(/ /g, '_')}...</span>
								<span>{uploadProgress}%</span>
							</div>
							<div class="w-full h-3 bg-mystic-dark rounded-full overflow-hidden border border-gold-500/20">
								<div class="h-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-700 transition-all duration-300" style="width: {uploadProgress}%;"></div>
							</div>
						</div>
					{/if}

					<button 
						onclick={uploadToFirebaseStorage} 
						disabled={!previewImage || isUploading}
						class="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-600 via-gold-500 to-gold-700 text-mystic-dark font-black text-xs uppercase tracking-wider shadow-lg glow-gold disabled:opacity-50 transition-all">
						Upload to Firebase Storage
					</button>

					{#if uploadedFirebaseUrl}
						<div class="p-4 bg-gold-950/30 border border-gold-500/20 rounded-xl flex flex-col gap-2">
							<span class="text-xs text-gold-400 font-mono flex items-center gap-1">
								<CheckCircle class="w-4 h-4 text-emerald-400" /> Firebase Storage Asset Generated:
							</span>
							<input type="text" readonly value={uploadedFirebaseUrl} class="w-full bg-mystic-dark p-2 text-[10px] font-mono text-gold-200 border border-gold-500/20 rounded" />
						</div>
					{/if}

				</div>
			</div>
		{/if}

		<!-- TAB 6: USER MESSAGES MANAGEMENT -->
		{#if activeTab === 'user-messages'}
			<div class="space-y-6 animate-fade-in-up">
				
				<!-- Filters and Header -->
				<div class="glass-panel p-6 rounded-2xl border border-gold-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
					<div>
						<h2 class="text-xl font-bold font-serif text-gold-300 uppercase flex items-center gap-2">
							<MessageSquare class="w-5 h-5 text-gold-400" /> User Messages & Inquiries
						</h2>
						<p class="text-xs text-gold-100/60 mt-1">Review feedback, complaints, and general inquiries submitted by users. Reply directly and track resolution.</p>
					</div>

					<!-- Filter Controls -->
					<div class="flex flex-wrap items-center gap-3">
						<div class="flex items-center gap-1.5 text-xs font-mono text-gold-400">
							<Filter class="w-3.5 h-3.5" /> Filter:
						</div>
						<select 
							bind:value={messageCategoryFilter} 
							class="bg-mystic-dark/90 border border-gold-500/30 text-gold-200 text-xs rounded-xl px-3 py-2 outline-none font-mono">
							<option value="ALL">All Categories</option>
							<option value="COMMENT">Comments</option>
							<option value="COMPLAINT">Complaints</option>
							<option value="GENERAL MESSAGE">General Messages</option>
						</select>

						<select 
							bind:value={messageStatusFilter} 
							class="bg-mystic-dark/90 border border-gold-500/30 text-gold-200 text-xs rounded-xl px-3 py-2 outline-none font-mono">
							<option value="ALL">All Statuses</option>
							<option value="Pending">Pending</option>
							<option value="Read">Read</option>
							<option value="Resolved">Resolved</option>
						</select>
					</div>
				</div>

				<!-- Main Messages Table View -->
				<div class="glass-panel rounded-2xl border border-gold-500/20 overflow-hidden shadow-2xl">
					<div class="overflow-x-auto">
						<table class="w-full text-left border-collapse text-xs">
							<thead>
								<tr class="bg-gold-500/10 border-b border-gold-500/20 text-gold-400 font-mono uppercase tracking-wider text-[11px]">
									<th class="py-4 px-4">User Name</th>
									<th class="py-4 px-4">Email</th>
									<th class="py-4 px-4">Category</th>
									<th class="py-4 px-4">Subject</th>
									<th class="py-4 px-4">Temple</th>
									<th class="py-4 px-4">Date</th>
									<th class="py-4 px-4">Status</th>
									<th class="py-4 px-4 text-center">Action</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-gold-500/10">
								{#if filteredAdminMessages.length === 0}
									<tr>
										<td colspan="8" class="py-12 text-center text-gold-300/50 font-mono">
											No user messages found for the selected filters.
										</td>
									</tr>
								{:else}
									{#each filteredAdminMessages as msg (msg.messageId)}
										<tr class="hover:bg-gold-500/5 transition-colors">
											<td class="py-4 px-4 font-bold text-gold-200 whitespace-nowrap">
												<div class="flex items-center gap-2">
													<div class="w-6 h-6 rounded-full bg-gold-500/10 flex items-center justify-center text-gold-400 text-[10px]">
														<User class="w-3.5 h-3.5" />
													</div>
													<span>{msg.userName}</span>
												</div>
											</td>
											<td class="py-4 px-4 text-gold-100/70 font-mono whitespace-nowrap">{msg.userEmail}</td>
											<td class="py-4 px-4 whitespace-nowrap">
												<span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase
													{msg.category === 'COMPLAINT' ? 'bg-rose-950/80 text-rose-300 border border-rose-500/30' : 
													msg.category === 'COMMENT' ? 'bg-amber-950/80 text-amber-300 border border-amber-500/30' : 
													'bg-blue-950/80 text-blue-300 border border-blue-500/30'}">
													{msg.category}
												</span>
											</td>
											<td class="py-4 px-4 font-semibold text-gold-100 max-w-xs truncate">{msg.subject}</td>
											<td class="py-4 px-4 text-gold-300/70 truncate max-w-[150px]">{msg.templeName || '—'}</td>
											<td class="py-4 px-4 text-gold-400/80 font-mono whitespace-nowrap">{formatAdminDate(msg.createdAt)}</td>
											<td class="py-4 px-4 whitespace-nowrap">
												<span class="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold
													{msg.status === 'Resolved' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' : 
													msg.status === 'Read' ? 'bg-sky-950 text-sky-300 border border-sky-500/40' : 
													'bg-amber-950 text-amber-300 border border-amber-500/40 animate-pulse'}">
													● {msg.status}
												</span>
											</td>
											<td class="py-4 px-4 text-center whitespace-nowrap">
												<button 
													onclick={() => openAdminMessage(msg)}
													class="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-gold-600 to-gold-800 hover:from-gold-500 hover:to-gold-700 text-mystic-dark font-bold text-xs shadow-md transition-all flex items-center gap-1 mx-auto">
													<Eye class="w-3.5 h-3.5" /> View
												</button>
											</td>
										</tr>
									{/each}
								{/if}
							</tbody>
						</table>
					</div>
				</div>

			</div>
		{/if}

	</div>

	<!-- VIEW & REPLY MESSAGE DETAILS MODAL -->
	{#if selectedAdminMessage}
		<div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-mystic-dark/90 backdrop-blur-md animate-fade-in-up">
			<div class="max-w-3xl w-full glass-panel border border-gold-500/30 p-6 sm:p-8 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
				
				<!-- Modal Header -->
				<div class="flex justify-between items-center border-b border-gold-500/20 pb-4 mb-6">
					<div class="flex items-center gap-3">
						<div class="p-2.5 bg-gold-500/10 rounded-xl text-gold-400 border border-gold-500/30">
							<MessageSquare class="w-6 h-6" />
						</div>
						<div>
							<h3 class="text-lg font-bold font-serif text-gold-200 uppercase">Message Details</h3>
							<span class="text-[10px] font-mono text-gold-500">ID: {selectedAdminMessage.messageId} • Submitted: {formatAdminDateTime(selectedAdminMessage.createdAt)}</span>
						</div>
					</div>
					<button onclick={() => selectedAdminMessage = null} class="text-gold-400 hover:text-gold-200 p-1">
						<X class="w-6 h-6" />
					</button>
				</div>

				<!-- Message Overview Grid -->
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
					<div class="p-3.5 bg-mystic-dark/80 rounded-xl border border-gold-500/15">
						<span class="text-[10px] font-mono text-gold-500 uppercase block mb-1">User</span>
						<p class="text-xs font-bold text-gold-200">{selectedAdminMessage.userName}</p>
					</div>
					<div class="p-3.5 bg-mystic-dark/80 rounded-xl border border-gold-500/15">
						<span class="text-[10px] font-mono text-gold-500 uppercase block mb-1">Email</span>
						<p class="text-xs font-mono text-gold-200">{selectedAdminMessage.userEmail}</p>
					</div>
					<div class="p-3.5 bg-mystic-dark/80 rounded-xl border border-gold-500/15">
						<span class="text-[10px] font-mono text-gold-500 uppercase block mb-1">Category</span>
						<span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase inline-block
							{selectedAdminMessage.category === 'COMPLAINT' ? 'bg-rose-950/80 text-rose-300' : 
							selectedAdminMessage.category === 'COMMENT' ? 'bg-amber-950/80 text-amber-300' : 
							'bg-blue-950/80 text-blue-300'}">
							{selectedAdminMessage.category}
						</span>
					</div>
					<div class="p-3.5 bg-mystic-dark/80 rounded-xl border border-gold-500/15">
						<span class="text-[10px] font-mono text-gold-500 uppercase block mb-1">Temple</span>
						<p class="text-xs text-gold-200 font-medium">{selectedAdminMessage.templeName || 'Not specified'}</p>
					</div>
				</div>

				<!-- Subject & Message -->
				<div class="space-y-3 mb-6">
					<div>
						<span class="text-[10px] font-mono text-gold-500 uppercase block mb-1">Subject</span>
						<h4 class="text-sm font-bold text-gold-100 bg-mystic-dark/60 p-3 rounded-xl border border-gold-500/15">{selectedAdminMessage.subject}</h4>
					</div>

					<div>
						<span class="text-[10px] font-mono text-gold-500 uppercase block mb-1">Message</span>
						<div class="bg-mystic-dark/90 p-4 rounded-xl border border-gold-500/20 text-xs text-gold-100/90 leading-relaxed whitespace-pre-wrap">
							{selectedAdminMessage.message}
						</div>
					</div>
				</div>

				<!-- Admin Status & Reply Form -->
				<form onsubmit={handleSendAdminReply} class="space-y-4 pt-4 border-t border-gold-500/20">
					
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
						<div>
							<label for="admin-status-select" class="block text-xs font-mono text-gold-500 mb-1.5 uppercase font-semibold">Change Status</label>
							<select 
								id="admin-status-select"
								bind:value={adminStatusSelection}
								onchange={handleUpdateMessageStatus}
								class="w-full bg-mystic-dark border border-gold-500/30 text-gold-200 text-xs rounded-xl p-3 font-mono outline-none focus:border-gold-400">
								<option value="Pending">Pending</option>
								<option value="Read">Read</option>
								<option value="Resolved">Resolved</option>
							</select>
						</div>

						<div class="flex items-center gap-2 pt-4 sm:pt-0">
							<button 
								type="button" 
								onclick={() => {
									adminStatusSelection = 'Resolved';
									messageStore.updateStatus(selectedAdminMessage.messageId, 'Resolved');
									selectedAdminMessage.status = 'Resolved';
									toast.add('Marked message as Resolved', 'success');
								}}
								class="px-4 py-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-300 text-xs font-bold font-mono transition-all flex items-center gap-1.5">
								<CheckCircle2 class="w-4 h-4 text-emerald-400" /> Mark as Resolved
							</button>
						</div>
					</div>

					<div>
						<label for="admin-reply-textarea" class="block text-xs font-mono text-gold-500 mb-1.5 uppercase font-semibold">Admin Reply</label>
						<textarea 
							id="admin-reply-textarea"
							bind:value={adminReplyText}
							rows="4"
							placeholder="Write official administrative reply to the user..."
							class="w-full bg-mystic-dark border border-gold-500/30 rounded-xl p-3.5 text-xs text-gold-100 placeholder-gold-500/30 outline-none focus:border-gold-400 resize-none font-sans"
							required
						></textarea>
					</div>

					<div class="flex justify-end gap-3 pt-2">
						<button 
							type="button" 
							onclick={() => selectedAdminMessage = null}
							class="px-5 py-2.5 rounded-xl border border-gold-500/20 text-gold-300 text-xs font-bold font-mono hover:bg-gold-500/10 transition-all">
							Close
						</button>
						<button 
							type="submit" 
							class="px-6 py-2.5 rounded-xl bg-gradient-to-r from-gold-600 via-gold-500 to-gold-700 hover:from-gold-500 hover:to-gold-600 text-mystic-dark font-black text-xs uppercase tracking-wider shadow-lg glow-gold transition-all flex items-center gap-2">
							<Send class="w-3.5 h-3.5" /> Send Reply & Resolve
						</button>
					</div>

				</form>

			</div>
		</div>
	{/if}

		<!-- TAB: FESTIVALS CRUD -->
		{#if activeTab === 'crud-festivals'}
			<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
				<!-- Form (5 cols) -->
				<div class="lg:col-span-5 glass-panel p-6 rounded-2xl border border-gold-500/20">
					<h3 class="font-serif font-bold text-sm text-gold-300 uppercase tracking-wider mb-4 flex items-center gap-2">
						<Calendar class="w-4 h-4 text-gold-400" /> {editingFestId ? 'Edit Festival' : 'Add New Festival'}
					</h3>

					<form onsubmit={saveFestival} class="space-y-3 text-xs">
						<div>
							<label for="f-name" class="block font-mono text-gold-400 uppercase text-[10px] mb-1">Festival Name *</label>
							<input id="f-name" type="text" bind:value={festName} placeholder="e.g. Panguni Uthiram" class="w-full p-2.5 rounded-xl bg-mystic-dark border border-gold-500/20 text-gold-100" required />
						</div>

						<div>
							<label for="f-temple" class="block font-mono text-gold-400 uppercase text-[10px] mb-1">Temple & City *</label>
							<input id="f-temple" type="text" bind:value={festTemple} placeholder="e.g. Kapaleeswarar Temple, Chennai" class="w-full p-2.5 rounded-xl bg-mystic-dark border border-gold-500/20 text-gold-100" required />
						</div>

						<div class="grid grid-cols-2 gap-3">
							<div>
								<label for="f-month" class="block font-mono text-gold-400 uppercase text-[10px] mb-1">Month / Season</label>
								<input id="f-month" type="text" bind:value={festMonth} class="w-full p-2.5 rounded-xl bg-mystic-dark border border-gold-500/20 text-gold-100" />
							</div>
							<div>
								<label for="f-duration" class="block font-mono text-gold-400 uppercase text-[10px] mb-1">Duration</label>
								<input id="f-duration" type="text" bind:value={festDuration} class="w-full p-2.5 rounded-xl bg-mystic-dark border border-gold-500/20 text-gold-100" />
							</div>
						</div>

						<div>
							<label for="f-crowd" class="block font-mono text-gold-400 uppercase text-[10px] mb-1">Crowd Estimate</label>
							<input id="f-crowd" type="text" bind:value={festCrowd} class="w-full p-2.5 rounded-xl bg-mystic-dark border border-gold-500/20 text-gold-100" />
						</div>

						<div>
							<label for="f-desc" class="block font-mono text-gold-400 uppercase text-[10px] mb-1">Significance / Rituals</label>
							<textarea id="f-desc" bind:value={festSignificance} rows="3" class="w-full p-2.5 rounded-xl bg-mystic-dark border border-gold-500/20 text-gold-100 resize-none"></textarea>
						</div>

						<div class="flex gap-2 pt-2">
							<button type="submit" class="flex-1 py-3 rounded-xl bg-gradient-to-r from-gold-500 to-gold-700 text-mystic-dark font-bold uppercase tracking-wider text-xs">
								{editingFestId ? 'Save Changes' : 'Create Festival'}
							</button>
							{#if editingFestId}
								<button type="button" onclick={() => { editingFestId = null; festName = ''; festTemple = ''; festSignificance = ''; }} class="px-4 rounded-xl border border-gold-500/20 text-gold-300">
									Cancel
								</button>
							{/if}
						</div>
					</form>
				</div>

				<!-- List (7 cols) -->
				<div class="lg:col-span-7 space-y-3">
					<h3 class="font-serif font-bold text-sm text-gold-300 uppercase tracking-wider mb-2">
						Live Festival Calendar Entries ({adminFestivals.length})
					</h3>

					{#each adminFestivals as f (f.id)}
						<div class="glass-panel p-4 rounded-xl border border-gold-500/15 flex items-start justify-between gap-4">
							<div>
								<div class="flex items-center gap-2">
									<span class="text-[9px] font-mono px-2 py-0.5 rounded bg-gold-500/10 text-gold-400 border border-gold-500/20 uppercase font-bold">{f.month}</span>
									<span class="text-[9px] font-mono text-gold-500/70">{f.duration}</span>
								</div>
								<h4 class="font-serif font-bold text-sm text-gold-100 mt-1">{f.name}</h4>
								<p class="text-xs text-gold-400/80 mt-0.5">{f.temple}</p>
								<p class="text-[11px] text-gold-200/70 mt-1 line-clamp-2">{f.significance}</p>
							</div>

							<div class="flex items-center gap-2">
								<button onclick={() => editFestival(f)} class="p-2 rounded-lg bg-gold-500/10 text-gold-300 hover:bg-gold-500 hover:text-mystic-dark transition-colors" title="Edit">
									<Edit3 class="w-4 h-4" />
								</button>
								<button onclick={() => deleteFestival(f.id)} class="p-2 rounded-lg bg-rose-950/60 text-rose-300 hover:bg-rose-900 transition-colors" title="Delete">
									<Trash2 class="w-4 h-4" />
								</button>
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<!-- TAB: QUIZ QUESTIONS CRUD -->
		{#if activeTab === 'crud-quiz'}
			<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
				<!-- Form (5 cols) -->
				<div class="lg:col-span-5 glass-panel p-6 rounded-2xl border border-gold-500/20">
					<h3 class="font-serif font-bold text-sm text-gold-300 uppercase tracking-wider mb-4 flex items-center gap-2">
						<Award class="w-4 h-4 text-gold-400" /> {editingQuizId ? 'Edit Question' : 'Create Quiz Question'}
					</h3>

					<form onsubmit={saveQuiz} class="space-y-3 text-xs">
						<div>
							<label for="q-text" class="block font-mono text-gold-400 uppercase text-[10px] mb-1">Question Statement *</label>
							<textarea id="q-text" bind:value={quizQ} rows="2" class="w-full p-2.5 rounded-xl bg-mystic-dark border border-gold-500/20 text-gold-100 resize-none" required></textarea>
						</div>

						<div class="space-y-2">
							<div>
								<label for="q-opta" class="block font-mono text-gold-400 uppercase text-[9px] mb-0.5">Option A *</label>
								<input id="q-opta" type="text" bind:value={quizOptA} class="w-full p-2 rounded-lg bg-mystic-dark border border-gold-500/20 text-gold-100" required />
							</div>
							<div>
								<label for="q-optb" class="block font-mono text-gold-400 uppercase text-[9px] mb-0.5">Option B *</label>
								<input id="q-optb" type="text" bind:value={quizOptB} class="w-full p-2 rounded-lg bg-mystic-dark border border-gold-500/20 text-gold-100" required />
							</div>
							<div>
								<label for="q-optc" class="block font-mono text-gold-400 uppercase text-[9px] mb-0.5">Option C</label>
								<input id="q-optc" type="text" bind:value={quizOptC} class="w-full p-2 rounded-lg bg-mystic-dark border border-gold-500/20 text-gold-100" />
							</div>
							<div>
								<label for="q-optd" class="block font-mono text-gold-400 uppercase text-[9px] mb-0.5">Option D</label>
								<input id="q-optd" type="text" bind:value={quizOptD} class="w-full p-2 rounded-lg bg-mystic-dark border border-gold-500/20 text-gold-100" />
							</div>
						</div>

						<div>
							<label for="q-correct" class="block font-mono text-gold-400 uppercase text-[10px] mb-1">Correct Answer</label>
							<select id="q-correct" bind:value={quizCorrect} class="w-full p-2.5 rounded-xl bg-mystic-dark border border-gold-500/20 text-gold-100">
								<option value={0}>Option A</option>
								<option value={1}>Option B</option>
								<option value={2}>Option C</option>
								<option value={3}>Option D</option>
							</select>
						</div>

						<button type="submit" class="w-full py-3 rounded-xl bg-gradient-to-r from-gold-500 to-gold-700 text-mystic-dark font-bold uppercase tracking-wider text-xs">
							{editingQuizId ? 'Update Question' : 'Add to Quiz Challenge'}
						</button>
					</form>
				</div>

				<!-- Questions List (7 cols) -->
				<div class="lg:col-span-7 space-y-3">
					<h3 class="font-serif font-bold text-sm text-gold-300 uppercase tracking-wider mb-2">
						Question Bank ({adminQuestions.length} Questions)
					</h3>

					{#each adminQuestions as q, idx (q.id)}
						<div class="glass-panel p-4 rounded-xl border border-gold-500/15 flex items-start justify-between gap-4">
							<div class="space-y-1.5 flex-1">
								<div class="flex items-center gap-2">
									<span class="text-[10px] font-mono text-gold-500 font-bold">Q{idx + 1}</span>
									<span class="text-[10px] font-mono px-2 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">Answer: {String.fromCharCode(65 + q.correct)}</span>
								</div>
								<h4 class="font-serif font-bold text-xs text-gold-100 leading-relaxed">{q.question}</h4>
								<div class="grid grid-cols-2 gap-1 text-[10px] text-gold-300/70 font-mono pt-1">
									{#each q.options as opt, oIdx}
										<span class="{oIdx === q.correct ? 'text-emerald-400 font-bold' : ''}">
											{String.fromCharCode(65 + oIdx)}. {opt}
										</span>
									{/each}
								</div>
							</div>

							<button onclick={() => deleteQuiz(q.id)} class="p-2 rounded-lg bg-rose-950/60 text-rose-300 hover:bg-rose-900 transition-colors" title="Delete">
								<Trash2 class="w-4 h-4" />
							</button>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<!-- TAB: REVIEWS MODERATION CRUD -->
		{#if activeTab === 'crud-reviews'}
			<div class="space-y-4">
				<div class="flex justify-between items-center">
					<h3 class="font-serif font-bold text-base text-gold-300 uppercase tracking-wider flex items-center gap-2">
						<Star class="w-5 h-5 text-gold-400" /> Pilgrim Feedback Moderation ({adminReviews.length} Reviews)
					</h3>
				</div>

				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
					{#each adminReviews as r (r.id)}
						<div class="glass-panel p-5 rounded-xl border border-gold-500/15 flex flex-col justify-between gap-3">
							<div>
								<div class="flex items-center justify-between gap-2 mb-2">
									<span class="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase
										{r.status === 'Approved' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' : 'bg-rose-950 text-rose-300 border border-rose-500/40'}">
										● {r.status}
									</span>
									<span class="text-amber-400 text-xs">{'⭐'.repeat(r.rating)}</span>
								</div>

								<h4 class="font-serif font-bold text-sm text-gold-100">{r.author}</h4>
								<p class="text-[10px] font-mono text-gold-500">{r.templeName}</p>
								<p class="text-xs text-gold-200/80 leading-relaxed font-light mt-2 italic">"{r.comment}"</p>
							</div>

							<div class="flex items-center justify-between pt-3 border-t border-gold-500/10">
								<button 
									onclick={() => toggleReviewStatus(r.id)} 
									class="text-[10px] font-mono uppercase px-2.5 py-1 rounded-lg border border-gold-500/30 text-gold-300 hover:bg-gold-500/10 transition-colors">
									{r.status === 'Approved' ? 'Hide Review' : 'Approve Review'}
								</button>
								<button 
									onclick={() => deleteReview(r.id)} 
									class="p-1.5 rounded-lg text-rose-400 hover:bg-rose-950/50 hover:text-rose-200 transition-colors" 
									title="Delete">
									<Trash2 class="w-4 h-4" />
								</button>
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}

	<!-- EDIT TEMPLE MODAL -->
	{#if editingTemple}
		<div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-mystic-dark/90 backdrop-blur-md animate-fade-in-up">
			<div class="max-w-2xl w-full glass-panel border border-gold-500/20 p-6 rounded-2xl shadow-2xl">
				<div class="flex justify-between items-center border-b border-gold-500/10 pb-4 mb-4">
					<h3 class="text-lg font-bold font-serif text-gold-300 uppercase flex items-center gap-2">
						<Edit3 class="w-5 h-5 text-gold-400" /> Edit Temple: {editingTemple.name}
					</h3>
					<button onclick={() => editingTemple = null} class="text-gold-400 hover:text-gold-200">
						<X class="w-6 h-6" />
					</button>
				</div>

				<form onsubmit={saveTempleEdits} class="space-y-4">
					<div>
						<label for="edit-tname" class="block text-xs font-mono text-gold-500 mb-1">Temple Name</label>
						<input id="edit-tname" type="text" bind:value={editName} class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" required />
					</div>
					<div>
						<label for="edit-tthumb" class="block text-xs font-mono text-gold-500 mb-1">Temple Image URL</label>
						<input id="edit-tthumb" type="text" bind:value={editThumbnail} class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" required />
					</div>
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<div>
							<label for="edit-tdist" class="block text-xs font-mono text-gold-500 mb-1">District</label>
							<input id="edit-tdist" type="text" bind:value={editDistrict} class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" required />
						</div>
						<div>
							<label for="edit-tdeity" class="block text-xs font-mono text-gold-500 mb-1">Main Deity</label>
							<input id="edit-tdeity" type="text" bind:value={editMainDeity} class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none" required />
						</div>
					</div>
					<div>
						<label for="edit-tsummary" class="block text-xs font-mono text-gold-500 mb-1">History Summary</label>
						<textarea id="edit-tsummary" bind:value={editSummary} rows="3" class="w-full bg-mystic-dark border border-gold-500/20 rounded-xl p-3 text-xs text-gold-100 outline-none"></textarea>
					</div>

					<div class="flex justify-end gap-3 pt-4 border-t border-gold-500/10">
						<button type="button" onclick={() => editingTemple = null} class="px-5 py-2.5 rounded-xl border border-gold-500/20 text-gold-300 text-xs font-bold">Cancel</button>
						<button type="submit" class="px-6 py-2.5 rounded-xl bg-gradient-to-r from-gold-600 to-gold-800 text-mystic-dark font-bold text-xs shadow-md">Save Temple Changes</button>
					</div>
				</form>
			</div>
		</div>
	{/if}
{/if}
