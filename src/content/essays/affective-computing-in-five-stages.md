---
title: 'Affective computing in five stages: from emotion classes to forecasting'
description: 'Part 1 of 2. A teaching walkthrough of how the field developed, from classifying six basic emotions, to continuous valence and arousal, to emotion in conversation, interpersonal stance and prediction, with the models, data and metrics of each stage.'
date: 2026-11-27
portfolios: ['affective-computing']
---

This is the walkthrough I would give a student who knows some machine learning
and nothing about emotion. It starts from the basic setup and adds technical
detail as it goes, so that by the end you can place a current paper in the
history of the field. It is the first of two parts. The
[second part](/essays/affective-computing-open-problems/) covers the problems
the field still has to solve and a guide to the papers to read.

**Contents**

- [The whole arc on one page](#the-whole-arc-on-one-page)
- [The basic setup](#the-basic-setup)
- [Stage 1: which emotion?](#stage-1-which-emotion)
- [Stage 2: how pleasant, how activated?](#stage-2-how-pleasant-how-activated)
- [Stage 3: what do they feel here?](#stage-3-what-do-they-feel-here)
- [Stage 4: what is happening between them?](#stage-4-what-is-happening-between-them)
- [Stage 5: what happens next?](#stage-5-what-happens-next)

## The whole arc on one page

The field has moved through five stages, and each one widens what counts as
“the answer”: one person, one moment, one label; then a point in a space; then
a moment in a conversation; then a relationship between people; and finally
what happens next. Each stage exists because the one before it hit a wall. If
you understand the walls, you understand the field.

| Stage | Question | Unit | Label | Key models | Key metric |
|---|---|---|---|---|---|
| 1. Classification | Which emotion? | clip | 6 or 7 classes | features + SVM/HMM → CNNs | accuracy, UA/WA |
| 2. Continuous | How pleasant, how activated? | frame or clip | valence/arousal numbers | LSTMs, end-to-end, wav2vec/WavLM | CCC |
| 3. Context | What do they feel *here*? | turn in a dialogue | class per turn | DialogueRNN → DialogueGCN → COSMIC → MulT → LLMs | weighted F1 |
| 4. Stance | How are they positioning toward each other? | dyad or group | relational | entrainment and synchrony features → dyadic encoders | depends on the task |
| 5. Forecasting | What happens next? | conversation trajectory | future event or state | VAP, CRAFT, LLM simulation | early-detection metrics, calibration |

Three threads run through all five stages. Representations went from
hand-built features to learned ones, then to self-supervised encoders and
LLMs. Labels went from acted to natural, then to self-reports and to
distributions over raters. And the ceiling on every score stayed the same:
how well humans agree with each other.

## The basic setup

A person produces signals: words, voice, face, posture, heartbeat. We want a
machine to infer the affective state behind them. Every system, from the late
1990s to today, has the same skeleton:

```
signal  →  representation  →  model  →  label
(audio)    (numbers that       (learned    (what we say
            describe it)        mapping)    they feel)
```

The history of the field is mostly the history of the two middle boxes. The
last box, the label, is the part people argue about, because it is almost
never what the person felt. It is what a few observers *thought* they seemed
to feel. This difference between **perceived** and **felt** emotion is the
concept to hold onto from the first day. It sets a ceiling on every number you
will read: a model cannot agree with “the truth” more than humans agree with
each other.

The three main channels carry different information. The voice tells you
*how activated* someone is: loud, fast and high-pitched usually means aroused.
It is weak at telling pleasant from unpleasant, because excited and furious
both sound loud. Words tell you *which* feeling and *about what*. The face
tells you what someone is *displaying*, which isn’t always what they feel.
(For how feelings are represented in words specifically, see my
[notes on chapter 23 of Jurafsky and Martin](/essays/slp3-ch23-affect-lexicons/).)

## Stage 1: which emotion?

*Late 1990s to mid-2010s.*

The first systems took Ekman’s basic emotions (happy, sad, angry, afraid,
disgusted, surprised, plus neutral) and treated recognition as
**classification**: one clip in, one class out. This came first because it is
the easiest version to set up. The classes are discrete, actors can perform
them on demand, and the evaluation is plain accuracy.

Because actors could perform on demand, the early data was mostly acted. In
Berlin EmoDB (2005), ten German actors say fixed sentences in seven emotions.
IEMOCAP (2008) has ten actors in pairs doing scripted and improvised scenes,
and it is still the most-used speech-emotion dataset. For faces, CK+ (2010)
collected posed expressions in a lab, labelled with FACS.

With no way yet to learn representations, engineers built them by hand. For
speech they measured **prosody** (the pitch contour, F0, plus loudness and
speaking rate), **voice quality** (jitter, shimmer and the
harmonics-to-noise ratio, which capture breathiness and tension) and
**spectral shape** (MFCCs, borrowed from speech recognition). These are
measured every 10 ms or so, but a clip has variable length and a classifier
needs a fixed-length input. So the frame values were summarised over the clip
as **functionals**: mean, standard deviation, percentiles, slope. Toolkits like
openSMILE produce thousands of these automatically, and the field later agreed
on a minimal standard set, **eGeMAPS** (Eyben et al., 2016, 88 features), so
that papers could be compared.

Faces had their own key idea: the **Facial Action Coding System** (Ekman and
Friesen, 1978). Instead of labelling a face “angry”, a coder records which
muscles moved, such as AU4 (brow lowerer) or AU12 (lip corner puller, a
smile). Systems detected facial landmarks, extracted texture features (Gabor
filters, LBP), and classified action units or emotions. On top of features
like these, in both channels, sat small and shallow classifiers: support
vector machines, Gaussian mixture models and HMMs.

The stage’s reckoning came with the **INTERSPEECH 2009 Emotion Challenge**,
built on FAU Aibo, recordings of children talking to a robot dog. It was one of
the first benchmarks of natural speech, and scores dropped sharply compared
with acted data. The drop exposed three walls. Acted data doesn’t transfer,
because actors exaggerate and real people rarely sound like a drama-school
“anger”. Models were speaker-dependent: they learned who was speaking as much
as how they felt, which is why **speaker-independent splits**, with no test
speaker seen in training, became a basic requirement. And categories are too
coarse. Real feelings are mixed, low in intensity and change over time;
“mildly irritated but trying to stay polite” isn’t one of six classes. That
third wall is where Stage 2 begins.

## Stage 2: how pleasant, how activated?

*2010s onward.*

If categories are too coarse, replace them with **coordinates**. Russell’s
circumplex (1980) places every feeling in a space with two main axes:
**valence**, from unpleasant to pleasant, and **arousal**, from calm to
activated. Many datasets add a third, **dominance**, from controlled to in
control. The task becomes regression.

“Continuous” here means two different things, and it helps to keep them
apart. It can mean continuous in *value*, a number instead of a category, or
continuous in *time*, a value for every moment instead of one per clip. Stage
2 brought both, and the second one changed how data is labelled. An annotator
watches a recording and moves a joystick or slider as they perceive the
feeling change. The first tool for this was FEELtrace (Cowie et al., 2000),
later GTrace, and it produces one curve per rater per dimension.

Those curves bring problems you will meet in every paper of this stage. Raters
react seconds after the event, so systems shift labels earlier before
training; Mariooryad and Busso (2015) modelled this **reaction lag**
explicitly. Five raters give five curves that must be fused. Averaging is the
simplest option, and the **evaluator-weighted estimator** (Grimm and Kroschel,
2005) gives more weight to raters who agree with the group. And one rater uses
the whole range while another stays near the middle, so curves are often
normalised per rater.

The datasets moved toward real interaction. SEMAINE (2012) recorded people
talking to “sensitive artificial listener” characters with different
personalities. RECOLA (2013) recorded French pairs solving a task remotely,
with audio, video and physiology. SEWA, Aff-Wild and Aff-Wild2 went to
in-the-wild video, and MSP-Podcast, real podcast speech with valence, arousal
and dominance labels, is now the main naturalistic benchmark. The AVEC
challenges (2011 to 2019) made continuous prediction a standard task.

Regression needed its own metric. Pearson correlation only asks whether a
prediction rises and falls at the right times. The **concordance correlation
coefficient** (CCC, Lin 1989) also penalises the right shape at the wrong
level or scale, so a model that always predicts a little too happy loses
points. Many systems use 1 − CCC directly as the training loss.

Time series called for sequence models. LSTMs and BiLSTMs over frame-level
features output a value per frame. Trigeorgis et al. (2016), in a paper titled
“Adieu features?”, ran a CNN on the raw waveform with an LSTM on top and no
hand-built features at all, an early sign that learned representations would
win. Attention pooling (for example Mirsamadi et al., 2017) learned *which*
frames matter instead of averaging them all. Then came the larger shift to
**self-supervised encoders** such as wav2vec 2.0, HuBERT and WavLM,
pre-trained on thousands of hours of unlabelled speech and then fine-tuned on
emotion. Wagner et al. (2023) showed that fine-tuned transformer encoders
finally made progress on valence from speech, the stubborn dimension, and
found that much of the gain came from the model implicitly learning the
*words*.

That finding sums up the stage’s most durable result: **arousal is easy from
the voice; valence is hard from the voice and easier from words.** It shows up
in almost every study and is the single most useful fact in the field. But
Stage 2 kept one assumption from Stage 1: each clip was treated as an island.
“Oh, great” is positive in one context and bitterly sarcastic in another, and
no amount of acoustic detail recovers that from the clip alone. You need the
conversation.

## Stage 3: what do they feel here?

*About 2017 to 2022.*

Emotion recognition in conversation, or **ERC**, labels every turn of a
dialogue using three kinds of context: the preceding turns, who is speaking
(each person has their own emotional thread), and every channel together. Its
benchmarks are IEMOCAP used as dyadic dialogues, MELD (2019) with multi-party
scenes from *Friends*, EmoryNLP and DailyDialog for text, and CMU-MOSI and
CMU-MOSEI for multimodal sentiment in opinion videos.

The models of this stage are worth knowing in order, because each answers a
weakness of the one before. **DialogueRNN** (Majumder et al., 2019) keeps
three recurrent states: a global conversation state, a state for each speaker,
and an emotion state. When A speaks, A’s state updates, informed by the global
context, which gives a template for who is feeling what across an exchange.
**DialogueGCN** (Ghosal et al., 2019) makes the influence between people
explicit: utterances are nodes in a graph, edges are labelled by speaker
relation (self or other) and direction in time (past or future), and a graph
neural network passes information along them. **COSMIC** (2020) adds
commonsense knowledge from COMET, such as “if X apologises, X probably feels
guilty and Y may feel placated”, an early sign of appraisal theory entering
models. Then pre-trained language models (RoBERTa with a context window,
EmoBERTa and others) beat most of these hand-designed architectures with
nothing more than a strong text encoder and the dialogue history. LLMs went
one step further: InstructERC (2023), for example, frames ERC as an
instruction-following problem, fine-tuned cheaply with LoRA, and LLMs now lead
the text conversation benchmarks.

In parallel, multimodal work asked *when* to combine channels. **Early
fusion** concatenates features before the model; it is simple, but channels
run at different rates. **Late fusion** trains a model per channel and
combines their predictions; it is robust but misses interactions. The **Tensor
Fusion Network** (Zadeh et al., 2017) takes the outer product of the channel
vectors to capture every pairwise and three-way interaction. The
**Multimodal Transformer**, MulT (Tsai et al., 2019), uses cross-modal
attention, with text attending to audio and so on, and handles channels that
aren’t aligned in time. It became the default pattern. Emotion-cause tasks
such as RECCON (2021) pushed in a different direction, asking which earlier
utterance *caused* a feeling. That brings in appraisal theory directly: an
emotion is a response to something.

One caution from this stage has aged well. On many “multimodal” benchmarks,
the text and its context did most of the work, which is why careful papers run
a words-only control. (Part 2 treats this as an open question: do we need
multimodal systems at all?) The deeper limit, though, is that ERC still labels
*one person’s* state per turn. Much of what matters in a conversation isn’t
inside either person. It sits between them.

## Stage 4: what is happening between them?

*2008 onward.*

Scherer’s typology lists **interpersonal stance** separately from emotion: how
you position yourself toward this person in this exchange. Friendly, cold,
supportive, dominant, contemptuous, deferential. The shift is that the label
belongs to the relationship or the exchange, not to the individual. Rapport
isn’t something one person has.

Three ideas founded this line of work. Research on **thin slices** (Ambady and
Rosenthal, 1992) found that people make surprisingly accurate social
judgements from seconds of behaviour, which made it reasonable to try the same
automatically. **Social signal processing** (Vinciarelli, Pantic and Bourlard,
2009) named the field: machines that read nonverbal social cues such as
turn-taking, gaze, posture and mimicry. And Pentland’s **honest signals**
(2008), four measurable cues (activity level, mimicry, influence and
consistency), predicted outcomes of negotiations and pitches.

The measurements are computed over pairs, not individuals. **Turn-taking**
covers who speaks how much, interruptions, overlaps, gap lengths and
backchannels such as “mm-hm”. **Entrainment**, or accommodation, is the
tendency of people to converge on each other’s pitch, loudness, rate and word
choice when rapport is good (for example Levitan and Hirschberg, 2011);
divergence often signals conflict or distance. **Synchrony** is the
coordination of movement or prosody, measured with windowed lagged
cross-correlation or dynamic time warping, and the lag tells you who follows
whom, a proxy for influence and dominance. Linguistic **stance markers**
include hedges, politeness strategies, pronoun use, and agreement or
disagreement; Danescu-Niculescu-Mizil et al. (2013) built a computational
politeness model from them.

The data comes from settings where relationships matter. The AMI meeting
corpus is labelled for dominance and roles, ELEA for emergent leadership in
small groups, and SEMAINE for listener stance. Gratch and colleagues built
virtual humans that nod and backchannel to study rapport. And in
**behavioural signal processing**, Narayanan, Georgiou and colleagues predicted
how therapists code couples’ interactions, such as blame and acceptance, from
speech and language (for example Black et al., 2013).

The models followed the same arc as the rest of the field. Early work fed
dyadic feature sets to classifiers, or used **coupled HMMs** and **influence
models**, which treat each person as a chain that affects the other. Modern
dyadic or multi-party encoders take both speakers’ streams and cross-attend,
in effect MulT across people instead of channels. LLMs now reason over
transcripts annotated with timing and prosody cues; they are good at labelling
stance from words and need help with timing and tone.

For any tool used in a live conversation, stance is often the signal you can
act on. “They’re becoming defensive” is more useful than “they’re 0.3
negative”. But everything so far still describes the present, and a system
that helps a person needs to know where the conversation is heading early
enough to act.

## Stage 5: what happens next?

*Late 2010s to now.*

The last stage moves from recognition, what is the state now, to
**forecasting**, what will happen next. “Next” has three horizons.

The shortest is the next moment. **Emotion forecasting** predicts the emotion
of a speaker’s next turn before they say it, using only the history. **Voice
Activity Projection**, VAP (Ekstedt and Skantze, 2022), is a self-supervised
model that predicts who will be speaking over the next couple of seconds. It
learns turn-taking, interruptions and backchannel opportunities without any
labels, and is the clearest example of prediction used as the training
objective itself.

The middle horizon is the trajectory of the conversation. **Conversations Gone
Awry** (Zhang et al., 2018) asks whether, from the early turns of a civil
conversation, you can predict that it will later turn into personal attacks.
**CRAFT** (Chang and Danescu-Niculescu-Mizil, 2019) updates its forecast as
each new turn arrives.

The longest horizon is outcomes beyond the conversation. Speed-dating studies
predicted flirtation and mutual interest from prosody and words (Ranganath,
Jurafsky and McFarland, 2009), and negotiation studies predicted deal
outcomes. Clinical work screens for depression and PTSD from interviews
(DAIC-WOZ, 2014, and the AVEC depression tracks) and predicts therapy
outcomes. Passive phone sensing has predicted stress and mood over weeks
(StudentLife, 2014).

Forecasting changes what is technically hard. You are scored on how *soon*
you are right, not only whether, so the model must decide from a partial
conversation. It often helps to model the **risk per turn** of an event, such
as escalation or a partner disengaging, in a survival or hazard framing,
instead of one binary label. **Label leakage** becomes a real danger: features
that already encode the outcome, such as “the conversation ended early”, make
forecasts look better than they are. Forecasts must be **calibrated**, since
“70% chance this escalates” is only useful if it is right 70% of the time. And
once a system intervenes (“slow down, they look overwhelmed”), it changes the
future it was predicting, so evaluating it needs causal or experimental
designs, not only held-out accuracy.

LLMs add two capabilities here. They can **simulate**: given the history,
generate a plausible next turn or reaction, so a forecast can be a scenario
instead of a label. And they can **reason about appraisal**: “she is
frustrated *because* the deadline moved, and the next likely trigger is X”,
which finally puts appraisal theory into working systems. What is still weak
is real-time perception: turning live audio and video into an accurate, fast
description for the LLM to reason over. A small streaming perception model
feeding an LLM reasoner is the architecture to watch.

That brings the arc to the present. The five stages describe what the field
has learned to model. [Part 2](/essays/affective-computing-open-problems/)
turns to what it hasn’t solved yet: five open problems that cut across every
stage, and a reading guide for anyone who wants to work on them.
