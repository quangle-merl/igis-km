# Lessons and evidence-of-use records for the iGIS dashboard, transcribed from project documents.
# Sources (L10 and L11 come from checks run on this dashboard): iGIS end-of-project (EOP) report, 30 Nov 2024; iGIS Guideline, Nov 2024 (Tables 11.4, 12.1; Section 11.6);
# presentation to PwP government partners, 31 Mar 2023; Paul Polak Innovation Fund grant agreement, Jul 2023;
# Quang Ngoc Le (account of the partner meeting and of data sharing with Evergreen Labs).
import json, sys
OUT = sys.argv[1]
CODE = open(__file__).read()
lessons = [
  {'id': 'L1', 'stage': 'Planning', 'lesson': 'Engaging stakeholders early kept data collection aligned with project decisions, and data needs shifted as the project evolved.', 'response': 'Spatial Data Plan reviewed at each work-planning cycle (Guideline 4.1).', 'source': 'EOP report 2024, learning question 1', 'link': 'all'},
  {'id': 'L2', 'stage': 'Validation', 'lesson': 'Validation is the step most often cut under time pressure, and skipping it compromises data integrity.', 'response': 'Three-tier quality assurance with staff time and quality gates (Guideline 7).', 'source': 'EOP report 2024, learning question 2', 'link': 'dup'},
  {'id': 'L3', 'stage': 'Data design', 'lesson': 'Records with identical coordinates were captured without a co-location flag (18 pairs, 36 records).', 'response': 'Duplicate check at capture and a co-located field (Guideline 6.3, 7.2).', 'source': 'Guideline Table 11.4', 'link': 'dup'},
  {'id': 'L4', 'stage': 'Privacy', 'lesson': 'Owner names and phone numbers sat in the analytical tables (158 records).', 'response': 'Personal data held in a restricted key table, apart from analysis (Guideline 6.2, 10.3).', 'source': 'Guideline Table 11.4', 'link': 'pii'},
  {'id': 'L5', 'stage': 'Completeness', 'lesson': 'Only one aggregator was mapped, although 236 of 237 junk shops sell to aggregators, so value-chain flows cannot yet be analysed.', 'response': 'Judge completeness against the value chain; map the aggregator tier before any flow analysis (Guideline 11.4, 11.6).', 'source': 'Guideline Section 11.4', 'link': 'agg'},
  {'id': 'L6', 'stage': 'Data design', 'lesson': 'Ranges stored as text and free-text "Others" answers limited what could be inferred.', 'response': 'Ordinal codes with minimum and maximum fields, and closed choice lists (Guideline 5.5).', 'source': 'Guideline Table 11.4', 'link': 'binned'},
  {'id': 'L7', 'stage': 'Analysis', 'lesson': 'Spatial statistics moved the discussion from how many points there are to where the system fails.', 'response': 'Report clustering, service gaps and hot spots with every map (Guideline 8, 11.6).', 'source': 'Guideline Section 11.6', 'link': 'hot'},
  {'id': 'L8', 'stage': 'Communication', 'lesson': 'Maps were the most persuasive output, but stakeholders needed help to read them.', 'response': 'Finding-led titles, method notes and products for each audience (Guideline 9).', 'source': 'EOP report 2024, learning question 3', 'link': 'all'},
  {'id': 'L9', 'stage': 'Sustainability', 'lesson': 'Continued use depends on refresher training and budgeted support, not on a one-off set-up.', 'response': 'Budget lines and a competency profile for GIS in MERL (Guideline Annexes E, F).', 'source': 'EOP report 2024, learning question 4', 'link': 'none'},
  {'id': 'L10', 'stage': 'Data design', 'lesson': 'Normal-day and monthly volume bands disagree for some junk shops, so volumes cannot be totalled reliably.', 'response': 'One volume question with explicit units and reference period, checked against the other at entry (Guideline 5.5, 7).', 'source': 'Consistency check on this dashboard, Dec 2026', 'link': 'volcons'},
  {'id': 'L11', 'stage': 'Data design', 'lesson': 'Burning at dumpsites was recorded only in free-text notes, for under half of the sites.', 'response': 'Add a coded burning question to the dumpsite form, as already used for collection points (Guideline 5.5).', 'source': 'Field-note coding on this dashboard, Dec 2026', 'link': 'idsburn'},
]
uses = [
  {'order': 1, 'when': '2022', 'who': 'PwP project team', 'what': 'Field mapping of waste points across Da Nang with handheld GPS and field forms (Waste Point Mapping Initiative).', 'use': 'Created the point inventory that the iGIS pilot later validated and integrated into MERL.', 'source': 'Waste Point Mapping presentations, 2022'},
  {'order': 2, 'when': 'Mar 2023', 'who': 'Government partners of PwP in Da Nang', 'what': 'Presentation of a geospatial platform for plastic-waste management in Da Nang: method, initial results and options for integration.', 'use': 'Partners welcomed the approach as a basis for managing waste points in the city.', 'source': 'Partner presentation, 31 Mar 2023'},
  {'order': 3, 'when': 'During PwP', 'who': 'Evergreen Labs, PwP commercial partner', 'what': 'Waste-point layers shared as Google Earth (KMZ) files.', 'use': 'The partner received the mapped waste points in a format it can open without GIS software.', 'source': 'Project records (KMZ deliverable)'},
  {'order': 4, 'when': 'Jul 2023', 'who': "iDE's Paul Polak Innovation Fund", 'what': 'Pilot grant to integrate GIS into monitoring and evaluation (iGIS), 14 months to Oct 2024.', 'use': 'Funded validation, consolidation and integration of the dataset into the PwP MERL system.', 'source': 'Grant agreement, Jul 2023'},
  {'order': 5, 'when': 'Dec 2023', 'who': 'Dong A University seminar audience', 'what': 'GIS in waste management presented at a seminar on climate-change strategy.', 'use': 'Shared the method with an academic audience outside iDE.', 'source': 'EOP report 2024'},
  {'order': 6, 'when': '2024', 'who': 'GLIMER project (agriculture)', 'what': 'iGIS applied to test survey forms, identify market actors and set up a project GIS database.', 'use': 'Transfer of the approach to a second sector.', 'source': 'EOP report 2024'},
  {'order': 7, 'when': '2024', 'who': "iDE's Inclusive MERL Community of Practice", 'what': 'Knowledge-sharing event on the iGIS pilot.', 'use': 'Shared lessons with MERL staff across iDE country programs.', 'source': 'EOP report 2024'},
  {'order': 8, 'when': '2024', 'who': 'External donors', 'what': 'iGIS included in proposals (DFAT MAP2; F5 small grants).', 'use': 'Spatial indicators and GIS budget lines built into new project designs.', 'source': 'EOP report 2024'},
  {'order': 9, 'when': 'Nov 2024', 'who': 'iDE Vietnam projects', 'what': 'iGIS Guideline issued as the operational standard for spatial indicators in MERL.', 'use': 'Applies to every iDE Vietnam project that reports a spatially referenced indicator.', 'source': 'iGIS Guideline, Nov 2024'},
]
meta = [{'label': 'knowledge.py', 'value': CODE, 'type': 'code', 'lang': 'python'}]
json.dump({'rows': lessons, 'meta': meta}, open(f'{OUT}/lessons.json', 'w'), ensure_ascii=False)
json.dump({'rows': uses, 'meta': meta}, open(f'{OUT}/uses.json', 'w'), ensure_ascii=False)
print(len(lessons), len(uses))
