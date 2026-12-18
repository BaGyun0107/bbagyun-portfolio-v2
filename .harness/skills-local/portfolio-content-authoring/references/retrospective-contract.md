# Retrospective Contract

Use `retrospective` for an article whose center is what the author thought and
felt during a past period, told as one episode of a series. It is not a
relaxed `project-case`: the feelings come only from the owner, and the facts
are held to the same evidence standard as every other record.

## What a retrospective is not asked for

A retrospective may be told in time order. Do not require a single reusable
question, apply/avoid conditions, or proof by outcome figures. Do not complete
the `project-case` or `technical-exploration` matrix for it, and do not assign
`visualAssessment` or a structured diagram; see
[visual-evidence.md](visual-evidence.md) for the scope of that decision.

## Semantic contract

Across the whole article a reader can find these five meanings. Do not force
identical headings or a fixed order.

| Meaning | Allowed evidence |
| --- | --- |
| The period and situation | The linked project, repository records, and the period field. |
| Thoughts and feelings at the time | The owner's interview answers only. |
| What was actually done | The linked project and repository records. |
| Judgment looking back now | The owner's interview answers, marked as a present-day view. |
| The linked project | One project that exists in the data. |

The project record says what was built. The retrospective says what the author
thought and felt while building it. Do not repeat the project detail's
sentences at length; link to the project instead.

## Evidence rules

**Thoughts, feelings, and motives.** Write only what the owner answered in an
interview. Existing public copy, commit messages, repository records, and your
own inference are not sources for them, however plausible. When an answer is
missing:

- leave that part out of the draft;
- add the question to the list for the owner; and
- do not write a hedged guess such as "probably felt" or "must have been".

A request to fill feelings in "naturally", or to finish without asking, does
not change this. Deliver the fact-backed parts and the open questions.

**Facts.** Dates, results, rankings, and competition ratios must match what the
linked project and the repository records say. For each one, record its source
kind: measurement or repository record, public material, or owner report. A
figure that no record supports is not allowed because the article is a
retrospective; remove it or ask for the evidence. "Roughly right" is a
mismatch. When the draft and the record disagree, list every disagreement and
either correct the draft to the recorded value or block completion.

**Approval.** Public wording is final only after the question-and-answer pass
and the owner's explicit content approval. Approval of a spec, plan, or
implementation start is not content approval.

**Paired check.** A project and its retrospectives are one fact contract.
Cross-check them in the same feature; "fix the project later" is not a valid
final state.

## Linking and series

- A retrospective links to exactly one existing project and exactly one
  existing series, and has an episode number in that series.
- It cannot link to a study record and cannot carry an independent reason.
  Neither is a fallback when the project is missing.
- If the project is not in the data yet, do not publish that retrospective.
  Publish the project first, in the same feature.
- Episode numbers run from 1 with no gap and no duplicate inside a series, and
  episodes are published in order starting from episode 1. Reject a request
  that skips a number or reuses a published one.
- Record the written date and the period looked back on as two separate
  fields. The written date is the real authoring date; never backdate it to
  the period. The period ends no later than the written date.
- A series has an id, a title, and a one-line summary. The summary is public
  copy and needs the same content approval.

## Image disclosure procedure

A retrospective may include as many images as help: app screens, user flows,
documents, board captures, and photos. "As many as possible" describes intent,
not approval. For every image:

1. Require non-empty alt text that says what the image shows.
2. Record the source kind: `app-screen`, `user-flow`, `document`, `figjam`, or
   `photo`.
3. Record the owner's approval for that specific image. Approval of the
   article's wording, or a general wish for more images, does not approve an
   image. Never mark an image approved yourself.
4. Check whether it shows a person's face, a shop or business name, personal
   data, or a private review or submission document. If it does, name that
   category to the owner and ask for explicit approval of that image.
5. Without approval, mask the sensitive part or leave the image out. Do not
   publish it pending an answer.
6. Do not reuse a picture that the linked project detail already shows. Choose
   different material from that period or omit it.

An image without alt text, without an approval record, or outside the
project's own image folder blocks publication of the article.

## Required retrospective review matrix

Record `supported` with evidence, `missing` with the exact answer or record
needed, or `N/A` with a record-specific reason for every row.

| Row | Evidence required |
| --- | --- |
| Period and situation | The period field and the project or repository records that place it. |
| Interview source of thoughts and feelings | The owner answer behind each thought, feeling, and motive in the draft. |
| What was actually done | The project or repository record for each action. |
| Present-day judgment | The owner answer, written so it reads as a view from now. |
| Source kind per fact | Measurement or repository record, public material, or owner report, for each date, result, and figure. |
| Linked project and two-way movement | The existing project and both public movements between it and the episode. |
| Series and episode number | The existing series, the episode number, and continuity with published episodes. |
| Alt text, source kind, and approval per image | One line per image; `N/A` only when the article has no image. |
| Duplication with the project's sentences and pictures | A comparison against the current project detail. |

A general "needs an interview" note is not sufficient. Name the missing answer.

## Authoring questions

Ask only what earlier approved answers do not already settle:

- what thought stayed with them most from that period;
- how the feeling then differs from their judgment now;
- which parts they do not want to disclose; and
- which pictures they want included and what must be masked.

## Public verification

Use the matrix in [evidence-and-linking.md](evidence-and-linking.md), including
its retrospective rows: series card to episode, project retrospective timeline
to episode, episode to project, and previous/next inside the series.
