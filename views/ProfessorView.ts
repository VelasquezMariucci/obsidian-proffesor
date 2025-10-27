import { ItemView, WorkspaceLeaf, Notice, MarkdownView } from "obsidian";

export const VIEW_TYPE = "professor-view"

// Fix TypeScript missing SpeechRecognition types
declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
    }
}
type SpeechRecognition = any;
type SpeechRecognitionEvent = any;
type SpeechRecognitionErrorEvent = any;


export class ProfesorView extends ItemView {
    // Local Variables
    private isRecording = false;
    private recordButton: HTMLButtonElement | null = null;
    private recognition: SpeechRecognition | null = null;

    constructor(leaf: WorkspaceLeaf) {
        super(leaf);
    }

    getViewType(): string {
        return VIEW_TYPE;
    }

    getDisplayText(): string {
        return "Obsidian Professor";
    }

    getIcon(): string {
        return "brain";
    }

    protected async onOpen(): Promise<void> {
        const container = this.containerEl.children[1];
        container.empty();

        this.recordButton = container.createEl("button", { text: "Record" });

        this.recordButton.onclick = () => {
            new Notice("Button Clicked");

            if (!this.isRecording) {
                this.startRecording();
            } else {
                this.stopRecording();
            }
        };
    }

    async onClose() {
        if (this.isRecording) {
            this.stopRecording();
        }
    }

    private startRecording() {
        new Notice("Recording started");

        // Safety flag
        this.isRecording = true;
        if (this.recordButton) {
            this.recordButton.setText("Stop");
        }

        // Get browser speech recognition constructor

        const SpeechRecognition =
            // @ts-ignore (Electron supports webkitSpeechRecognition)
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            new Notice("Speech Recognition not supported in this environment.");
            return;
        }

        // Create recognition instance
        this.recognition = new SpeechRecognition();
        this.recognition.lang = "en-US";
        this.recognition.continuous = true;
        this.recognition.interimResults = false;

        // Handle return text
        this.recognition.onresult = (event: SpeechRecognitionEvent) => {
            const transcript = Array.from(event.results)
                .map((r) => r[0].transcript)
                .join(" ");
            console.log("Transcript:", transcript);

            new Notice(transcript);
        };

        // Handle errors
        this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
            console.error("Speech recognition error:", event.error);
            new Notice("Speech recognition error: " + event.error);
            this.stopRecording();
        };

        // When it stops automatically
        this.recognition.onend = () => {
            if (this.isRecording) {
                // Auto-restart if user hasn’t stopped manually
                this.recognition?.start();
            }
        };

        // Start listening
        this.recognition.start();

    }

    private stopRecording() {
        new Notice("Recording stopped");

        this.isRecording = false;
        if (this.recordButton) this.recordButton.setText("Record");

        if (this.recognition) {
            this.recognition.onend = null;
            this.recognition.stop();
            this.recognition = null;
        }
    }
}
