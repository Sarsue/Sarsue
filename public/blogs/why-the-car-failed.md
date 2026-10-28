# Why Did the Car Fail? How I'd Build the AI That Answers It

A dashboard light comes on. The car goes to a dealer. A technician plugs in a scanner and reads a fault code. They replace a part. Two weeks later, the same car is back with the same code.

Multiply that by a few hundred thousand vehicles and you have one of the most expensive questions in manufacturing. Not "what code fired." The car already told you that. The real question is why. Is it this firmware version? Parts from one supplier batch? One plant? Bad luck?

The answer already exists. It's spread across five systems that have never spoken to each other.

This is how I'd design a platform that puts them together and lets an AI agent find the cause. It's a design, not a deployment. But every piece of it comes from systems I've built, and the lessons scale all the way down to a ten-person service business.

## The data already exists. It just doesn't agree.

A modern vehicle reports constantly. Telemetry from dozens of electronic control units. Diagnostic trouble codes. Full diagnostic sessions when it's plugged in at a dealer.

Then there's everything around the car. Dealer service records. Plant and manufacturing data. Which software version went out, and when. Service bulletins and engineering specs.

Each source names things its own way. One calls it engine coolant temperature. Another calls it ECT. A third stores it in Fahrenheit. Nobody can ask a question across all of them, so nobody does.

## Step 1: Agree on what things are called

Before any AI, every signal gets translated into one shared vocabulary as it arrives. The automotive industry already has a good starting point for this, called the Vehicle Signal Specification. Each reading gets its unit, its timestamp, and the vehicle, control unit and firmware version it came from. Bad data gets set aside, not quietly mixed in.

This is the least exciting step and the most important one. I learned that the hard way. In one of my own document pipelines, a fault code table got split during extraction. Codes in one pile, meanings in another. The model read it perfectly and answered wrongly, because the damage happened before it ever saw the data.

**If the inputs don't agree, no model can save you.**

## Step 2: Store each kind of data where it belongs

Not all data has the same shape, so it shouldn't all live in one place.

- **Billions of telemetry readings** go in a database built for huge tables over time.
- **Manuals, bulletins and specs** go in a search index the AI can read from and quote.
- **How things connect** goes in a graph. This vehicle has this control unit. It runs this firmware. It threw this code. It used this part, from this supplier batch, built at this plant.

That last piece is small but dense with connections. It's exactly what a graph is good at.

## Step 3: Ask questions in plain terms

Now an engineer, or an agent, can ask something real: show me vehicles with this control unit, on firmware 3.2, built at this plant, throwing this code.

The graph works out which vehicles match. Those IDs then pull just the matching telemetry. You never copy billions of rows into the graph. You use each store for the job it's good at.

## Step 4: Filter before the AI

You don't point an AI at every reading from every car. Rules and anomaly detection flag the unusual cases first. Only those go to the agent.

One caveat, and it matters. Also send summaries and a small random sample of normal data. Otherwise the agent has nothing to compare against. Worse, you can't tell when your filter is quietly missing things.

## Step 5: The agent proposes. A person decides.

The agent can query the graph, the telemetry and the documents. It comes back with a likely root cause, the evidence behind it, and how confident it is.

Then a technician or engineer confirms or corrects it. The AI does the hours of digging. A person makes the call.

## Step 6: Every confirmed answer makes it smarter

When someone confirms a diagnosis, it goes back into the graph as a new connection. This code, plus this firmware, plus this batch, means this cause.

The next time that pattern shows up, the answer is already waiting. Engineering gets trend reports instead of anecdotes. That's how a fix in the field becomes a fix at the factory.

## Step 7: Watch the system, not just the cars

A platform that diagnoses cars needs its own diagnosis. Trace every request across every service. Score the AI's answers against confirmed outcomes. If accuracy drifts, you should hear about it from a chart, not a dealer.

## Why this matters if you don't build cars

I've seen this pattern before. In Winnipeg, I built a system that put the right page of the repair manual in front of aircraft technicians. Diagnosis time dropped. Junior technicians reached senior level in weeks.

The same shape shows up in an HVAC company, a property manager, an equipment dealer. Fault codes in one place. Service history in another. Manuals in a drawer. The answer to "why does this keep failing" exists. It just lives in five places.

The steps don't change with size:

1. Agree on what things are called.
2. Keep each kind of data where it works best.
3. Filter before you spend money on AI.
4. Let the AI dig and a person decide.
5. Feed every confirmed answer back in.
6. Measure whether it's right.

The manual-and-documents piece of this is what I built [SyntextAI](https://www.syntextai.com) to do: answers from your own documents, with the page they came from attached.

If your team keeps fixing the same problem twice, [let's talk](https://osas-inc.com/#contact). Thirty minutes. You'll leave knowing where the answer is hiding.
