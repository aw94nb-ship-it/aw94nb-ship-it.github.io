---
title: 'RSA, AI and quantum: what the factoring news means for crypto'
description: 'Starting from first principles: what encryption and RSA are, which cryptography blockchains actually use, what the 2026 AI-assisted factoring records and lab rumours do and don’t show, why quantum computers are the bigger threat, and how Bitcoin, Ethereum and others plan to respond.'
date: 2026-11-30
portfolios: ['crypto']
---

The last weekend of November 2026 brought a wave of headlines claiming that "AI broke
RSA". Here is what actually happened. In September, two engineers used AI coding agents to set
public records for factoring large numbers. Then, on 25 November, the complexity
theorist Scott Aaronson wrote that he was "virtually certain" AI labs are sitting
on unpublished results in cryptanalysis. A rumour mill did the rest.

None of that adds up to "your keys are broken". It is still worth understanding.
If you hold crypto, the important question isn't really RSA. It's the elliptic-curve
signatures that every major chain depends on, and how they fare against AI-accelerated
mathematics and quantum computers.

The post goes in six steps:

1. what encryption is, from the ground up;
2. what RSA is, with a toy example you can check by hand;
3. what cryptography blockchains actually use (spoiler: mostly not RSA, and mostly
   not encryption);
4. what AI has and hasn’t done to RSA in 2026;
5. why quantum computing is the real deadline;
6. what the crypto industry is doing about it.

## Part 1. What encryption is

### Two problems: secrecy and authenticity

Cryptography solves two different problems that people often lump together:

- **Confidentiality**: only the intended reader can understand the message.
  This is *encryption*.
- **Authenticity**: the message really came from who it claims, and nobody changed
  it. This is done with *digital signatures* (and, between parties who share a
  secret, message authentication codes).

Keep the distinction in mind, because it decides what the news means for crypto.
A blockchain is a public ledger. Almost nothing on it is encrypted. What protects
your coins is a *signature*: proof that you hold the private key for an address.

### Symmetric encryption: one shared key

The oldest kind of encryption uses one key to lock and unlock. Caesar shifted letters
by three. The modern standard, **AES**, scrambles 128-bit blocks through rounds of
substitutions and permutations under a 128- or 256-bit key. It is fast, well studied,
and as far as anyone knows the only way to break it is to try keys, and
2<sup>128</sup> tries is out of reach for any conceivable classical computer.

The catch is the *key distribution problem*. If you and a server have never met,
how do you agree on a shared key while an eavesdropper watches every packet?

### Public-key cryptography: two keys

In 1976 Diffie and Hellman proposed splitting the key in two:

- a **public key**, which you publish to the world;
- a **private key**, which you never share.

Anything locked with the public key can only be opened with the private key, and
anything signed with the private key can be checked by anyone holding the public
key. The whole scheme rests on a **trapdoor one-way function**, a computation
that is easy in one direction and infeasible to reverse unless you know a secret.

Every public-key system bets on one hard maths problem:

| System | Hard problem | Used for |
|---|---|---|
| RSA | Factoring a product of two large primes | TLS certificates, code signing, email, legacy systems |
| Diffie–Hellman / DSA | Discrete logarithm modulo a prime | Older key exchange and signatures |
| Elliptic-curve (ECDH, ECDSA, Schnorr, Ed25519) | Discrete logarithm on an elliptic curve | Modern TLS, Signal, SSH, **nearly every blockchain** |

In practice, public-key cryptography is slow, so real protocols use it only to
agree on, or authenticate, a symmetric key. AES then does the bulk work. That is
what happens every time your browser shows a padlock.

## Part 2. What RSA is

RSA (Rivest, Shamir, Adleman, 1977) is the original practical trapdoor. Here's the
recipe, with deliberately tiny numbers:

1. Pick two secret primes: *p* = 61, *q* = 53.
2. Multiply them: *n* = 61 × 53 = **3233**. This *modulus* is public.
3. Compute φ(*n*) = (*p* − 1)(*q* − 1) = 3120. Only someone who knows *p* and *q*
   can do this easily.
4. Choose a public exponent *e* = 17 (it must share no factor with 3120).
5. Find the private exponent *d* with *e* × *d* ≡ 1 (mod 3120): *d* = **2753**.

The public key is (*n* = 3233, *e* = 17). The private key is *d* = 2753.

- **Encrypt** the message *m* = 65: *c* = 65<sup>17</sup> mod 3233 = **2790**.
- **Decrypt**: 2790<sup>2753</sup> mod 3233 = **65**. It comes back.
- **Sign** by running it the other way round: raise to *d* with the private key,
  and anyone can check by raising to *e*.

The security argument is short. To compute *d* you need φ(*n*). To get φ(*n*) you
need *p* and *q*. Multiplying is easy, but **factoring 3233 back into 61 × 53 is
believed to be hard** when *n* has hundreds of digits. Real RSA uses a 2048-bit *n*
(617 decimal digits), or 3072 bits or more for long-lived secrets.

"Believed to be hard" is doing real work in that sentence. Nobody has proved that
factoring is hard. The best known classical algorithm, the **general number field
sieve (GNFS)**, is sub-exponential. Each extra bit costs a bit less than doubling
the work, but the cost still explodes as keys grow. RSA's safety margin is an
empirical bet on forty years of mathematicians failing to do better.

## Part 3. What cryptography blockchains actually use

Most chains use **no RSA at all**. Here is the real inventory:

| Chain | What signs your transactions | Other pieces |
|---|---|---|
| Bitcoin | ECDSA, and Schnorr since Taproot (2021), both on the **secp256k1** curve | SHA-256 (mining, transaction IDs), RIPEMD-160 (addresses) |
| Ethereum | ECDSA on **secp256k1** for user accounts | **BLS12-381** signatures for validators, Keccak-256 hashing, KZG commitments for blobs |
| Solana, Cardano, Algorand, many others | **Ed25519** (an Edwards-curve scheme) | SHA-256 / Blake2 family hashes |
| Zero-knowledge rollups and privacy chains | Pairing-based and elliptic-curve SNARKs (Groth16, PLONK/KZG), or hash-based STARKs | Pedersen and Poseidon commitments |

Two things follow from this.

**First, a blockchain's security rests on two pillars.** *Hash functions*
(SHA-256, Keccak) protect mining, addresses and data integrity. *Elliptic-curve
signatures* protect ownership. Hashes are fairly robust to everything discussed
below. Elliptic curves are not.

**Second, the elliptic-curve discrete logarithm problem is a cousin of factoring,
not a twin.** A 256-bit elliptic-curve key gives roughly the security of a
3072-bit RSA key. The reason is that the tricks that make GNFS fast (sieving for
numbers that split into small primes) have no known equivalent on a well-chosen
curve. That fact matters a lot in Part 4.

Where *does* RSA touch crypto? Through the surrounding infrastructure: TLS
certificates on exchanges, wallet backends and RPC endpoints, code-signing for
wallet software, DNSSEC, enterprise VPNs and some hardware security modules. A
practical RSA break would be a serious industry-wide incident. It would not, by
itself, let anyone forge a Bitcoin signature.

## Part 4. What AI did, and didn’t do, to RSA

### The records

The RSA Factoring Challenge numbers have been the public scoreboard for decades.
Until this autumn the record was **RSA-250** (829 bits), factored in February
2020 with the open-source CADO-NFS software in about 2,700 CPU core-years.

Then, within sixteen days:

- **3 September 2026, RSA-260 (862 bits).** Eric Lu of Cognition published a
  factor. Cognition’s Devin agent built a GPU version of CADO-NFS and ran it on
  idle cluster capacity.
- **19 September 2026, RSA-896 (896 bits, 270 digits).** Stephen Weis, a member of
  technical staff at Anthropic, published the two 135-digit prime factors. By his
  account, Claude ported CADO-NFS to GPUs and orchestrated a run on up to 2,048
  spare GPUs between other jobs, for about 10 days and roughly 30 GPU-years in all.

This is the "Anthropic RSA" story. It is a **record set with Claude, not an
Anthropic research paper**, and its author says plainly that he did not
meaningfully improve the running time of the number field sieve. What AI changed
was the *engineering*. Rewriting a mature, complex research codebase for different
hardware is months of specialist work. Here an agent did most of it, quickly
enough that two independent teams did it within weeks of each other.

### Why this doesn’t threaten RSA-2048

The GNFS cost formula lets you estimate how much harder the next targets are.
Normalising RSA-896 to 1:

| Key size | Relative GNFS work (heuristic) |
|---|---|
| 829 bits (RSA-250, 2020) | ≈ 0.15 |
| 896 bits (RSA-896, 2026) | 1 |
| 1024 bits | ≈ 30 |
| 2048 bits | ≈ 3 × 10<sup>10</sup> |

These come from the standard asymptotic formula and ignore constants, so treat them
as orders of magnitude. But the conclusion is robust. A 30-GPU-year job scaled by
ten billion is on the order of 10<sup>11</sup>–10<sup>12</sup> GPU-years. Better
engineering, even AI-driven engineering, moves the constant. It doesn’t touch the
exponent. 1024-bit RSA, already deprecated, now looks like a realistic target
for a well-funded effort. 2048-bit RSA stays safe *against this algorithm*.

### The rumour

The harder question is about the algorithm itself. On 25 November Scott
Aaronson wrote that he was "virtually certain, from multiple reliable sources" that
AI labs hold "one or more bombshells" in cryptanalysis. He added that he was much
less sure what they were, and that some of those algorithms "will break currently
deployed cryptosystems". Two days later he wrote that he had specific
information about one forthcoming result that would *not* create imminent danger
for deployed systems. He said he had heard about more dangerous breaks only as
rumour.

Around the same time, an Anthropic engineer drew attention to a newly formed,
independent "Cryptography Incident Review Group" of 21 cryptographers. He then said
publicly that this was not a breakthrough announcement. As of today (30 November),
**no lab has published or confirmed a break of RSA, and nobody has publicly
factored a 2048-bit RSA modulus.**

My read on how to hold this:

- **Unverified is unverified.** Until there is a paper, nothing about deployed keys
  has changed.
- **The direction is still real.** AI systems are getting good at mathematical
  search and at the engineering that turns an idea into a working attack.
  Cryptographic assumptions that are only "believed hard" carry more tail risk than
  they did two years ago. That argues for *crypto-agility*, the ability to swap
  algorithms without rebuilding everything.
- **A classical factoring break would not automatically break Bitcoin.** As Part 3
  explained, factoring advances have historically not carried over to elliptic
  curves. A new idea that attacks *both* would be a different and much bigger story.
  Nothing public suggests one.

## Part 5. Quantum computing: the real deadline

### Shor’s algorithm

In 1994 Peter Shor showed that a large, error-corrected quantum computer could
solve **both** factoring and discrete logarithms, elliptic-curve ones included, in
polynomial time. That breaks RSA, Diffie–Hellman, ECDSA, Schnorr, Ed25519 and BLS
at once. Unlike the AI story, this isn’t a rumour. It is a theorem, waiting for
hardware.

Hash functions and AES get off lightly. Grover’s algorithm only gives a square-root
speed-up, which effectively halves their security level. AES-256 and SHA-256 keep
roughly 128 bits of quantum security, which is fine.

### How big a quantum computer?

The estimated cost of running Shor keeps falling as algorithms and error correction
improve:

| Target | Estimate | Rough machine |
|---|---|---|
| RSA-2048 | Gidney & Ekerå, 2019 | ≈ 20 million noisy qubits, ≈ 8 hours |
| RSA-2048 | Gidney, May 2025 | **< 1 million** noisy qubits, < 1 week |
| 256-bit elliptic curve (secp256k1) | Google Quantum AI, March 2026 | **< 500,000** superconducting qubits, minutes per key |
| 256-bit elliptic curve | Caltech / Oratomic, March 2026 | ≈ 10,000–26,000 neutral-atom qubits, ≈ 10 days |

Note the last two rows. **Elliptic curves, the thing protecting crypto, need
*fewer* logical qubits to break than RSA-2048.** The small key that makes ECC
efficient also makes it a smaller target for Shor. Today’s largest machines are
far from these sizes, and nobody claims one exists. The Ethereum Foundation’s
post-quantum team cites common engineering roadmaps that put a cryptographically
relevant quantum computer in the early-to-mid 2030s. Error bars on that are wide,
in both directions.

### Why blockchains are especially exposed

Ordinary encrypted traffic faces **"harvest now, decrypt later"**: record it today,
decrypt it when the machine arrives. Blockchains face a sharper version, because
the data is public by design and stays public forever.

- **Coins whose public key is already on-chain** can be attacked at leisure. That
  covers early "pay-to-public-key" outputs (including the roughly one million
  coins attributed to Satoshi), any address that has been spent from and reused,
  and Taproot outputs, whose key-path design puts a tweaked public key directly
  in the output. Published estimates put several million BTC in these categories.
  postquantum.com cites about 6.7 million BTC with exposed keys.
- **Coins behind a hashed address** are safe until their owner spends. Spending
  reveals the public key in the mempool, though. If a quantum attacker can derive
  the private key in minutes, as the 2026 Google estimate suggests, it could
  race the real transaction. That window is about one Bitcoin block.
- **Lost and dormant coins can’t migrate.** No one holds the keys to move them, so
  the community has to decide whether to freeze them or leave them for whoever
  builds the first quantum computer. That is a social and political choice, not a
  technical one.
- **Validator and consensus signatures** (Ethereum’s BLS, for example) secure the
  chain itself, not just individual wallets. They have to be replaced as well.

## Part 6. How the industry is responding

### The standards exist now

The US National Institute of Standards and Technology finished its first
post-quantum standards in August 2024:

- **ML-KEM** (FIPS 203, formerly Kyber): lattice-based key exchange.
- **ML-DSA** (FIPS 204, formerly Dilithium): lattice-based signatures.
- **SLH-DSA** (FIPS 205, formerly SPHINCS+): hash-based signatures, slow and
  large but resting only on hash functions.
- **FN-DSA** (Falcon) is still in draft as FIPS 206, and **HQC** was picked in
  March 2025 as a backup key-exchange scheme.

NIST’s draft transition plan (IR 8547) proposes deprecating today’s RSA and
elliptic-curve algorithms after 2030 and disallowing them after 2035. In September
2026 a G7 cybersecurity working group published "Preparing for the Post-Quantum
Era: A Call to Action", urging governments and industry to start migrating now. Browsers and large clouds already use hybrid post-quantum key
exchange for TLS.

The catch for blockchains is **size**. An ECDSA signature is about 64–72 bytes.
An ML-DSA-44 signature is 2,420 bytes, with a 1,312-byte public key. Hash-based
signatures are larger still. Blocks have fixed space, so post-quantum signatures
mean higher fees, lower throughput, or both, unless chains add aggregation or
compression.

### Bitcoin: slow, deliberate, contested

Bitcoin changes by rough consensus, with no foundation to set a roadmap, so the
work is a set of proposals:

- **BIP-360 (Pay-to-Merkle-Root, P2MR)**: merged into the BIP repository as a draft in
  February 2026. It is a new output type, like Taproot but *without* the
  quantum-vulnerable key-path spend. It doesn’t add a post-quantum signature
  yet, but it gives coins a place to move that doesn’t expose a public key. It has
  no activation date.
- **BIP-361 (legacy signature sunset)**: proposed in April 2026 by Jameson Lopp and
  co-authors. About three years after a quantum-safe output type activates, it
  would stop new coins being sent to legacy types. About two years after that,
  it would stop legacy ECDSA and Schnorr signatures from validating, which
  **freezes coins that never migrated**. This is the most controversial idea in
  the debate, because it means deciding ahead of time what happens to Satoshi’s
  coins.
- **Compact hash-based signatures**: Blockstream Research’s SHRINCS and related
  schemes aim to shrink hash-based signatures to a few hundred bytes in the common
  case. They are promising but still young and haven’t had independent
  cryptanalysis.

Public timelines, which are commentators’ estimates rather than commitments, put
activation in the 2027–2029 range at the earliest, with legacy sunset after that.

### Ethereum: a roadmap and a team

The Ethereum Foundation formed a dedicated post-quantum team in early 2026 and
publishes its plan at pq.ethereum.org:

- **Consensus layer**: replace validators’ BLS signatures with a hash-based scheme
  (leanXMSS), aggregated with SNARKs on a purpose-built zkVM.
- **Execution layer**: use **account abstraction** as the migration path. Accounts
  become smart contracts that can switch to a post-quantum verifier (Falcon,
  Dilithium and SPHINCS+ are all being evaluated) without a single disruptive
  flag day.
- **Timing**: the team says L1 protocol upgrades could be done by around 2029, with
  user migration taking longer. It estimates that Ethereum’s share of stranded,
  unmigratable funds is far smaller than Bitcoin’s.

### Everyone else

- **Algorand** has signed its State Proofs with Falcon since 2022 and processed a
  Falcon-signed mainnet transaction in 2025. Ordinary accounts still use Ed25519.
- **Solana** has had opt-in hash-based "Winternitz vaults" for a couple of years,
  though few accounts use them. Client teams have reportedly settled on Falcon as
  the longer-term choice.
- **XRP Ledger** has tested ML-DSA on a developer network, and **Zcash** has
  announced "quantum-recoverable" wallets as a step toward full post-quantum
  security.
- **QRL** has run on hash-based XMSS signatures since its 2018 launch, the one chain
  that was built post-quantum from day one.

## What I take from all this

1. **The September records were AI engineering, not new mathematics.** Agents can
   now port and scale serious cryptanalytic code, which lowers the cost of attacking
   anything already near the edge, such as 1024-bit RSA. They don’t change the
   asymptotics, and RSA-2048 is about ten orders of magnitude away.
2. **The November rumours are unverified, and the right response is agility, not
   panic.** If a classical factoring break does appear, crypto’s ownership layer is
   mostly elliptic curves and is exposed only indirectly, through infrastructure.
   Only a result that also hits elliptic-curve discrete logs would change that.
3. **Quantum is the deadline that is actually on the calendar.** Shor breaks
   *every* signature scheme major chains use, and elliptic curves fall before
   RSA-2048 does. Resource estimates dropped about 20× in six years.
4. **For blockchains, migration is a governance problem more than a cryptography
   problem.** The algorithms are standardised. What’s hard is getting millions of
   users to move coins, paying for signatures thirty times larger, and deciding
   what happens to coins whose owners will never come back. Ethereum has a
   foundation and account abstraction to help. Bitcoin has neither, and it holds
   the most exposed value.

For an ordinary holder, the advice is unexciting: don’t reuse addresses, prefer
wallets that keep your public key hashed until you spend, and pay attention when
your wallet starts offering a quantum-safe address type. That will be the moment
that matters.

## Sources

- Postquantum.com, [RSA-896 factored with Claude, 16 days after RSA-260](https://postquantum.com/security-pqc/rsa-896-factored-claude-gpus/) (September 2026)
- Scott Aaronson, [“HOLY SHIT …”](https://scottaaronson.blog/?p=10379) (25 Nov 2026) and [“Every call”](https://scottaaronson.blog/?p=10387) (27 Nov 2026)
- Secure.com, [RSA-2048 rumor sweeps the web](https://www.secure.com/news/rsa-2048-rumor) (30 Nov 2026)
- C. Gidney, [How to factor 2048 bit RSA integers with less than a million noisy qubits](https://arxiv.org/abs/2505.15917) (2025)
- Postquantum.com, [Quantum resource estimates for blockchain cryptography](https://postquantum.com/quantum-threat-crypto/resource-estimates-blockchain-cryptography/) and [Fixing Bitcoin: the post-quantum migration roadmap](https://postquantum.com/quantum-threat-crypto/fixing-bitcoin-pqc-migration/) (2026)
- Ethereum Foundation Post-Quantum team, [pq.ethereum.org](https://pq.ethereum.org/)
- Postquantum.com, [Blockchain ecosystem quantum vulnerabilities](https://postquantum.com/quantum-threat-crypto/blockchain-ecosystem-quantum-vulnerabilities/) (2026)
- NIST, [FIPS 203, 204 and 205](https://csrc.nist.gov/projects/post-quantum-cryptography) and draft [IR 8547](https://csrc.nist.gov/pubs/ir/8547/ipd)
