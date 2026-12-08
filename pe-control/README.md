# PE-Lab V06i

Mobile-first, English-language classroom experiments accompanying Control_for_PE_V05e. No server, dependencies or build step.

## Live

Published at <https://qcsui.github.io/pe-control/> from the `QCSUI.github.io` repository root
(`master`, `.nojekyll`, served as-is). The frozen, unmodified V06i build stays at
<https://qcsui.github.io/pe-control/v06i/>; the pages one level up carry the small
label fix described under *V06i-r1* below.

## Deploy
Copy the entire `pe-control` folder to the publishing root of your GitHub Pages repository (not its contents alone). Commit/push to the configured Pages branch. Check the Pages workflow and test every URL on a phone. Do not overwrite the personal homepage or agentic-hil.

Local testing: from the parent directory run `python -m http.server 8000`, then visit `http://localhost:8000/pe-control/`. A separate offline HTML preview is provided outside this ZIP. ES modules in the deployable version require HTTP(S).

## Slide mapping and URLs

| V05e slide | Deck label | Directory | URL |
| --- | --- | --- | --- |
| 44 | Interactive experiment 01 | `01-control-objectives` | https://qcsui.github.io/pe-control/chapters/01-control-objectives/ |
| 54 | Interactive experiment 02 | `03-converter-modeling` | https://qcsui.github.io/pe-control/chapters/03-converter-modeling/ |
| 62 | Interactive experiment 03 | `02-feedback-pid` | https://qcsui.github.io/pe-control/chapters/02-feedback-pid/ |
| 67 | Interactive experiment 04 | `04-stability` | https://qcsui.github.io/pe-control/chapters/04-stability/ |
| 70 | Interactive experiment 05 | `05-controller-design` | https://qcsui.github.io/pe-control/chapters/05-controller-design/ |
| 88 | Interactive experiment 06 | `06-digital-hardware` | https://qcsui.github.io/pe-control/chapters/06-digital-hardware/ |
| 92 | Interactive experiment 07 | `07-practical-control` | https://qcsui.github.io/pe-control/chapters/07-practical-control/ |

Directory names follow the teaching order of the lab; the page label ("Experiment 02 · Slide 54")
follows the deck numbering, derived from the slide number.

## Model limitations
Ideal CCM averaged dynamics, fixed resistive load plus optional extra current, series resistance only in the first experiment, no switching ripple or physical protection. PI example uses a sampled controller, nominal sampling 10 µs, a midpoint ODE integrator, bounded duty and conditional integration. Routh and Bode calculations in chapter 4 are continuous-time and do not certify the sampled loop. Overshoot for reference step 5 to 5.2 V is relative to the 0.2 V change. Hardware deadline is compute-only; parallel timing assumes dedicated resources. No hardware measurements or full parameter-sweep validation.

## V06b
Chapter 1 now simulates 0–10 ms, with a disturbance at 1 ms. Each strategy starts at its own equilibrium at 24 V, 1 Ω. Fixed duty, ideal input-voltage feedforward, and sampled PI are compared using the same averaged plant with optional series resistance. Reset restores the default input-step scenario. All other experiments are unchanged.

## Checks
Nominal Buck DC gain, nominal loop crossover and phase margin, 23 V / 1 MHz quantization example and browser inline mobile rendering checked. Hosted routing and actual phone scanning remain to be tested after upload.

## V06c
Chapter 2 now shows reference and output waveforms plus P/I/D contributions in duty percentage points, referenced to the initial 5/24 duty bias. Derivative on measurement (50 µs low-pass filter) avoids reference-step derivative kick. Sample time 10 µs; midpoint integration 1 µs; conditional integration and saturation. Metrics: overshoot relative to 0.2 V reference step, tracking time into ±4 mV of target for rest of 10 ms horizon, residual error at 10 ms. Load 1–2 Ω; negative current flagged, if present. Nominal PI comparison optional. Other experiments unchanged.

## V06d
Chapter 3 adds switching/averaged comparison, L/C/R/duty controls and ripple zoom. Synchronous ideal model permits reverse current. Duty is integer percent (100 integration ticks per period).

## V06e
Chapter 4 links Bode plots, all detected sign-changing gain crossings, phase crossing gain margins, Routh test, and unsaturated step response. No claim of digital stability.

## V06f
Chapter 5 compares fixed duty, voltage PI, and cascaded average-current PI; same initial equilibrium, optional series resistance, current-reference limit, shared disturbance. Peak is averaged current, not switch current. Cascaded gains are user sliders and default to outer Kp=1.5 A/V, Ki=10000 A/(V s); inner Kp=0.3 duty/A, Ki=1500 duty/(A s), plus (v+Rs*i)/Vin feedforward.

## V06g
Chapter 6 adds ideal 0-6 V ADC quantization, integer PWM counter and compare, and illustrative sequential/parallel execution. Timing excludes I/O; no specific chip benchmark.

## V06h
Chapter 7 compares conditional integration vs windup, zero vs selected command transport delay, and direct vs ramped reference. Ideal synchronous averaged Buck, 10 us sampled PI, 1 us midpoint solver. Recovery uses a 50 mV band through 12 ms; for soft start measured from initial command. No hardware protection or ripple modeled.

## V06i
Mobile layout: primary waveform, then controls, then remaining waveforms. Model notes collapsed by default. Clarified integrator bias, average current and crossing detection.

## V06i-r1 (deployed build)
Label and navigation only; no model or numerical change. Page labels read "Experiment NN · Slide MM" with NN taken from the V05e slide number, so they match the deck's "Interactive experiment NN" (the lab lists PID before the LC filter, which inverts deck order for 02/03). "Next experiment" follows NN, and the index tiles are sorted by NN. The frozen, byte-identical V06i release is published at `/pe-control/v06i/`.

## V06i-r2
Experiment 01 shows the open-loop conversion ratio as a live readout above the waveforms:
`Vo = D·Vin` (ideal), the same value divided by the series-resistance divider `R/(R+Rs)`,
`IL = Vo/R`, and the duty needed for 5 V at the current input. Numbers follow the post-event
operating point of the selected step, so the readout equals the steady state of the "Fixed duty"
trace. Presentation only; the simulation is unchanged. Added to answer the gap between the
conversion-ratio slide and the design exercises in Control_for_PE_V05e.

## V06i-r3
Experiment 04 draws the nominal PI (Kp 0.01626, Ki 204.28, R = 1 Ω) as a grey dashed reference
behind the loop gain, the loop phase and the step response, with a legend that quotes its
crossover and phase margin (1000 Hz / 70.5°). Without a reference the margins move but nothing
shows by how much. Presentation only.

## V06i-r6
The cascaded controller was tuned far too slowly to show any benefit: at Kp,o = 0.3 A/V and Ki,o = 1000 A/(V s)
a 0.5 V error only raised the current command by 0.15 A, so a +1 A load step gave a 693 mV dip and 3.50 ms
recovery, worse than the voltage PI. All four cascaded gains are now sliders (green, grouped under their loop),
defaulting to outer 1.5 A/V and 10000 A/(V s), inner 0.3 duty/A and 1500 duty/(A s). That gives 340 mV and
0.51 ms against 495 mV and 1.03 ms for the voltage PI, with a lower peak current (6.00 A vs 6.54 A), so the
page finally matches cascaded > voltage PI > fixed duty. A preset restores the old slow gains for comparison.
Also repairs a mojibake pass that had corrupted every non-ASCII label (µ, Ω, °, ·, −, Δ) in app.js.

## V06i-r5
Experiment 05 shows how the cascade is built instead of assuming it: a block diagram (voltage PI → current
reference limit → current PI → PWM → Buck, with the two feedback paths) and the two control laws, plus one
line on why the inner loop is closed on the inductor current. The sliders now carry the colour of the loop
they act on — Kp and Ki are orange (voltage PI), the current-reference limit is green (cascaded PI), and the
plant controls stay neutral — so a reader can tell which knob moves which trace. Presentation only.

## V06i-r4
Experiment 04 gains a control-delay slider (0–300 µs, default 15 µs) and a second step-response
trace. Blue is the same gains with zero delay; red carries the delay that sensing, computation
and the PWM update impose. The delay enters the loop gain as `e^(-jωτ)`, so it is a real
transport delay, not a shifted reference: the red trace changes shape, it does not slide right.
Tiles follow the delayed loop and add a delay budget (`PM / (360°·fc)`), with the zero-delay
margin quoted underneath. Verified: PM 70.5° at 0 µs, 65.1° at 15 µs, 34.5° at 100 µs, sign
change at about 196 µs, which matches the quoted budget. Gain margin drops from 20 dB to
10.7 dB at 15 µs because the −180° crossing moves to a higher-gain frequency.
