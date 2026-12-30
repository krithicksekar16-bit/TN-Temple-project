<script>
	import { 
		Upload, X, Loader2, Camera as CameraIcon, AlertTriangle, 
		ShieldCheck, HelpCircle, MapPin, Map, History, Info, Clock, 
		Camera, Landmark, Navigation, AlertOctagon, Utensils, CloudSun,
		Bus, Car
	} from 'lucide-svelte';

	let { onClose } = $props();

	let fileInput = $state(null);
	let selectedFile = $state(null);
	let previewUrl = $state(null);
	let isLoading = $state(false);
	let scanningPhase = $state('');
	
	let result = $state(null);
	let error = $state(null);

	// Camera State
	let videoElement = $state(null);
	let stream = $state(null);
	let isCameraActive = $state(false);

	// Cleanup
	$effect(() => {
		return () => {
			stopCamera();
		};
	});

	function stopCamera() {
		if (stream) {
			stream.getTracks().forEach(track => track.stop());
			stream = null;
		}
		isCameraActive = false;
	}

	async function startCamera() {
		try {
			stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
			isCameraActive = true;
			// Use setTimeout to ensure video element is mounted before setting srcObject
			setTimeout(() => {
				if (videoElement) {
					videoElement.srcObject = stream;
					videoElement.play();
				}
			}, 100);
		} catch (err) {
			error = 'Camera access was denied. Please allow camera permission or upload an image from your device.';
		}
	}

	function captureImage() {
		if (!videoElement) return;
		const canvas = document.createElement('canvas');
		canvas.width = videoElement.videoWidth;
		canvas.height = videoElement.videoHeight;
		const ctx = canvas.getContext('2d');
		ctx.drawImage(videoElement, 0, 0);
		
		canvas.toBlob((blob) => {
			if (blob) {
				const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" });
				processFileSelection(file);
				stopCamera();
			}
		}, 'image/jpeg', 0.9);
	}

	function processFileSelection(file) {
		error = null;
		
		// 1. Validation
		if (file.size > 10 * 1024 * 1024) {
			error = 'Image size is too large. Please upload an image smaller than 10 MB.';
			return;
		}
		
		const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
		if (!validTypes.includes(file.type)) {
			error = 'Invalid image. Please upload a JPG, JPEG, PNG, or WEBP image.';
			return;
		}

		selectedFile = file;
		previewUrl = URL.createObjectURL(file);
		result = null;
	}

	function handleFileSelect(event) {
		const file = event.target.files[0];
		if (file) {
			processFileSelection(file);
		}
	}

	function handleDrop(event) {
		event.preventDefault();
		const file = event.dataTransfer.files[0];
		if (file) {
			processFileSelection(file);
		}
	}

	function handleDragOver(event) {
		event.preventDefault();
	}

	async function analyzeImage() {
		if (!selectedFile) return;

		isLoading = true;
		error = null;
		result = null;

		scanningPhase = 'Uploading Image...';

		const formData = new FormData();
		formData.append('image', selectedFile);

		try {
			// Simulate scanning phases for UX
			setTimeout(() => { if (isLoading && !result) scanningPhase = 'Checking Image Quality...'; }, 800);
			setTimeout(() => { if (isLoading && !result) scanningPhase = 'Extracting Visual Features...'; }, 1600);
			setTimeout(() => { if (isLoading && !result) scanningPhase = 'Analyzing Temple Structure...'; }, 2400);
			setTimeout(() => { if (isLoading && !result) scanningPhase = 'Verifying Result...'; }, 3200);

			const response = await fetch('/api/identify', {
				method: 'POST',
				body: formData
			});

			const data = await response.json();

			if (response.ok) {
				if (data.status === 'system_not_ready') {
					error = 'The AI model is currently offline or warming up (MODEL_NOT_READY). Please try again later.';
				} else if (data.error) {
					error = data.error;
				} else {
					result = data;
				}
			} else {
				error = data.error || 'Unable to analyze the image right now. Please try again.';
			}
		} catch (err) {
			error = 'Unable to analyze the image right now. Please try again.';
			console.error(err);
		} finally {
			isLoading = false;
		}
	}

	function clearSelection() {
		selectedFile = null;
		previewUrl = null;
		result = null;
		error = null;
		if (fileInput) fileInput.value = '';
		stopCamera();
	}

</script>

<div class="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-mystic-dark/95 backdrop-blur-md overflow-y-auto animate-fade-in-up" role="dialog" aria-modal="true" aria-labelledby="modal-title">
	<div class="max-w-[90vw] xl:max-w-7xl w-full glass-panel border border-gold-500/20 rounded-2xl overflow-hidden my-4 flex flex-col relative shadow-[0_0_50px_rgba(244,185,66,0.15)] bg-[#0A0604]">
		
		<!-- Header -->
		<div class="p-4 sm:p-6 border-b border-gold-500/10 flex justify-between items-center bg-gradient-to-r from-[#0F0705] to-[#1A0F08]">
			<div>
				<h2 id="modal-title" class="text-lg sm:text-2xl font-black font-serif text-gold-400 text-glow-gold uppercase flex items-center gap-2">
					🛕 Tamil Nadu AI Temple Identifier
				</h2>
			</div>
			<button onclick={onClose} aria-label="Close Scanner" class="p-2 sm:p-2.5 rounded-full border border-gold-500/20 text-gold-400 hover:text-gold-200 hover:bg-gold-500/10 transition-colors">
				<X class="w-5 h-5" />
			</button>
		</div>

		<div class="p-4 sm:p-6 flex-grow flex flex-col items-center custom-scrollbar overflow-y-auto max-h-[80vh]">
			
			<!-- Global Error Banner -->
			{#if error}
				<div class="w-full mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 text-sm flex items-start gap-3" role="alert">
					<AlertTriangle class="w-5 h-5 flex-shrink-0 mt-0.5" />
					<div>
						<p class="font-bold mb-1">Analysis Failed</p>
						<p class="text-xs opacity-90 leading-relaxed">{error}</p>
					</div>
				</div>
			{/if}

			{#if isCameraActive}
				<!-- Camera Interface -->
				<div class="w-full max-w-2xl flex flex-col gap-4">
					<div class="w-full aspect-video bg-black rounded-xl overflow-hidden relative border-2 border-gold-500/30">
						<!-- svelte-ignore a11y_media_has_caption -->
						<video bind:this={videoElement} class="w-full h-full object-cover"></video>
						<div class="absolute inset-0 pointer-events-none border-[40px] border-black/30"></div>
						<!-- Viewfinder guides -->
						<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-gold-400/50 rounded-lg pointer-events-none"></div>
					</div>
					<div class="flex gap-4">
						<button onclick={stopCamera} class="flex-1 py-3 rounded-xl bg-mystic-dark border border-gold-500/30 text-gold-300 font-bold uppercase hover:bg-gold-500/10 transition-colors">Cancel</button>
						<button onclick={captureImage} class="flex-1 py-3 rounded-xl bg-gradient-to-r from-gold-600 to-gold-700 text-mystic-dark font-black uppercase shadow-[0_0_20px_rgba(244,185,66,0.2)] hover:scale-[1.02] transition-transform">Capture Image</button>
					</div>
				</div>

			{:else if !selectedFile}
				<!-- Upload Interface -->
				<div class="w-full max-w-2xl flex flex-col gap-6">
					<p class="text-center text-gold-200/80 font-mono text-sm">Upload or capture a temple image</p>
					
					<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div 
							role="button" tabindex="0"
							class="h-48 border-2 border-dashed border-gold-500/30 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer hover:border-gold-500/60 hover:bg-gold-500/5 transition-all bg-[#0F0705]/50"
							ondrop={handleDrop} ondragover={handleDragOver} onclick={() => fileInput.click()} onkeydown={(e) => e.key === 'Enter' && fileInput.click()}
						>
							<Upload class="w-8 h-8 text-gold-400 mb-3" />
							<span class="font-bold text-gold-200 uppercase tracking-wider text-sm mb-1">Drag & Drop Image</span>
							<span class="text-xs text-gold-500/60 uppercase">Browse Files</span>
							<input type="file" accept="image/jpeg, image/png, image/webp" class="hidden" bind:this={fileInput} onchange={handleFileSelect} />
						</div>

						<button onclick={startCamera} class="h-48 border-2 border-solid border-gold-500/20 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer hover:border-gold-500/50 hover:bg-gold-500/10 transition-all bg-[#0F0705]">
							<CameraIcon class="w-8 h-8 text-gold-400 mb-3" />
							<span class="font-bold text-gold-200 uppercase tracking-wider text-sm">Capture Image</span>
						</button>
					</div>
					<p class="text-center text-[10px] text-gold-500/50 uppercase tracking-widest mt-2">JPG, PNG, WEBP • Max 10MB</p>
				</div>

			{:else}
				<!-- Scan / Result Interface -->
				<div class="w-full flex flex-col xl:flex-row gap-6 xl:gap-8">
					
					<!-- Left Sidebar: Preview & Actions -->
					<div class="xl:w-[400px] flex-shrink-0 flex flex-col gap-4">
						<div class="w-full aspect-[4/3] rounded-2xl overflow-hidden border-2 border-gold-500/20 shadow-2xl relative bg-mystic-dark">
							<img src={previewUrl} alt="Preview" class="w-full h-full object-cover" />
							{#if isLoading}
								<div class="absolute inset-0 bg-mystic-dark/80 backdrop-blur-sm flex flex-col items-center justify-center z-20">
									<Loader2 class="w-16 h-16 text-gold-400 animate-spin mb-4" />
									<div class="text-gold-400 font-mono text-xs text-center px-4 animate-pulse">{scanningPhase}</div>
								</div>
								<div class="absolute top-0 left-0 w-full h-1 bg-gold-400 shadow-[0_0_20px_#F4B942] animate-scan z-10"></div>
							{/if}
						</div>

						<div class="flex flex-col gap-3">
							{#if !result && !isLoading}
								<button 
									onclick={analyzeImage} 
									class="w-full py-4 rounded-xl bg-gradient-to-r from-gold-600 to-gold-700 text-mystic-dark font-black text-lg uppercase tracking-wider shadow-[0_0_20px_rgba(244,185,66,0.3)] hover:scale-[1.02] transition-transform">
									Identify Temple
								</button>
							{/if}
							
							<button 
								onclick={clearSelection} 
								disabled={isLoading}
								class="w-full py-3 rounded-xl bg-transparent border border-gold-500/30 text-gold-300 font-bold text-sm uppercase hover:bg-gold-500/10 transition-colors disabled:opacity-50">
								Choose Different Image
							</button>
						</div>
					</div>

					<!-- Right Side: Rich Result Panel -->
					<div class="flex-grow">
						{#if result}
							{#if result.status === 'unknown'}
								<!-- Low Confidence / Unknown -->
								<div class="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 sm:p-12 border border-red-500/20 rounded-2xl bg-red-950/10 animate-fade-in-up">
									<div class="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
										<AlertTriangle class="w-10 h-10 text-red-400" />
									</div>
									<h3 class="text-2xl font-serif text-red-400 mb-3 uppercase">Temple Not Identified</h3>
									<p class="text-gold-200/70 text-sm max-w-md mb-6 leading-relaxed">
										We could not confidently identify this temple. Please try a clearer image from another angle.
									</p>
								</div>
							{:else}
								<!-- Premium Rich Result Dashboard (High & Medium) -->
								<div class="flex flex-col gap-6 animate-fade-in-up">
									
									<!-- Overview Banner -->
									<div class="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#1A0F08] to-[#0A0604] border border-gold-500/20 relative overflow-hidden shadow-2xl">
										<div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
											<div>
												<div class="flex flex-wrap items-center gap-2 mb-3">
													{#if result.status === 'identified'}
														<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-900/30 border border-green-500/40 text-green-400 text-[10px] font-mono uppercase tracking-widest font-bold">
															<ShieldCheck class="w-3 h-3" /> Temple Identified
														</span>
													{:else}
														<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-900/30 border border-yellow-500/40 text-yellow-400 text-[10px] font-mono uppercase tracking-widest font-bold">
															<HelpCircle class="w-3 h-3" /> Possible Match
														</span>
													{/if}
													<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mystic-dark/80 border border-gold-500/20 text-gold-300 text-[10px] font-mono uppercase tracking-widest">
														ID: {result.templeId}
													</span>
												</div>
												<h3 class="text-3xl md:text-5xl font-black font-serif text-gold-200 uppercase leading-[1.1] text-glow-gold drop-shadow-lg mb-2">{result.templeName}</h3>
												<div class="flex items-center gap-2 text-gold-500/80 font-mono text-xs uppercase tracking-wider">
													<MapPin class="w-3.5 h-3.5 text-gold-400" /> {result.templeDetails.district}, {result.templeDetails.state}
												</div>
											</div>

											<!-- Confidence Score -->
											<div class="flex-shrink-0 bg-[#0F0705]/80 p-4 rounded-2xl border border-gold-500/10 flex flex-col items-center justify-center min-w-[120px] shadow-inner">
												<span class="text-3xl font-bold text-gold-400">{Math.round(result.confidence * 100)}%</span>
												<span class="text-[9px] font-mono uppercase text-gold-500/60 tracking-widest mt-1">Confidence</span>
											</div>
										</div>
									</div>

									{#if result.status === 'possible_match'}
										<div class="p-4 rounded-xl bg-yellow-950/20 border border-yellow-500/30 text-yellow-500 text-xs font-mono uppercase tracking-widest text-center">
											Please verify the result below.
										</div>
									{/if}

									<!-- Two Column Layout for Details -->
									<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
										
										<!-- Column 1: History & Weather -->
										<div class="space-y-6">
											<div class="bg-[#150B07] border border-gold-500/15 rounded-2xl p-5 sm:p-6">
												<h4 class="text-sm font-mono uppercase tracking-widest text-gold-400 mb-4 flex items-center gap-2">
													<Landmark class="w-4 h-4" /> History & Deity
												</h4>
												<div class="space-y-4">
													<div>
														<span class="text-[10px] font-bold text-gold-500 uppercase block mb-1">Main Deity (God)</span>
														<p class="text-xs text-gold-200 font-bold leading-relaxed">{result.templeDetails.mainDeity}</p>
													</div>
													<div class="pt-4 border-t border-gold-500/10">
														<span class="text-[10px] font-bold text-gold-500 uppercase block mb-1">Architecture</span>
														<p class="text-xs text-gold-200/70 leading-relaxed">{result.templeDetails.history.architecture}</p>
													</div>
													<div class="pt-4 border-t border-gold-500/10">
														<span class="text-[10px] font-bold text-gold-500 uppercase block mb-1">Summary</span>
														<p class="text-xs text-gold-200/70 leading-relaxed">{result.templeDetails.history.summary}</p>
													</div>
												</div>
											</div>

											<!-- Weather Card -->
											{#if result.templeDetails.weather}
											<div class="bg-[#0A0604] border border-gold-500/15 rounded-2xl p-5 sm:p-6">
												<h4 class="text-sm font-mono uppercase tracking-widest text-gold-400 mb-4 flex items-center gap-2">
													<CloudSun class="w-4 h-4" /> Weather & Best Time to Visit
												</h4>
												<ul class="space-y-3">
													<li class="flex items-start gap-3">
														<div class="w-full">
															<span class="text-[10px] uppercase text-gold-500 block">Climate Condition</span>
															<span class="text-xs text-gold-200">{result.templeDetails.weather.currentCondition}</span>
														</div>
													</li>
													<li class="flex items-start gap-3 pt-2 border-t border-gold-500/5">
														<div class="w-full">
															<span class="text-[10px] uppercase text-gold-500 block">Best Visiting Hours</span>
															<span class="text-xs text-gold-200">{result.templeDetails.weather.bestTime}</span>
														</div>
													</li>
													<li class="flex items-start gap-3 pt-2 border-t border-gold-500/5">
														<div class="w-full">
															<span class="text-[10px] uppercase text-gold-500 block">Best Months</span>
															<span class="text-xs text-gold-200 font-bold text-gold-400">{result.templeDetails.weather.bestMonths}</span>
														</div>
													</li>
												</ul>
											</div>
											{/if}

											<div class="bg-[#0A0604] border border-gold-500/15 rounded-2xl p-5 sm:p-6">
												<h4 class="text-sm font-mono uppercase tracking-widest text-gold-400 mb-4 flex items-center gap-2">
													<Info class="w-4 h-4" /> Visitor Guidelines
												</h4>
												<ul class="space-y-3">
													<li class="flex items-start gap-3">
														<Clock class="w-4 h-4 text-gold-500/70 mt-0.5" />
														<div>
															<span class="text-[10px] uppercase text-gold-500 block">Timings</span>
															<span class="text-xs text-gold-200 font-medium">{result.templeDetails.timings.opening} - {result.templeDetails.timings.closing}</span>
														</div>
													</li>
													<li class="flex items-start gap-3 pt-2 border-t border-gold-500/5">
														<ShieldCheck class="w-4 h-4 text-gold-500/70 mt-0.5" />
														<div>
															<span class="text-[10px] uppercase text-gold-500 block">Dress Code</span>
															<span class="text-xs text-gold-200 font-medium">{result.templeDetails.timings.dressCode}</span>
														</div>
													</li>
												</ul>
											</div>
										</div>

										<!-- Column 2: Location, Travel & Food -->
										<div class="space-y-6">
											<div class="bg-gradient-to-br from-mystic-dark to-[#0F0705] border border-gold-500/20 rounded-2xl p-5 sm:p-6 shadow-lg">
												<h4 class="text-sm font-mono uppercase tracking-widest text-gold-400 mb-4 flex items-center gap-2">
													<Map class="w-4 h-4" /> Location & Navigation
												</h4>
												
												<a 
													href={result.templeDetails.mapLink} 
													target="_blank"
													class="w-full py-4 rounded-xl bg-gradient-to-r from-blue-900/40 to-blue-800/20 border border-blue-500/30 text-blue-300 font-bold text-xs uppercase hover:bg-blue-900/60 hover:border-blue-400 transition-all flex items-center justify-center gap-2 shadow-inner mb-4">
													<Navigation class="w-4 h-4" /> Open in Google Maps
												</a>

												<div class="space-y-2">
													<div class="flex justify-between items-center py-2 border-b border-gold-500/10">
														<span class="text-xs text-gold-500">District</span>
														<span class="text-xs font-bold text-gold-200 text-right">{result.templeDetails.district}</span>
													</div>
													<div class="flex justify-between items-center py-2 border-b border-gold-500/10">
														<span class="text-xs text-gold-500">Dynasty</span>
														<span class="text-xs font-bold text-gold-200 text-right">{result.templeDetails.history.dynasty}</span>
													</div>
												</div>

												{#if result.templeDetails.travelInfo}
													<div class="mt-4 pt-4 border-t border-gold-500/10 space-y-3">
														<span class="text-[10px] font-bold text-gold-500 uppercase block">Travel Directions</span>
														{#if result.templeDetails.travelInfo.bus}
															<div class="flex items-start gap-2 text-xs text-gold-200/70">
																<Bus class="w-4 h-4 text-gold-400 flex-shrink-0 mt-0.5" />
																<p><strong>By Bus:</strong> {result.templeDetails.travelInfo.bus}</p>
															</div>
														{/if}
														{#if result.templeDetails.travelInfo.car}
															<div class="flex items-start gap-2 text-xs text-gold-200/70">
																<Car class="w-4 h-4 text-gold-400 flex-shrink-0 mt-0.5" />
																<p><strong>By Car:</strong> {result.templeDetails.travelInfo.car}</p>
															</div>
														{/if}
													</div>
												{/if}
											</div>

											{#if result.templeDetails.safetyMeasures && result.templeDetails.safetyMeasures.length > 0}
											<div class="bg-red-950/20 border border-red-500/15 rounded-2xl p-5 sm:p-6 shadow-sm">
												<h4 class="text-sm font-mono uppercase tracking-widest text-red-400 mb-4 flex items-center gap-2">
													<AlertOctagon class="w-4 h-4" /> Safety & Precautions
												</h4>
												<ul class="space-y-2">
													{#each result.templeDetails.safetyMeasures as measure}
														<li class="flex items-start gap-2 text-xs text-red-200/80 leading-relaxed">
															<span class="text-red-500 font-bold">•</span> {measure}
														</li>
													{/each}
												</ul>
											</div>
											{/if}

											{#if result.templeDetails.food && result.templeDetails.food.length > 0}
											<div class="bg-orange-950/20 border border-orange-500/15 rounded-2xl p-5 sm:p-6 shadow-sm">
												<h4 class="text-sm font-mono uppercase tracking-widest text-orange-400 mb-4 flex items-center gap-2">
													<Utensils class="w-4 h-4" /> Famous Local Food
												</h4>
												<ul class="space-y-2">
													{#each result.templeDetails.food as foodItem}
														<li class="flex items-start gap-2 text-xs text-orange-200/80 leading-relaxed">
															<span class="text-orange-500 font-bold">•</span> {foodItem}
														</li>
													{/each}
												</ul>
											</div>
											{/if}
										</div>
									</div>

								</div>
							{/if}
						{:else if !isLoading}
							<div class="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 border border-dashed border-gold-500/20 rounded-2xl">
								<Landmark class="w-16 h-16 text-gold-500/20 mb-4" />
								<p class="text-gold-500/60 font-mono text-sm">Upload an image and hit Scan Temple to see the rich results here.</p>
							</div>
						{/if}
					</div>

				</div>
			{/if}

		</div>
	</div>
</div>

<style>
	@keyframes scan {
		0% { top: 0; opacity: 0; }
		10% { opacity: 1; }
		90% { opacity: 1; }
		100% { top: 100%; opacity: 0; }
	}
	.animate-scan { animation: scan 2s linear infinite; }
	
	.custom-scrollbar::-webkit-scrollbar { width: 6px; }
	.custom-scrollbar::-webkit-scrollbar-track { background: rgba(15, 7, 5, 0.5); border-radius: 10px; }
	.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(244, 185, 66, 0.2); border-radius: 10px; }
	.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(244, 185, 66, 0.4); }
</style>
