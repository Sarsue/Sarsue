# Multilingual document search, self-hosted.

Syntext does three things.

1. **It searches across languages.** Ask in one language and find the answer in a document written in another.
2. **It reads what companies actually keep.** PDFs, scans, Word files, spreadsheets, recordings, YouTube videos and web pages, in one searchable place.
3. **It runs on your infrastructure.** Your company controls the installation, the users and the AI model.

Every answer shows the page, the sheet or the minute it came from.

It took two and a half years and four versions to get here. This is how we got here, what works today, and what comes next.

## How we got here

Syntext has been four products in two and a half years. Each one failed at something and left something that works.

**2024: explain a document.** We charged from the first month, before we knew who it was for. What stayed: answers built from the page, with the page cited.

**2025: a study tool.** Quizzes, flashcards, lessons from YouTube. We added video twice and took it out twice. What stayed: we learned to transcribe. This month video came back for good, a 45-minute lecture in under 3 minutes on a 2018 laptop.

**2026: a knowledge tool for teams.** Workspaces, roles and invitations, sold against Guru, Glean and Notion AI from a cloud server we paid for monthly. By late November it had no customers. What stayed: everything a company install needs.

**December 2026: the version that fits.** We stopped asking who would pay for a hosted app, and asked what companies can't easily get elsewhere: search across languages and formats, on hardware they control. We removed the checkout, the Google sign-in and the cloud server. syntextai.com now runs on a laptop in my home. Then we rebuilt the product as separate parts, each with one job: reading, language, search, answering and operations.

Every pivot was a measurement. The product is what survived them.

## 1. Search across languages

Companies rarely work in one language. A supplier contract is in German, the safety manual is in Spanish, and the question comes in French. Keyword search can't connect them.

**Today:**

- **Search by meaning.** Each passage becomes a numerical fingerprint of what it means, so a question in one language can match a passage in another.
- **Search by words.** Syntext detects each document's language and indexes it with that language's rules.
- **Exact matches.** Part numbers, error codes and article numbers get their own search, because they have to match exactly.
- **Answers in your language.** Each person picks the language their answers come back in.
- **An app in 11 languages.** English, Chinese, Spanish, French, Portuguese, German, Italian, Dutch, Korean, Vietnamese and Russian.

**How well it works.** We test on 16 public government documents in 11 languages. Each of the 51 questions names the page that holds its answer, and an answer counts only if it cites that page. We ask every question three times and report the average, because AI answers vary from run to run.

- When the question and the document share a language, Syntext cites the right page about **27 times out of 34**.
- When they don't, it's about **10 times out of 17**.

That second number is our weakest, and it's where the work is.

**Next:** our goal is every language spoken by 10 million people or more. Each one gets tested on real documents before we call it supported.

## 2. Bring every format into one place

A company's knowledge isn't all in PDFs. It's in spreadsheets, meeting recordings, training videos and web pages.

**Today:**

- **Documents:** PDFs, scanned pages, Word files and notes. Scans are read with OCR, tables included.
- **Spreadsheets:** Excel and CSV. Each row becomes a sentence with its column headers, so "Employee: Marie; Days left: 14" still makes sense on its own. A citation names the sheet.
- **Audio and video:** MP3, M4A, WAV, MP4, MOV and WebM, transcribed on your own machine. A citation gives the minute, and the recording plays from there.
- **Links:** paste a YouTube video and Syntext transcribes it. Paste a web page and it keeps the text with a link to the source.

We tested it on an MIT algorithms lecture, 45 minutes and 38 seconds long. Our laptop's 6 GB graphics card transcribed it in 2 minutes 37 seconds, about 17 times faster than real time. Answers about the lecture cited the minute.

Each format has its own reader. After reading, everything goes through the same search, answering and citation steps. A new format is a new reader. Nothing else changes.

Syntext answers from evidence, not memory. It reads the passages it finds and writes from those alone. It then checks each claim against the page it cites. It corrects a wrong page and marks any claim it can't support. If your documents don't cover the question, it says so.

## 3. Run it yourself

Syntext is free and open source under the Apache-2.0 license. There's no account with us and no per-seat price, and your documents never sit on our servers.

**Today:**

- **Install:** download it for Mac, Windows or Linux and double-click it, or run one command on a server. A setup page asks for your company name, your account and an AI model.
- **Use:** anyone on the team opens it in a browser, on a laptop, tablet or phone.

You choose where the AI runs:

- **Hybrid.** Documents, accounts, chats, search, transcription and the meaning fingerprints stay on your server. Only answering goes to a cloud model. For each question, it sees the question and the few passages that answer it, never the whole collection. On our install that costs about 90 cents per 1,000 questions.
- **Fully private.** Point Syntext at your own model server, such as vLLM, Ollama or LM Studio, and nothing leaves your network. The cost is hardware: capable answering models need a lot of graphics memory. Check the rest of your setup too, so no other service sends data out.

Switching is a settings change. Start hybrid, and move to fully private when your hardware or your clients require it.

syntextai.com runs hybrid, in production, on that 2018 laptop. Syntext already supports local answering models. Our own install isn't fully local yet because of our hardware. The laptop makes its own meaning fingerprints with Qwen3-Embedding, a 0.6-billion-parameter model that ranks our test passages exactly as the cloud copy of the same model does. The model we answer with needs about 13 GB of graphics memory, and our card has 6. Answering moves home when we have a card with 16 GB.

**Next:** a desktop app that runs on one machine with no server at all. You don't need it to use Syntext today.

## Run it, or have it run for you

Download Syntext for Mac, Windows or Linux at [syntextai.com](https://syntextai.com), double-click it, and set it up in your browser.

Putting it into production takes more than the code: infrastructure, access control, connections to your systems, model choice, monitoring and upkeep. That's what Osas Inc does. I've made the expensive mistakes on my own product: charging before knowing the customer, and paying for infrastructure nobody used. Clients don't have to pay for them again. We deploy Syntext, build private knowledge assistants, and connect AI to the systems a company already runs. We take it from the problem through to production.

[Visit Osas Inc](https://osas-inc.com)
