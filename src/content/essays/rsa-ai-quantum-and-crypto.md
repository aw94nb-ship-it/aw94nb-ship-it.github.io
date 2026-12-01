---
title: 'Encryption, RSA and the quantum threat to blockchain signatures'
description: 'Built up from first principles: what makes a code hard to break, how RSA and elliptic-curve cryptography work, which of them blockchains rely on, what AI-assisted factoring does and does not change, why quantum computers threaten blockchain signatures, and how the major chains plan to migrate.'
date: 2026-11-30
portfolios: ['crypto']
---

What keeps a private message private, or stops a stranger from spending your
bitcoin? The short answer is a few mathematical problems that are easy to set up
and very hard to undo. This essay starts from that idea and builds up, one step at
a time, to two current questions:

- Can AI systems break the cryptography in use today?
- What will quantum computers do to blockchains, and how are blockchains preparing?

No background in cryptography is assumed. Each section uses only ideas introduced
before it.

## 1. First principles

### 1.1 What cryptography is for

Cryptography gives us two guarantees, which correspond to two physical objects.

- **A sealed envelope: confidentiality.** Only the intended reader can see the
  contents. This is what *encryption* provides.
- **A wax seal: authenticity.** The reader can check who sent the message and that
  nobody altered it. This is what a *digital signature* provides.

These are different jobs. As Section 4 explains, blockchains use almost no
encryption. Everything on a public ledger is readable by design. What protects a
coin is a signature, which proves that the spender knows the secret key behind an
address.

### 1.2 Security lives in the key

In 1883 Auguste Kerckhoffs stated a principle that still holds. A cryptosystem
should stay secure even if the adversary knows exactly how it works. Only one
thing should be secret: the **key**, a number chosen at random.

This principle turns security into a question about numbers. The method is
public, so an attacker's only options are to guess the key or to find a mathematical
shortcut that avoids guessing.

### 1.3 Why length makes guessing hopeless

A key of *k* bits has 2<sup>*k*</sup> possible values, so every additional bit
doubles the attacker's work. A 128-bit key has 2<sup>128</sup> ≈ 3.4 ×
10<sup>38</sup> possibilities. Suppose a billion computers each tested a billion
keys per second. Trying them all would take about 10<sup>13</sup> years, hundreds
of times the age of the universe.

Brute force is therefore not the real danger. The danger is a *shortcut*: some
structure in the problem that lets an attacker avoid trying every key.

### 1.4 Easy one way, hard the other

Public-key cryptography relies on operations that are easy to perform but hard to
reverse. Multiplication is the classic example:

- Computing 61 × 53 = 3233 takes seconds by hand.
- Going backwards, from 3233 to 61 × 53, means testing candidate divisors one by
  one.

For four-digit numbers both directions are easy. For numbers hundreds of digits
long, multiplication still takes microseconds, while the best known methods for
the reverse problem, *factoring*, would take longer than any practical lifetime.
A function that is easy to compute and hard to reverse is called a **one-way
function**.

### 1.5 Clock arithmetic

Most public-key cryptography works in **modular arithmetic**, the arithmetic of a
clock. On a 12-hour clock, 9 + 5 = 2, because counting wraps around at 12. We
write this as 14 mod 12 = 2. In general, *a* mod *n* is the remainder after
dividing *a* by *n*.

Two properties make modular arithmetic useful:

- **Powers are cheap to compute.** Calculating 65<sup>17</sup> mod 3233 needs
  only a handful of multiplications. Repeated squaring keeps every intermediate
  number small.
- **The results look scrambled.** Wrapping around the modulus hides the
  structure of the inputs. Recovering an input from an output generally requires
  extra information.

## 2. Two kinds of encryption

### 2.1 Symmetric encryption: one shared key

In symmetric encryption the same key locks and unlocks a message. The current
standard is AES, a cipher that scrambles 128-bit blocks of data under a 128- or
256-bit key. No attack on AES is known that does much better than brute force, so
by Section 1.3 it is secure.

Symmetric encryption has one weakness: **key distribution**. Before two parties
can communicate securely, they must already share a key. If they have never met
and every message between them can be observed, how do they agree on one?

### 2.2 Public-key encryption: an open padlock

In 1976 Diffie and Hellman [1] proposed splitting the key in two. A physical
analogy helps. Suppose you give out open padlocks to anyone who asks and keep the
only key yourself.

- The **public key** is the open padlock. Anyone can use it to lock a box and send
  it to you.
- The **private key** is the key to the padlock. Only you can open the box.

A signature runs the same idea in reverse. You mark a message with your private
key, and anyone can use your public key to check the mark.

Mathematically, the padlock is a **trapdoor one-way function**. It is easy to
compute, hard to reverse, and easy to reverse for anyone who knows a secret
called the trapdoor. Each public-key system builds its trapdoor on a different
hard problem:

| Scheme family | Hard problem | Typical use |
|---|---|---|
| RSA | Factoring a large number into its primes | Web certificates, software signing |
| Diffie–Hellman, DSA | Discrete logarithm in modular arithmetic | Older key exchange and signatures |
| Elliptic-curve schemes (ECDSA, Schnorr, EdDSA) | Discrete logarithm on an elliptic curve | Modern web traffic, messaging, blockchains |

Public-key operations are slow. Real protocols, including the one behind the
padlock icon in a web browser, therefore use public-key cryptography only to agree
on a symmetric key. AES then handles the actual data.

## 3. RSA

### 3.1 How it works

RSA [2] builds a trapdoor from factoring and clock arithmetic. Here is the full
construction, with small numbers so every step can be checked by hand.

1. Choose two secret primes, *p* = 61 and *q* = 53.
2. Multiply them to get the **modulus** *n* = 3233. The modulus is public.
3. Compute φ(*n*) = (*p* − 1)(*q* − 1) = 3120. Note that φ(*n*) is not *n*; the
   next subsection explains what it counts. This step is easy only for someone
   who knows *p* and *q*. That knowledge is the trapdoor.
4. Choose a public exponent, *e* = 17. It must share no common factor with 3120.
5. Compute the private exponent *d*, the number for which *e* × *d* leaves
   remainder 1 when divided by 3120. Here *d* = 2753.

The public key is the pair (*n*, *e*) = (3233, 17). The private key is *d* = 2753.

- **Encrypt** a message *m* = 65 by computing *c* = *m*<sup>*e*</sup> mod *n* =
  65<sup>17</sup> mod 3233 = 2790.
- **Decrypt** by computing *c*<sup>*d*</sup> mod *n* = 2790<sup>2753</sup> mod
  3233 = 65. The original message comes back.
- **Sign** by running the process the other way round. The signer raises the
  message to the power *d*, and anyone can check the result by raising it to the
  power *e*.

Deployed RSA adds randomised padding to the message, using schemes called OAEP and
PSS. Without it, the bare version above can be attacked.

### 3.2 Why φ(*n*) is 3120, not 3233

**What φ(*n*) counts.** Euler's totient φ(*n*) is the number of whole numbers from
1 to *n* that share no common factor with *n*. It is a count, not the modulus
itself.

**Counting it for *n* = 3233.** Because 3233 = 61 × 53, a number up to 3233
shares a factor with it only if it is a multiple of 61 or of 53:

- multiples of 61 (61, 122, …, 3233): 53 numbers;
- multiples of 53 (53, 106, …, 3233): 61 numbers;
- 3233 itself appears in both lists, so it was counted twice.

That leaves 3233 − (53 + 61 − 1) = 3233 − 113 = **3120**. The shortcut
(*p* − 1)(*q* − 1) = *pq* − *p* − *q* + 1 is the same subtraction written in
general form: here 60 × 52 = 3120.

**Why RSA needs it.** Euler's theorem states that if *m* shares no factor with
*n*, then *m*<sup>φ(*n*)</sup> mod *n* = 1. In other words, exponents wrap
around at φ(*n*), not at *n*. RSA chooses *d* so that *e* × *d* is one more than a
multiple of φ(*n*). Here 17 × 2753 = 46,801 = 15 × 3120 + 1. Encrypting and then
decrypting raises *m* to the power *e* × *d*, which therefore returns *m* exactly.
Using 3233 in place of 3120 would put the wrap-around in the wrong place, and
decryption would fail.

### 3.3 Why it is secure, and why that is not proven

To find *d*, an attacker needs φ(*n*). To find φ(*n*), the attacker must factor
*n*. Breaking RSA is therefore no harder than factoring, and most cryptographers
believe it is no easier.

Note what this argument does not establish. Nobody has proved that factoring is
hard. RSA's security rests on empirical evidence: decades of effort by
mathematicians have not produced a fast method.

The best known method is the **general number field sieve (GNFS)**. Its cost
grows faster than any polynomial in the key length, but much more slowly than
brute force. For readers who want the formula, the heuristic running time for a
modulus *n* is

> exp((1.92 + o(1)) (ln *n*)<sup>1/3</sup> (ln ln *n*)<sup>2/3</sup>).

In practice this growth rate means RSA keys must be large. Standard deployments
use 2048-bit moduli (617 decimal digits), and 3072 bits or more for secrets that
must stay safe for decades.

## 4. Elliptic curves and what blockchains use

### 4.1 Elliptic curves in one page

Blockchains mostly rely on a different hard problem, built on **elliptic curves**.

Bitcoin uses the curve secp256k1. It is the set of points (*x*, *y*) that satisfy

> *y*<sup>2</sup> = *x*<sup>3</sup> + 7,

where all arithmetic is clock arithmetic modulo a fixed prime of about
2<sup>256</sup>. The key fact about such a curve is that two points can be
"added" to give a third point on the same curve, by a fixed geometric rule.

Repeated addition gives multiplication by a whole number. Starting from a public
base point *G*, adding *G* to itself *k* times gives a point written *kG*. That
is the whole key scheme:

- the **private key** is a random number *k*;
- the **public key** is the point *K* = *kG*.

Computing *K* from *k* is fast, because repeated doubling takes about 256 steps.
Recovering *k* from *K* is called the **elliptic-curve discrete logarithm problem
(ECDLP)**, and no efficient method for it is known. Signature schemes such as
ECDSA and Schnorr are built on this one-way step.

### 4.2 What each chain uses

| System | Transaction signatures | Other primitives |
|---|---|---|
| Bitcoin | ECDSA and, since 2021, Schnorr signatures, both on secp256k1 | SHA-256 hashing for mining and transaction IDs |
| Ethereum | ECDSA on secp256k1 for user accounts | BLS signatures for validators, Keccak-256 hashing |
| Solana, Cardano, Algorand and others | EdDSA on the curve Ed25519 | SHA-2 and BLAKE2 hashing |
| Zero-knowledge systems | Proof systems built on elliptic-curve pairings (SNARKs) or on hashes (STARKs) | Hash-based commitments |

A **hash function** such as SHA-256 is a one-way function with no trapdoor. It
turns any input into a fixed-size fingerprint that cannot be reversed.

### 4.3 Three consequences

**Blockchain security has two pillars.** Hash functions protect mining, address
derivation and data integrity. Elliptic-curve signatures protect ownership. As
Section 6 shows, the two pillars respond very differently to quantum computers.

**ECDLP is a different problem from factoring.** The fast factoring methods,
GNFS included, work by searching for numbers that break into small prime factors.
Points on a well-chosen elliptic curve have no equivalent of small factors, so
these shortcuts do not apply. The best known classical attack on ECDLP is
essentially a structured search taking about √*n* steps. For this reason a
256-bit elliptic-curve key matches the security of a 3072-bit RSA key [3].
Historically, progress in factoring has not carried over to elliptic curves.

**RSA reaches blockchains only through the surrounding infrastructure.** Exchange
websites, wallet servers, software-update signatures and parts of the internet's
naming system use RSA. Breaking RSA would compromise those services. It would not,
by itself, allow anyone to forge an on-chain signature.

## 5. What AI has changed

### 5.1 New factoring records

The RSA Factoring Challenge numbers serve as a public benchmark for how large a
number can be factored in practice. Before 2026 the record was RSA-250 (829 bits).
It was factored in 2020 with CADO-NFS, an open-source GNFS implementation, using
about 2,700 CPU core-years [4].

In September 2026 two larger challenge numbers were factored. In both cases, AI
coding agents rewrote CADO-NFS to run on GPUs and managed the computation:

| Number | Bits | Date | Reported compute |
|---|---|---|---|
| RSA-260 | 862 | 3 Sept 2026 | ≈ 13.5 GPU-years (estimate) |
| RSA-896 | 896 | 19 Sept 2026 | ≈ 30 GPU-years, up to 2,048 GPUs over ≈ 10 days |

Neither project changed the algorithm [5]. The contribution was engineering. An
agent ported a large, mature research code base to new hardware, work that would
normally take specialists months.

### 5.2 How far away is RSA-2048?

The GNFS formula in Section 3.3 lets us estimate how much harder larger keys are.
The table below sets the work for RSA-896 to 1. The figures are order-of-magnitude
estimates, because the formula's small correction term is ignored:

| Key size | Relative work |
|---|---|
| 829 bits (RSA-250) | ≈ 0.15 |
| 896 bits (RSA-896) | 1 |
| 1024 bits | ≈ 30 |
| 2048 bits | ≈ 3 × 10<sup>10</sup> |

At 30 GPU-years for RSA-896, RSA-2048 would take roughly 10<sup>12</sup>
GPU-years. Better engineering makes each step faster but does not change how the
cost grows with key size. By this estimate, 1024-bit RSA, which is already
deprecated, is within reach of a well-funded effort. 2048-bit RSA is not
threatened by GNFS.

### 5.3 What would change the picture

A genuinely new *algorithm* would be a different matter. A faster classical method
for factoring would break RSA directly. It would affect blockchains only if it
also worked on elliptic curves, and Section 4.3 explains why that would need a
second, separate breakthrough.

This uncertainty argues for **cryptographic agility**: building systems so that
any primitive can be swapped out without redesigning the system around it.

## 6. Quantum computers

### 6.1 What a quantum computer changes

A classical bit is either 0 or 1. A quantum bit, or **qubit**, can be in a
combination of both, and many qubits together can represent many values at once.
This does not let a quantum computer try every key in parallel and read off the
answer. What it can do is detect certain global patterns, such as the period of a
repeating sequence, much faster than any known classical method.

Shor's algorithm [6] exploits exactly this. Take a number *a* and list
*a*<sup>1</sup>, *a*<sup>2</sup>, *a*<sup>3</sup>, … mod *n*. The list
eventually repeats, and the length of its cycle reveals the factors of *n*. The
discrete logarithm problem, including ECDLP, reduces to the same kind of period
finding. Shor's algorithm therefore breaks RSA, Diffie–Hellman and every
elliptic-curve scheme (ECDSA, Schnorr, EdDSA and BLS) in polynomial time. This is
a proven result. What is missing is hardware large enough to run it.

Symmetric ciphers and hash functions are much less affected. The best quantum
attack on them is Grover's algorithm [7], which speeds up brute-force search only
by a square root. A 256-bit key gives about 128 bits of security against a quantum
attacker, which is still out of reach. AES-256 and SHA-256 remain safe.

### 6.2 How large a quantum computer?

Today's qubits are noisy. Error correction combines many **physical qubits** into
one reliable **logical qubit**, so estimates quote both numbers. These estimates
keep falling as algorithms and error correction improve:

| Target | Reference | Physical qubits | Run time |
|---|---|---|---|
| RSA-2048 | Gidney and Ekerå, 2019 [8] | ≈ 20 million | ≈ 8 hours |
| RSA-2048 | Gidney, 2025 [9] | < 1 million | < 1 week |
| 256-bit elliptic curve | Babbush et al., 2026 [10] | < 500,000 (superconducting) | ≈ 9–23 minutes per key |
| 256-bit elliptic curve | Cain et al., 2026 [11] | ≈ 10,000–26,000 (neutral atoms) | ≈ 10 days |

Two points stand out.

1. The physical-qubit estimate for RSA-2048 fell about twentyfold in six years.
2. Elliptic curves are the *cheaper* target. A 256-bit curve needs about
   1,200–1,450 logical qubits, similar to the roughly 1,400 for RSA-2048 [9].
   But it needs only about 10<sup>8</sup> basic quantum operations, against about
   6.5 × 10<sup>9</sup> for RSA-2048, so it runs far faster on the same machine
   [10]. The short keys that make elliptic curves efficient also make them easier
   to attack.

No machine of this size exists. Engineering roadmaps cited by the Ethereum
Foundation put a cryptographically relevant quantum computer in the early to mid
2030s [12]. That estimate is very uncertain.

### 6.3 Why blockchains are especially exposed

Encrypted internet traffic faces a risk called **harvest now, decrypt later**: an
adversary records messages today and decrypts them once a quantum computer
exists. Blockchains face a stronger version of the same risk, because their data
is public and stays public forever.

- **Public keys already on the chain.** These can be attacked at any time, with
  no deadline. They include pay-to-public-key outputs from Bitcoin's early years,
  addresses that were reused after spending, and Taproot outputs, which embed a
  public key directly. Published estimates put several million BTC in these
  categories [13].
- **Public keys hidden behind a hash.** Most modern addresses publish only a hash
  of the public key, which Grover's algorithm cannot usefully reverse. The key
  becomes visible only when the owner spends. If a quantum computer can recover a
  private key in minutes, as [10] estimates, an attacker could see the key in a
  pending transaction and race it with a forged one in the same block interval.
- **Coins that cannot move.** If the keys are lost, nobody can migrate the coins
  to a safe scheme. Whether to freeze them or leave them open to a future quantum
  attacker is a governance decision, not a cryptographic one.
- **Consensus signatures.** Validator signatures, such as Ethereum's BLS
  signatures, secure the chain itself and must also be replaced.

## 7. Post-quantum cryptography

### 7.1 What "post-quantum" means

**Post-quantum cryptography** is ordinary software that runs on today's computers
and phones. It needs no quantum hardware. "Post-quantum" refers to the threat it is
built to survive: its security rests on mathematical problems that, as far as
anyone knows, a quantum computer cannot solve much faster than a classical one.

The goal is to replace the public-key parts of today's systems: RSA,
Diffie–Hellman and the elliptic-curve schemes. Symmetric encryption and hash
functions mostly stay as they are. Section 6.1 showed that Grover's algorithm only
halves their effective key length, so AES-256 and SHA-256 remain safe.

### 7.2 Why Shor's algorithm does not apply

Shor's algorithm is not a universal code-breaker. It works only when the hard
problem hides a **repeating pattern**, as Section 6.1 described. Factoring has one,
because the powers of a number repeat modulo *n*. The discrete logarithm problem,
on elliptic curves included, has the same kind of cycle. A quantum computer finds
these cycles quickly, and finding them breaks the scheme.

Post-quantum schemes are built on problems with **no such hidden cycle**. For these
problems, the best known quantum attacks give only a small speed-up, which a modest
increase in key size cancels out.

One caveat must be stated plainly. "Quantum computers cannot solve these problems"
means **no efficient quantum algorithm is known**, not that one is proven
impossible. The same is true of factoring for classical computers. These
assumptions are tested by public scrutiny. For example, in April 2024 a paper
claimed a quantum algorithm for lattice problems [23]. Within about ten days,
other researchers found an error in it, and the claim was withdrawn.

### 7.3 The five families, in plain language

Post-quantum schemes fall into five families, each defined by its underlying hard
problem.

**Lattice-based: equations with deliberate noise.** Picture a system of linear
equations, the kind taught in school, but with a small random error added to every
answer. Without the errors, the system could be solved by routine elimination.
With them, recovering the secret is believed to be hard. This is the *Learning
With Errors* problem [19]. Geometrically, it amounts to finding the grid point
closest to a given spot in a grid with hundreds of dimensions. Lattices are the
basis of the main new standards: ML-KEM for agreeing on keys, and ML-DSA and
FN-DSA (Falcon) for signatures.

**Hash-based: signatures made only from hash functions.** The idea dates to
Lamport in 1979 [17]. Pick many random secret numbers, and publish their hashes as
your public key. To sign a message, reveal the particular secrets selected by the
bits of the message. Anyone can hash what you revealed and compare it with your
public key. Because each reveal gives secrets away, such a key can sign only once.
Many one-time keys are therefore arranged in a **Merkle tree**, a tree of hashes
whose single root serves as the long-term public key. The only assumption is that
the hash function is one-way, which is the best-understood assumption in
cryptography. Standards and schemes in this family include SLH-DSA (SPHINCS+),
XMSS and LMS.

**Code-based: messages hidden in deliberate errors.** Error-correcting codes let a
receiver fix transmission errors, but only if the code's hidden structure is known.
The public key is a scrambled code that looks random. The sender adds deliberate
errors, and only the holder of the secret structure can remove them. McEliece
proposed this in 1978 [18], and it remains unbroken. The family includes HQC and
Classic McEliece. Both are used for agreeing on keys, not for signatures.

**Multivariate: systems of quadratic equations.** These schemes rely on the
difficulty of solving many equations in many unknowns in which variables are
multiplied together. They produce very short signatures. Their record is mixed,
however. Rainbow, a NIST finalist, was broken in 2022 with about a weekend of
computing on a laptop [21]. The related scheme UOV survives.

**Isogeny-based: hidden paths between elliptic curves.** An isogeny is a map from
one elliptic curve to another. Finding the secret map between two given curves is
believed to be hard. These schemes have the most compact keys and signatures of
any family. They also show how quickly a scheme can fail. SIKE was a NIST
candidate until 2022, when a *classical* attack broke it in about an hour on a
single computer [20]. The signature scheme SQIsign is still under study.

### 7.4 Advantages and disadvantages

No family is best on every measure. The trade-off is mainly between size, speed and
how much confidence the hard problem has earned:

| Family | Advantages | Disadvantages |
|---|---|---|
| Lattice | Fast; moderate sizes; studied intensively since 2005; covers both key agreement and signatures | Signatures still ≈ 10–35 times larger than ECDSA; Falcon is difficult to implement safely, because it uses floating-point arithmetic and can leak secrets through timing |
| Hash-based | Rests only on hash functions, the most conservative assumption; tiny public keys | Large signatures (≈ 8 KB for SLH-DSA) and slow signing; the compact versions are *stateful*, so reusing a one-time key, for instance after restoring a backup, can expose the key |
| Code-based | Oldest unbroken family (since 1978); gives diversity away from lattices | Very large public keys (≈ 260 KB for Classic McEliece); key agreement only, with no practical signature scheme |
| Multivariate | Very short signatures; fast verification | Large public keys (tens to hundreds of KB); several schemes broken, Rainbow among them |
| Isogeny | Smallest keys and signatures of any family | Slow; young; SIKE's break shows the field is still settling |

Sizes matter most where bytes are expensive, which is exactly the situation on a
blockchain:

| Scheme | Family | Public key | Signature |
|---|---|---|---|
| ECDSA (current, not post-quantum) | Elliptic curve | 33 B | 64–72 B |
| FN-DSA-512 (Falcon) | Lattice | 897 B | ≈ 666 B |
| ML-DSA-44 (Dilithium) | Lattice | 1,312 B | 2,420 B |
| SLH-DSA-128s (SPHINCS+) | Hash-based | 32 B | 7,856 B |

### 7.5 Standards and deployment

NIST selected one or more schemes from the strongest families and published the
first standards in August 2024 [14]:

| Standard | Scheme | Family | Purpose |
|---|---|---|---|
| FIPS 203 | ML-KEM (formerly Kyber) | Lattice | Agreeing on a key |
| FIPS 204 | ML-DSA (formerly Dilithium) | Lattice | Signatures |
| FIPS 205 | SLH-DSA (formerly SPHINCS+) | Hash-based | Signatures |
| Draft FIPS 206 | FN-DSA (formerly Falcon) | Lattice | Compact signatures |
| Selected 2025 | HQC | Code-based | Backup for key agreement |

Two design principles guide how these schemes are deployed.

- **Hybrids during the transition.** Systems run a classical scheme and a
  post-quantum scheme together, and an attacker must break both. Major web
  browsers already combine X25519 with ML-KEM this way. This guards against a
  failure like SIKE's in a newer scheme.
- **Diversity on purpose.** Standardising more than one family, here lattices,
  hashes and codes, means one mathematical breakthrough cannot take down every
  option at once.

NIST's draft transition plan proposes deprecating RSA and elliptic-curve
algorithms after 2030 and disallowing them after 2035 [15].

## 8. Blockchain adoption timelines

### 8.1 Why blockchains face a harder migration

A website can switch algorithms with a software update. A blockchain cannot,
for three reasons.

1. **Size.** Every byte of every signature is stored by every node forever, and
   users pay for it. A signature 10–100 times larger means fewer transactions per
   block and higher fees, unless signatures can be compressed or aggregated.
2. **Coordination.** Each user must move their own coins to a new post-quantum
   address by signing with the old key. Nobody else can do it for them, and on
   a large chain that means millions of separate actions.
3. **Coins that cannot move.** Coins with lost keys can never be migrated (Section
   6.3). Each community must decide whether to freeze them or leave them
   exposed.

### 8.2 Bitcoin

No central body sets Bitcoin's roadmap. Changes move through public improvement
proposals (BIPs) and need broad agreement [13].

- **BIP-360 (Pay-to-Merkle-Root).** This draft defines a new kind of output that
  works like Taproot but never exposes a public key on the chain. It adds no
  post-quantum signature scheme itself, but it gives coins a safer place to move
  and a base for later post-quantum scripts.
- **BIP-361 (legacy signature sunset).** This draft sets out a phased timetable.
  About three years after a quantum-resistant output type activates, payments to
  old output types would stop. About two years later, old-style signatures would
  stop being valid, freezing any coins that have not moved. This is the most
  contested part of the debate.
- **Choice of signature scheme.** No scheme has been chosen. Hash-based designs
  appeal because they rest only on the assumption Bitcoin already trusts for
  mining. Compact variants such as SHRINCS aim to cut signatures to a few hundred
  bytes in the common case, but they have not yet been independently analysed.
  Lattice schemes (ML-DSA, FN-DSA) are also under discussion.

### 8.3 Ethereum

The Ethereum Foundation has a dedicated post-quantum programme with two parts
[12]:

- **Consensus layer: hash-based.** Validators' BLS signatures would be replaced by
  a hash-based scheme, leanXMSS. Large numbers of these signatures would be combined
  into one compact proof. Stateful hash-based signatures suit validators well: each
  validator is a single signer that signs on a fixed schedule, so it is easy to
  avoid reusing a one-time key.
- **Execution layer: user's choice.** User accounts would migrate through
  **account abstraction**, which turns each account into a small program that can
  choose its own signature check. Falcon, ML-DSA and SLH-DSA are all being
  evaluated. Accounts could switch one at a time, with no single network-wide
  switch-over.

### 8.4 Other chains

- **Algorand** chose Falcon. It has signed its *state proofs* (compact
  certificates of the chain's history) with Falcon since 2022, and it processed
  its first Falcon-signed transaction on mainnet in 2025. Ordinary accounts still
  use Ed25519 [16].
- **Solana** has offered optional hash-based *Winternitz vaults* for over two
  years, though fewer than 300 accounts used them as of April 2026. Its two main
  client teams have reportedly selected Falcon for the longer term [16].
- **XRP Ledger** has tested ML-DSA signatures on a developer network since early
  2026 [16].
- **Zcash** has announced "quantum-recoverable" wallets as a first step toward full
  post-quantum security [16].
- **QRL** has used the hash-based scheme XMSS since its launch in 2018. It is one
  of the few chains designed for post-quantum security from the start [16].

### 8.5 Timeline at a glance

The table separates what is live from what is planned. Most dates are targets
or outside estimates, not commitments.

| Chain | Approach | Status (November 2026) | Timeline |
|---|---|---|---|
| Bitcoin | Undecided; hash-based and lattice schemes under discussion | BIP-360 and BIP-361 are drafts | No activation date. Outside estimates put activation in 2027–2029 at the earliest, with legacy signatures retired about 3–5 years later [13] |
| Ethereum | Hash-based (leanXMSS) for validators; Falcon, ML-DSA or SLH-DSA for accounts | Specifications and prototypes | Core protocol upgrades targeted for around 2029; user migration later [12] |
| Algorand | Falcon (lattice) | Live for state proofs since 2022; accounts not yet migrated | No date announced for accounts [16] |
| Solana | Hash-based vaults now; Falcon reportedly planned | Opt-in vaults live, little used | No activation timeline [16] |
| XRP Ledger | ML-DSA (lattice) | Developer network only | A 2028 target has been reported in secondary sources [22] |
| Zcash | Recoverable wallets first, then full post-quantum security | Announced in 2026 | Full migration targeted within about 12–18 months of announcement (an ecosystem goal, not a protocol commitment) [16] |
| QRL | XMSS (hash-based) | Live since 2018 | Already post-quantum |

For comparison, NIST proposes retiring RSA and elliptic-curve cryptography in
government systems between 2030 and 2035 [15]. Engineering roadmaps place a
cryptographically relevant quantum computer in the early to mid 2030s (Section
6.2). On current plans, the major chains aim to finish their protocol work a few
years before that window opens. Migrating users and settling the fate of lost coins
will take longer.

## 9. Conclusions

1. **Security rests on hard problems, not on secrecy of method.** RSA relies on
   factoring. Blockchains rely on the elliptic-curve discrete logarithm and on
   hash functions. None of these problems has been proven hard.
2. **AI has changed the engineering of attacks, not their mathematics.** The 2026
   factoring records made each step cheaper. By the GNFS estimate, 2048-bit RSA
   is still about 10<sup>10</sup> times harder than the current record.
3. **Factoring and elliptic curves are separate problems.** Classical progress
   against RSA would reach blockchains only through their infrastructure, unless
   it also extended to elliptic curves.
4. **Quantum computers set the real timeline.** Shor's algorithm breaks every
   signature scheme in wide blockchain use, and elliptic curves are a cheaper
   target than RSA-2048.
5. **Replacements exist, with trade-offs.** Lattice schemes are fast and fairly
   compact. Hash-based schemes are the most conservative but produce large
   signatures. Code, multivariate and isogeny schemes add diversity, but their
   costs are higher or their track records shorter.
6. **For blockchains, migration is the hard part.** Ethereum has a funded roadmap
   aimed at around 2029. Bitcoin has draft proposals but no activation date.
   Several smaller chains already run post-quantum signatures in limited roles.
   The open problems are signature size, coordinating millions of key holders, and
   what to do with coins that can never move.

## References

1. W. Diffie and M. Hellman, “New directions in cryptography,” *IEEE Trans. Information Theory*, 1976.
2. R. Rivest, A. Shamir and L. Adleman, “A method for obtaining digital signatures and public-key cryptosystems,” *Communications of the ACM*, 1978.
3. NIST, [SP 800-57 Part 1 Rev. 5, Recommendation for Key Management](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final), 2020.
4. F. Boudot, P. Gaudry, A. Guillevic, N. Heninger, E. Thomé and P. Zimmermann, factorisation of RSA-250 with CADO-NFS, 2020.
5. Postquantum.com, [RSA-896 factored with Claude, 16 days after RSA-260](https://postquantum.com/security-pqc/rsa-896-factored-claude-gpus/), 2026.
6. P. Shor, “Algorithms for quantum computation: discrete logarithms and factoring,” *FOCS*, 1994.
7. L. Grover, “A fast quantum mechanical algorithm for database search,” *STOC*, 1996.
8. C. Gidney and M. Ekerå, [How to factor 2048 bit RSA integers in 8 hours using 20 million noisy qubits](https://arxiv.org/abs/1905.09749), 2019.
9. C. Gidney, [How to factor 2048 bit RSA integers with less than a million noisy qubits](https://arxiv.org/abs/2505.15917), 2025.
10. R. Babbush et al. (Google Quantum AI), [arXiv:2603.28846](https://arxiv.org/abs/2603.28846), 2026.
11. M. Cain, J. Preskill et al., [arXiv:2603.28627](https://arxiv.org/abs/2603.28627), 2026.
12. Ethereum Foundation Post-Quantum team, [pq.ethereum.org](https://pq.ethereum.org/), 2026.
13. Postquantum.com, [Fixing Bitcoin: the post-quantum migration roadmap](https://postquantum.com/quantum-threat-crypto/fixing-bitcoin-pqc-migration/) and [Quantum resource estimates for blockchain cryptography](https://postquantum.com/quantum-threat-crypto/resource-estimates-blockchain-cryptography/), 2026.
14. NIST, [Post-quantum cryptography standards: FIPS 203, 204 and 205](https://csrc.nist.gov/projects/post-quantum-cryptography), 2024.
15. NIST, [IR 8547 (initial public draft), Transition to Post-Quantum Cryptography Standards](https://csrc.nist.gov/pubs/ir/8547/ipd), 2024.
16. Postquantum.com, [Blockchain ecosystem quantum vulnerabilities](https://postquantum.com/quantum-threat-crypto/blockchain-ecosystem-quantum-vulnerabilities/), 2026.
17. L. Lamport, “Constructing digital signatures from a one way function,” SRI International technical report CSL-98, 1979.
18. R. McEliece, “A public-key cryptosystem based on algebraic coding theory,” JPL DSN Progress Report 42-44, 1978.
19. O. Regev, “On lattices, learning with errors, random linear codes, and cryptography,” *STOC*, 2005.
20. W. Castryck and T. Decru, [An efficient key recovery attack on SIDH](https://eprint.iacr.org/2022/975), *EUROCRYPT*, 2023.
21. W. Beullens, [Breaking Rainbow takes a weekend on a laptop](https://eprint.iacr.org/2022/214), *CRYPTO*, 2022.
22. The Cryptonomist, [Bitcoin quantum resistance roadmap](https://en.cryptonomist.ch/2026/09/17/bitcoin-quantum-resistance-roadmap/), 2026 (secondary news source).
23. Y. Chen, [Quantum algorithms for lattice problems](https://eprint.iacr.org/2024/555), IACR ePrint 2024/555 (claim withdrawn after an error was found).
