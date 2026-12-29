---
layout: publication
slug: constitutive-compatibility-atlas
permalink: /publications/constitutive-compatibility-atlas/
title: "Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization"
short_title: Constitutive compatibility atlas
description: Noise-aware set-valued hyperelastic model-family identification under bounded error.
lang: en
dir: ltr
alternate_url: /fa/publications/constitutive-compatibility-atlas/
authors:
  - Amirreza Asadi
  - Kaveh Laksari
journal: "bioRxiv (preprint; not peer reviewed)"
year: 2026
publication_date: "2026-10-14"
doi: 10.64898/2026.10.12.758616
code_url: "https://github.com/aasad009/constitutive-compatibility-atlas"
bibliographic_records:
  - label: "PubMed"
    url: "https://pubmed.ncbi.nlm.nih.gov/42999324/"
  - label: "OpenAlex"
    url: "https://openalex.org/W7221806976"
  - label: "PubMed Central preprint record"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/"
  - label: "Semantic Scholar (preprint record)"
    url: "https://www.semanticscholar.org/paper/bb6458f796c5bff9c44c67bb404565389a308856"
  - label: "Sciety (preprint version history)"
    url: "https://sciety.org/articles/activity/10.64898/2026.10.12.758616"
  - label: "Zenodo: archived code and data (v1; separate dataset DOI)"
    url: "https://doi.org/10.5281/zenodo.22818725"
  - label: "DataCite: registered dataset metadata (JSON)"
    url: "https://api.datacite.org/dois/10.5281/zenodo.22818725"
  - label: "Amirreza Asadi — ORCID"
    url: "https://orcid.org/0009-0004-6941-8808"
  - label: "Kaveh Laksari — ORCID"
    url: "https://orcid.org/0000-0002-7570-4796"
abstract_html: >-
  <p>If two material models predict stresses that differ by less than the measurement error, how can they be distinguished? This preprint examines which incompressible isotropic hyperelastic families can reproduce mechanical responses over a specified deformation domain and within a declared discrepancy tolerance.</p><p>Several families may remain compatible, or none of the examined families may reproduce the response to the required accuracy. These outcomes depend on the candidate library, admissible parameter bounds and error assumptions.</p><p>See the <a href="https://pubmed.ncbi.nlm.nih.gov/42999324/">PubMed record</a> for the original abstract and publication status.</p>
seo_sections:
  - heading: "Which additional experiment could distinguish the models?"
    body: >-
      <p>Two models may give nearly identical responses in uniaxial tension but differ in shear. The atlas helps identify deformations for which differences between compatible predictions may exceed the error tolerance. Such deformations can guide selection of the next experiment.</p>
  - heading: "Publication status and data access"
    body: >-
      <p>This <a href="https://doi.org/10.64898/2026.10.12.758616">preprint</a> was posted on bioRxiv on October 14, 2026 and has not been peer reviewed. For the associated code and data, use the <a href="https://doi.org/10.5281/zenodo.22818725">archived Zenodo version</a>, which has a separate identifier.</p>
  - heading: "Reproducibility and version-specific citation"
    body: >-
      <p>For the scientific method and findings, cite Asadi and Laksari (2026), <a href="https://doi.org/10.64898/2026.10.12.758616">Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization</a>, the bioRxiv preprint posted October 14, 2026 (not peer reviewed).</p><p>For the associated code and data, cite Asadi and Laksari (2026), <em>Noise-Aware Constitutive Compatibility Atlas: Code and Data</em>, Zenodo, <a href="https://doi.org/10.5281/zenodo.22818725">version-specific dataset DOI 10.5281/zenodo.22818725</a>. The preprint's data-availability statement identifies the archived atlas, certification and experimental-validation outputs, and analysis notebook. The <a href="https://github.com/aasad009/constitutive-compatibility-atlas">working code repository</a> may evolve independently of the archived version. The dataset DOI is not a second publication of the manuscript.</p>
  - heading: "Trace the external validation data"
    body: >-
      <p>The preprint's data-availability section points to two independent data sources: <a href="https://github.com/llamm-de/thermalCANN/tree/main/data/Treloar">Treloar rubber data in thermalCANN</a> and the <a href="https://github.com/dhnp90/HyperSmart/tree/main/src/material_repository">human-brain material data in HyperSmart</a>. For the rubber experiments, cite <a href="https://doi.org/10.1039/TF9444000059">Treloar (1944)</a> and the digitized-data source <a href="https://doi.org/10.1007/s00419-012-0610-z">Steinmann, Hossain and Possart (2012)</a>; for the original brain experiments, cite <a href="https://doi.org/10.1016/j.actbio.2016.10.036">Budday et al. (2017), Mechanical characterization of human brain tissue</a> (reference 18 of the preprint). These are external sources, not datasets collected by the Atlas authors.</p><p>For a reproduction, begin with the version-specific archived analysis outputs above, then trace the external inputs to the data-availability statement. Record the exact input revisions, loading modes, stress convention, and preprocessing before comparing numerical results. The repository links are current entry points, not verified immutable input revisions; no fresh reproduction is claimed here.</p>
contributions:
  - Set-valued constitutive compatibility under bounded error
  - Identification of potentially separating deformations
  - Explicit recognition of inadequate candidate libraries
methods:
  - label: Scope
    value: Incompressible isotropic hyperelasticity
  - label: Input
    value: Mechanical response, deformation domain, parameter bounds and discrepancy tolerance
  - label: Output
    value: Compatible families rather than a forced model winner
bibtex: |-
  @article{Asadi2026CompatibilityAtlas,
    author = {Asadi, Amirreza and Laksari, Kaveh},
    title = {Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization},
    journal = {bioRxiv},
    note = {Preprint, posted October 14, 2026; not peer reviewed},
    year = {2026},
    doi = {10.64898/2026.10.12.758616}
  }
---
