# Residential exemption review - 6 November 2026

The existing monthly exemption and selected-property allocation are supported within their declared scope. No proven numerical defect was found in those components. This review does not establish a complete rental assessment or comprehensive legal review.

## Direct evidence

Fresh downloads of the official-hosted exemption law and Tax Authority2025guide match the existing originals byte-for-byte. The two-page law was read in full; page1 was rendered and inspected. Guide PDF52-53 (printed50-51) was rendered and inspected. The current April2026 payroll booklet PDF13 was freshly downloaded and visually inspected; its rental exemption row is5654permonth. `rental-exemption-review/sources.json` records exact URLs, hashes, sizes and reading scopes.

The law establishes the monthly adjusted household ceiling, signed residential-use evidence, qualifying rent and the exclusion of1989residential-depreciation regulations. Its historical printed4200amount is not the2025/2026ceiling. Its dwelling definition includes the defined area as well as Israel; current MAS intentionally models only independently verified Israeli domestic dwellings rather than inferring area-specific treatment.

The guide supports counting all residential dwellings, spouse living with the claimant and children up to18 in the exemption ceiling, including dwellings on10%. One property may use exemption and another10% or ordinary treatment; the same property's exemption remainder takes ordinary rates. The annual proportional expense ratio in the existing workpaper is expressly demonstrated for the guide's equally distributed single-property example. Costs and1941depreciation must qualify independently;1989depreciation is excluded. Source example3 has an inconsistent follow-on parenthetical, already documented by MAS. New example4 supplies a useful mixed-route comparison base; it supplies no final tax outcome or express equal-month assumption. Exact source fixtures are retained separately.

## Recommended implementation boundaries

- Preserve a single shared household exemption amount per month. Multiple selected properties must allocate that amount once, rather than each claiming the whole remaining ceiling.
- Preserve the explicit household total even when only one selected property's final tax is modeled. A comparison for a selected property does not compute tax on the rest of the family portfolio.
- Compare full ordinary-route expenses with partial-exemption expenses only after verifying each route's actual eligible base. Section5 of the exemption law is phrased about a person who receives a benefit, not expressly only the exempt property. The reviewed sources do not resolve1989depreciation on another ordinary property in a mixed portfolio; do not automatically grant it.
- The demonstrated annual expense fraction is not proof that directly allocated costs, shifting ownership/use, prepaid rent or expenses in dissimilar months may always use the same annual ratio. Require an externally verified apportionable cost pool or send those cases for review.
- Expense-over-income cases cannot be converted into an approved rental loss automatically. Loss recognition and permissible offsets remain separate Ordinance28/29 questions.
- Example4 is especially useful for showing why an apparently attractive exemption can leave a large ordinary-rate remainder. Derived special-route component7100 and all10%component11800 are arithmetic extensions; source ordinary remainder29304 is published, but final comparison needs actual age, other income, credits and additional-tax treatment.

## Web checks and limits

The Tax Authority rental guide indexed result was read at `https://www.gov.il/he/pages/detail-tracks-payment-tax-relief-rental-apartments?chapterIndex=2`; it identifies1June2026as update date and confirms property-by-property choices and combined household testing. The current refund guide indexed result explicitly gives5654for2026. Direct requests to the HTML pages returned403, so no blocked HTML is retained or claimed as a successful capture. The official PDF sources provide the numerical and legal evidence; indexed guidance is corroboration, not exhaustive regulation review. The interactive publisher's2025guide page30 was also read as a navigable rendering, but the official PDF controls this record.

No app, test, Git or deployment files were edited. All files created by this task are under `research/rental-exemption-review/` or this report.
