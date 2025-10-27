import { Plugin } from 'obsidian'
import { ProfesorView, VIEW_TYPE } from './views/ProfessorView';


export default class ObsidianProffesorPlugin extends Plugin {
	statusBarTextElement: HTMLSpanElement;

	async onload() {
		// Init message
		console.log("Obsidian Professor Init");

		this.registerView(VIEW_TYPE, (leaf) => new ProfesorView(leaf));

		this.addCommand(
			{
				id: "open-my-plugin-view",
				name: "Open My Plugin View",
				callback: () => this.activateView(),
			});

		this.addRibbonIcon("brain", "Open Professor View", () => {
			this.activateView();
		});

		this.statusBarTextElement = this.addStatusBarItem().createEl('span')
		this.statusBarTextElement.textContent = "hello world";

		this.app.workspace.on('active-leaf-change', async () => {
			const file = this.app.workspace.getActiveFile();
			if (file) {
				const content = await this.app.vault.read(file);
				console.log(content);
				this.updateLineCount(content);
			}
		});

		this.app.workspace.on('editor-change', editor => {
			const content = editor.getDoc().getValue();
			this.updateLineCount(content);
		});
	}

	async activateView() {
		const { workspace } = this.app;

		let leaf = workspace.getRightLeaf(false);
		if (!leaf) {
			// If no right leaf exists, create one
			leaf = workspace.getRightLeaf(true);
		}

		await leaf.setViewState({
			type: VIEW_TYPE,
			active: true,
		});

		workspace.revealLeaf(leaf);
	}

	private updateLineCount(fileContent?: string) {
		const count = fileContent ? fileContent.split(/\r\n|\r|\n/).length : 0;
		const linesWords = count === 1 ? "line" : "lines";
		this.statusBarTextElement.textContent = `${count} ${linesWords}`;
	}
}