# PE-Lab V06i

Mobile-first, English-language classroom experiments accompanying Control_for_PE_V05e. No server, dependencies or build step.

## Deploy
Copy the entire `pe-control` folder to the publishing root of your GitHub Pages repository (not its contents alone). Commit/push to the configured Pages branch. Check the Pages workflow and test every URL on a phone. Do not overwrite the personal homepage or agentic-hil.

Local testing: from the parent directory run `python -m http.server 8000`, then visit `http://localhost:8000/pe-control/`. A separate offline HTML preview is provided outside this ZIP. ES modules in the deployable version require HTTP(S).

## Slide mapping and planned URLs

- Chapter 1, V05e slide 44: https://qcsui.github.io/pe-control/chapters/01-control-objectives/
- Chapter 2, V05e slide 62: https://qcsui.github.io/pe-control/chapters/02-feedback-pid/
- Chapter 3, V05e slide 54: https://qcsui.github.io/pe-control/chapters/03-converter-modeling/
- Chapter 4, V05e slide 67: https://qcsui.github.io/pe-control/chapters/04-stability/
- Chapter 5, V05e slide 70: https://qcsui.github.io/pe-control/chapters/05-controller-design/
- Chapter 6, V05e slide 88: https://qcsui.github.io/pe-control/chapters/06-digital-hardware/
- Chapter 7, V05e slide 92: https://qcsui.github.io/pe-control/chapters/07-practical-control/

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
Chapter 5 compares fixed duty, voltage PI, and cascaded average-current PI; same initial equilibrium, optional series resistance, current-reference limit, shared disturbance. Peak is averaged current, not switch current. Cascaded gains: outer Kp=0.3 A/V, Ki=1000 A/(V s); inner Kp=0.12 duty/A, Ki=300 duty/(A s), plus (v+Rs*i)/Vin feedforward.

## V06g
Chapter 6 adds ideal 0-6 V ADC quantization, integer PWM counter and compare, and illustrative sequential/parallel execution. Timing excludes I/O; no specific chip benchmark.

## V06h
Chapter 7 compares conditional integration vs windup, zero vs selected command transport delay, and direct vs ramped reference. Ideal synchronous averaged Buck, 10 us sampled PI, 1 us midpoint solver. Recovery uses a 50 mV band through 12 ms; for soft start measured from initial command. No hardware protection or ripple modeled.

## V06i
Mobile layout: primary waveform, then controls, then remaining waveforms. Model notes collapsed by default. Clarified integrator bias, average current and crossing detection.
