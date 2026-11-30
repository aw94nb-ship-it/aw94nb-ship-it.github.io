---
title: 'What Machines Still Can’t Read: Five Open Problems in Affective Computing'
description: 'Part 2 of 2. The technical problems the field still has to solve, from acted versus natural data to whether multimodal systems are needed at all, followed by a short literature review for anyone entering the area.'
date: 2026-11-29
portfolios: ['affective-computing']
---

[Part 1](/essays/affective-computing-in-five-stages/) followed affective
computing through five stages, from classifying six basic emotions to
forecasting where a conversation is heading. This part looks at what is still
unsolved. Five problems cut across every stage, and progress on any of them
would move the whole field. After them comes a reading guide: the papers to
read, in order, with a sentence or two on what each one contributes.

**Contents**

- [Problem 1: acted or natural?](#problem-1-acted-or-natural)
- [Problem 2: one model for everyone, or one per person?](#problem-2-one-model-for-everyone-or-one-per-person)
- [Problem 3: what should the context window include?](#problem-3-what-should-the-context-window-include)
- [Problem 4: does human agreement still matter when LLMs label the data?](#problem-4-does-human-agreement-still-matter-when-llms-label-the-data)
- [Problem 5: do we need multimodal systems, or is text enough?](#problem-5-do-we-need-multimodal-systems-or-is-text-enough)
- [A reading guide](#a-reading-guide)

## Problem 1: acted or natural?

Most of the field’s best-known numbers come from acted or scripted speech.
Actors in IEMOCAP, CREMA-D and EmoDB perform emotions clearly and at full
intensity, and the sitcom dialogue in MELD is written so that the audience
can’t miss the feeling. Real conversation is different. Most of it is mildly
positive or neutral, strong emotions are rare and brief, and people often hide
what they feel instead of displaying it. Since the INTERSPEECH 2009 challenge,
every move from acted to natural data has cost a large drop in scores, and
models trained on acted data transfer poorly to real speech.

The problem is not only that natural data is harder. It is scarcer, because
recording real emotional conversations raises consent and privacy questions
that acting avoids. Its labels are noisier, because naturally expressed
feelings are subtler and raters disagree more. And its classes are heavily
imbalanced, so a model can look accurate by predicting “neutral”. Progress
would mean large, consented corpora of real interaction, such as MSP-Podcast
for speech, with labels from several raters and, where possible, from the
speakers themselves, and reporting every result on natural data alongside any
acted benchmark.

## Problem 2: one model for everyone, or one per person?

Stage 1 taught the field to test on speakers the model has never heard,
because models otherwise learn who is talking instead of how they feel. That
rule made results honest, but it also points at a real tension. People differ
a great deal in how they express emotion: one person’s normal speaking voice
is another’s excitement, and cultures differ in what they show. A
speaker-independent model has to ignore those differences, which caps how well
it can read any one person.

The alternative is personalisation: a population model that adapts to each
speaker, by normalising features against that person’s own baseline,
fine-tuning on a little of their data, or conditioning on a speaker embedding.
The open questions are practical ones. How much of a person’s data is needed
before adaptation helps instead of overfitting? What happens in the first few
minutes, before there is any data (the cold-start problem)? Where do the
labels for adaptation come from, given that the person is rarely asked how
they felt? And how should a personalised model be evaluated, since a test on
unseen speakers no longer measures what it is meant to do? A sound evaluation
reports both numbers: performance on new speakers, and the gain from adapting
to a known one, measured over time on data the model has not yet seen.

## Problem 3: what should the context window include?

Stage 3 showed that a turn can’t be read without its context, but the field
has no agreed definition of what context means. Papers differ on how many
previous turns the model sees, whether it sees both speakers or only one,
whether it hears the audio of earlier turns or only their text, and whether
it sees *future* turns. That last point matters more than it seems. Several
well-known conversation models, including DialogueGCN’s graph with edges to
future utterances and bidirectional sequence models, use turns that come
*after* the one being labelled. That is fine for analysing a recording
afterwards, but a live system can never have it, so those benchmark numbers
don’t carry over to real-time use.

There is also a question of scale. Context can mean the last few seconds, the
whole conversation, the history between two people over months, or what the
listener knows about the speaker’s situation. Longer is not always better:
distant turns add noise, and more context gives a model more ways to pick up
shortcuts. Progress would start with reporting the context window explicitly
in every paper, as past-only or with future turns, how many turns, and which
channels, and with studies that measure how performance changes as the window
grows. For live systems the useful target is the past-only, streaming case.

## Problem 4: does human agreement still matter when LLMs label the data?

Large language models now label a great deal of training data, and on several
text annotation tasks they match or beat crowd workers (Gilardi et al., 2023,
reported this for ChatGPT). It is tempting to conclude that measuring how
well human raters agree is a relic of the crowd-worker era. It isn’t, and the
reason is worth spelling out.

Agreement between raters is measured with chance-corrected statistics:
Cohen’s κ for two raters, Fleiss’ κ for more, and Krippendorff’s α, which also
handles missing ratings and numeric scales. On natural material people agree
only moderately on *which* emotion. IEMOCAP’s raters reach a κ of about 0.27
on its categorical labels, and MELD reports about 0.43 for emotion but about
0.91 for positive, negative or neutral. People agree well on the direction of
a feeling and much less on its name. That spread is not just noise to be
removed. It is information about how ambiguous the item really is, and it sets
the ceiling for any model.

An LLM annotator is one more rater, and a peculiar one. It is highly
consistent with itself, which can look like reliability but says nothing
about whether it is right. Its errors are systematic, not random, so they
don’t average out the way different human raters’ errors do. It can only ever
give a *perceived* label, never what the speaker *felt*. And when the same
model, or one trained on its outputs, is later used to evaluate the system,
the test becomes circular: the system is scored on how well it imitates the
labeller. So the agreement question changes shape but becomes more important.
Before an LLM’s labels are used, they need to be checked against several
human raters on a sample, and the LLM should be treated as one voice in the
distribution, not as the ground truth.

The same reasoning explains a warning sign worth knowing. When a model scores
well above human agreement, be suspicious. On CREMA-D, models score about 76%
from audio, while people listening to the same clips recover the actor’s
intended emotion only about 41% of the time. The model is not more
empathetic; it learned cues in the dataset that people don’t use. The best
practice is the same with human or LLM labels: keep every rater’s vote, report
agreement on your own test set, and consider training and evaluating against
the *distribution* of votes, so that “60% frustrated, 30% anxious” can count
as correct when that is how raters actually split.

## Problem 5: do we need multimodal systems, or is text enough?

The field assumes that reading voice and face as well as words gives a better
picture of a feeling. The evidence is weaker than that assumption. Words carry
most of the information about *which* feeling and whether it is pleasant. In
scripted datasets the words often state the emotion outright (“I can’t believe
you did this!”), and on many multimodal benchmarks a strong text model with
the same context comes close to the full system. The effect even appears
inside audio models: Wagner et al. (2023) found that much of a speech
transformer’s gain on valence came from it implicitly learning the words. So a
“speech emotion” score can quietly be a text score.

The case for other channels rests on three things text can’t supply. The voice
carries arousal much better than words do. It carries timing: pauses,
overlaps and hesitations. And it is the only evidence when tone and words
disagree, in sarcasm, polite irritation or a brave face. Those mismatch cases
are rare in benchmarks but common in the moments that matter most in real
conversation. Whether they justify the cost of a multimodal system is an open
question, and the way to answer it is a set of controls that few papers
report:

- **A words-only model** with the same split and the same context window,
  run on automatic transcripts as well as human ones, since a real product
  only has speech recognition output.
- **A voice-only model**, using prosodic features alone or speech in a
  language the model doesn’t know, to show what the voice carries by itself.
- **A fixed-sentence test.** In CREMA-D or EmoDB every emotion is spoken with
  the same sentences, so a words-only model must score at chance; if an
  “audio” model drops sharply there, it was relying on the words.
- **A separate score on mismatch cases**, where tone and words disagree.

| Result | What it usually means |
|---|---|
| Words-only ≈ full system | The benchmark mostly tests the words, or the fusion ignores the other channels |
| Words-only close on valence, far behind on arousal | Expected: voice carries arousal, words carry valence |
| Full system wins mainly on mismatch cases | The voice is doing real work. This is the result worth reporting |
| Words-only beats the full system | The fusion is hurting. Check alignment, overfitting and the training mix |

For anyone building a product the honest answer today is: start from text,
and add a channel only when the controls show it earns its place on your own
data.

**Five questions to ask of any result.** The five problems turn into a short
checklist for reading a paper. Was the data acted or natural? Were the test
speakers unseen, and was personalisation measured separately? What did the
context window include, and did it use future turns? How well do human raters
agree on these labels, and who or what produced them? And how close does a
words-only control get? If a paper can’t answer these, its number doesn’t mean
much yet.

## A reading guide

These are the works I would read to enter the field, in order. Together they
form a short literature review of the five stages. For a fuller self-study
plan, with tracks, resources and projects, see
[Teach yourself affective computing](/essays/teach-yourself-affective-computing/).

**Foundations**

- **Picard, *Affective Computing* (1997), chapters 1 and 2.** The book that
  named the field. It argues that computers need to recognise and express
  emotion to interact well with people, and sets out the agenda the rest of
  this list follows.
- **Scherer (2005), “What are emotions? And how can they be measured?”** A
  typology that separates emotions from moods, attitudes, personality traits
  and interpersonal stances, with the measurement methods suited to each. It
  is the vocabulary for deciding what a dataset’s label actually is.
- **Barrett et al. (2019), “Emotional expressions reconsidered”.** A large
  review finding that facial movements are a much less reliable sign of
  emotion than the basic-emotion view assumes. Read it before trusting any
  face-based result.

**Stage 1: classification**

- **Schuller, Steidl and Batliner (2009), the INTERSPEECH Emotion
  Challenge.** The first shared benchmark on natural speech (children talking
  to a robot dog), which showed how far acted-data results fall on real
  speech.
- **Eyben et al. (2016), eGeMAPS.** A minimal standard set of 88 acoustic
  features, chosen so that speech-emotion papers could be compared on common
  ground. Still the standard hand-built baseline.

**Stage 2: continuous emotion and learned representations**

- **Trigeorgis et al. (2016), “Adieu features?”.** End-to-end prediction of
  continuous emotion from the raw waveform with a CNN and an LSTM, no
  hand-built features. The early sign that learned representations would win.
- **Wagner et al. (2023), “Dawn of the transformer era in speech emotion
  recognition”.** Shows that fine-tuned self-supervised encoders finally make
  progress on valence from speech, and that much of the gain comes from the
  model implicitly learning the words.

**Stage 3: context**

- **Majumder et al. (2019), DialogueRNN.** Tracks a global conversation
  state, a state per speaker and an emotion state, the template for modelling
  who feels what across a dialogue.
- **Ghosal et al. (2019), DialogueGCN.** Represents a conversation as a graph
  whose edges encode speaker relations and time, so that the model learns how
  people influence each other.
- **Ghosal et al. (2020), COSMIC.** Adds commonsense knowledge about causes
  and reactions, an early step toward appraisal reasoning in conversation
  models.
- **Tsai et al. (2019), the Multimodal Transformer (MulT).** Cross-modal
  attention between words, voice and face, without needing them aligned in
  time. The default fusion pattern since.

**Stage 4: stance and social signals**

- **Vinciarelli, Pantic and Bourlard (2009), “Social signal processing”.** The
  survey that defined the field of machines reading nonverbal social cues,
  such as turn-taking, gaze and mimicry.
- **Pentland, *Honest Signals* (2008).** Four measurable interaction cues
  that predicted the outcomes of negotiations, pitches and other encounters.
  An accessible case that social signals can be measured and are predictive.

**Stage 5: forecasting**

- **Zhang et al. (2018), “Conversations gone awry”.** Introduces the task of
  predicting, from the first civil turns, whether an online conversation will
  later turn into personal attacks.
- **Chang and Danescu-Niculescu-Mizil (2019), CRAFT.** A model that updates
  its derailment forecast as each turn arrives, the template for forecasting
  in real time.
- **Ekstedt and Skantze (2022), Voice Activity Projection.** A self-supervised
  model that predicts who will speak over the next seconds, learning
  turn-taking without labels. The clearest example of prediction as a training
  objective.
