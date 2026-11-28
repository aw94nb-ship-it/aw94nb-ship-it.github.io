---
title: 'Affective computing in five stages: from emotion classes to forecasting'
description: 'A teaching walkthrough of how the field developed, from classifying six basic emotions, to continuous valence and arousal, to emotion in conversation, interpersonal stance and prediction, with the models, data and metrics of each stage.'
date: 2026-11-27
portfolios: ['affective-computing']
---

This is the walkthrough I would give a student who knows some machine learning
and nothing about emotion. It starts from the basic setup and adds technical
detail as it goes, so that by the end you can read a current paper and know
where it sits.

The field has moved through five stages, and each one widens what counts as
“the answer”:

**one person, one moment, one label → a point in a space → a moment in a
conversation → a relationship between people → what happens next**

Each stage exists because the one before it hit a wall. If you understand the
walls, you understand the field.

## Stage 0. The basic setup

**The problem.** A person produces signals: words, voice, face, posture,
heartbeat. We want a machine to infer the affective state behind them.

Every system, from the late 1990s to today, has the same skeleton:

```
signal  →  representation  →  model  →  label
(audio)    (numbers that       (learned    (what we say
            describe it)        mapping)    they feel)
```

The history of the field is mostly the history of the two middle boxes. The
last box, the label, is the part people argue about.

**The concept to hold onto from day one:** the label is almost never what the
person felt. It is what a few observers *thought* they seemed to feel. This is
the difference between **perceived** and **felt** emotion. It sets a ceiling on
every number you will read later: a model can’t agree with “the truth” more
than humans agree with each other.

**Three signal channels, three different strengths:**

- **Voice** tells you *how activated* someone is: loud, fast and high-pitched
  usually means aroused. It is weak at telling pleasant from unpleasant,
  because excited and furious both sound loud.
- **Words** tell you *which* feeling and *about what*.
- **Face** tells you what someone is *displaying*, which isn’t always what
  they feel.

For how feelings are represented in words specifically, see my
[notes on chapter 23 of Jurafsky and Martin](/essays/slp3-ch23-affect-lexicons/).

## Stage 1. Basic emotion classification (late 1990s to mid-2010s)

### The idea

Take Ekman’s basic emotions (happy, sad, angry, afraid, disgusted, surprised,
plus neutral) and treat the problem as **classification**: one clip in, one
class out.

### Why this came first

It is the easiest version to set up. The classes are discrete, actors can
perform them on demand, and the evaluation is plain accuracy.

### The data

Mostly **acted**:

- **Berlin EmoDB (2005):** ten German actors say fixed sentences in seven
  emotions.
- **IEMOCAP (2008):** ten actors in pairs doing scripted and improvised scenes.
  It is still the most-used speech-emotion dataset.
- **CK+ (2010)** for faces: posed expressions in a lab, labelled using FACS.

### The representation: hand-built features

**Speech.** Engineers computed:

- **Prosody:** the pitch contour (F0), energy (loudness) and speaking rate.
- **Voice quality:** jitter, shimmer and harmonics-to-noise ratio, which
  capture breathiness and tension.
- **Spectral features:** MFCCs, a compact description of the shape of the
  vocal tract, borrowed from speech recognition.

These are measured every ~10 ms. A clip has variable length but a classifier
needs a fixed-length input, so you compute **functionals** over the whole clip:
mean, standard deviation, percentiles, slope. Toolkits like **openSMILE**
produce thousands of these automatically. The field later agreed on a minimal
standard set, **eGeMAPS** (Eyben et al., 2016, 88 features), so papers could be
compared.

**Faces.** The key idea was **FACS**, the Facial Action Coding System (Ekman
and Friesen, 1978). Instead of labelling “angry”, you code which muscles moved:
AU4 (brow lowerer), AU12 (lip corner puller, a smile). Systems detected facial
landmarks, extracted texture features (Gabor filters, LBP), and classified
action units or emotions.

### The model

Support vector machines, Gaussian mixture models and HMMs: small, shallow
classifiers on top of the features.

### The benchmark moment

The **INTERSPEECH 2009 Emotion Challenge** used FAU Aibo, recordings of
children talking to a robot dog. It was one of the first non-acted benchmarks,
and it was humbling: scores dropped sharply compared with acted data.

### The wall

1. **Acted data doesn’t transfer.** Actors exaggerate, and real people rarely
   sound like a drama-school “anger”.
2. **Speaker dependence.** Models learned who was speaking as much as how they
   felt. The fix, **speaker-independent splits** (no test speaker seen in
   training), became a basic requirement.
3. **Categories are too coarse.** Real feelings are mixed, low-intensity and
   change over time. “Mildly irritated but trying to stay polite” isn’t one of
   six classes.

The third wall leads directly to Stage 2.

## Stage 2. Continuous (dimensional) emotion (2010s onward)

### The idea

Replace classes with **coordinates**. Russell’s circumplex (1980) places every
feeling in a space:

- **Valence:** unpleasant ↔ pleasant
- **Arousal:** calm ↔ activated
- often **dominance:** controlled ↔ in control

The task becomes **regression**: predict real numbers, not a class.

“Continuous” means two different things. Keep them separate:

1. **Continuous in value:** a number instead of a category.
2. **Continuous in time:** a value for every moment, as a trace, instead of
   one per clip.

Stage 2 brought both.

### How you label in continuous time

An annotator watches a recording and moves a joystick or slider as they
perceive the feeling change. The first tool was **FEELtrace** (Cowie et al.,
2000), later GTrace. This produces a curve per rater per dimension.

That creates technical problems you will see in every paper:

- **Reaction lag.** Raters respond seconds after the event. Systems shift the
  labels earlier before training. Mariooryad and Busso (2015) modelled this lag
  explicitly.
- **Rater fusion.** Five raters give five curves. Averaging is the simplest
  option. The **evaluator-weighted estimator** (Grimm and Kroschel, 2005) gives
  more weight to raters who agree with the group.
- **Scale drift.** One rater uses the whole range and another stays near the
  middle, so curves are often normalised per rater.

### The data

- **SEMAINE (2012):** people talking to “sensitive artificial listener”
  characters with different personalities.
- **RECOLA (2013):** French dyads solving a task remotely, with audio, video
  and physiology.
- **SEWA, Aff-Wild and Aff-Wild2:** in-the-wild video.
- **MSP-Podcast:** real podcast speech with valence, arousal and dominance
  labels, now the main naturalistic benchmark.

The **AVEC challenges (2011 to 2019)** made continuous prediction a standard
task.

### The metric: CCC

**Concordance correlation coefficient** (Lin, 1989). Plain Pearson correlation
only asks whether the prediction goes up and down at the right times. CCC also
penalises the right shape at the wrong level or scale. A model that always
predicts a little too happy is penalised. Many systems use 1 − CCC directly as
the **training loss**.

### The models

Time series call for sequence models:

- **LSTM and BiLSTM** over frame-level features, outputting a value per frame.
- **End-to-end learning from raw waveform.** Trigeorgis et al. (2016), “Adieu
  features?”, ran a CNN on the raw audio plus an LSTM, with no hand-built
  features. It was an important signal that learned representations would win.
- **Attention pooling** (for example Mirsamadi et al., 2017): learn *which*
  frames matter instead of averaging them all.

Then the big shift, **self-supervised encoders**: wav2vec 2.0, HuBERT, WavLM.
They are pre-trained on thousands of hours of unlabelled speech, then
fine-tuned on emotion. Wagner et al. (2023) showed that fine-tuned transformer
encoders finally made progress on **valence from speech**, which had been the
stubborn dimension. They also found that much of the gain came from the model
implicitly learning the *words*.

### The lasting result

**Arousal is easy from voice. Valence is hard from voice and easier from
words.** It shows up in almost every study and is the single most useful fact
in the field.

### The wall

Both classification and regression treated each clip as **an island**. “Oh,
great.” is positive in one context and bitterly sarcastic in another. You can’t
recover that from the clip alone. You need the conversation.

## Stage 3. Emotion in context: conversations and multiple channels (about 2017 to 2022)

### The idea

Emotion recognition in conversation (**ERC**): label every turn of a dialogue,
using:

- the **preceding turns** (what was said to them),
- **who is speaking** (each person has their own emotional thread),
- **every channel together** (words, voice and face).

### Benchmarks

- **IEMOCAP**, used as dyadic dialogues.
- **MELD (2019):** multi-party scenes from *Friends*.
- **EmoryNLP and DailyDialog** for text.
- **CMU-MOSI and CMU-MOSEI:** multimodal sentiment from opinion videos.

### Models, in order

This sequence is worth knowing.

**Modelling the conversation:**

1. **DialogueRNN** (Majumder et al., 2019) keeps three recurrent states: a
   *global* conversation state, a *party state* per speaker, and an *emotion
   state*. When A speaks, A’s party state updates, informed by the global
   context. This is the template for “who is feeling what across the
   exchange”.
2. **DialogueGCN** (Ghosal et al., 2019) treats utterances as graph nodes, with
   edges labelled by speaker relation (self or other) and temporal direction
   (past or future). A graph neural network then passes information along those
   edges. It models how people *influence each other*.
3. **COSMIC** (2020) adds commonsense knowledge (from COMET): “if X apologises,
   X probably feels guilty and Y may feel placated”. It is an early hint of
   appraisal theory entering models.
4. **Pre-trained language models** (RoBERTa with context windows, EmoBERTa and
   others) then beat most hand-designed architectures with a strong text
   encoder and the dialogue history.
5. **LLMs** (for example InstructERC, 2023) frame ERC as an
   instruction-following problem, fine-tuned cheaply with LoRA. They now lead
   the text conversation benchmarks.

**Fusing channels.** The central question is *when* to combine them:

- **Early fusion:** concatenate features before the model. Simple, but the
  channels run at different rates.
- **Late fusion:** a separate model per channel, combining their predictions.
  Robust, but it misses interactions.
- **Tensor Fusion Network** (Zadeh et al., 2017): the outer product of channel
  vectors, which captures every pairwise and three-way interaction.
- **Multimodal Transformer, MulT** (Tsai et al., 2019): **cross-modal
  attention**, where text attends to audio and so on. It handles channels that
  aren’t time-aligned. This became the default pattern.

**Why it happened, not just what:** emotion-cause tasks (for example RECCON,
2021) ask which earlier utterance *caused* a feeling. This brings in appraisal
theory: an emotion is a response to *something*.

### A caution

On many “multimodal” benchmarks, the text plus the context did most of the
work. A rule to adopt: **always run a words-only control.** If adding audio
adds little, the benchmark is mostly testing the transcript.

### The wall

ERC still labels *one person’s* state per turn. But much of what matters in a
conversation isn’t inside either person. It sits *between* them: warmth,
rapport, dominance, conflict. That needs a different unit of analysis.

## Stage 4. Interpersonal stance and social signals (2008 onward)

### The idea

Scherer’s typology lists **interpersonal stance** separately from emotion: how
you position yourself toward *this person in this exchange*. Friendly, cold,
supportive, dominant, contemptuous, deferential.

The key shift: **the label belongs to the relationship or the exchange, not to
the individual.** “Rapport” isn’t something one person has.

### The founding ideas

- **Thin slices** (Ambady and Rosenthal, 1992): people make surprisingly
  accurate social judgements from seconds of behaviour. This justifies trying
  to do it automatically.
- **Social signal processing** (Vinciarelli, Pantic and Bourlard, 2009) named
  the field: machines that read nonverbal social cues such as turn-taking,
  gaze, posture and mimicry.
- **Honest signals** (Pentland, 2008): four measurable cues (activity level,
  mimicry, influence and consistency) predicted outcomes like negotiations and
  pitches.

### What gets measured

Interaction features, computed over *pairs*:

- **Turn-taking:** who speaks how much, interruptions, overlaps, gap lengths,
  backchannels (“mm-hm”).
- **Entrainment, or accommodation:** people converge on each other’s pitch,
  loudness, rate and word choice when rapport is good (for example Levitan and
  Hirschberg, 2011). Divergence often signals conflict or distance.
- **Synchrony:** coordination of movement or prosody, measured with windowed
  lagged cross-correlation or dynamic time warping. The lag tells you *who
  follows whom*, a proxy for influence and dominance.
- **Linguistic stance markers:** hedges, politeness strategies, pronoun use,
  agreement and disagreement. Danescu-Niculescu-Mizil et al. (2013) built a
  computational politeness model from these.

### Datasets and tasks

- **AMI meeting corpus:** meetings, with dominance and roles.
- **ELEA:** emergent leadership in small groups.
- **SEMAINE:** listener stance.
- **Rapport agent studies** (Gratch and colleagues): virtual humans that nod
  and backchannel.
- **Behavioural signal processing** (Narayanan, Georgiou and colleagues):
  predicting how therapists code couples’ interactions, such as blame and
  acceptance, from speech and language (for example Black et al., 2013).

### Models

- **Early:** dyadic feature sets, then classifiers. **Coupled HMMs** and
  **influence models** treat each person as a chain that affects the other.
- **Modern:** **dyadic or multi-party encoders** that take both speakers’
  streams and cross-attend. In effect this is MulT, but across *people* instead
  of channels.
- **Now:** LLMs reasoning over transcripts annotated with timing and prosody
  cues. They are good at labelling stance from words and need help with timing
  and tone.

### Why this matters more than it seems

For any tool used in a live conversation, stance is often the actionable
signal. “They’re becoming defensive” is more useful than “they’re 0.3
negative”.

### The wall

Everything so far *describes the present*. But a system that helps a person
needs to know *where this is heading* early enough to act.

## Stage 5. Prediction and forecasting (late 2010s to now)

### The idea

Move from **recognition** (what is the state now?) to **forecasting** (what
will happen next?).

There are three levels of “next”.

**1. The next moment: turn-taking and the next emotion.**

- **Emotion forecasting:** predict the emotion of a speaker’s *next* turn
  before they say it, using only the history.
- **Voice Activity Projection, VAP** (Ekstedt and Skantze, 2022): a
  self-supervised model that predicts who will be speaking over the next couple
  of seconds. It learns turn-taking, interruptions and backchannel
  opportunities without labels. It is the clearest example of prediction as a
  training objective.

**2. The trajectory of the conversation: derailment and escalation.**

- **Conversations Gone Awry** (Zhang et al., 2018): from the early turns of a
  civil conversation, predict whether it will later turn into personal attacks.
- **CRAFT** (Chang and Danescu-Niculescu-Mizil, 2019): a model that updates its
  forecast as each new turn arrives.

**3. Outcomes beyond the conversation.**

- **Interpersonal outcomes:** speed-dating studies predicted flirtation and
  mutual interest from prosody and words (Ranganath, Jurafsky and McFarland,
  2009). Negotiation studies predicted deal outcomes.
- **Clinical outcomes:** depression and PTSD screening from interviews
  (DAIC-WOZ, 2014; the AVEC depression tracks), and therapy outcomes.
- **Longer-term mood:** passive phone sensing predicting stress and mood over
  weeks (StudentLife, 2014).

### What becomes technically hard

- **Early prediction:** you are scored on how *soon* you’re right, not only
  *whether*. You need a decision from a partial conversation.
- **Survival and hazard framing:** model the *risk per turn* of an event, such
  as escalation or a disengaged partner, instead of one binary label.
- **Label leakage:** features that already encode the outcome (for example
  “the conversation ended early”) make forecasts look better than they are.
- **Calibration:** a forecast of “70% chance this escalates” needs to be
  *right 70% of the time* to be acted on.
- **Counterfactuals:** once a system intervenes (“slow down, they look
  overwhelmed”), it changes the future it was predicting. Evaluating that needs
  causal or experimental designs, not just held-out accuracy.

### The LLM-era version

LLMs bring two new capabilities here:

1. **Simulation:** given the history, generate a plausible next turn or
   reaction. A forecast can be a generated scenario instead of a label.
2. **Reasoning about appraisal:** “she’s frustrated *because* the deadline
   moved, and the next likely trigger is X”. This finally puts appraisal theory
   into working systems.

What’s still weak is **perception in real time**: turning live audio and video
into an accurate, fast description for the LLM to reason over. A small
streaming perception model feeding an LLM reasoner is the architecture to
watch.

## The whole arc on one page

| Stage | Question | Unit | Label | Key models | Key metric |
|---|---|---|---|---|---|
| 1. Classification | Which emotion? | clip | 6 or 7 classes | features + SVM/HMM → CNNs | accuracy, UA/WA |
| 2. Continuous | How pleasant, how activated? | frame or clip | valence/arousal numbers | LSTMs, end-to-end, wav2vec/WavLM | CCC |
| 3. Context | What do they feel *here*? | turn in a dialogue | class per turn | DialogueRNN → DialogueGCN → COSMIC → MulT → LLMs | weighted F1 |
| 4. Stance | How are they positioning toward each other? | dyad or group | relational | entrainment and synchrony features → dyadic encoders | depends on the task |
| 5. Forecasting | What happens next? | conversation trajectory | future event or state | VAP, CRAFT, LLM simulation | early-detection metrics, calibration |

Running through all five stages:

- **Representations:** hand-built → learned → self-supervised → LLM.
- **Labels:** acted → natural → self-reported → distributions over raters.
- **The ceiling:** human agreement. Always check it before trusting a model
  score.

## How to go deeper

For a full self-study plan, with a core, five tracks, resources and projects,
see [Teach yourself affective computing](/essays/teach-yourself-affective-computing/).

**Read in this order:**

1. Picard, *Affective Computing* (1997), chapters 1 and 2, for the framing.
2. Scherer (2005), “What are emotions? And how can they be measured?”, for the
   typology.
3. Barrett et al. (2019), “Emotional expressions reconsidered”, for the
   critique to absorb before trusting any face-based result.
4. The INTERSPEECH emotion challenge papers (Schuller and colleagues) and
   Eyben et al. (2016) on eGeMAPS, for Stage 1 features.
5. Trigeorgis et al. (2016), then Wagner et al. (2023), for the shift from
   features to learned encoders.
6. DialogueRNN → DialogueGCN → COSMIC → MulT, the canonical Stage 3 line.
7. Vinciarelli et al. (2009) and Pentland’s *Honest Signals*, for Stage 4.
8. Zhang et al. (2018), Chang and Danescu-Niculescu-Mizil (2019) and Ekstedt
   and Skantze (2022), for Stage 5.

**Hands-on exercises, in order:**

1. Extract eGeMAPS features from IEMOCAP with openSMILE and train an SVM.
   Report results on a **speaker-independent split** and on a random split,
   and look at the gap.
2. Replace the features with a frozen WavLM plus a linear probe. Then add the
   transcript with a text encoder. Measure valence and arousal separately to
   see the voice and words split yourself.
3. Build a two-speaker entrainment feature (pitch convergence over a
   conversation) and correlate it with any rapport or outcome label you can
   find.
4. Take a conversation dataset, train a model to predict the *next* turn’s
   emotion, and compare it with recognising the *current* one. The gap between
   the two is the forecasting problem.

**The habits of an expert reader.** Whenever you see a result, ask:

- Acted or natural?
- Speaker-independent?
- What did the context window include?
- What’s the human agreement on this label?
- Does a words-only control get close?

If a paper can’t answer those, its number doesn’t mean much yet.

The last two questions are the ones people skip most often, so here they are
in more depth.

### What’s the human agreement on this label?

**What it measures.** Give the same clip to several people and see how often
they pick the same label. Raw percentage agreement is misleading, because if
half the clips are “neutral”, two people guessing “neutral” agree a lot by
chance. So the field uses chance-corrected measures:

- **Cohen’s κ** for two raters, **Fleiss’ κ** for more, and **Krippendorff’s
  α**, which also handles missing ratings and numeric scales. 0 means no better
  than chance; 1 means perfect.
- For continuous labels such as valence traces, compare each rater with the
  mean of the others, using correlation or CCC.

**What the numbers look like.** On natural or semi-natural material, people
agree only moderately on *which* emotion. IEMOCAP’s raters reached a Fleiss’ κ
of about 0.27 on the categorical labels. MELD reports about 0.43 for emotion
but about 0.91 for positive, negative or neutral. In AffectNet, two
annotators picked the same one of eight classes for about 61% of images. The
pattern is consistent: people agree well on the *direction* of a feeling and
much less on its *name*.

**Why it is a ceiling, and the subtlety.** The test label is usually the
majority vote of a few raters. If raters disagree often, many test labels are
ones a competent person would dispute, and a model can’t be “right” about them
in any meaningful sense. The subtlety is that a model can legitimately beat a
*single* rater, because a model trained on many majority votes behaves like an
average of raters, and averages are more stable than individuals. So the fair
human baseline is not “one rater against the majority”. It is “the majority of
one group of raters against the majority of a different group”. Few datasets
let you compute that, which is why it is worth asking for.

**When the model beats humans, be suspicious.** On CREMA-D, models score about
76% from audio, while people listening to the same clips recovered the actor’s
intended emotion only about 41% of the time. The model is not more empathetic.
It was trained on the intended labels of twelve repeated sentences and learned
cues that people don’t use. A score well above human agreement usually means
the model learned something about the *dataset*, not about people.

**What to look for in a paper:**

- How many raters per item, who they were, and whether they shared the
  speaker’s language and culture.
- Whether the label is perceived (a stranger’s judgement) or felt (the
  person’s own report). These are different targets.
- Whether low-agreement items were dropped. IEMOCAP’s common four-class setup
  keeps only turns with a majority label, which removes the hardest cases
  before testing begins.
- Whether results are broken down by agreement level. A model that does well
  on clear cases and poorly on ambiguous ones is behaving sensibly. One that
  is confident on ambiguous ones is not.

**What to do in your own work:** keep every rater’s vote, not just the
majority. Report agreement on your own test set. Consider training and
evaluating against the *distribution* of votes, so that “60% frustrated, 30%
anxious” can be scored as correct when that is how people actually split.

### Does a words-only control get close?

**What it is.** Before claiming that a model reads the voice or the face, run
the same task with *only the transcript*, through a strong text model with
the same context. If that comes close to your multimodal or audio system, the
other channels aren’t adding much, whatever the architecture diagram says.

**Why it is needed.** Words carry most of the information about *which*
feeling and whether it is pleasant. In scripted and improvised datasets, the
words often state the emotion outright (“I can’t believe you did this!”).
MELD is built from sitcom scripts, where the dialogue is written to make the
emotion clear. So a “speech emotion” score can quietly be a text score. This
has happened inside models too: Wagner et al. (2023) found that much of a
speech transformer’s gain on valence came from it implicitly learning the
words being said.

**How to run it well:**

1. **Use the same split and the same context window** as the main system.
   Otherwise you are comparing context, not channels.
2. **Run it on automatic transcripts as well as human ones.** Human
   transcripts flatter the text model. A real product only has speech
   recognition output, with its errors.
3. **Run the mirror control too: voice without words.** Use only prosodic
   features (pitch, energy, rate, eGeMAPS), or test on speech in a language
   the model doesn’t know. That tells you what the voice carries on its own.
4. **Test on fixed-sentence data.** In datasets like CREMA-D or EmoDB, every
   emotion is spoken with the same sentences, so a words-only model must score
   at chance. If your “audio” model drops sharply there, it was leaning on the
   words. Large speech encoders such as Whisper’s learn the words internally,
   so this check matters even for models that never see a transcript.
5. **Score the mismatch cases separately.** The clips where tone and words
   disagree (sarcasm, polite irritation, a brave face) are where the voice
   should earn its keep. Report performance on that subset on its own.

**How to read the outcome:**

| Result | What it usually means |
|---|---|
| Words-only ≈ full system | The benchmark mostly tests the words, or the fusion ignores the other channels |
| Words-only close on valence, far behind on arousal | Expected: voice carries arousal, words carry valence |
| Full system wins mainly on mismatch cases | The voice is doing real work. This is the result worth reporting |
| Words-only beats the full system | The fusion is hurting. Check alignment, overfitting and the training mix |

**What to look for in a paper:** a words-only row in the results table, a
statement of whether transcripts were human or automatic, and ideally a
voice-only row. A multimodal paper without them hasn’t shown that its extra
channels matter.
