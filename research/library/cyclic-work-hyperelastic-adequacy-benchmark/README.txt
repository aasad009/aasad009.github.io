Cyclic work bounded-error hyperelastic adequacy benchmark
Version 1.0.0 (2026-12-12)
Author attribution: Amirreza Asadi's research reference site.
Educational synthetic data only; no experimental reproduction.
Run: node cyclic-work.js [intervals] [maximum stretch] [mu_kPa] [peak_gap_kPa] [error_per_branch_kPa]
Defaults: 20 1.6 20 4 0.25.
Import analyze(stretch, loading, unloading, epsLoading, epsUnloading) for finite matched ascending positive stretches and nominal stresses in kPa. Output work in kPa = kJ/m^3 of reference volume.
Tests: verify() executes 18 checks; the mathematical core was executed in V8 before staging. Node CLI integration and deployment are not yet verified.
Stress bounds are deterministic and uniform; no confidence level is implied. Passing is not proof of model adequacy. Stretch uncertainty, work contributions outside homogeneous uniaxial loading, interpolation and physical quadrature error are not modeled.
Related preprint (not peer reviewed): https://doi.org/10.64898/2026.10.12.758616
Software license: MIT, see LICENSE.txt. No rights to third-party manuscripts or data are granted.
