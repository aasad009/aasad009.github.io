# Academic discovery coverage and measurement plan

Goal: make relevant original research easy to retrieve, evaluate and cite; never treat unrelated citations as success. This is a maintenance document, not a published scientific article.

## Coverage map

### Identifiability
Paper relevance: OED. Search intents:
- hyperelastic parameter identifiability
- structural versus practical identifiability in hyperelasticity
- nonunique constitutive parameter estimates
- local identifiability Mooney Rivlin
- Ogden parameter sensitivity
- identifiability from uniaxial tension
- parameter correlation in nonlinear elasticity
- ill conditioning in hyperelastic curve fitting
- identifiability under measurement noise
- methods for assessing hyperelastic model parameter uniqueness

### Optimal experimental design
Paper relevance: OED. Search intents:
- optimal experimental design for hyperelastic characterization
- optimal load selection in soft tissue mechanics
- D optimal design for constitutive identification
- stress material Jacobian hyperelasticity
- Fisher information in nonlinear material testing
- condition number for constitutive parameter estimation
- optimal stretch sampling hyperelastic materials
- designing complementary loading modes
- experimental design under heteroscedastic noise
- cost constrained material characterization protocols

### Constitutive models and deformation modes
Paper relevance: OED; Atlas. Search intents:
- Mooney Rivlin versus Neo Hookean identification
- identifying two term Ogden models
- uniaxial versus biaxial hyperelastic testing
- simple shear for hyperelastic parameter identification
- multiaxial experimental protocols for soft tissues
- identification of Yeoh models from mechanical tests
- Gent model parameter identifiability
- incompressible isotropic hyperelastic law calibration
- parameter effects of deformation invariants
- predicting held out loading modes in hyperelasticity

### Model discrimination
Paper relevance: Atlas; OED. Search intents:
- hyperelastic constitutive model selection
- distinguishing hyperelastic material laws
- constitutive model equivalence under finite data
- set valued constitutive model identification
- noise aware hyperelastic model compatibility
- designing tests to discriminate hyperelastic laws
- multiple compatible constitutive models
- nested hyperelastic model families
- model misspecification in hyperelastic fitting
- absolute adequacy versus relative model ranking

### Uncertainty and inverse problems
Paper relevance: OED; Atlas; PI-UNet. Search intents:
- uncertainty quantification in hyperelastic inverse problems
- bounded noise constitutive identification
- noise sensitivity of nonlinear tissue parameters
- model form uncertainty in soft tissue mechanics
- robust constitutive parameter estimation
- regularization of hyperelastic inverse problems
- propagation of displacement noise into material properties
- uncertainty in spatial constitutive maps
- reproducibility of hyperelastic parameters
- validation under unseen deformation conditions

### Inverse elastography
Paper relevance: PI-UNet. Search intents:
- nonlinear inverse elastography
- multiparameter elastography for soft tissue
- hyperelastic parameter reconstruction from displacement fields
- finite deformation inverse elasticity medical imaging
- nonlinear stiffness mapping from volumetric displacement
- constitutive inversion with internal displacement measurements
- heterogeneous soft tissue inverse mechanics
- voxel wise Mooney Rivlin parameter reconstruction
- quasistatic full field inverse elasticity
- mechanical characterization beyond scalar stiffness

### Physics-informed learning
Paper relevance: PI-UNet. Search intents:
- physics informed neural networks for nonlinear inverse elasticity
- physics informed UNet for material characterization
- stress constrained deep learning in elastography
- equilibrium residual loss for hyperelastic inversion
- traction constrained physics informed inverse problems
- mechanics informed learning of spatial constitutive parameters
- 3D UNet for inverse biomechanics
- boundary reaction constraints in inverse mechanics
- constitutive parameter fields from differentiable mechanics
- physics constrained neural networks for heterogeneous tissues

### Volumetric imaging and validation
Paper relevance: PI-UNet. Search intents:
- 3D displacement field inversion biomechanics
- MRI based nonlinear tissue characterization
- finite element synthetic benchmarks inverse elastography
- brain gray white matter mechanical property reconstruction
- tumor like inclusion localization mechanical imaging
- voxelwise hyperelastic imaging validation
- material contrast reconstruction from volumetric data
- strain based inputs for inverse tissue mechanics
- effect of smoothing on nonlinear elastography
- spatial resolution and accuracy in mechanical property maps

### Experimental translation
Paper relevance: OED; PI-UNet; Atlas (conditional). Search intents:
- designing repeatable soft tissue mechanical tests
- validation of nonlinear mechanical imaging using phantoms
- mechanics based soft tissue lesion characterization
- experimental feasibility of multiaxial tissue loading
- effect of load diversity on inverse elastography
- identifiability in heterogeneous biological tissues
- constitutive characterization with limited experimental observations
- finite element inverse modeling of soft tissue
- comparison of mechanical characterization methods
- reproducible protocols for nonlinear biomechanics

## Evaluation protocol

Use the 100 neutral queries in `_data/discovery_benchmark.json`. Test platforms independently with a fresh context, recorded date, location/language where available, and search enabled where relevant. Do not include the author's identity, titles, DOIs, or website in query text. Record actual results only: top-10 organic result presence, highest rank, correct paper DOI and citation accuracy, relevance, and direct links to evidence. An AI response is not a publication citation. Record missing platform access as not measured; do not infer results from another engine. Treat the 10 negative controls as a false-positive check; judge relevance based on the actual question, not a mandatory citation. Use Search Console queries, impressions, clicks, indexing, and position as separate signals.

## Publishing rules

Strengthen an existing guide before making a new page if intent overlaps. Use equations, assumptions, comparisons, tested code, original diagrams or data where useful. Cite foundational and competing work, disclose authorship, distinguish peer-reviewed publications from preprints, verify bibliographic claims, and avoid duplicate pages or artificial backlinks. Prefer distinct open research tools and datasets on external platforms. Google's guidance: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide and https://developers.google.com/search/docs/essentials/spam-policies. No guaranteed ranking or citation rate.

## Baseline (2026-11-30)

Search Console screenshot: 67 total search clicks over displayed Aug–Nov period; 14 indexed pages, 18 not indexed. Verified sitemap record last read Nov 25, 23 discovered pages; current live sitemap has 34 URLs. No author-neutral benchmark ranking or AI citation rate has been measured yet. Keep these metrics separate.
