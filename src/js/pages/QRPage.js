import { Toast } from '../components/Toast.js';
import { InputDetector } from '../services/InputDetector.js';
import { QRService } from '../services/QRService.js';

export class QRPage {
	constructor() {
		// Services & Components
		this.toast = new Toast();
		this.qrService = new QRService();
		this.debounceTimer = null;

		// Locators
		this.textInput = document.getElementById('textInput');
		this.detectedType = document.getElementById('detectedType');
		this.charCount = document.getElementById('charCount');
		this.colorDark = document.getElementById('colorDark');
		this.sizeInput = document.getElementById('size');
		this.generateBtn = document.getElementById('generateBtn');
		this.qrContainer = document.getElementById('qrcode');
		this.downloadPngBtn = document.querySelector('.btn-download.png');
		this.downloadSvgBtn = document.querySelector('.btn-download.svg');
	}

	init() {
		this.bindEvents();
		this.updateInputHint();
		this.generateQR();
	}

	bindEvents() {
		this.textInput.addEventListener('input', () => this.autoGenerate());
		this.colorDark.addEventListener('input', () => this.generateQR());
		this.sizeInput.addEventListener('change', () => this.generateQR());
		this.generateBtn.addEventListener('click', () => this.generateQR());
		this.downloadPngBtn.addEventListener('click', () => this.downloadPNG());
		this.downloadSvgBtn.addEventListener('click', () => this.downloadSVG());

		// Keyboard shortcuts (Ctrl+Enter / Meta+Enter)
		this.textInput.addEventListener('keydown', (e) => {
			if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
				e.preventDefault();
				this.generateQR();
			}
		});

		// Instant update on paste
		this.textInput.addEventListener('paste', () => {
			setTimeout(() => this.updateInputHint(), 10);
		});
	}

	updateInputHint() {
		const text = this.textInput.value;
		const detected = InputDetector.detect(text);

		this.charCount.textContent = `${text.length} characters`;

		if (detected.valid) {
			this.detectedType.textContent = detected.label;
			this.detectedType.className = 'detected-type active';
			this.textInput.classList.remove('error');
			this.generateBtn.disabled = false;
		} else {
			this.detectedType.textContent = '⚠️ Invalid input';
			this.detectedType.className = 'detected-type';
			this.detectedType.style.color = 'rgba(255, 69, 58, 0.7)';
			this.textInput.classList.add('error');
			this.generateBtn.disabled = true;
		}
	}

	generateQR() {
		const text = this.textInput.value;
		const detected = InputDetector.detect(text);

		if (!detected.valid || !text.trim()) {
			this.toast.show('⚠️ Please enter valid text or URL', 'error');
			return;
		}

		const size = parseInt(this.sizeInput.value) || 390;
		const color = this.colorDark.value;
		const cleanText = this.qrService.normalizeText(text, detected.type);

		// Transition fade out
		this.qrContainer.style.opacity = '0';

		setTimeout(() => {
			try {
				this.qrService.generate(this.qrContainer, cleanText, size, color);
				setTimeout(() => {
					this.qrContainer.style.opacity = '1';
				}, 50);
				this.toast.show(`✅ QR generated as ${detected.label}`, 'success');
			} catch (error) {
				this.toast.show('❌ Error generating QR code', 'error');
				this.qrContainer.innerHTML = `<span class="placeholder-text">Error generating QR</span>`;
			}
		}, 200);
	}

	async downloadPNG() {
		try {
			await this.qrService.downloadPNG();
			this.toast.show('✅ PNG downloaded', 'success');
		} catch (error) {
			this.toast.show(error.message, 'error');
		}
	}

	async downloadSVG() {
		try {
			await this.qrService.downloadSVG();
			this.toast.show('✅ SVG downloaded', 'success');
		} catch (error) {
			this.toast.show(error.message, 'error');
		}
	}

	autoGenerate() {
		clearTimeout(this.debounceTimer);
		this.updateInputHint();
		this.debounceTimer = setTimeout(() => {
			this.generateQR();
		}, 500);
	}
}
