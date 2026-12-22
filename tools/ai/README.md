# Persian assistant

The Persian assistant is `js/ai-fa.js` (engine) plus `js/ai-fa-data.js` (knowledge). It runs in the visitor's browser; no question is sent to an outside AI service. Both files load the first time the panel is opened. Other languages use `js/ai.js` and `js/ai-kb.js`, which is also the Persian fallback.

`js/ai-fa-data.js` is generated. Edit the text files here, then run `node tools/build-ai.js`.

| File | Content |
|---|---|
| `topics-*.txt` | `id|domain|search words (،)|answer`, and a fifth field with the title for `G-` topics |
| `titles.txt` | titles of the other topics |
| `areas.txt` | districts: spellings, Golden Visa threshold, transport, hospital, school group |
| `facets.txt` | answers for one side of a topic (documents, cost, time ...) per group or domain |
| `questions.txt` | sentence patterns; `§` is the topic |
| `sources.txt` | official source shown under legal answers |

- **Add an answer:** add a `G-` line to `topics-5-general.txt` with the words people really type.
- **A rule changes:** search for the old number in this folder, correct every line, and update `checked` in `tools/build-ai.js`.
- **Unanswered questions:** in the admin panel they start with `❓ بی‌پاسخ`.
- Prices and units come live from `data/projects.js`; never write them here.
- **Rollback:** revert the pull request that added this folder. No database change is involved.
