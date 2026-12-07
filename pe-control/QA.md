# PE-Lab V06i QA report

- Seven experiments preserved; no new experiment.
- Mobile: preset controls, primary waveform, parameter controls, then remaining waveforms and metrics. Model assumptions collapsed.
- Clarified average current, integrator state including bias, zero-gain loop and frequency-grid crossing limitations.
- Chromium: seven chapters at 320, 390, 1280 px, 345 preset and single-parameter endpoint/select operations; no captured JavaScript exceptions; default layouts fit viewport.
- Benchmark checks: steady-state conversion, input step, proportional tracking error, switching ripple, nominal crossover and phase margin, unstable PI example, load step, quantization and saturation.
- Static HTML relative file references checked.
- Real URL navigation blocked in the test environment; used direct HTML content injection for browser tests. Live GitHub Pages routes, physical phones, Safari and QR links not verified.
- Numerical checks are targeted, not exhaustive validation across all parameter combinations or experimental hardware.
- Deploy by uploading the pe-control folder to the publishing root of the existing GitHub Pages repository. Do not overwrite the homepage.
