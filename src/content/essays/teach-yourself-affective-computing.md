---
title: 'Teach Yourself Affective Computing: A Curriculum'
description: 'A self-study curriculum for machines that read and respond to how people feel: a shared core, five tracks to choose from, the books, courses, tools and datasets for each, and portfolio projects to prove you can do it.'
date: 2026-11-28
portfolios: ['affective-computing']
---

You can give yourself a serious education in affective computing without a
lab or a degree. The field is young, most of its key papers are free, and its
datasets and models are a download away. What a lab gives you, and this page
tries to replace, is an *order*: what to learn first, what to skip, and how to
tell whether you have actually learned it.

Affective computing is not one subject. It sits between psychology, speech
science, natural language processing, computer vision and social science.
Nobody masters all of it. Do the core, pick one track, and build things.

If you want the history first, read
[Affective computing in five stages](/essays/affective-computing-in-five-stages/).
It tells the story this curriculum teaches you to work in.

## How to use this page

1. **Do the core.** Four subjects that everyone in the field needs, whatever
   they end up building.
2. **Pick one track.** Choose by what you want to build, not by what sounds
   most impressive. You can add a second track later.
3. **Build one project per subject.** Each guide ends with a project. A
   subject is done when the project works, not when the course ends.
4. **Mark it complete.** The checkboxes save in this browser, so you can come
   back to where you left off.

## Start by building

Before any theory, spend one afternoon getting a feel for the problem. With an
AI coding assistant, this takes a few hours:

- Record yourself saying the same sentence five ways: bored, excited,
  annoyed, sad, sarcastic.
- Run a pretrained speech-emotion model on each clip (emotion2vec, or any
  wav2vec 2.0 model fine-tuned on emotion from Hugging Face).
- Transcribe the clips and run a text emotion classifier on the transcripts.
- Compare the two.

You will find that the text model gives the same answer for all five clips,
since the words are identical, and that the audio model gets some right and
confuses others. Sarcasm will probably fool both. That one exercise contains
the three central problems of the field: words and voice carry different
information, labels are ambiguous, and context is missing. Everything below
explains why, and what to do about it.

Use the assistant to *build* faster, not to *understand* for you. When it
writes a feature extractor, make sure you can say what each feature measures.

## Two kinds of resources

| Kind | What to expect | Examples | How to use it |
|---|---|---|---|
| Hands-on | Quick to start, shows results the same day | Hugging Face audio course, openSMILE, py-feat, ConvoKit | Use these to build intuition and get unstuck |
| Slow theory | Weeks of reading, and the payoff comes later | Scherer on emotion, Krippendorff on agreement, Jurafsky and Martin, the Oxford Handbook | Read these when a project shows you a gap |

Alternate between them. Build until something confuses you, then read until
it doesn’t.

## The core: for everyone

| Subject | Kind | Why study? | Start with |
|---|---|---|---|
| Machine learning for sequences | Hands-on | Every signal in this field is a sequence: audio frames, words, video, turns | Hugging Face audio course and NLP course |
| What emotion is | Slow theory | The theory you pick decides your labels, and your labels decide everything else | Scherer (2005); the Oxford Handbook of Affective Computing |
| Annotation and agreement | Slow theory | Human agreement is the ceiling on every model score you will ever report | Krippendorff, *Content Analysis*, the reliability chapters |
| Evaluation that holds up | Hands-on | Most published numbers in this field can’t be compared with each other | EmoBox; reproduce one IEMOCAP result two ways |

## Pick one track

| Track | Choose it if you want to work on | Study | Then build |
|---|---|---|---|
| Speech and paralinguistics | Voice assistants, call centres, anything that listens | Speech signal processing; self-supervised speech models | A speech emotion recogniser that holds up on podcasts, not just actors |
| Language and conversation | Chat, text analysis, conversational AI | Lexicons; emotion recognition in conversation; LLMs as classifiers | A model that labels every turn of a dialogue using its history |
| Face and multimodal | Video, meetings, embodied agents | Facial action units; multimodal fusion | A system that reads words, voice and face together, with a words-only control |
| Social signals and stance | Meetings, negotiation, rapport, coaching | Turn-taking, entrainment, synchrony; dyadic models | A tool that measures rapport or dominance between two speakers |
| Forecasting and outcomes | Products that need to act before something goes wrong | Early prediction; survival analysis; calibration | A model that warns, from the first few turns, that a conversation will turn sour |

## Progress

<p id="tyac-progress"><strong>0</strong> subjects marked complete.
<button type="button" id="tyac-reset">Reset progress</button></p>

## Still too much?

Do this, in this order, and stop wherever you like:

1. Read Scherer (2005) and chapter 23 of Jurafsky and Martin.
2. Do the afternoon exercise in “Start by building”.
3. Reproduce one speech-emotion result on IEMOCAP with a speaker-independent
   split.
4. Run the same model on MSP-Podcast or your own recordings, and write down
   why the score dropped.

If you can explain step 4 clearly, you understand this field better than many
of the papers in it.

## Why learn affective computing?

Language models made machines fluent. They did not make them perceptive. A
model can now reason about feelings in a described situation about as well as
a person can, but it still struggles to notice, from a live voice, that
someone has gone quiet because they are hurt. That gap, between reasoning about
emotion and perceiving it, is where most of the open problems are. It matters
for anything that talks with people: assistants, tutors, health tools, and
products that help people communicate with each other.

It is also a field where care matters. A system that tells someone what
another person “feels” can do real harm when it is wrong, and some uses are
now illegal in the EU. Learning the measurement problems is what lets you
build these systems honestly.

## Subject guides

### The core

#### Machine learning for sequences

*Core · Hands-on*

Learn to turn a variable-length signal into a fixed-size representation and
train a model on it: frame-level features, pooling, recurrent and transformer
encoders, fine-tuning a pretrained model, and a linear probe on a frozen one.
If you already know deep learning, skim this and move on, but do the project.

- **Primary:** [Hugging Face Audio course](https://huggingface.co/learn/audio-course)
  and the [Hugging Face NLP course](https://huggingface.co/learn).
- **Book:** [*Dive into Deep Learning*](https://d2l.ai), the chapters on
  recurrent networks, attention and transformers.
- **Alternative:** [Practical Deep Learning for Coders](https://course.fast.ai).
- **Project:** Fine-tune a wav2vec 2.0 or WavLM model on a small emotion
  dataset, then freeze it and train only a linear layer. Compare the two, and
  explain what the gap tells you.

<p><label><input type="checkbox" class="tyac-box"> Mark machine learning for sequences complete</label></p>

#### What emotion is

*Core · Slow theory*

Learn the difference between emotion, mood, stance, attitude and trait, and
the four main theories: basic emotions, dimensions (valence, arousal,
dominance), appraisal, and constructed emotion. Each theory gives you a
different label space. This is the subject engineers most often skip, and
skipping it is why many systems measure the wrong thing.

- **Read:** Scherer, “What are emotions? And how can they be measured?”
  (2005); Russell, “A circumplex model of affect” (1980); Ekman, “An argument
  for basic emotions” (1992).
- **Book:** Barrett, *How Emotions Are Made* (2017), for the strongest
  critique of the basic-emotions view.
- **Read:** Barrett et al., “Emotional expressions reconsidered” (2019), before
  you trust any result from faces.
- **Handbook:** Calvo, D’Mello, Gratch and Kappas (eds.), *The Oxford Handbook
  of Affective Computing* (2015), the opening theory chapters.
- **Project:** Take three datasets (for example IEMOCAP, GoEmotions and
  MSP-Podcast) and write one page on each: which theory its labels assume,
  whether they are perceived or felt, and what a model trained on it can and
  can’t claim.

<p><label><input type="checkbox" class="tyac-box"> Mark what emotion is complete</label></p>

#### Annotation and agreement

*Core · Slow theory, then hands-on*

Learn how labels are made and how far to trust them: Cohen’s and Fleiss’ κ,
Krippendorff’s α, interrater correlation, rater fusion, and continuous
annotation with its reaction lag. Human agreement is the ceiling on your
model. If raters agree at κ 0.4, a model at “90% accuracy” is measuring
something other than what you think.

- **Book:** Krippendorff, *Content Analysis: An Introduction to Its
  Methodology*, the chapters on reliability.
- **Read:** the annotation sections of the IEMOCAP, MELD and GoEmotions papers.
  Note how each one reports agreement, and that they don’t all use the same
  measure.
- **Read:** Mariooryad and Busso (2015) on correcting the reaction lag in
  continuous labels.
- **Project:** Label 100 utterances yourself, have two friends label the same
  ones, compute κ and α, and then look at the items you disagreed on. Write
  down what made them hard.

<p><label><input type="checkbox" class="tyac-box"> Mark annotation and agreement complete</label></p>

#### Evaluation that holds up

*Core · Hands-on*

Learn the metrics (weighted and unweighted accuracy, macro-F1, CCC) and the
traps: speaker leakage, different class subsets, different context windows,
and benchmarks that only test the words. Most comparisons in published papers
fail at least one of these.

- **Tools:** [EmoBox](https://github.com/emo-box/EmoBox), which publishes fixed
  splits across many speech-emotion datasets.
- **Read:** the EMO-SUPERB paper (2024) on why speech-emotion results were not
  comparable.
- **Data:** [IEMOCAP](https://sail.usc.edu/iemocap/) (request access).
- **Project:** Train one model on IEMOCAP twice, with a random split and with a
  speaker-independent split. Report both, and the four-class and full-class
  versions. Write a paragraph on which number you would publish, and why.

<p><label><input type="checkbox" class="tyac-box"> Mark evaluation that holds up complete</label></p>

### Speech and paralinguistics track

#### Speech signal processing

*Speech track · Slow theory, then hands-on*

Learn what the voice carries: pitch (F0), energy, speaking rate, voice
quality (jitter, shimmer, breathiness) and the spectrum (MFCCs). Learn to
measure them yourself before letting a neural network do it, so you know what
it might be learning.

- **Tools:** [Praat](https://www.fon.hum.uva.nl/praat/) for looking at speech;
  [librosa](https://librosa.org) and
  [openSMILE](https://github.com/audeering/opensmile) for extracting features,
  including the eGeMAPS set.
- **Book:** Schuller and Batliner, *Computational Paralinguistics* (2013).
- **Read:** Eyben et al. (2016), the eGeMAPS paper.
- **Course:** Stanford CS224S, Spoken Language Processing.
- **Project:** Extract eGeMAPS features, train a small classifier for arousal,
  then find the five features it relies on most and check in Praat that they
  do what you think.

<p><label><input type="checkbox" class="tyac-box"> Mark speech signal processing complete</label></p>

#### Self-supervised speech models for emotion

*Speech track · Hands-on*

Learn the modern stack: wav2vec 2.0, HuBERT, WavLM and Whisper’s encoder;
emotion-specific encoders like emotion2vec; and audio LLMs that take speech
directly. Learn why valence is hard from voice alone and how much of a speech
model’s valence comes from the words.

- **Primary:** [emotion2vec](https://github.com/ddlBoJack/emotion2vec) and its
  paper (2024).
- **Read:** Wagner et al. (2023), “Dawn of the transformer era in speech
  emotion recognition”.
- **Data:** MSP-Podcast (licence required) for natural speech; CREMA-D for a
  freely licensed acted set.
- **Project:** Score arousal and valence on natural podcast speech with a
  frozen encoder, then add a transcript-based text model. Measure what each
  adds to each dimension.

<p><label><input type="checkbox" class="tyac-box"> Mark self-supervised speech models complete</label></p>

### Language and conversation track

#### Emotion in text and conversation

*Language track · Slow theory, then hands-on*

Learn lexicons and their limits, then emotion recognition in conversation:
labelling every turn using the dialogue history and who is speaking. Follow
the models in order, from DialogueRNN to DialogueGCN, COSMIC, context-aware
RoBERTa and LLMs fine-tuned with LoRA.

- **Book:** Jurafsky and Martin,
  [*Speech and Language Processing*](https://web.stanford.edu/~jurafsky/slp3/),
  chapter 23 (see [my notes](/essays/slp3-ch23-affect-lexicons/)).
- **Course:** Stanford CS224N, Natural Language Processing with Deep Learning.
- **Read:** Majumder et al. (2019), DialogueRNN; Ghosal et al. (2019),
  DialogueGCN; Lei et al. (2023), InstructERC.
- **Data:** [MELD](https://github.com/declare-lab/MELD);
  [GoEmotions](https://github.com/google-research/google-research/tree/master/goemotions).
- **Project:** Train an utterance-only classifier on MELD, then add the
  previous turns. Measure the gain, and find five examples where the context
  changed the answer.

<p><label><input type="checkbox" class="tyac-box"> Mark emotion in text and conversation complete</label></p>

#### LLMs as emotion readers

*Language track · Hands-on*

Learn when to prompt and when to fine-tune, how to give an LLM the cues it
can’t hear (describing pitch, pace and loudness in words), open-vocabulary
answers with explanations, and why LLM judges make scores fragile.

- **Read:** Wu et al. (2024), SpeechCueLLM, on describing the voice to a text
  model; Murzaku and Rambow (2025), OmniVox, on zero-shot audio LLMs and the
  value of context.
- **Read:** the AffectGPT and Emotion-LLaMA papers for open-vocabulary
  recognition.
- **Project:** On IEMOCAP, compare three systems: transcript only, transcript
  plus a written description of the voice, and an audio LLM. Score them the
  same way, with a speaker-independent split.

<p><label><input type="checkbox" class="tyac-box"> Mark LLMs as emotion readers complete</label></p>

### Face and multimodal track

#### Faces and facial action units

*Face track · Slow theory, then hands-on*

Learn FACS and action units, facial landmarks, and expression recognition,
and learn the evidence that a face is a display, not a readout of what someone
feels. Action units are more objective than emotion labels, so they are a
better place to start.

- **Tools:** [py-feat](https://py-feat.org) and
  [OpenFace](https://github.com/TadasBaltrusaitis/OpenFace) for action units
  and landmarks.
- **Read:** Barrett et al. (2019), again, and the AffectNet paper, including
  its annotator agreement.
- **Project:** Extract action units from a few minutes of video of yourself
  in conversation. Compare what the face shows with what you remember feeling.

<p><label><input type="checkbox" class="tyac-box"> Mark faces and facial action units complete</label></p>

#### Multimodal fusion

*Face track · Slow theory, then hands-on*

Learn early, late and model-level fusion, the Tensor Fusion Network, and
cross-modal attention (MulT), and how to handle channels that run at
different rates and aren’t aligned. Above all, learn to prove each channel
earns its place.

- **Read:** Baltrušaitis, Ahuja and Morency, “Multimodal machine learning: a
  survey and taxonomy” (2019); Tsai et al. (2019), MulT.
- **Course:** CMU 11-777, Multimodal Machine Learning (lectures are online).
- **Data:** CMU-MOSEI through the
  [CMU Multimodal SDK](https://github.com/CMU-MultiComp-Lab/CMU-MultimodalSDK).
- **Project:** Build a words, voice and face model on CMU-MOSEI, then run
  every single-channel and two-channel ablation. Report how much each channel
  really adds.

<p><label><input type="checkbox" class="tyac-box"> Mark multimodal fusion complete</label></p>

### Social signals and stance track

#### Interpersonal stance and social signals

*Stance track · Slow theory, then hands-on*

Learn to measure what happens *between* people: turn-taking, interruptions,
backchannels, entrainment (people converging on each other’s pitch, pace and
words), synchrony and who follows whom, and politeness and hedging in
language. The unit of analysis is the pair or the group, not the person.

- **Read:** Vinciarelli, Pantic and Bourlard (2009), “Social signal
  processing: survey of an emerging domain”; Levitan and Hirschberg (2011) on
  acoustic-prosodic entrainment; Danescu-Niculescu-Mizil et al. (2013) on
  politeness.
- **Book:** Pentland, *Honest Signals* (2008); Burgoon, Magnenat-Thalmann,
  Pantic and Vinciarelli (eds.), *Social Signal Processing* (2017).
- **Tools:** [ConvoKit](https://convokit.cornell.edu) for conversation corpora
  and features.
- **Data:** the AMI meeting corpus.
- **Project:** For two-person conversations, compute pitch entrainment and
  speaking-time balance per conversation. Check whether they track any rapport
  or outcome label you can find, and say how strongly.

<p><label><input type="checkbox" class="tyac-box"> Mark interpersonal stance and social signals complete</label></p>

### Forecasting and outcomes track

#### Forecasting conversations

*Forecasting track · Hands-on, then slow theory*

Learn to predict what comes next instead of labelling what is happening now:
the next speaker, the next emotion, whether a conversation will derail, and
outcomes after it ends. Learn early prediction, survival framing, calibration,
and how to avoid features that leak the answer.

- **Read:** Zhang et al. (2018), “Conversations gone awry”; Chang and
  Danescu-Niculescu-Mizil (2019), CRAFT; Ekstedt and Skantze (2022), Voice
  Activity Projection.
- **Read:** Guo et al. (2017), “On calibration of modern neural networks”.
- **Tools:** [lifelines](https://lifelines.readthedocs.io) for survival
  analysis; ConvoKit for the Conversations Gone Awry corpus.
- **Project:** Predict, from the first three turns only, whether a
  conversation will derail. Plot how accuracy changes with the number of turns
  seen, and check that your probabilities are calibrated.

<p><label><input type="checkbox" class="tyac-box"> Mark forecasting conversations complete</label></p>

### When you build for real people

#### Consent, privacy and regulation

*Everyone · Slow theory*

Learn what you may collect, from whom, and what you may claim. Everyone in a
recorded conversation has to consent, not only your user. In the EU, emotion
recognition at work and in schools has been banned since February 2025, except
for medical or safety reasons, and most other uses are high-risk with a duty
to tell people. Describe outputs honestly: *this sounded frustrated*, not *this
person is frustrated*.

- **Read:** EU Artificial Intelligence Act, Article 5(1)(f) and Annex III.
- **Read:** the ethics chapters of the Oxford Handbook of Affective Computing.
- **Project:** Write the data and consent plan for one of the projects below
  before you start it: what you collect, who agrees, how long you keep it, and
  what the product is allowed to say.

<p><label><input type="checkbox" class="tyac-box"> Mark consent, privacy and regulation complete</label></p>

## Projects: build real systems

Each project is something you could show in an interview. Do one per track you
study, plus one that combines tracks.

| Project | Level | Application | Suggested stack |
|---|---|---|---|
| 1. Honest speech-emotion benchmark | Beginner | Evaluation | openSMILE, WavLM, EmoBox splits |
| 2. Words versus voice | Beginner | Speech and text | emotion2vec, Whisper, a text classifier |
| 3. Context-aware dialogue labeller | Intermediate | Chat and support | RoBERTa or a small LLM with LoRA, MELD |
| 4. Voice described for an LLM | Intermediate | Conversational AI | librosa, an LLM, IEMOCAP |
| 5. Three-channel meeting reader | Intermediate | Meetings | py-feat, WavLM, MulT-style fusion |
| 6. Rapport meter | Intermediate | Coaching, sales | ConvoKit, pitch tracking, entrainment features |
| 7. Derailment early warning | Advanced | Moderation, support | CRAFT-style model, lifelines, calibration |
| 8. Personal calibration layer | Advanced | Personal assistants | frozen shared encoder, per-user adapter, held-out checks |

**1. Honest speech-emotion benchmark.** Reproduce a published IEMOCAP result,
then rerun it with a speaker-independent split and on natural speech. Publish
all three numbers and explain the gap.

**2. Words versus voice.** For each of valence and arousal, measure what the
transcript alone, the audio alone and both together achieve. Show where
they disagree and what those clips have in common.

**3. Context-aware dialogue labeller.** Label every turn of a conversation
using its history and speaker, and show examples where the context changed
the answer.

**4. Voice described for an LLM.** Turn pitch, pace and loudness into a short
written description, add it to the transcript, and measure whether a text LLM
gets better.

**5. Three-channel meeting reader.** Fuse words, voice and face for meeting
clips, with every ablation reported. The deliverable is the ablation table, not
the best score.

**6. Rapport meter.** From a two-person recording, compute turn balance,
interruptions and entrainment over time, and show it as a timeline that a
non-expert can read.

**7. Derailment early warning.** Forecast escalation from the first few turns,
show how early it becomes reliable, and set an alert threshold with a stated
false-alarm rate.

**8. Personal calibration layer.** Keep a shared model frozen and learn a
small adjustment per person from their own feedback. Only switch to it when it
beats the shared model on that person’s held-out data.

**Portfolio standard.** For every project, publish the code, the exact data
split, the human agreement on the labels you used, a words-only or
single-channel control, and one paragraph on what the system must not be used
to claim.

## Frequently asked questions

**Do I need a psychology degree?** No, but you need the core theory subject.
Most mistakes in this field are measurement mistakes, not modelling mistakes.

**Do I need special equipment?** No. A laptop microphone and webcam are
enough for every project here, and most work happens on public datasets.

**What if I already know machine learning?** Skim the first core subject and
spend that time on theory and annotation. That is where ML people are usually
weakest here.

**Which books should I buy first?** The Oxford Handbook of Affective Computing
for breadth, and Barrett’s *How Emotions Are Made* for the critique. Jurafsky
and Martin is free online.

**How long will it take?** At a few evenings a week, the core takes two to
three months and a track another two or three. The projects are what take
time, and they are the part that counts.

**Most datasets are research-only. Can I build a product?** Learn on them, but
plan to collect your own data with consent and a licence for product work. See
the consent subject above.

**Can I just use an LLM for all of this?** For reasoning about feelings in
text, increasingly yes. For perceiving them from a live voice or face, not yet.
Knowing where that line is, and measuring it, is the skill this page teaches.

## Keep learning

Follow the challenges where the field measures itself: the speech emotion
challenges on MSP-Podcast at Interspeech and Odyssey, the MER challenges for
multimodal and open-vocabulary recognition, and ABAW for faces in the wild.
Read the papers, then try to reproduce one result a season.

<script is:inline>
(() => {
  const KEY = 'tyac-progress-v1';
  const boxes = [...document.querySelectorAll('input.tyac-box')];
  const out = document.querySelector('#tyac-progress strong');
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch {}
  const update = () => {
    const done = boxes.filter((b) => b.checked).length;
    out.textContent = `${done} of ${boxes.length}`;
    localStorage.setItem(KEY, JSON.stringify(boxes.map((b) => b.checked)));
  };
  boxes.forEach((b, i) => {
    b.checked = !!saved[i];
    b.addEventListener('change', update);
  });
  document.getElementById('tyac-reset').addEventListener('click', () => {
    boxes.forEach((b) => { b.checked = false; });
    update();
  });
  update();
})();
</script>
