import { type App, Modal, Setting } from 'obsidian';

/** `n` and `word`, made plural unless `n` is 1: "1 highlight", "3 highlights". */
export const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

/** The message of a caught error, for a notice. */
export function errorText(err: unknown): string {
	return err instanceof Error ? err.message : String(err);
}

/** Shows a Cancel / confirm dialog and resolves to true when confirmed. */
export function confirm(app: App, options: { title: string; message: string; confirmText: string; warning?: boolean }): Promise<boolean> {
	return new Promise((resolve) => {
		let confirmed = false;
		const modal = new Modal(app);
		modal.titleEl.setText(options.title);
		modal.contentEl.createEl('p', { text: options.message });
		new Setting(modal.contentEl)
			.addButton((b) => b.setButtonText('Cancel').onClick(() => modal.close()))
			.addButton((b) => {
				b.setButtonText(options.confirmText).onClick(() => {
					confirmed = true;
					modal.close();
				});
				if (options.warning) b.setDestructive().setCta();
				else b.setCta();
			});
		modal.onClose = () => resolve(confirmed);
		modal.open();
	});
}
