export class Toast {
	constructor(elementId = 'toast') {
		this.element = document.getElementById(elementId);
		this.timeout = null;
	}

	show(message, type = 'info') {
		if (!this.element) return;

		this.element.textContent = message;
		this.element.className = type;

		// Force reflow
		void this.element.offsetWidth;

		this.element.classList.add('show');

		clearTimeout(this.timeout);
		this.timeout = setTimeout(() => {
			this.element.classList.remove('show');
		}, 2500);
	}
}
