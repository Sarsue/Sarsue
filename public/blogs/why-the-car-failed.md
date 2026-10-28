# Why Did the Car Fail? How I'd Build the AI That Answers It

A dashboard light comes on. The car goes to a dealer. A technician plugs in a scanner, reads a fault code, and replaces a part.

Two weeks later, the same car is back with the same code.

The technician fixed the symptom. Nobody found the cause.

Now multiply that by a few hundred thousand vehicles. Is the failure tied to a firmware release? A batch of parts from one supplier? A manufacturing process at one plant? Or are these unrelated incidents that happen to produce the same code?

Each possibility leads to a different engineering decision. Replace more parts, and you increase warranty costs. Roll back firmware, and you may disrupt an entire fleet. Change a manufacturing process, and you may fix a problem that was never there.

**The hard part isn't getting AI to read a fault code. It's getting the system to assemble enough evidence to explain why the fault occurred.**

I'd build a platform that connects the data manufacturers already have, investigates recurring failures, and gives engineers a traceable explanation they can validate.

Here's how I'd approach it.

## First, define the decision

Before choosing a model or a database, I'd define what the system needs to help someone decide.

A technician needs to know what to inspect next. A reliability engineer needs to know whether failures share a common cause. A manufacturing engineer needs to know whether a supplier batch or production change is responsible. A software engineer needs to know whether a firmware release introduced a regression.

These are related questions, but they aren't interchangeable.

I'd start with a bounded use case: investigate recurring instances of a particular diagnostic trouble code and identify patterns associated with confirmed failures.

I'd measure success using more than whether the AI produces a plausible explanation:

- Does it identify known failure patterns in historical cases?
- Does it retrieve the evidence that supports or contradicts a hypothesis?
- How often does it flag an incorrect root cause?
- Does it reduce the time engineers spend investigating a case?
- Can an engineer reproduce the reasoning and verify the conclusion?

That last requirement matters. A confident explanation isn't necessarily a correct diagnosis.

![The evidence pipeline: evidence sources feed data quality and entity resolution, then a bounded investigation workflow, evidence-backed findings, engineer review, and an auditable case record that guides future investigations](images/evidence-pipeline.svg)

## Step 1: Make the data agree without destroying its meaning

A modern vehicle produces telemetry from multiple electronic control units, diagnostic trouble codes, and diagnostic-session records. Around the vehicle sits another layer of information: dealer service records, manufacturing data, software release history, supplier records, service bulletins, and engineering specifications.

The problem isn't simply that the data lives in different systems. Those systems often describe the same thing differently.

One source calls a measurement engine coolant temperature. Another calls it ECT. One stores Fahrenheit; another stores Celsius. One timestamps an event in UTC; another records local time. A service record might identify a replaced component without preserving the supplier batch that produced it.

I'd establish a canonical data contract for each important signal and entity.

For every telemetry reading, I'd preserve the original value and source alongside the normalized value, unit, timestamp, vehicle identifier, control unit, firmware version, and data-quality status. I'd also track the schema version and the transformation that produced the normalized record.

Where appropriate, I'd use an existing automotive signal vocabulary, such as the Vehicle Signal Specification, rather than inventing a new one.

Normalization should not mean silently rewriting history. If a source changes its definition, the system needs to know which interpretation applied at the time of the failure.

This is also where I'd enforce data-quality checks. Invalid units, missing timestamps, duplicated events, and impossible values should be quarantined or explicitly marked, not quietly passed downstream.

I've seen what happens when this layer fails. In one of my document pipelines, a fault-code table was split during extraction. The codes ended up in one chunk and their meanings in another. The model interpreted the retrieved text correctly and still produced the wrong answer because the relationship had already been lost.

**You can't reason your way out of corrupted context.**

## Step 2: Give each kind of data the right home

I'd resist the temptation to put everything into one database because the AI needs to search across it.

The data has different access patterns, and the architecture should reflect that.

- **Telemetry:** a time-series or analytical store optimized for time-bounded queries across large volumes of readings.
- **Documents:** a search index for manuals, engineering specifications, service bulletins, and repair procedures, with page-level citations.
- **Relationships:** a graph or relational model connecting vehicles, components, firmware versions, manufacturing plants, supplier batches, and reported failures.
- **Confirmed outcomes:** a structured case record containing the diagnosis, supporting evidence, reviewer, validation status, and any subsequent correction.

The graph is useful because the question is inherently relational.

This vehicle used this component. The component came from this batch. The vehicle ran this firmware. Several vehicles built at the same plant reported the same fault after a particular release.

But I'd make the choice of graph technology conditional on the workload. A relational database with well-designed indexes and joins may be sufficient initially. I'd introduce a dedicated graph database when the relationship queries and traversal patterns justify its operational cost.

The important decision is not which database is fashionable. It's how to represent the relationships without making every investigation an expensive cross-system scan.

## Step 3: Turn an engineering question into a bounded investigation

Suppose an engineer asks:

"Why are vehicles running firmware 3.2, built at Plant A, repeatedly reporting this fault?"

I'd translate that question into a structured investigation.

First, resolve the relevant identifiers and constraints. Which fault code? Which firmware versions? What date range? Which plant? Are we investigating all affected vehicles or a particular subset?

Next, use indexed relationship queries to identify the relevant vehicles and components. Then query the telemetry store for the signals and time windows that matter.

The graph doesn't need billions of telemetry readings copied into it. It needs the relationships that let us identify the right vehicles, components, and events.

The telemetry store then retrieves the actual measurements.

I'd also establish a common time window around each failure. Measurements from hours before a fault may be more useful than readings collected after a technician has already replaced the component.

Finally, I'd retrieve the relevant repair records, service bulletins, and engineering specifications.

The result is a bounded evidence package, not an unrestricted dump of everything the manufacturer knows.

That distinction matters for performance, cost, access control, and the quality of the model's reasoning.

## Step 4: Find the unusual cases without hiding the normal ones

You don't want an AI agent examining every reading from every vehicle. Much of that data is repetitive, and the cost of investigating it individually would be prohibitive.

I'd use deterministic filters, statistical baselines, and anomaly detection to narrow the search.

A filter might identify vehicles whose temperature readings deviated from their expected operating range before the fault. Another might flag a sudden increase in failures after a firmware release.

But there's a trap here: **the filter can become a second source of failure.**

If the filtering stage misses an early warning signal, the agent never gets the opportunity to investigate it. A clean-looking downstream system can conceal a serious upstream blind spot.

I'd therefore maintain three paths:

1. **Suspected anomalies:** cases selected for detailed investigation.
2. **Normal comparison data:** a representative sample of vehicles without the fault, matched as closely as practical by operating conditions and other relevant factors.
3. **Coverage monitoring:** a sample of cases outside the filter's selected set, used to measure how often the filter misses known failures.

The normal comparison is important because a measurement isn't suspicious simply because it's large or unusual in isolation. It needs context.

The coverage sample is equally important because a detector that catches every obvious anomaly but misses an emerging failure pattern isn't doing its job.

I'd tune the filtering threshold against historical incidents and the relative costs of false positives and false negatives. I'd also monitor for changes in the underlying data distribution.

## Step 5: Let the agent investigate, not invent the answer

Now the agent has a specific job: investigate a suspected failure using controlled access to the evidence.

I'd give it a small set of tools:

- Query relationships among vehicles, components, firmware, and production batches.
- Retrieve telemetry summaries and relevant time windows.
- Search engineering documents and service records.
- Compare affected vehicles with appropriate controls.
- Submit a structured diagnosis with supporting evidence.

The agent shouldn't have unrestricted access to every data source or an open-ended mandate to keep searching. Each tool should have explicit inputs, bounded results, authorization checks, and execution limits.

Its output should distinguish three things: what the evidence establishes, what the evidence suggests, and what remains unknown.

For example, imagine failures increased shortly after firmware 3.2 was deployed. That is a useful lead, but it isn't proof that firmware 3.2 caused the failures. The rollout may have coincided with a supplier change, seasonal conditions, or a different operating pattern.

I'd have the agent compare affected and unaffected vehicles, examine timing, look for plausible mechanisms, and actively search for evidence that contradicts its leading hypothesis.

A useful result might be:

"Firmware 3.2 is associated with an increase in this fault code among vehicles using component revision B. The increase is concentrated in vehicles exposed to a particular operating condition. The available evidence supports further investigation, but does not yet establish causation."

That is more valuable than an unsupported declaration that firmware 3.2 is defective.

The agent should return the relevant vehicle cohorts, time windows, measurements, document citations, competing explanations, and unresolved questions. Engineers should be able to reproduce the important queries and inspect the underlying evidence.

**The goal isn't to make the AI sound certain. It's to make the investigation easier to verify.**

## Step 6: Turn confirmed diagnoses into reusable knowledge

When an engineer confirms a root cause, I'd store the result as a structured diagnostic case.

That record would include the hypothesis, affected population, supporting and contradictory evidence, reviewer, confirmation date, and validation status.

Where appropriate, I'd then update the relationship model so future investigations can discover the confirmed case.

But I wouldn't automatically turn every agent-generated conclusion into a permanent fact.

A diagnosis might later be overturned. Two failures may look similar but have different causes. A conclusion that applies to one firmware version may not apply to the next.

I'd preserve the distinction between a suspected relationship, an engineer-confirmed diagnosis, and a conclusion supported by subsequent fleet-level evidence. Corrections should supersede earlier conclusions without erasing the audit trail.

Over time, this gives engineering teams something more useful than a collection of chatbot conversations: a growing, searchable body of validated failure investigations.

The feedback loop also creates an opportunity to improve the system itself. Confirmed cases can become evaluation examples, helping measure whether changes to retrieval, filtering, or model behavior improve diagnosis quality.

## Step 7: Monitor the diagnosis platform as carefully as the vehicles

A system that diagnoses failures needs its own observability.

I'd trace an investigation from the original question through relationship queries, telemetry retrieval, document search, agent decisions, and final review.

I'd measure:

- Investigation latency and cost.
- Retrieval failures and missing evidence.
- Filter recall against known incidents.
- Diagnosis quality against independently confirmed outcomes.
- Unsupported conclusions and incorrect citations.
- Reviewer corrections and unresolved cases.

I'd also test the system against historical incidents where the answer is already known. Those evaluations should include difficult cases, not just the examples the system handles well.

When a new model or retrieval strategy is introduced, I'd compare it against the existing version before deployment. A change that produces more convincing explanations but retrieves less relevant evidence is a regression.

Production monitoring matters too. An increase in missing telemetry, a new firmware version, or a change in service-record formats can undermine diagnosis even when the model itself hasn't changed.

The platform needs to distinguish a model problem from a data problem, a retrieval problem, and a genuine change in vehicle behavior.

## The difficult part isn't the model

The architecture above has a deliberate separation of responsibilities.

The data layer preserves meaning and provenance. The query layer narrows the investigation. The filters identify cases worth examining. The agent gathers and evaluates evidence. Engineers validate the conclusion. The feedback loop preserves what the organization learns.

Each stage can fail, and each needs a way to detect that failure.

I'd start with one fault family, a limited number of data sources, and historical cases with known outcomes. I'd establish a baseline for investigation time and diagnostic accuracy before expanding to more vehicle models, plants, and fault categories.

That approach gives us a way to prove value before paying the cost of integrating every source system and operating a fleet-wide AI platform.

It also makes the architecture easier to evolve. If the model changes, the data contracts remain. If the graph becomes a bottleneck, the relationship layer can change. If the anomaly detector misses an emerging failure, the evaluation process should expose it.

The system is built around the investigation, not around a particular model or database.

## Why this matters if you don't build cars

I've seen the same pattern in another industry.

In Winnipeg, I worked on a system that put the right page of a repair manual in front of aircraft maintenance technicians. The problem wasn't a lack of documentation. It was getting the right information to the right person at the point of work.

The same challenge appears in an HVAC company, an equipment dealer, or a property management business.

Service history lives in one system. Procedures live in documents. Customer records live somewhere else. Experienced employees know how the pieces fit together, but that knowledge is difficult to retrieve consistently.

The scale changes. The engineering problem is familiar.

1. Establish a reliable data foundation.
2. Connect information without losing its meaning.
3. Retrieve the evidence relevant to a specific decision.
4. Use AI to investigate, with clear boundaries and traceable reasoning.
5. Keep human confirmation separate from model-generated hypotheses.
6. Measure outcomes and feed validated knowledge back into the system.

The document-and-knowledge layer of this is what I built [SyntextAI](https://www.syntextai.com) to address: answers grounded in your own documents, with page-level citations so people can check the source.

If your team keeps solving the same problem twice, [let's talk](https://osas-inc.com/#contact). Thirty minutes. We'll look at where the information lives, how the work gets done, and where a reliable AI system could make a difference.
