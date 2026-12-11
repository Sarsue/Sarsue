# One question. Any document. Any language.

What if your company could ask questions across its documents, regardless of their format or language, and get answers backed by the original source?

That's what we're building with Syntext.

Ask a question in plain language. Syntext searches your company's files, finds the relevant information and shows you where it came from.

It started with PDFs and Word documents. It is growing into something broader: a system for searching and understanding the information companies already have, wherever it lives.

Here's what Syntext can do today, where we're taking it, and how companies can choose where it runs.

## Any document

A company's knowledge doesn't live in one format. It lives in contracts, spreadsheets, emails, meeting recordings, training videos and documents scattered across different systems.

Syntext is being built to bring that information into one searchable place.

- **Documents:** PDFs, scanned pages, Word files and notes. OCR extracts text from scanned documents, including tables.
- **Spreadsheets:** Excel and CSV files. Rows are converted into structured text with their column headers, so a record such as "Employee: Marie; Days left: 14" remains meaningful when retrieved. Citations identify the source sheet.
- **Audio and video:** MP3, M4A, WAV, MP4, MOV and WebM. Syntext transcribes recordings on your own machine and preserves timestamps so answers can point to the relevant moment in the recording.
- **Links:** Paste a YouTube video or web page. Syntext can retrieve the content, transcribe video and retain the original source link.

We tested audio transcription using an MIT lecture on algorithms, running 45 minutes and 38 seconds. Our 2018 laptop, equipped with a 6 GB NVIDIA graphics card, transcribed the recording in 2 minutes and 37 seconds, approximately 17 times faster than real time.

We then asked questions about the lecture and retrieved answers with timestamps pointing back to the recording.

Each format has its own extraction process. Once the content is extracted, it enters the same retrieval, answering and citation pipeline.

Adding a new format should not require rebuilding the search engine.

## Ask the way you talk

There is no query language to learn and no need to dig through folders.

Ask:

- How many vacation days does Marie have left?
- What does error code E4 mean?
- What are our confidentiality obligations under the supplier agreement?
- What did we decide during last month's project meeting?

Syntext searches your documents, retrieves relevant passages and generates an answer from the available evidence.

It also checks its answers.

Each cited claim is compared against the source passage. If a citation points to the wrong page, the system attempts to correct it. If a claim cannot be supported, it is marked as unconfirmed.

And when your documents don't contain the answer, Syntext should say so rather than guess.

The objective is straightforward: useful answers that can be traced back to the information that supports them.

## Search across languages

Companies rarely operate in just one language.

A supplier agreement might be in German. A safety manual might be in Spanish. An employee might ask a question in French.

Traditional keyword search struggles when the question and the source document use different languages.

Syntext is designed for cross-lingual retrieval: finding relevant information even when the question and the document are written in different languages.

It approaches this in several ways:

- **Search by meaning:** Multilingual semantic representations allow a question in one language to retrieve relevant passages written in another.
- **Language-aware word search:** Syntext detects the language of documents and applies language-specific search rules.
- **Answers in your language:** Each person can choose the language they want their answers in.
- **Multilingual interface:** The application currently supports 11 interface languages: English, Chinese, Spanish, French, Portuguese, German, Italian, Dutch, Korean, Vietnamese and Russian.

Our longer-term goal is to support languages spoken by 10 million people or more.

We are measuring progress rather than assuming that multilingual support automatically means good multilingual retrieval.

Using 16 public government documents across 11 languages, our current tests show:

- **Same-language retrieval:** The correct source page was identified in approximately 27 of 34 test cases.
- **Cross-language retrieval:** The correct source page was identified in approximately 10 of 17 test cases.

These are early results, not claims of universal language coverage. Cross-language retrieval remains an active area of development.

Every additional language needs to be tested against real documents and questions before we make claims about its retrieval quality.

## Use it from any device

Syntext runs in a browser. Your team can access it from a laptop, tablet or phone without installing anything on individual devices.

The server installation is available for Mac, Windows and Linux. A guided setup process takes you through your company name, administrator account and AI model configuration.

For server deployments, installation can also be completed with a single command.

We're also working toward a standalone desktop application that can run on one machine without a separate server, followed by integrations with devices that have their own sensors and displays.

The goal is to make the same document intelligence available wherever people need it.

## Hybrid or fully private. You decide.

Every company has different requirements around privacy, infrastructure, performance and cost.

Syntext is designed to give companies control over where their information is processed.

### Hybrid deployment

Your documents, accounts, conversations, search index and transcription stay on your own infrastructure.

Semantic indexing also happens locally.

The cloud AI model receives the user's question and the relevant retrieved passages to generate and verify an answer. It does not receive the entire document collection.

In our current deployment, answering costs approximately $0.90 per 1,000 questions.

This approach keeps document storage, indexing and retrieval under your control while using cloud infrastructure for language generation.

### Fully private deployment

For companies with stricter data residency or confidentiality requirements, Syntext can connect to a locally hosted model.

You can configure it to use model servers such as vLLM, Ollama or LM Studio.

In this configuration, document processing, retrieval and answer generation can remain within your own infrastructure, subject to your deployment and model configuration.

The trade-off is hardware. Running capable language models locally requires sufficient memory and computing resources.

You can start with a hybrid deployment and move toward fully private processing as your infrastructure and requirements evolve.

## Building on modest hardware

Our own installation runs on a 2018 laptop with an NVIDIA GTX 1060 and 6 GB of graphics memory.

We use it for local document processing, transcription and semantic indexing.

The embedding model we currently run locally is Qwen3-Embedding, with 0.6 billion parameters. It produces the same retrieval rankings as the cloud version of the same model on our test passages.

Answer generation is still handled by a cloud model. The model we use requires approximately 13 GB of graphics memory, which exceeds what our current machine can provide.

We have configured Syntext to support locally hosted answer models. Moving our own deployment entirely onto local hardware will require a more capable machine.

This is an intentional engineering trade-off: use modest hardware where it performs well, and use other infrastructure where the workload demands it.

## Open source. Self-hosted. Yours to run.

Syntext is free and open source under the Apache-2.0 licence.

There is no per-seat subscription, no mandatory account with us and no requirement to host your company's documents on our servers.

Your company runs its own installation, manages its users and chooses its AI infrastructure.

Explore the code and run it yourself: [Syntext on GitHub](https://github.com/Sarsue/SynTextAI)

## Need help putting private AI into production?

Open-source software gives companies a starting point. Getting it into production requires more.

Infrastructure, integrations, access controls, document pipelines, model selection, monitoring and ongoing maintenance all matter.

That's where Osas Inc comes in.

We help organizations design, build and deploy practical AI systems around their existing infrastructure and business processes.

Whether it's deploying Syntext, building a private knowledge assistant, integrating AI into internal workflows or developing custom retrieval and automation systems, we work from the problem through to production.

You can run the software yourself or work with us to get it implemented and maintained.

Osas Inc builds private AI systems that work in the real world.

[Visit Osas Inc](https://osas-inc.com) · [Explore Syntext](https://github.com/Sarsue/SynTextAI)
