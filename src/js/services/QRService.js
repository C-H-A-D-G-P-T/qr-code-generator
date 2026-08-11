export class QRService {
	constructor() {
		this.qrCodeStyling = null;
	}

	normalizeText(text, type) {
		let cleanText = text.trim();
		const urlRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}(\/.*)?$/;
		if (urlRegex.test(cleanText)) {
			cleanText = 'https://' + cleanText;
		}

		const urlMatch = cleanText.match(/https?:\/\/[^\s]+/);
		if (urlMatch && type === 'text') {
			try {
				new URL(urlMatch[0]);
				cleanText = urlMatch[0];
			} catch (e) {}
		}
		return cleanText;
	}

	generate(container, cleanText, size, colorDark) {
		container.innerHTML = '';

		// Automatically choose error correction level to keep the QR code clean (not too tight)
		// For longer inputs like deep links, 'L' (Low - 7% error correction) is preferred
		// to keep the pixel density low and scanning easy.
		const ecLevel = cleanText.length > 150 ? 'L' : 'M';

		this.qrCodeStyling = new window.QRCodeStyling({
			width: size,
			height: size,
			type: 'svg',
			data: cleanText,
			margin: 10,
			qrOptions: {
				typeNumber: 0,
				mode: 'Byte',
				errorCorrectionLevel: ecLevel
			},
			dotsOptions: {
				color: colorDark,
				type: 'rounded' // Looks premium and visually less "tight" than standard squares
			},
			backgroundOptions: {
				color: 'transparent',
			},
			cornersSquareOptions: {
				color: colorDark,
				type: 'extra-rounded'
			},
			cornersDotOptions: {
				color: colorDark,
				type: 'dot'
			}
		});

		this.qrCodeStyling.append(container);
		return this.qrCodeStyling;
	}

	async downloadPNG() {
		if (!this.qrCodeStyling) throw new Error('Please generate a QR code first');
		await this.qrCodeStyling.download({ name: 'qr_code', extension: 'png' });
	}

	async downloadSVG() {
		if (!this.qrCodeStyling) throw new Error('Please generate a QR code first');
		await this.qrCodeStyling.download({ name: 'qr_code', extension: 'svg' });
	}
}
