export class InputDetector {
	static detect(text) {
		if (!text || text.trim().length === 0) {
			return { type: 'empty', label: '📝 Empty', valid: false };
		}

		const trimmed = text.trim();

		// 1. Check for valid URL
		try {
			const url = new URL(trimmed);
			if (url.protocol === 'http:' || url.protocol === 'https:') {
				return { type: 'url', label: '🔗 URL', valid: true };
			}
		} catch (e) {}

		// 2. Regex checks
		const urlRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}(\/.*)?$/;
		if (urlRegex.test(trimmed)) {
			return { type: 'url', label: '🔗 URL (no protocol)', valid: true };
		}

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (emailRegex.test(trimmed)) {
			return { type: 'email', label: '✉️ Email', valid: true };
		}

		const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/;
		if (phoneRegex.test(trimmed.replace(/\s/g, ''))) {
			return { type: 'phone', label: '📱 Phone', valid: true };
		}

		// 3. Schema & prefix checks
		const lower = trimmed.toLowerCase();
		if (lower.includes('begin:vcard') || lower.includes('fn:') || lower.includes('tel:')) {
			return { type: 'vcard', label: '👤 Contact', valid: true };
		}
		if (trimmed.startsWith('WIFI:')) {
			return { type: 'wifi', label: '📶 WiFi', valid: true };
		}
		if (trimmed.startsWith('geo:')) {
			return { type: 'geo', label: '📍 Location', valid: true };
		}
		if (trimmed.startsWith('sms:')) {
			return { type: 'sms', label: '💬 SMS', valid: true };
		}
		if (trimmed.startsWith('mailto:')) {
			return { type: 'email', label: '✉️ Email', valid: true };
		}

		const urlMatch = trimmed.match(/https?:\/\/[^\s]+/);
		if (urlMatch) {
			try {
				new URL(urlMatch[0]);
				return { type: 'url', label: '🔗 URL found', valid: true };
			} catch (e) {}
		}

		if (trimmed.length > 0) {
			return { type: 'text', label: '📝 Text', valid: true };
		}

		return { type: 'unknown', label: '❓ Unknown', valid: false };
	}
}
