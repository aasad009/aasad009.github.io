Pressure-offset face reaction benchmark v1.0.0

Run: node pressure-offset.js; node pressure-offset.js --test
No dependencies. Units: reference mm, stress kPa, force N. Exact incompressibility and known affine diagonal deformation only. Face indices 0..5 correspond to x-, x+, y-, y+, z-, z+; components 0..2. observe takes terms {face,component,weight}; estimate takes rows {dp,force,measured,sd}, where force is baseline at p=0. Independent errors only. See index.md for theory, assumptions and source. Core executed 17 checks in V8; Node CLI not independently executed. Related original paper: https://doi.org/10.1007/s10439-026-04321-4. Author-associated educational example, not original paper code or research data.
