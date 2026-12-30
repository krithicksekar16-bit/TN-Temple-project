class ToastStore {
	toasts = $state([]);

	add(message, type = "success", duration = 3500) {
		const id = Math.random().toString(36).substring(2, 9);
		this.toasts.push({ id, message, type });
		setTimeout(() => {
			this.remove(id);
		}, duration);
	}

	remove(id) {
		this.toasts = this.toasts.filter((t) => t.id !== id);
	}
}

export const toast = new ToastStore();
export default toast;
