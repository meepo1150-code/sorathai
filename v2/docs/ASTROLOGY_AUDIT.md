# V1 calculation inventory · 2026-12-01

Inspected the working tree at 0ad90ca, including standalone discipline pages, the combined profile fallback path and the shared data. Disposition applies only to V2.

| Surface and implementation | What actually determines the result | V2 decision |
|---|---|---|
| Western, horoscope-data.js getWesternIdx and sorathai-combined.js western | Fixed month/day cutoffs in separate tables. Ignores birth hour and annual variation. | Use apparent tropical longitude at an identified instant. Withhold classification near ingress. |
| Thai, thai-astrology.html render | Seven local Gregorian weekdays index a table of attributes. | Preserve civil weekday as a fact. Wednesday subdivisions, daybreak traditions, deities and colors need named conventions and cultural review. |
| Chinese, getChineseIdx | Gregorian year modulo twelve relative to 2008. The combined page also has a year-only fallback. | Lunar New Year convention for an explicitly limited date range. Li Chun and BaZi are separate. |
| Numerology, numerology.html getLP, horoscope-data.js reduce, sorathai-profile.js lifePath | Digit sum; page and profile preserve 11/22, generic reducer also preserves 33. | Use the profile convention. Label arithmetic and interpretive meaning separately. |
| Maya, getMayan | Local elapsed milliseconds from 1980-01-01, then mod 20/13. Combined fallback uses a different ordinal offset. DST can change a day count. | Hold until correlation, epoch and language/community sources are reviewed. |
| Nakshatra, getNakshatra | Elapsed days since 1900 modulo 27. Combined fallback uses another epoch. | Exclude. Sidereal lunar longitude and a named ayanamsa are required. |
| Celtic, getCeltic | Month-specific endpoint tests, first match or first tree fallback; combined fallback approximates seasons. | Exclude until original provenance and complete non-overlapping intervals are established. |
| Biorhythm, biorhythm.html render | Sines with 23/28/33-day periods using elapsed milliseconds. Combined page maps a birth ordinal to themes. | Exclude from launch. No physical or medical inference. |
| Dream, dream-result.html and sorathai-dream-content.js | Curated keyword/theme matching with fallback. Separate dream-data.js corpus. | Editorial interpretation only. No automatic reuse of text or collection of private dreams. |
| Profile powers and synthesis, sorathai-profile.js score and sorathai-combined.js synthesize | DOB hash modulo 100, and editorial theme counts from explored systems. | Exclude scores. Repeated themes cannot establish independent evidence. |
| Daily templates and visual identities | Seeded choices from text arrays; sorathai-reading.js also hashes for artwork variants. | Artwork variation is cosmetic. Calculate sky facts separately from authored reflections. |
| Tarot | No standalone V1 deck or verified card artwork in the discipline flow. | Use educational content first; card provenance and deck review pending. |

Global risks include missing provenance for V1 writing and illustrations, birth dates in V1 URL flows, ambiguous historical time, default browser timezone and culturally specific choices presented as universal. No legacy corpus or user data is migrated.
