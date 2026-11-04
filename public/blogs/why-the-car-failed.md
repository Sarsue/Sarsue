# Making Every Vehicle Observable: How I'd Build a Vehicle Observability Platform

Imagine a car company managing millions of connected vehicles. Each vehicle contains dozens of computers, hundreds of sensors, and multiple software systems working together to keep it running.

These systems continuously generate data. They report everything from engine performance and battery temperature to braking behaviour, camera detections, network connectivity, and software errors.

The challenge is that this information is scattered across different vehicle components. When a vehicle develops a problem, engineers need a way to understand what happened, where it happened, and why.

This is where vehicle observability comes in.

A vehicle observability platform provides a central way to monitor the health, performance, and behaviour of vehicles across an entire fleet. It collects data from vehicles, processes it, detects unusual patterns, and makes the information available to engineers and fleet operators.

Think of it as Datadog or Prometheus, but designed for vehicles. Instead of monitoring servers and applications, we are monitoring the computers, sensors, software, and physical systems inside a car.

However, building this platform introduces some interesting engineering challenges. Unlike a traditional cloud application, a vehicle is not always connected to the internet. It has limited computing resources, generates enormous amounts of data, and operates in an environment where reliability and safety matter.

Let's explore how we would design such a system.

## 1. Understanding the Data: What Are We Actually Monitoring?

Before designing the architecture, we need to understand what information a vehicle produces.

A modern vehicle is essentially a distributed computing system on wheels. It contains multiple Electronic Control Units (ECUs), each responsible for managing a particular function.

For example, one ECU might manage the engine, another the braking system, and another the battery management system. These computers communicate over internal networks such as the Controller Area Network (CAN bus) and Automotive Ethernet.

Our platform needs to observe three broad categories of information.

### A. Vehicle and Sensor Telemetry

This is the data coming directly from the vehicle's physical components.

Examples include:

- Engine speed and temperature.
- Wheel speed and steering angle.
- Brake pressure and acceleration.
- Battery voltage, current, and temperature.
- Battery State of Charge (SoC) and State of Health (SoH).

Consider an electric vehicle. Its battery contains hundreds of cells, and each cell has its own operating characteristics.

If one cell begins behaving differently from the others, that could indicate degradation or another developing problem.

By collecting and analysing this information over time, engineers can identify unusual behaviour before it develops into a more serious issue.

There is also an interesting technical challenge here. Data transmitted over a CAN bus arrives as compact binary messages. Engineers use something called a DBC file to understand how to interpret those messages and decode their raw bytes into meaningful values such as speed or temperature.

Our platform must therefore be capable of processing high volumes of binary telemetry and turning it into structured, useful information.

### B. AI and Autonomous Driving Telemetry

Modern vehicles increasingly rely on machine learning models to interpret their surroundings and make driving-related predictions.

These models process information from cameras, radar, LiDAR, and other sensors.

But monitoring the physical vehicle is only part of the problem. We also need to understand how well the AI models running inside it are performing.

For example, imagine a vehicle's object detection model identifies a pedestrian, another vehicle, or an obstacle.

Our platform might collect:

- Model predictions and confidence scores.
- Object detection bounding boxes.
- Model inference latency.
- Changes in model confidence.
- Differences between predicted and actual vehicle behaviour.

Why does this matter?

Imagine a vehicle unexpectedly applies its brakes because its perception system incorrectly identifies a shadow as an obstacle.

Engineers need more than a notification that the vehicle braked unexpectedly. They need to understand what the AI model saw, what it predicted, and what the vehicle actually did.

This is where observability becomes particularly valuable.

The platform can capture relevant information surrounding the event, including model predictions and selected sensor data. Engineers can then investigate the incident and potentially use the information to improve future models.

This is sometimes supported by a technique called shadow-mode monitoring, where a model runs alongside the active system so engineers can evaluate its predictions without allowing those predictions to control the vehicle.

### C. Vehicle and Infrastructure Health

The third category concerns the health of the computers and software systems inside the vehicle.

Remember, each vehicle contains multiple computing units running operating systems and applications.

We may want to monitor:

- CPU and memory utilization.
- Operating system errors.
- Application crashes.
- Network connectivity.
- Software performance.
- Device temperature and thermal throttling.
- GPS and cellular signal strength.

For example, suppose an infotainment application gradually consumes more memory over several days.

Without monitoring, engineers might only discover the problem when the application crashes.

With observability, they can identify the increasing memory consumption and investigate the issue before it affects the driver.

Together, these three categories give us a much more complete picture of vehicle health: the physical components, the AI systems, and the software infrastructure.

## 2. The Biggest Challenge: Vehicles Are Not Always Connected

One of the most important differences between vehicle observability and traditional cloud observability is connectivity.

A server in a cloud data centre usually has a reliable network connection. A vehicle does not.

It might drive through a tunnel, travel through a rural area with poor cellular coverage, or remain parked in an underground garage.

If our platform depends on a continuous connection to the cloud, we will lose important information whenever connectivity disappears.

We therefore need to design the system around the assumption that vehicles will frequently disconnect.

### Edge Computing and Local Data Buffering

Instead of sending every piece of information directly to the cloud, we introduce an edge component inside the vehicle.

This component collects telemetry from the vehicle's internal networks, processes the information locally, and temporarily stores it.

When connectivity is available, it forwards the relevant information to our cloud platform.

When connectivity disappears, it continues collecting and buffering data locally.

Once the connection is restored, it uploads the stored information.

This is called store-and-forward processing.

We also need to prioritize the data being uploaded.

For example, a critical battery temperature anomaly should take priority over routine infotainment performance statistics.

The system must also handle duplicate messages, maintain timestamps, and preserve the order of events where necessary.

### Managing Bandwidth and Data Costs

Another challenge is the sheer volume of information generated by vehicles.

Imagine monitoring one million vehicles. If every vehicle continuously uploaded raw sensor data, camera footage, and diagnostic logs, the bandwidth and storage costs would become enormous.

We need to be selective about what we transmit.

Under normal operating conditions, the vehicle might upload summarized telemetry periodically.

For example, instead of continuously uploading every individual sensor reading, it could send one-second averages or periodic health summaries.

However, when the system detects an unusual event, it can temporarily increase the level of detail.

It might capture higher-frequency sensor readings and selected camera or LiDAR data surrounding the event.

This approach allows us to preserve valuable information without continuously transmitting enormous amounts of data.

The underlying principle is simple: collect broadly, transmit intelligently, and capture deeply when something interesting happens.

## 3. Who Actually Uses the Platform?

Building an observability platform is not just about collecting data. We must also understand who needs that information and what they intend to do with it.

Different engineering teams have different responsibilities, and they will interact with the platform in different ways.

### Battery and Powertrain Engineers

These engineers care about the physical health and performance of the vehicle.

They want to understand battery degradation, temperature variations, engine performance, and component failures.

For example, an engineer might want to identify electric vehicles whose battery cells are showing unusual voltage differences during fast charging.

The platform could analyse battery telemetry across thousands of vehicles, identify unusual patterns, and flag vehicles for further investigation.

The objective is to identify developing problems before they result in unexpected breakdowns or expensive repairs.

### ADAS and AI Engineers

These engineers are responsible for the machine learning models that support advanced driver assistance systems.

They want to understand how models perform in real-world conditions.

For example, imagine a software update introduces a regression in an object detection model.

The model begins performing poorly under certain lighting or weather conditions.

Engineers can use the platform to identify when model confidence drops, investigate the surrounding sensor data, and compare model performance across software versions.

This helps them understand whether a problem is isolated to particular vehicles, environments, or model releases.

### Fleet Operators

Fleet operators have a different objective: keeping vehicles operational while minimizing costs.

Imagine a company operating hundreds of commercial delivery vans.

They want to know which vehicles require maintenance, which are experiencing unusual fuel consumption, and which are likely to experience downtime.

Rather than inspecting individual sensor readings, they need dashboards showing fleet-wide health scores, maintenance alerts, vehicle locations, and operational trends.

For example, the platform might identify a van showing signs of increasing transmission wear and recommend that it be inspected before its next scheduled route.

The goal is to maximize vehicle uptime and reduce the total cost of ownership.

### Vehicle Cybersecurity Teams

Modern connected vehicles are also potential targets for cyberattacks.

They communicate with external systems, receive software updates, and expose diagnostic interfaces.

Security engineers need visibility into unusual network activity and unexpected commands.

For example, the platform might detect an unusual pattern of diagnostic messages being sent to a vehicle through its connected telematics system.

It could generate an alert for the security team to investigate.

The platform therefore becomes more than a performance monitoring system. It also provides visibility into the security posture of the vehicle fleet.

## 4. Designing the Architecture

Now that we understand the data, the constraints, and the people using the system, we can design the architecture.

At a high level, the architecture consists of five major stages.

**1. Data Collection at the Vehicle Edge**

We begin with an edge collector running inside the vehicle.

It receives information from the vehicle's internal networks, including CAN bus messages, Automotive Ethernet, operating system logs, and AI model telemetry.

The collector decodes binary messages, adds timestamps and metadata, and converts the information into a structured format.

We could use Protocol Buffers (Protobuf) to serialize the data efficiently before transmission.

The edge component also maintains a local buffer so information is not lost when connectivity disappears.

**2. Cloud Ingestion**

When the vehicle has network connectivity, the edge collector sends telemetry to our cloud platform.

A messaging protocol such as MQTT is a good fit because it is lightweight and designed for communication between constrained devices and cloud services.

We could use an MQTT broker such as EMQX to receive messages from thousands or millions of connected vehicles.

For a larger event-processing architecture, Kafka could serve as a durable streaming backbone behind the ingestion layer.

The important consideration is that our ingestion infrastructure must handle intermittent connections, large numbers of devices, and unpredictable traffic bursts.

**3. Real-Time Stream Processing**

Once telemetry enters the cloud, we need to process it.

Apache Flink is a suitable option for this because it supports continuous stream processing and stateful computations.

For example, rather than examining a single battery temperature reading in isolation, we can calculate rolling averages, detect unusual trends, and compare readings across time windows.

The processing layer can also correlate information from different sources.

A sudden drop in model confidence combined with unexpected braking behaviour may be more interesting than either event individually.

When predefined conditions or anomaly detectors identify unusual behaviour, the platform can generate alerts for the appropriate engineering team.

**4. Storage and Historical Analysis**

Not all data needs to be stored in the same way.

Different types of information have different access patterns.

We can use a time-series database such as TimescaleDB or InfluxDB for structured telemetry.

This allows engineers to query information such as battery temperature over time, CPU utilization, and wheel speed.

For large files such as selected camera footage, LiDAR snapshots, and diagnostic bundles, we can use object storage such as Amazon S3 or MinIO.

This separation allows us to efficiently query numerical telemetry while retaining larger data artifacts for deeper investigations.

**5. Anomaly Detection and Analytics**

Finally, we introduce an analytics layer that helps identify unusual patterns.

We could build Python-based machine learning services that analyse telemetry and generate anomaly scores.

For example, an Isolation Forest could identify unusual combinations of battery temperature, voltage, and current.

More advanced approaches could use autoencoders to learn normal operating patterns and identify deviations.

However, not every alert needs machine learning.

Some conditions are better handled using straightforward rules and thresholds.

For example, if a component exceeds a known operating temperature limit, we do not need a machine learning model to tell us that it requires attention.

The objective is to combine deterministic rules with machine learning where each approach makes sense.

## 5. Bringing It All Together

Let's walk through an example.

Imagine a fleet of electric delivery vehicles operating across Canada.

One vehicle begins showing unusual battery behaviour during fast charging.

Its edge collector observes changes in cell voltage and temperature.

The local processing component recognizes that the readings are outside the vehicle's expected operating pattern.

It prioritizes the relevant telemetry and sends it to the cloud when connectivity is available.

The ingestion layer receives the messages, and the stream-processing engine evaluates them against historical patterns and predefined thresholds.

An anomaly detection service identifies an unusual battery signature.

The platform stores the relevant telemetry and generates an alert.

A battery engineer opens the dashboard, examines the voltage and temperature trends, and compares the vehicle against similar vehicles in the fleet.

The engineer now has enough information to investigate the problem and determine whether maintenance is required.

What previously might have required a driver to report a problem and a technician to discover it during an inspection can now be identified much earlier.

That is the real value of vehicle observability.

## Conclusion

Building a vehicle observability platform is ultimately about giving an organization the ability to understand what is happening across its entire vehicle fleet.

It requires combining distributed systems, edge computing, streaming data pipelines, time-series storage, machine learning, and real-time analytics.

But the architecture is only part of the problem.

We must also understand the people using the platform, the decisions they need to make, and the operational constraints under which the system must function.

The most important design principle is that a vehicle observability platform cannot simply be a cloud dashboard that receives sensor data. It must be an intelligent, distributed system that collects information at the edge, operates through intermittent connectivity, manages data efficiently, and turns millions of individual signals into actionable insights.

Ultimately, the goal is not to collect more vehicle data.

It is to make that data useful enough to improve vehicle reliability, engineering decisions, safety investigations, and fleet operations.
