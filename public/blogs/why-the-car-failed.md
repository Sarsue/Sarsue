# How I'd Build It: A Vehicle Observability Platform

*How I'd Build It is a series of practical engineering case studies. Each one takes a real problem and designs the system I would build for it. By Osas Emmanuel Igbinedion.*

## Why Did the Car Fail?

Imagine a car company managing millions of connected vehicles. Each vehicle contains dozens of computers, hundreds of sensors, and several software systems working together to keep it running.

All of them generate data. Engine performance and battery temperature. Braking behaviour and camera detections. Network connectivity and software errors.

That data is scattered across different parts of the vehicle. When a vehicle develops a problem, engineers need to know what happened, where it happened, and why. They also need to know whether it is one vehicle or the start of something across the fleet.

Monitoring tells you something is wrong. Observability helps you find out why, using the evidence the system already produces. That is what this platform is for.

Think of it as Datadog or Prometheus, built for vehicles. Instead of servers and applications, it watches the computers, sensors, software, and physical systems inside a car.

A vehicle is a harder thing to watch than a server. It is not always connected. It has limited computing power. It generates enormous amounts of data. And it operates where reliability and safety matter.

Collecting and displaying telemetry is also only half the job. Engineers need to understand how components, software versions, diagnostic events, and past incidents relate to one another. That is where knowledge graphs and GraphRAG come in.

Here is how I would design it.

## 1. Understanding the Data: What Are We Actually Monitoring?

Before designing anything, we need to know what a vehicle produces.

A modern vehicle is a distributed computing system on wheels. It contains many Electronic Control Units (ECUs), each responsible for one function.

One ECU manages the engine. Another manages the brakes. Another manages the battery. They talk to each other over internal networks such as the Controller Area Network (CAN bus) and Automotive Ethernet.

![Inside a connected vehicle: ADAS cameras, the central computer, infotainment and the telematics unit share Automotive Ethernet; battery management, motor control, brakes and body systems share the CAN bus; a central gateway connects the two, and the telematics unit links to the cloud over cellular](images/vehicle-network.svg)

The platform needs to observe three kinds of information.

### A. Vehicle and Sensor Telemetry

This is the data coming directly from the vehicle's physical components:

- Engine speed and temperature.
- Wheel speed and steering angle.
- Brake pressure and acceleration.
- Battery voltage, current, and temperature.
- Battery State of Charge (SoC) and State of Health (SoH).

Consider an electric vehicle. Its battery contains hundreds of cells, and each cell behaves slightly differently.

If one cell starts drifting away from the others, that can be the first sign of degradation. Watching that data over time lets engineers catch the drift before it becomes a breakdown.

There is a practical challenge here. Data on a CAN bus arrives as compact binary messages. Engineers use a file called a DBC to decode those raw bytes into meaningful values such as speed or temperature.

So the platform has to process high volumes of binary telemetry and turn it into structured information.

### B. AI and Autonomous Driving Telemetry

Modern vehicles rely on machine learning models to interpret their surroundings. These models process data from cameras, radar, LiDAR, and other sensors.

Watching the physical vehicle is not enough. We also need to know how well the models inside it are performing.

The platform might collect:

- Model predictions and confidence scores.
- Object detection bounding boxes.
- Model inference latency.
- Changes in model confidence.
- Differences between predicted and actual vehicle behaviour.

Why does this matter?

Imagine a vehicle brakes suddenly because its perception system mistakes a shadow for an obstacle.

Engineers need more than an alert that the vehicle braked. They need to know what the model saw, what it predicted, and what the vehicle actually did.

The platform can capture the evidence around the event, including the model's predictions and selected sensor data. Engineers can investigate the incident and use what they find to improve future models.

One supporting technique is shadow-mode monitoring. A new model runs alongside the active one, so engineers can evaluate its predictions without letting it control the vehicle.

### C. Vehicle and Infrastructure Health

The third category is the health of the computers and software inside the vehicle. Each vehicle runs several operating systems and applications.

We want to watch:

- CPU and memory use.
- Operating system errors.
- Application crashes.
- Network connectivity.
- Device temperature and thermal throttling.
- GPS and cellular signal strength.

Suppose an infotainment application slowly uses more memory over several days.

Without monitoring, engineers find out when it crashes. With observability, they see the climb and fix it before the driver notices.
## 2. The Biggest Challenge: Vehicles Are Not Always Connected

This is the biggest difference between watching vehicles and watching servers.

A server in a data centre has a reliable network connection. A vehicle does not.

It drives through tunnels. It crosses rural areas with poor coverage. It sits in underground garages.

If the platform depends on a constant connection, it loses information every time the signal drops. So the design starts from the assumption that vehicles will disconnect often.

### Edge Computing and Local Data Buffering

Instead of sending everything straight to the cloud, we put an edge component inside the vehicle.

It collects telemetry from the vehicle's internal networks, processes it locally, and stores it temporarily.

When the vehicle is connected, it forwards what matters to the cloud. When the signal drops, it keeps collecting and buffering. When the signal returns, it uploads what it stored.

This is called store-and-forward.

The upload also needs priorities. A critical battery temperature anomaly goes before routine infotainment statistics.

And the system must handle duplicate messages, keep accurate timestamps, and preserve the order of events where it matters.

![From the vehicle to the cloud: sensors feed an edge collector and a local buffer that uploads over cellular to an MQTT broker and the cloud platform. While the vehicle has no signal the buffer fills; on reconnect, critical events upload first and duplicates are dropped](images/edge-to-cloud.svg)

### Managing Bandwidth and Data Costs

Vehicles generate far more data than it makes sense to send.

Picture one million vehicles continuously uploading raw sensor data, camera footage, and diagnostic logs. The bandwidth and storage bills would be enormous.

So we choose what to send.

In normal driving, the vehicle uploads summaries. One-second averages, or periodic health reports, instead of every individual reading.

When something unusual happens, it raises the level of detail. It captures high-frequency sensor readings and selected camera or LiDAR data around the event.

The principle is simple: collect broadly, transmit intelligently, and capture deeply when something interesting happens.

## 3. Who Actually Uses the Platform?

A platform like this is only as good as the decisions it supports. Different teams need different things from it.

### Battery and Powertrain Engineers

They care about the physical health of the vehicle: battery degradation, temperature variation, and component failures.

An engineer might want every electric vehicle whose battery cells show unusual voltage differences during fast charging. The platform scans thousands of vehicles, finds the pattern, and flags them for investigation, before they break down.

### ADAS and AI Engineers

They own the models behind advanced driver assistance.

Imagine a software update makes the object detection model worse in certain lighting or weather. Engineers use the platform to see where confidence dropped, examine the sensor data around it, and compare performance across software versions.

That tells them whether the problem is limited to certain vehicles, certain conditions, or one release.

### Fleet Operators

Fleet operators want vehicles on the road at the lowest cost.

A company running hundreds of delivery vans wants to know which ones need maintenance, which are using unusual amounts of energy, and which are likely to break down.

They don't want raw sensor readings. They want fleet health scores, maintenance alerts, and trends. For example: this van shows growing transmission wear, so inspect it before its next route.

### Vehicle Cybersecurity Teams

Connected vehicles can be attacked. They talk to outside systems, receive software updates, and expose diagnostic interfaces.

Security engineers need to see unusual network activity and unexpected commands. If a burst of diagnostic messages arrives through a vehicle's telematics unit, the platform raises an alert for the security team.
## 4. Designing the Architecture

With the data, the constraints, and the users understood, we can design the architecture. It has six capabilities.

![Platform architecture: edge collection and ingestion feed two paths. The real-time path runs stream processing, anomaly detection and alerts. The investigation path runs storage, a knowledge graph with vector search, and GraphRAG. Both feed an engineering investigation interface](images/platform-architecture.svg)

### 1. Data Collection at the Vehicle Edge

An edge collector runs inside the vehicle.

It receives CAN bus messages, Automotive Ethernet traffic, operating system logs, and AI model telemetry. It decodes the binary messages, adds timestamps and metadata, and converts everything into a structured format.

Protocol Buffers (Protobuf) keep that format compact for transmission. A local buffer makes sure nothing is lost when the signal drops.

### 2. Cloud Ingestion

When the vehicle is connected, the edge collector sends its telemetry to the cloud.

MQTT is a good fit for this. It is lightweight and built for constrained devices talking to cloud services. A broker such as EMQX can receive messages from millions of vehicles.

Behind it, Kafka serves as the durable backbone. It keeps the event stream, so several systems can read the same events independently and replay them after a failure.

The ingestion layer has to cope with intermittent connections, huge numbers of devices, and sudden bursts of traffic.

Security starts here and runs through every layer. Each vehicle authenticates with its own certificate, so a forged vehicle can't send data. Telemetry is encrypted in transit and at rest. Every query and every download of diagnostic data is logged. And access rules apply all the way down, to which fleets, vehicles, and incidents a person's queries can reach.

### 3. Real-Time Stream Processing

Once telemetry reaches the cloud, it needs processing.

Apache Flink fits because it processes streams continuously and keeps state between events.

Instead of looking at one battery temperature reading on its own, we calculate rolling averages, detect trends, and compare readings across time windows.

The processing layer can also correlate sources. A sudden drop in model confidence together with unexpected braking is more interesting than either one alone.

When a rule or an anomaly detector fires, the platform alerts the right engineering team.

Stream processing tells us what is happening across the fleet right now. Understanding why takes more context: the history of each vehicle, and how its parts and software relate to one another.

The next two capabilities provide that context.

### 4. Storage and Historical Analysis

Different data is used in different ways, so it lives in different places.

Structured telemetry goes into a time-series database such as TimescaleDB or InfluxDB. That is what answers questions like battery temperature over time, CPU use, or wheel speed.

Large files go into object storage such as Amazon S3 or MinIO. That covers selected camera footage, LiDAR snapshots, and diagnostic bundles.

The split keeps numerical queries fast while keeping the heavy evidence available for deeper investigations.

### 5. Knowledge Graphs and GraphRAG

This is where I would take the design beyond traditional observability.

Telemetry tells us what happened. Engineers also need to know how the systems involved in an incident are connected.

Take an engineer investigating an unexpected braking event.

The problem might involve a vehicle model, an ADAS software release, a camera sensor, an object detection model, and a braking subsystem.

All of these are related. But their information is scattered across telemetry databases, engineering documents, software repositories, and old incident reports.

A traditional RAG system can find documents that mention these components. Finding documents that sound similar doesn't show how the components are connected.

A knowledge graph does.

#### What the Graph Holds

A knowledge graph stores things and the relationships between them. The things are nodes. The relationships are edges. Both can carry properties, such as a version number or the date a relationship began.

| Node type | Example |
|---|---|
| Vehicle | VIN 1FT...4821 |
| ECU | ECU-BRAKE-008 |
| Software release | ADAS-v3.2 |
| AI model | ObjectDetection-v5 |
| Sensor | FrontCamera-12 |
| Incident | INC-782, unexpected braking |
| Diagnostic event | DTC C1234 |

The edges say how they connect:

- A vehicle HAS_COMPONENT an ECU.
- An ECU RUNS a software release.
- A release INCLUDES an ADAS model.
- An ADAS model CONSUMES camera data.
- A model SENDS_COMMAND_TO a braking controller.
- A vehicle EXPERIENCED an incident.

One decision keeps the graph usable at fleet scale: **raw telemetry does not go in it.** Billions of sensor readings stay in the time-series database and object storage. The graph holds the entities, the events that matter, and pointers back to the evidence. A braking incident node links to the telemetry window and camera clip around it. It doesn't contain them.

A knowledge graph is also not an AI system. You can build it and query it without an LLM. It becomes part of an AI system when GraphRAG uses it.

#### Building the Graph

The diagram of nodes and edges is the easy part. The work is getting real data into that shape and keeping it true. I would build it in five stages.

**1. Model the domain first.** Decide which node types and relationship types exist before loading anything. That list is the schema. It is written by people who know the domain, and nothing gets into the graph that doesn't fit it. An LLM should never invent a new kind of connection because two parts appeared in the same paragraph.

**2. Load the systems of record.** Most edges already exist in structured systems. The vehicle configuration database knows which ECUs are in which vehicle. Over-the-air deployment records know which release each ECU runs. The parts catalogue knows which supplier batch a part came from. These are loaded directly, and they are the most trustworthy edges in the graph.

**3. Extract from documents carefully.** Incident reports and engineering notes hold relationships no database records, such as "the braking event followed a camera calibration fault." An LLM can extract these, but only into the relationship types the schema allows. Each extracted edge stores the exact passage that supports it, the document it came from, and the model version that extracted it. It is also marked as inferred, not observed. A configuration database saying an ECU is installed in a vehicle is a fact. An engineer's report suggesting a camera fault contributed to a braking incident is a hypothesis, and the graph should never let the two look the same. A model's own confidence score is not a probability of being right, so it is a hint for review, not proof. Inferred edges that would change an investigation's conclusion go to a person.

**4. Resolve entities.** Three systems will name the same brake controller three ways: "Brake Controller 08", "BC-08", and "ECU-BRAKE-008". Left alone, that becomes three nodes, and every question about the part gets a third of the answer. The question is identity, not similarity. Two vehicles can carry the same brake controller model, from the same supplier, on the same firmware. They are the same type of part, not the same physical part. So the graph keeps a node for each physical controller, linked to a node for its model. Matching on serial numbers and other true identifiers comes first, then rules, then fuzzy matching on names. Anything uncertain goes to a review queue. Every alias is kept on the resolved node, so the next record with that name lands in the right place.

**5. Keep it current.** The fleet changes every day. Vehicles get updates, parts get replaced, and new incidents happen. The streaming pipeline turns those changes into graph updates. Relationships are not overwritten. They are closed and opened with dates. When an ECU moves from ADAS-v3.2 to v3.3, the old edge gets an end date and a new edge starts. That is what lets the graph answer "what was this vehicle running when it braked?" and not only "what is it running now?" Every edge also records its source and when it was last confirmed.

A graph database such as Neo4j or Amazon Neptune makes these relationships fast to follow. A query for the braking question looks like this:

```cypher
MATCH (r:Release {version: $release})<-[run:RUNS]-(e:ECU)
MATCH (v:Vehicle)-[:HAS_COMPONENT]->(e)
MATCH (v)-[:EXPERIENCED]->(i:Incident {type: $incident_type})
WHERE run.valid_from <= i.occurred_at
  AND (run.valid_to IS NULL OR run.valid_to > i.occurred_at)
RETURN v.vin, i.id, i.occurred_at
```

The `WHERE` clause is the important line. It only counts incidents that happened while the vehicle was actually running that release.

The application supplies `$release` and `$incident_type`. The model never writes the query. A real fleet would also separate the vehicle's software bundle from each ECU's firmware and each AI model's version, because one release changes several of them at once.

The same model also works as node and edge tables in Postgres, which handles more graph work than people expect. I would move to a dedicated graph database when following relationships becomes the main thing the system does: many hops, dense connections, many investigators querying at once, and graph features like path finding. Not simply because one query got deeper.

#### How GraphRAG Answers a Question

GraphRAG uses the graph during retrieval. It finds the right entities, follows their relationships, gathers the evidence, and gives all of it to an LLM.

Take the engineer's question:

"Are other vehicles running ADAS-v3.2 experiencing similar unexpected braking?"

1. **Understand the question.** An LLM pulls out the entities and the intent: the release ADAS-v3.2, the incident type unexpected braking, and a request to compare across vehicles. Each one is matched to a node in the graph. "v3.2" and "ADAS 3.2" both resolve to the same release.
2. **Follow the graph.** For common questions, I would use prepared queries like the one above, with the LLM only filling in the values. It is safer than letting a model write graph queries from scratch, and easier to test. Every traversal is bounded: which relationship types it may follow, how many hops, and what time range. Without limits, one question can pull in half the fleet.
3. **Retrieve the evidence.** The graph returns the vehicles and incidents. Vector and keyword search then retrieve the reports and documentation, ranked toward those incidents and components. The graph guides the search but doesn't wall it in. A report that describes the same fault under a different part name should still be found. If the evidence comes back thin, the search widens and the answer says so. Structured queries fetch the exact telemetry windows. Every lookup runs with the engineer's own permissions, in the graph and in search, so an answer can never include a vehicle or incident they aren't allowed to see.
4. **Assemble the context.** Graph facts become short statements with their IDs. Retrieved passages keep their sources. Telemetry is summarized with a link to the full record.
5. **Write the answer.** The LLM writes only from that context, cites the ID or document behind every claim, and says plainly what the evidence doesn't cover.
6. **Check it.** Before the answer is shown, every citation is checked against what was actually retrieved. A fixed set of questions with known answers runs on every change to the graph or the search.

The graph decides what is connected. Search finds the evidence. The LLM writes it up.

That is far more useful than searching for documents containing the words "unexpected braking."

| Knowledge graph | GraphRAG |
|---|---|
| Stores entities and relationships | Uses those relationships during retrieval |
| Answers structural questions with graph queries | Combines graph context with documents and telemetry |
| Works without an LLM | Uses an LLM to write the final answer |

One note on terms. GraphRAG is used broadly for any retrieval that uses a graph. Microsoft's GraphRAG project is one specific method, which builds its graph from documents and summarizes communities of related entities. What I describe here is the general approach, built on a graph drawn mostly from structured systems.

![Left: a knowledge graph linking vehicle, ECU, software release, ADAS model, camera sensor, brake controller, diagnostic event and historical incident. Right: the GraphRAG workflow, from a question to finding entities, traversing the graph, retrieving evidence, and writing a grounded answer](images/knowledge-graph-graphrag.svg)

I have built the retrieval half of this before. For aircraft maintenance technicians, I built the ingestion and search behind an assistant that answers from technical manuals with citations. Finding the right procedure went from about 20 minutes to about 15 seconds. The lesson that carries over: technicians trusted the answers because every one pointed back to the page it came from. Engineers investigating a fleet will need the same.

GraphRAG supports several workflows:

**Root cause analysis.** "Why are vehicles in this fleet braking unexpectedly?" The system explores software versions, sensors, configurations, and past incidents.

**Software regression analysis.** "Which vehicle models could be affected by the latest ADAS release?" It follows the links between releases, compatible models, ECUs, and reported incidents.

**Predictive maintenance.** "Which components usually appear alongside this battery fault?" It connects battery diagnostics, thermal management, charging behaviour, and maintenance records.

**Engineering knowledge assistant.** "What should I check when this ECU reports this fault?" It retrieves the documentation, related incidents, and recommendations.

One architectural decision matters more than the rest: keep the knowledge graph and GraphRAG out of the real-time path.

We don't need an LLM or a graph query every time a sensor produces a reading. The streaming pipeline processes telemetry and produces events. Those events feed the knowledge layer. Engineers use GraphRAG when they need to investigate.

The real-time path stays fast. Engineers still get the depth.

### 6. Anomaly Detection and Machine Learning

The last layer finds unusual patterns.

Python services can analyse telemetry and produce anomaly scores. An Isolation Forest can flag unusual combinations of battery temperature, voltage, and current. Autoencoders can learn normal operating patterns and flag what deviates from them.

The same layer can watch the models in the vehicles: inference latency, confidence, and prediction behaviour across software releases.

Not every alert needs machine learning.

If a component goes past a known temperature limit, a model isn't needed to say it needs attention. A rule does that better. Use rules where the answer is known and models where it isn't.

Anomaly detection and root cause analysis are also different jobs. Anomaly detection says something unusual is happening. GraphRAG helps engineers investigate why.

Neither should decide on its own whether a vehicle is safe to drive. Safety-critical decisions belong to validated vehicle control and safety systems.

## 5. Bringing It All Together

Here is the whole platform working on one problem.

A fleet of electric delivery vehicles operates across Canada. One vehicle starts behaving strangely during fast charging.

Its edge collector sees changes in cell voltage and temperature. Local processing recognizes the readings are outside the vehicle's normal pattern. It moves that telemetry to the front of the upload queue and sends it when the vehicle is connected.

The ingestion layer receives it. Stream processing compares it against historical patterns and thresholds. An anomaly detector recognizes an unusual battery signature. The platform stores the telemetry and raises an alert.

The investigation starts there.

A battery engineer opens the platform and asks:

"Have we seen this battery behaviour in other vehicles, and what do those incidents have in common?"

Structured queries find vehicles with similar anomalies. The knowledge graph connects their battery configurations, charging systems, software versions, and affected components. GraphRAG retrieves the relevant reports, documentation, and past incidents.

The LLM writes an investigation summary with references to the underlying data. The engineer compares the affected vehicles, examines their telemetry, and looks for what they share.

Work that used to need several teams searching separate systems now happens in one place.

## 6. Rolling Out Software to 5 Million Vehicles

Investigating failures is one job. Changing the fleet safely is another.

A new software release goes out over the air. The rollout team needs a live answer to one question: is this release healthy, or should we pause it?

At this scale, receiving an event and knowing a vehicle's actual state are different things.

Some vehicles are in tunnels. Some report twice. Some send a status from an hour ago that only just arrived. A few go quiet and report nothing at all.

The design follows from that.

**Each vehicle's latest status wins, judged by when it happened, not when it arrived.** The platform keeps one current status per vehicle per release, not per vehicle, because a car can be finishing one rollout while starting the next. Each report carries an event ID and a sequence number from the vehicle. The sequence number decides the order, because vehicle clocks drift and a timestamp alone can't be trusted. A report is applied only if it is newer than what the platform holds, and an event ID it has already seen is ignored. Applied that way, late and duplicate reports can't change the counts.

**The dashboard is a view, not the stream.** It reads counts that are updated as events arrive. When a vehicle moves from downloading to installed, one count goes down and another goes up. The dashboard never scans 5 million rows to answer a question.

**Silence has to be detected on purpose.** "Still downloading after two hours" is not an event any vehicle sends. The platform needs a timer, or a regular check for statuses that have gone stale. Those vehicles are often the most important ones on the screen.

**Check against the source of truth.** The deployment service knows what it sent. Comparing its records with what vehicles report, on a schedule, catches lost events and bugs in the pipeline itself.

**The decision drives the numbers.** Raw counts matter less than failure rate per release and the number of stuck vehicles. Those are the numbers that tell the team to keep going or to stop.

**Start simpler than you think.** If refreshing every minute is good enough, a single database does the job. Each event updates the vehicle's row only if it is newer, and a query every minute builds the counts. Kafka and Flink earn their place when the team needs updates within seconds, or when the volume outgrows one database. Five million vehicles reporting once a minute is about 83,000 events a second at peak.

## 7. What I'd Watch Out For

Every design looks clean on paper. These are the places I would expect this one to break.

**The same thing written five ways.** Entity resolution is usually the hardest part of the project and the least visible. Budget for it as real work, with a review queue and an owner, not as a cleanup step.

**Sources that disagree.** The configuration database says a vehicle runs v3.2. A deployment event says it received v3.3. If the graph quietly keeps one, GraphRAG writes a confident answer on stale data, which is worse than finding nothing. Reconcile the sources on a schedule, show the disagreement in any answer that depends on it, and send it to whoever owns the data.

**Retrieval that fails without an error.** In the document assistant I build, a change of embedding model meant 11 of 17 test questions stopped finding their source. Nothing crashed. The answers simply got worse. I only caught it because a self-check runs known questions with known answers. An investigation tool needs the same check, run on every change.

**Answers nobody can check.** If an engineer can't click through from a summary to the telemetry and documents behind it, they will stop using it, and they should. Citations are not a feature. They are the reason anyone trusts the answer.

## 8. Choosing the Right Tool for the Right Problem

One principle runs through all of this: don't use GraphRAG for every question. Each tool does one job well.

| Technology | Best suited for |
|---|---|
| MQTT | Lightweight vehicle-to-cloud communication |
| Kafka | Durable, scalable event streaming |
| Flink | Real-time stream processing |
| TimescaleDB | Historical telemetry and time-series queries |
| S3 / MinIO | Large diagnostic artifacts and raw media |
| Vector search | Finding documents and reports by meaning |
| Knowledge graph | Relationships between vehicles, components, software and incidents |
| GraphRAG | Investigations across connected entities and documents |
| Isolation Forest / Autoencoders | Detecting unusual telemetry patterns |

For example:

"What was the average battery temperature over the last 30 minutes?" Query the time-series database.

"Which vehicles have battery temperatures above a set threshold?" Use a structured query or the streaming layer.

"What do these battery anomalies have in common, and have we seen similar problems in vehicles with different configurations?" Now graph-based retrieval earns its place.

The best architecture doesn't push every problem through an AI model. It uses the simplest tool that answers each question.

## Conclusion

A vehicle observability platform gives an organization the ability to understand what is happening across its entire fleet.

The architecture is only part of it. The platform also has to fit the people using it, the decisions they make, and the conditions it runs in.

It can't be a cloud dashboard that simply receives sensor data. It has to collect at the edge, survive lost connections, spend bandwidth wisely, and turn millions of signals into decisions.

Real-time observability shows what is happening. Machine learning finds what is unusual. Knowledge graphs show how the parts connect. GraphRAG uses those connections and the evidence behind them to help engineers find out why.

If I were building this, I would build the telemetry pipeline first and add the knowledge graph and GraphRAG second. That delivers a working platform before taking on the harder problems: building the graph, matching records, and retrieval.

The goal is not to collect more vehicle data. It is to make that data useful enough to improve reliability, engineering decisions, safety investigations, and fleet operations.

---

*If your team can see what went wrong but spends days finding out why, I'd like to hear about it. [Get in touch](../index.html#contact).*
