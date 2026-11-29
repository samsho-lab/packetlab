# Packetlab

A reproducible sliding-window reliability simulator with loss in both data and acknowledgement directions.

**Focus:** Networking / systems · **Status:** working, scoped portfolio prototype

## The engineering problem

An acknowledgement can disappear even when data arrived. Packetlab exposes how sender windows, retries, and duplicate suppression interact rather than treating a failed delivery as a single boolean.

## Run it

Node.js 22+ for tests; Python 3 for the optional local static server.

From this repository's root:

```sh
node demo.js
# Optional chart: python3 -m http.server 8000 --bind 127.0.0.1
```

For browser demos, open `http://localhost:8000` after starting the server. Stop it with Ctrl+C.

## What it demonstrates

- Seeded loss and variable link delay produce reproducible event traces.
- Selective retransmission, acknowledgement loss, and duplicate accounting.
- Sender window advances only over consecutively acknowledged packet IDs.
- Bounded simulation time and a browser chart of received versus acknowledged packets.

## Design decisions

This models a selective-repeat-style sender with an unbounded receiver set. Fixed timeouts intentionally make premature retransmission observable. Separate received and acknowledged curves distinguish delivery from the sender knowing delivery happened.

The main implementation starts in [`network.js`](network.js). Sample inputs contain synthetic data.

## Test it

```sh
npm test
```

Loss-free delivery, 25 lossy seeds, total-loss termination, reproducibility, window throughput, in-flight bounds, and invalid configuration.

## Limits

A discrete-event educational model, not TCP or real socket code. No congestion control, corruption, finite sequence-number wraparound, receiver buffer limits, or byte serialization. Timeline records stop after 5,000 ticks. A 100% loss link stops at the budget rather than hanging. Visual UI needs manual browser verification.

## A useful next experiment

Add adaptive retransmission timers and finite receiver buffering; compare goodput and retransmission rate under burst loss instead of claiming real-network throughput.
