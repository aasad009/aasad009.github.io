Bounded-error parameter feasibility benchmark, v0.1.0

Run: node feasibility.js (no dependencies).
The script runs 17 self-checks and prints JSON including feasible vertices and bounds. Modify the observations inside run() for additional synthetic cases, adjusting assertions or calling feasible() directly. Coefficients and stresses are in kPa. Each observation has mode, x (stretch or shear), y and e (absolute stress allowance). upper bounds both coefficients; nh fixes C01=0. Numerical tolerances are for this small, well-scaled example, not rigorous near-parallel certification. No probability or biological validation. The author-associated Atlas preprint DOI is 10.64898/2026.10.12.758616; this is a separate educational example, not an atlas implementation.
