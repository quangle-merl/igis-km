// Question bank for the "Ask iGIS-KM" page.
// Every answer is a fixed text written from the sources listed with it; nothing is generated at run time.
// map: layer shown beside the answer (see ask.js); null keeps the current map.
window.ASK_TOPICS = [
  { id: 'km', label: 'Knowledge management approach' },
  { id: 'research', label: 'Research and publications' },
  { id: 'pilot', label: 'The iGIS pilot' },
  { id: 'guideline', label: 'iGIS Guideline' },
  { id: 'learning', label: 'Lessons and learning' }
];

window.ASK_QA = [
  // ---------------------------------------------------------------- KM approach
  {
    id: 'what-is', topic: 'km', map: 'dn_points',
    q: 'What is iGIS-KM and what problem does it address?',
    kw: 'igis-km what is about overview problem purpose system platform evidence base',
    a: `<p>iGIS-KM (Integrated GIS into Knowledge Management) puts a programme's evidence on a map. It keeps three things together that nonprofit teams usually hold in separate places: where services are delivered, what results they achieve, and what the team learns along the way.</p>
<p>The problem comes from the iGIS pilot. Coordinates were collected but never joined to indicator records, maps were made for reports but not used for analysis, and lessons stayed in documents that were rarely reopened. iGIS-KM links field data, official records and published research in one protected evidence base, so a team can check results by place and reuse what it learned in the next programme.</p>
<p>This site is a public demonstration of the pilot evidence base. An open iGIS-KM toolkit is planned and has not yet been released.</p>`,
    src: [['Home page', 'index.html'], ['iGIS Guideline, Section 1.1', 'guideline.html'], ['About', 'about.html']],
    next: ['why-nonprofit', 'connect', 'pilot-what']
  },
  {
    id: 'why-nonprofit', topic: 'km', map: null,
    q: 'Why do nonprofits need a different knowledge management approach from businesses?',
    kw: 'nonprofit ngo different business for-profit why km approach tacit turnover memory volunteers',
    a: `<p>Most knowledge management theory was built on for-profit firms. Nonprofits create and keep knowledge under different conditions, and Dr. Le's research set out to describe those conditions.</p>
<p>Interviews with senior and founding members of 31 Thai nonprofit organizations showed that their knowledge resources are mostly people, practices and partnerships, and that much of the knowledge is tacit (Le &amp; Tuamsuk, 2021). The same study observed that high staff turnover makes organizational memory hard to build. Kimani, Ocholla and Jiyane (2025) later tested this observation with their own data from health-sector NGOs in Kenya and reported that it holds.</p>
<p>For iGIS-KM this means knowledge has to be captured inside routine work, such as monitoring visits and data checks, and kept in a shared evidence base that outlasts any one project or staff member.</p>`,
    src: [['Le & Tuamsuk (2021), JISTaP 9(3)', 'https://doi.org/10.1633/JISTAP.2021.9.3.4'], ['Kimani, Ocholla & Jiyane (2025), SAJIM 27(1)', 'https://doi.org/10.4102/sajim.v27i1.2008']],
    next: ['km-npo', 'seci', 'cited']
  },
  {
    id: 'km-npo', topic: 'km', map: null,
    q: 'What is the KM-NPO model?',
    kw: 'km-npo model kmnpo knowledge management model nonprofit information development 2025 variables',
    a: `<p>KM-NPO is a knowledge management model for nonprofit organizations, published in <i>Information Development</i> (Le &amp; Tuamsuk, 2025). A first conceptual version was presented at ICEBT 2019.</p>
<p>The model was built with mixed methods in Thailand: in-depth interviews with 31 senior nonprofit leaders and a national survey of about 213 nonprofit representatives. It has four components: knowledge sharing, technology and knowledge resources, knowledge needs, and knowledge creation. Separately, it names four enablers that decide whether these components work in practice: organizational culture, technology infrastructure, leadership and trust.</p>
<p>iGIS-KM puts the model into practice. The evidence base and its maps are the technology and knowledge resources; monitoring and evaluation questions set the knowledge needs; and lessons recorded with the places and records they concern support knowledge creation and sharing.</p>`,
    src: [['Le & Tuamsuk (2025), Information Development 41(1)', 'https://doi.org/10.1177/02666669231192855'], ['Le & Tuamsuk (2019), ICEBT \u201919, ACM', 'https://doi.org/10.1145/3355166.3355178']],
    next: ['enablers', 'connect', 'papers']
  },
  {
    id: 'enablers', topic: 'km', map: null,
    q: 'What are the four knowledge management enablers, and why do they matter?',
    kw: 'enablers four culture leadership trust technology infrastructure conditions',
    a: `<p>The KM-NPO model paper names four enablers that decide whether knowledge management takes hold in a nonprofit: organizational culture, technology infrastructure, leadership and trust (Le &amp; Tuamsuk, 2025).</p>
<p>The iGIS pilot met each of them in practice. Its end-of-project report lists three constraints: limited GIS skills among M&amp;E staff, M&amp;E budgets too thin to fund standalone mapping, and weak demand for spatial evidence from programme teams. The iGIS Guideline answers them as follows:</p>
<ul><li><b>Technology infrastructure:</b> open-source tools (KoboToolbox, QGIS) and location captured inside routine forms, so cost stays low.</li>
<li><b>Leadership:</b> programme managers approve the Spatial Data Plan and use spatial outputs in work planning.</li>
<li><b>Trust:</b> data rules protect people and private businesses by default.</li>
<li><b>Culture:</b> lessons are reviewed at each work-planning cycle, not filed at the end.</li></ul>`,
    src: [['Le & Tuamsuk (2025), Information Development 41(1)', 'https://doi.org/10.1177/02666669231192855'], ['iGIS Guideline, Sections 1.1, 4 and 10', 'guideline.html']],
    next: ['seci', 'start', 'privacy']
  },
  {
    id: 'seci', topic: 'km', map: null,
    q: 'How does knowledge creation (SECI) work in NGOs with tight budgets?',
    kw: 'seci knowledge creation socialization externalization combination internalization tacit explicit budget cost ngo',
    a: `<p>The SECI model (Nonaka and Takeuchi) describes four ways knowledge is converted: socialization (tacit to tacit), externalization (tacit to explicit), combination (explicit to explicit) and internalization (explicit back to tacit). Dr. Le studied how international nonprofit organizations create knowledge in interviews with senior executives of 31 international NGOs in Thailand (Le &amp; Tuamsuk, 2023).</p>
<p>In iGIS each conversion has a place in work that already happens:</p>
<ul><li><b>Externalization:</b> what field staff notice becomes coded attributes and field-note themes in mobile forms.</li>
<li><b>Combination:</b> field records are joined with indicators, city lists and research data in one evidence base.</li>
<li><b>Internalization and socialization:</b> maps and lessons are discussed in team and partner meetings and taken back into fieldwork.</li></ul>
<p>Because location is added to visits that already take place and the software is open source, the main cost is staff time, not new systems (Guideline 4.6).</p>`,
    src: [['Le & Tuamsuk (2023), Journal of Information & Knowledge Management 22(2)', 'https://doi.org/10.1142/S021964922250085X'], ['iGIS Guideline, Sections 4.6 and 6.1', 'guideline.html']],
    next: ['enablers', 'lessons-planning', 'integrated']
  },

  // ---------------------------------------------------------------- Research
  {
    id: 'papers', topic: 'research', map: null,
    q: 'What has Dr. Le published on knowledge management in nonprofits?',
    kw: 'publications papers articles published journals research list books chapters',
    a: `<p>Five journal articles (2021–2025), all with Kulthida Tuamsuk of Khon Kaen University:</p>
<ul><li>Knowledge management model for nonprofit sector in Thailand, <i>Information Development</i> (2025)</li>
<li>Knowledge creation in international non-profit organisations, <i>Journal of Information &amp; Knowledge Management</i> (2023)</li>
<li>Motivational factors promoting knowledge sharing in the non-profit sector in Thailand, <i>Information Development</i> (2023)</li>
<li>Knowledge sharing practices in non-profit sector: a case of an intergovernmental organisation, <i>International Journal of Knowledge and Learning</i> (2023)</li>
<li>Knowledge and technology resources for knowledge management practices of nonprofit organizations in Thailand, <i>JISTaP</i> (2021)</li></ul>
<p>There are also two book chapters with IGI Global (2023, 2024) and conference papers from 2018–2019, including the first conceptual KM model (ACM, ICEBT 2019). On iGIS, there is the gLOCAL Evaluation Week 2025 paper and the iGIS Guideline (2024).</p>`,
    src: [['Publications page', 'publications.html'], ['Google Scholar', 'https://scholar.google.com/citations?hl=en&user=q-Bh1CEAAAAJ'], ['ORCID', 'https://orcid.org/0000-0001-6677-1885']],
    next: ['sharing', 'cited', 'read']
  },
  {
    id: 'sharing', topic: 'research', map: null,
    q: 'What does the research say about knowledge sharing in nonprofits?',
    kw: 'knowledge sharing motivation barriers time staff 213 survey intergovernmental motivational factors',
    a: `<p>Two studies look at knowledge sharing directly.</p>
<ul><li>A case study of an intergovernmental organization in Thailand combined a staff survey with interviews. Lack of time was the most significant barrier to knowledge sharing, even though staff viewed knowledge management very positively (Le &amp; Tuamsuk, 2023, <i>IJKL</i>).</li>
<li>A survey across 213 nonprofit organizations in Thailand tested which intrinsic and extrinsic motivational factors promote knowledge sharing (Le &amp; Tuamsuk, 2023, <i>Information Development</i>).</li></ul>
<p>Both point to the same design rule for iGIS-KM: sharing has to cost staff very little extra time. Location and lessons are therefore recorded inside the forms and reviews teams already use, and the map gives everyone the same reference.</p>`,
    src: [['Le & Tuamsuk (2023), IJKL 16(2)', 'https://doi.org/10.1504/IJKL.2023.129902'], ['Le & Tuamsuk (2023), Information Development 39(2)', 'https://doi.org/10.1177/02666669211047914']],
    next: ['cited', 'km-npo', 'integrated']
  },
  {
    id: 'cited', topic: 'research', map: null,
    q: 'How have other researchers used this work?',
    kw: 'cited citations used other researchers independent impact kenya review confirm',
    a: `<p>The papers are cited by independent researchers in Asia, Africa, Europe and North America. A few examples of how the work was used:</p>
<ul><li><b>Kimani, Ocholla &amp; Jiyane (2025)</b>, <i>South African Journal of Information Management</i>: in a study of health-sector NGOs in Kenya, the authors state that their results confirm the observation that NGOs struggle to build organizational memory because of high staff turnover.</li>
<li><b>Chintalapudi et al. (2026)</b>, Dakota State University, <i>Issues in Information Systems</i>: a systematic review of knowledge management in nonprofits that cites two of the papers.</li>
<li><b>Guo, Song &amp; Chelliah (2026)</b>, <i>Humanities and Social Sciences Communications</i>: the motivational-factors paper helps frame the research problem and one hypothesis in a study of Chinese e-commerce firms.</li>
<li><b>Andhika (2025)</b>, <i>STI Policy and Management Journal</i>: cites the KM model in a study of SECI-based knowledge management in Indonesian local government.</li></ul>
<p>Current citation counts are on Google Scholar.</p>`,
    src: [['Kimani et al. (2025)', 'https://doi.org/10.4102/sajim.v27i1.2008'], ['Chintalapudi et al. (2026)', 'https://doi.org/10.48009/3_iis_2026_138'], ['Guo, Song & Chelliah (2026)', 'https://doi.org/10.1057/s41599-026-08633-7'], ['Google Scholar', 'https://scholar.google.com/citations?hl=en&user=q-Bh1CEAAAAJ']],
    next: ['connect', 'papers', 'why-nonprofit']
  },
  {
    id: 'connect', topic: 'research', map: null,
    q: 'How does the research connect to iGIS-KM?',
    kw: 'connect link research igis-km theory practice endeavor future plan next steps develop validate disseminate',
    a: `<p>The work runs in three steps.</p>
<ol><li><b>Theory.</b> Knowledge management theory comes mostly from the for-profit sector. Dr. Le's doctoral and later research adapted it to nonprofits, which led to the KM-NPO model (2019 conceptual model; published 2025).</li>
<li><b>Practice.</b> The iGIS pilot (August 2023 – October 2024) put part of that model to work by integrating GIS into monitoring and evaluation, so that indicators, field checks and lessons were tied to places.</li>
<li><b>Next.</b> The plan is developing, validating, and openly disseminating iGIS-KM to improve program implementation and accountability in US nonprofit and social-impact organizations.</li></ol>
<p>The third step is future work. The open toolkit, validation studies and training materials have not yet been released.</p>`,
    src: [['Publications page', 'publications.html'], ['iGIS end-of-project report, Nov 2024', null], ['About', 'about.html']],
    next: ['km-npo', 'pilot-what', 'start']
  },
  {
    id: 'read', topic: 'research', map: null,
    q: 'Where can I read the papers?',
    kw: 'read download pdf access papers open access doi copy',
    a: `<p>Each paper has a DOI link on the Publications page that opens the publisher's version. The JISTaP article (2021) is open access. For the others, the publisher page shows the abstract and access options.</p>
<p>Google Scholar and ORCID list all papers in one place. For a copy of a paper or of a conference presentation, contact Dr. Le through LinkedIn or the address on the About page.</p>`,
    src: [['Publications page', 'publications.html'], ['Google Scholar', 'https://scholar.google.com/citations?hl=en&user=q-Bh1CEAAAAJ'], ['ORCID', 'https://orcid.org/0000-0001-6677-1885'], ['LinkedIn', 'https://www.linkedin.com/in/drquang-le/']],
    next: ['papers', 'guideline-full']
  },

  // ---------------------------------------------------------------- Pilot
  {
    id: 'pilot-what', topic: 'pilot', map: 'dn_points',
    q: 'What was the iGIS pilot and when did it run?',
    kw: 'pilot igis when dates run 2023 2024 14 months phases plastic with purpose pwp da nang funding',
    a: `<p>The iGIS pilot, "Piloting the Integration of GIS in Monitoring and Evaluation", ran in Da Nang from 10 August 2023 to 30 October 2024: 14 months, including an approved extension. It was funded by iDE's internal Paul Polak Innovation Fund and worked inside the Plastic with Purpose (PwP) project, which was funded by Danida Market Development Partnerships. Dr. Le was team leader and technical lead.</p>
<p>The pilot had three phases:</p>
<ol><li><b>Preparation</b> (months 1–3): review existing geodata, set standards, build data-capture forms, train field staff, link project indicators to GIS attributes.</li>
<li><b>Data collection and integration</b> (months 4–9): map informal waste actors, validate records by ground-truthing and cross-checks, load them into QGIS.</li>
<li><b>Analysis and sharing</b> (months 9–14): analyse and map patterns, discuss wider use with project and MERL teams, write the guideline.</li></ol>`,
    src: [['iGIS end-of-project report, Nov 2024', null], ['Da Nang dashboard', 'danang/index.html']],
    next: ['integrated', 'points', 'used']
  },
  {
    id: 'integrated', topic: 'pilot', map: null,
    q: 'What does "Integrated GIS" mean in practice?',
    kw: 'integrated gis meaning practice difference gis vs igis results chain unique id embed workflow',
    a: `<p>GIS is a general system for capturing, storing, analysing and showing geographic data. Integrated GIS (iGIS) builds those functions into the M&amp;E workflow, so that location is captured, checked and analysed as part of each indicator record instead of as a separate mapping product.</p>
<p>In practice:</p>
<ul><li>Coordinates are captured in the same mobile form as the indicator data.</li>
<li>Every mapped feature carries the same unique ID as its M&amp;E record, so the two can be joined.</li>
<li>Only records that pass validation enter the master dataset.</li>
<li>Each level of the results chain asks a spatial question: where resources go (inputs), what coverage was delivered (outputs), where behaviour changed (outcomes), and whether change is linked to the intervention after context is controlled (impact).</li></ul>`,
    src: [['iGIS Guideline, Sections 2.1–2.3', 'guideline.html'], ['iGIS end-of-project report, Nov 2024', null]],
    next: ['lifecycle', 'points', 'principles']
  },
  {
    id: 'points', topic: 'pilot', map: 'dn_hot',
    q: 'How were the 986 waste points turned into M&E evidence?',
    kw: '986 waste points evidence hot spots clustering dumpsites collection points distance service gap analysis findings',
    a: `<p>The PwP project had located 986 waste points in 2022, but without monitoring information. The pilot cleaned the records, linked them to project indicators and analysed them with spatial statistics. That changed the question from "how many points" to "where the system fails":</p>
<ul><li><b>Clustering.</b> Dumpsites, collection points and junk shops are all strongly clustered (Clark–Evans R of 0.56, 0.65 and 0.57).</li>
<li><b>Hot spots.</b> On a 500 m grid, 139 hot-spot cells (about 35 km², under 9% of the gridded area) hold 371 points, or 37.6%. Re-running the test with wider study areas adds cells at the edges but keeps the same core.</li>
<li><b>Service gaps.</b> The median illegal dumpsite lies 361 m from the nearest municipal collection point; 117 lie more than 500 m away.</li>
<li><b>Risk.</b> 77.6% of collection points were rated high for leakage risk.</li>
<li><b>Completeness.</b> 236 of 237 junk shops sell to aggregators, yet only one aggregator was mapped, so flow analysis has to wait.</li></ul>
<p>The map shows the hot-spot cells.</p>`,
    src: [['iGIS Guideline, Section 11', 'guideline.html'], ['Da Nang dashboard', 'danang/index.html'], ['gistar_500m_cells.csv', 'danang/downloads/gistar_500m_cells.csv']],
    next: ['gap', 'quality', 'lessons-main']
  },
  {
    id: 'gap', topic: 'pilot', map: 'dn_gap',
    q: 'Where are illegal dumpsites far from municipal collection points?',
    kw: 'dumpsite distance far collection point gap 500 m service coverage illegal dumping',
    a: `<p>The map colours each of the 383 illegal dumpsites by its distance to the nearest of the 353 municipal collection points, computed here from the public data on this site (straight-line distance, UTM zone 49N).</p>
<p>The guideline reports a median distance of 361 m, with 117 dumpsites more than 500 m and 10 more than 1 km from formal collection. It treats this as a hypothesis, not a finding about cause: distance to formal collection may drive illegal dumping, and the project can test it by siting new collection points or recovery facilities in the gaps and watching whether dumpsites persist.</p>`,
    src: [['iGIS Guideline, Section 11.3', 'guideline.html'], ['public_waste_points.csv', 'danang/downloads/public_waste_points.csv']],
    next: ['points', 'used', 'lessons-planning']
  },
  {
    id: 'used', topic: 'pilot', map: 'dn_points',
    q: 'How was iGIS used by project staff and partners?',
    kw: 'used use partners government staff adoption shared evergreen glimer agriculture community of practice who uses',
    a: `<p>Uses recorded so far:</p>
<ul><li>Results of the waste-point mapping were presented to PwP's government partners in Da Nang in March 2023.</li>
<li>The waste-point data were shared through Google Earth with Evergreen Labs, a commercial partner of the PwP project.</li>
<li>The approach was presented to the Inclusive MERL Community of Practice in May 2024.</li>
<li>GIS was then applied in the GLIMER agriculture project to test survey forms, identify market actors and collect baseline geodata.</li></ul>
<p>To be precise about scale: iGIS has been used inside iDE Vietnam only. Sharing data with a partner is not the same as adoption, and no outside organization has adopted iGIS yet.</p>`,
    src: [['iGIS end-of-project report, Nov 2024', null], ['iGIS Guideline, Section 12.2', 'guideline.html']],
    next: ['extend', 'start', 'lessons-main']
  },
  {
    id: 'extend', topic: 'pilot', map: 'nt',
    q: 'How was iGIS extended to Nha Trang and compared with other cities?',
    kw: 'nha trang extension other cities compare compose six cities hanoi ho chi minh 2024 collaborators city list',
    a: `<p>Three sources were added after the Da Nang pilot, each under the same data rules:</p>
<ul><li><b>Nha Trang (2024).</b> Field collaborators organized by Dr. Le mapped 97 scrap-purchasing facilities of five types across 25 wards and communes. With waste-composition sampling, the estimate is that the city generates 85.2 tonnes of plastic a day and the informal chain recovers about 6.96 tonnes (8.2%).</li>
<li><b>Da Nang city list (2020).</b> The city's list of 338 facilities in 49 wards and communes adds context on the informal sector. Together with the pilot and research data, it puts Da Nang's informal sector at 237 to 338 businesses.</li>
<li><b>Six cities (2019–2021).</b> Published COMPOSE research data on informal aggregators in Hanoi, Ho Chi Minh City, Da Nang, Nha Trang, Buon Ma Thuot and Vinh allow side-by-side comparison.</li></ul>
<p>The map shades wards and communes by number of facilities and marks the 1 km cells that hold 5 or more.</p>`,
    src: [['Nha Trang page', 'nhatrang.html'], ['Vietnamese cities page', 'cities.html'], ['Nguyen et al. (2021), Data in Brief 36', 'https://doi.org/10.1016/j.dib.2021.106979']],
    next: ['privacy', 'points', 'connect']
  },

  // ---------------------------------------------------------------- Guideline
  {
    id: 'guideline-what', topic: 'guideline', map: null,
    q: 'What is the iGIS Guideline and who is it for?',
    kw: 'guideline what who for readers audience sections annexes standard technical 2024',
    a: `<p>The iGIS Guideline (November 2024) is the operational standard written from the pilot, with Dr. Le as project and technical lead. It sets out how spatially referenced indicators are defined, captured, quality-assured, stored, analysed and shared. It has 12 sections and 7 annexes of templates and checklists, and its methods follow published practice in GIS for M&amp;E (Moise et al., 2015; Mundy and Mabiso, 2022).</p>
<p>It tells each reader where to start:</p>
<ul><li>Country or programme directors: Sections 1–4 and 12, then the minimum requirements and costs.</li>
<li>M&amp;E managers and officers: Sections 2–8 and 10.</li>
<li>GIS specialists: Sections 5–9.</li>
<li>Field staff and enumerators: Section 6.</li>
<li>Proposal writers: Sections 3, 4 and 12, plus the budget lines.</li></ul>
<p>Its minimum requirements apply to every project that reports at least one spatially referenced indicator.</p>`,
    src: [['Guideline page', 'guideline.html']],
    next: ['principles', 'lifecycle', 'guideline-full']
  },
  {
    id: 'principles', topic: 'guideline', map: null,
    q: 'What are the five guiding principles of the guideline?',
    kw: 'principles five guiding rules fitness purpose one indicator layer schema duplication reproducibility do no harm',
    a: `<ol><li><b>Fitness for purpose.</b> Georeference only where location changes a decision, a measurement or an inference. Every coordinate has a collection cost.</li>
<li><b>One indicator, one layer, one schema.</b> Each spatial indicator has a single standard layer with a controlled set of attributes.</li>
<li><b>Integration, not duplication.</b> Location is captured inside routine M&amp;E forms, not in parallel mapping exercises.</li>
<li><b>Reproducibility.</b> Every map or figure in a report can be rebuilt from versioned data and a documented processing chain.</li>
<li><b>Do no spatial harm.</b> Exact locations of people and private businesses are personal data and are protected by default.</li></ol>`,
    src: [['iGIS Guideline, Section 1.3', 'guideline.html']],
    next: ['lifecycle', 'privacy', 'start']
  },
  {
    id: 'lifecycle', topic: 'guideline', map: null,
    q: 'What are the six stages of the iGIS data lifecycle?',
    kw: 'lifecycle life cycle stages six steps define capture validate integrate store analyse disseminate learning loop',
    a: `<ol><li><b>Define:</b> the spatial indicators, unit of observation and layer schema.</li>
<li><b>Capture:</b> points, routes and areas recorded in routine mobile forms, with accuracy logged.</li>
<li><b>Validate:</b> checks on geometry, coordinate system, logic and agreement with reported indicator values.</li>
<li><b>Integrate and store:</b> each feature joined to its M&amp;E record by a unique ID in a master GeoPackage. Only records that pass validation enter.</li>
<li><b>Analyse:</b> proximity, clustering, hot spots and change over time.</li>
<li><b>Use and disseminate:</b> maps, dashboards, decisions, donor and learning products.</li></ol>
<p>A learning loop closes the cycle: what the analysis shows is used to revise targets and sampling for the next round. Integration happens at stage 4.</p>`,
    src: [['iGIS Guideline, Section 2.3', 'guideline.html']],
    next: ['quality', 'lessons-planning', 'integrated']
  },
  {
    id: 'privacy', topic: 'guideline', map: 'dn_business',
    q: 'How does the guideline protect personal and business data?',
    kw: 'privacy protect personal data business confidential security consent decree 13 aggregation grid masking classes',
    a: `<p>A precise location linked to a household or a named business is personal data. Under Vietnam's Decree 13/2023/ND-CP, location data is a sensitive category that needs explicit consent and stronger protection. The guideline therefore:</p>
<ul><li>sorts data into four classes: public, internal, restricted and confidential;</li>
<li>keeps names and phone numbers in a separate key table, away from the spatial layer;</li>
<li>shares private businesses only as counts per commune or per 500 m to 1 km cell, and suppresses cells with fewer than 5 features;</li>
<li>masks or coarsens coordinates and strips photo locations before anything is shared outside the team.</li></ul>
<p>On this site, dumpsites and municipal collection points are public sites and appear as points. Junk shops and other private businesses appear only as counts by district, or per 1 km cell where a cell holds 5 or more, as on this map. Smaller cells are not shown, and no names, phone numbers or addresses are published.</p>`,
    src: [['iGIS Guideline, Section 10', 'guideline.html'], ['Data-protection rules (GitHub)', 'https://github.com/quangle-merl/igis-km/blob/main/docs/data-protection.md']],
    next: ['quality', 'guideline-full', 'start']
  },
  {
    id: 'guideline-full', topic: 'guideline', map: null,
    q: 'Can I get the full guideline?',
    kw: 'full guideline download pdf copy request get access toolkit open release',
    a: `<p>The full guideline is the internal standard of the iGIS pilot and has not been openly released. A summary of its content, principles, lifecycle and data rules is on the Guideline page.</p>
<p>An open version is planned as part of the iGIS-KM toolkit. Until then, the full guideline is available on request from Dr. Le; contact details are on the About page.</p>`,
    src: [['Guideline page', 'guideline.html'], ['About', 'about.html']],
    next: ['guideline-what', 'start', 'connect']
  },

  // ---------------------------------------------------------------- Learning
  {
    id: 'lessons-main', topic: 'learning', map: null,
    q: 'What were the main lessons from the pilot?',
    kw: 'lessons learned main key learning questions recommendations pilot',
    a: `<p>The end-of-project report answers four learning questions:</p>
<ol><li><b>Engage stakeholders early, and keep revisiting data needs.</b> Early engagement kept data collection tied to project decisions, and data needs shifted as the project changed.</li>
<li><b>Do not cut validation.</b> It is the step most often dropped under time pressure, and dropping it damages data integrity.</li>
<li><b>Maps persuade, but people need help reading them.</b> Visuals were the most convincing output when they came with clear titles and explanations.</li>
<li><b>Plan for sustainability.</b> Continued use depends on refresher training and budgeted support, not a one-off set-up.</li></ol>
<p>The Da Nang dashboard lists eleven lessons across the data lifecycle, each with the design change it led to.</p>`,
    src: [['iGIS end-of-project report, Nov 2024', null], ['Da Nang dashboard, lessons', 'danang/index.html']],
    next: ['data-design', 'lessons-planning', 'start']
  },
  {
    id: 'data-design', topic: 'learning', map: null,
    q: 'What went wrong with data design, and how was it fixed?',
    kw: 'data design wrong problems mistakes errors fixed schema duplicates names phone ranges text others field',
    a: `<p>Re-analysing the waste-point data showed problems that the guideline now prevents:</p>
<ul><li>158 records held owner names or phone numbers in the analysis tables. <i>Fix:</i> personal data kept in a restricted key table.</li>
<li>18 pairs of points (36 records) shared identical coordinates with no note that they were co-located. <i>Fix:</i> duplicate checks at capture and a co-location field.</li>
<li>A 72-column merged table with a misspelt coordinate field and unlabelled class-specific columns. <i>Fix:</i> one controlled schema per layer.</li>
<li>Ranges stored as text ("0–200 kg") and free-text "Others" answers. <i>Fix:</i> ordinal codes with minimum and maximum fields, and closed choice lists.</li>
<li>District names without official codes, and a map scale bar in miles. <i>Fix:</i> administrative codes and metric scale bars.</li></ul>
<p>Checks run for this site in December 2026 added two more: volume answers that disagree with each other, and burning at dumpsites recorded only in free-text notes.</p>`,
    src: [['iGIS Guideline, Table 11.4', 'guideline.html'], ['Da Nang dashboard, lessons', 'danang/index.html']],
    next: ['quality', 'privacy', 'lessons-main']
  },
  {
    id: 'quality', topic: 'learning', map: 'dn_points',
    q: 'How were data quality and duplicates checked?',
    kw: 'quality qa checks duplicates validation verify accuracy spot check three tier ground truthing',
    a: `<p>During the pilot, field data were validated by ground-truthing and by cross-checking against existing datasets, with regular checks and peer validation. The guideline turns this into three tiers:</p>
<ol><li><b>Automated checks at every sync:</b> coordinate system, valid geometry, empty coordinates, points outside the project area, accuracy above 10–20 m, exact duplicates and same-class points within 5 m.</li>
<li><b>Weekly visual review:</b> each layer is checked over satellite imagery for implausible locations and for offsets from one enumerator or device.</li>
<li><b>Each reporting period:</b> layer counts are compared with the values in the indicator tracking table, any gap above 5% is investigated, and 5–10% of each enumerator's points are revisited.</li></ol>
<p>Applied to the pilot data, these checks would have caught the 18 duplicate coordinate pairs and the 158 records with contact details before the data were shared.</p>`,
    src: [['iGIS Guideline, Section 7', 'guideline.html'], ['iGIS end-of-project report, Nov 2024', null]],
    next: ['data-design', 'lifecycle', 'lessons-planning']
  },
  {
    id: 'lessons-planning', topic: 'learning', map: null,
    q: 'How were lessons fed back into planning?',
    kw: 'lessons feed back planning adaptation learning loop spatial data plan review work planning use lessons',
    a: `<p>Three mechanisms connect lessons to decisions:</p>
<ul><li><b>The Spatial Data Plan</b> is a short annex to each project's M&amp;E plan. It is reviewed at every work-planning cycle, so new data needs are picked up while the project runs.</li>
<li><b>The learning loop</b> in the data lifecycle sends analysis results back into targets and sampling for the next round of data collection.</li>
<li><b>Lesson-to-response records.</b> Each lesson is written with the design change it led to (for example: validation was cut under time pressure, so the guideline adds three-tier QA with staff time and quality gates). The guideline itself is reviewed every year or when a new programme adopts iGIS.</li></ul>
<p>On the Da Nang dashboard, each lesson is linked to the records and maps it concerns, so the evidence behind it can be checked.</p>`,
    src: [['iGIS Guideline, Sections 2.3, 4.1 and 12.1', 'guideline.html'], ['Da Nang dashboard, lessons', 'danang/index.html']],
    next: ['start', 'lessons-main', 'seci']
  },
  {
    id: 'start', topic: 'learning', map: null,
    q: 'What would an organization need to start using this approach?',
    kw: 'start begin adopt organization need requirements minimum cost staff tools hardware software pilot partner',
    a: `<p>The guideline's minimum requirements for a project are modest:</p>
<ul><li>one M&amp;E staff member with practical GIS skills (tested with a task, since self-reported skills proved unreliable), and enumerators trained in the field protocol;</li>
<li>a written Spatial Data Plan, a quality-assurance log and a data-protection screening;</li>
<li>KoboToolbox and QGIS (both open source), GPS-enabled Android devices and one GIS workstation;</li>
<li>at least one quality-checked spatial indicator or map in each periodic report.</li></ul>
<p>The Da Nang pilot ran with 2 laptops and 4 tablets, enough for a single-city project. The open iGIS-KM toolkit that would package these templates is still planned. Organizations interested in a pilot, a data partnership or an exchange on methods can contact Dr. Le through the About page.</p>`,
    src: [['iGIS Guideline, Annex A and Section 4', 'guideline.html'], ['About', 'about.html']],
    next: ['guideline-full', 'enablers', 'what-is']
  }
];
