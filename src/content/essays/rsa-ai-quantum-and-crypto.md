---
title: 'Encryption, RSA and the quantum threat to blockchain signatures'
description: 'A first-principles account of public-key cryptography and RSA, the primitives blockchains actually rely on, what AI-assisted factoring does and does not change, why quantum computers threaten elliptic-curve signatures first, and how the major chains plan to migrate.'
date: 2026-11-30
portfolios: ['crypto']
---

**Summary.** Public-key cryptography rests on mathematical problems that are
believed, but not proven, to be hard. RSA relies on integer factorisation.
Blockchains rely almost entirely on a different problem, the elliptic-curve
discrete logarithm, plus hash functions. This essay explains both from first
principles. It then asks how two developments change the picture:

- AI systems that accelerate cryptanalytic engineering;
- quantum computers running Shor’s algorithm.

The main conclusions are:

1. AI-assisted engineering lowered the cost of factoring by a constant factor, but
   left its asymptotic complexity unchanged. 2048-bit RSA remains about ten orders
   of magnitude beyond the 2026 record.
2. Shor’s algorithm breaks every signature scheme in wide blockchain use. Current
   estimates suggest 256-bit elliptic curves are a cheaper target than RSA-2048:
   they need a similar number of logical qubits and far fewer gates.
3. Post-quantum replacements are standardised. For blockchains the remaining
   problems are signature size, coordinated migration and the fate of coins that
   cannot migrate.

## 1. Encryption and signatures

Cryptography addresses two distinct goals:

- **Confidentiality.** Only the intended recipient can read a message. This is
  achieved by *encryption*.
- **Authenticity and integrity.** A message demonstrably comes from its claimed
  sender and has not been altered. This is achieved by *digital signatures*, or by
  message authentication codes when both parties share a secret.

The distinction matters for what follows. A blockchain is a public ledger, so
almost nothing on it is encrypted. Ownership of an asset is established by a
signature: a proof of knowledge of the private key associated with an address.

### 1.1 Symmetric encryption

In symmetric encryption the same key *k* encrypts and decrypts. The current
standard, AES, is a block cipher operating on 128-bit blocks under a 128- or
256-bit key. No attack substantially better than exhaustive key search is known.
Searching 2<sup>128</sup> keys is infeasible for any classical computer.

Symmetric encryption leaves one problem open, **key distribution**. Two parties
who have never met must somehow agree on *k* over a channel an adversary can
observe.

### 1.2 Public-key cryptography

Diffie and Hellman [1] proposed separating the key into two parts:

- a **public key** *pk*, which is published;
- a **private key** *sk*, which is kept secret.

Data encrypted under *pk* can only be decrypted with *sk*. A signature produced
with *sk* can be verified by anyone holding *pk*. Every such scheme is built on a
**trapdoor one-way function**: a function that is efficient to compute, infeasible
to invert in general, and efficient to invert given secret trapdoor information.

Each widely deployed scheme reduces its security to one presumed-hard problem:

| Scheme family | Underlying problem | Typical use |
|---|---|---|
| RSA | Integer factorisation | TLS certificates, code signing, legacy systems |
| Finite-field Diffie–Hellman, DSA | Discrete logarithm in (ℤ/*p*ℤ)<sup>×</sup> | Older key exchange and signatures |
| ECDH, ECDSA, Schnorr, EdDSA | Elliptic-curve discrete logarithm (ECDLP) | Modern TLS, SSH, messaging, blockchains |

Public-key operations are expensive, so practical protocols such as TLS use them
only to establish or authenticate a symmetric session key. AES then encrypts the
bulk data.

## 2. RSA

### 2.1 Construction

RSA [2] works as follows. Toy parameters are shown in brackets so each step can
be checked by hand.

1. Choose two primes *p* and *q* [*p* = 61, *q* = 53].
2. Compute the modulus *n* = *pq* [*n* = 3233]. The modulus is public.
3. Compute φ(*n*) = (*p* − 1)(*q* − 1) [φ(*n*) = 3120].
4. Choose a public exponent *e* with gcd(*e*, φ(*n*)) = 1 [*e* = 17].
5. Compute the private exponent *d* ≡ *e*<sup>−1</sup> (mod φ(*n*)) [*d* = 2753].

The public key is (*n*, *e*) and the private key is *d*.

- **Encryption:** *c* = *m*<sup>*e*</sup> mod *n*. For *m* = 65,
  *c* = 65<sup>17</sup> mod 3233 = 2790.
- **Decryption:** *m* = *c*<sup>*d*</sup> mod *n*. Here
  2790<sup>2753</sup> mod 3233 = 65.
- **Signing** applies the same maps in reverse order: the signer computes
  *s* = *m*<sup>*d*</sup> mod *n*, and anyone can verify that
  *s*<sup>*e*</sup> mod *n* = *m*.

In practice *m* is first padded or hashed with schemes such as OAEP or PSS.
Textbook RSA as shown above is insecure.

### 2.2 Security assumption

Recovering *d* from (*n*, *e*) requires φ(*n*), and computing φ(*n*) is as hard as
factoring *n*. RSA is therefore at most as hard as factoring. Factoring is not
known to be hard: no proof exists, and security rests on decades of failed
attempts to find a fast algorithm.

The best known classical method is the **general number field sieve (GNFS)**. Its
heuristic running time is

> *L<sub>n</sub>*[1/3, *c*] = exp((*c* + o(1)) (ln *n*)<sup>1/3</sup> (ln ln *n*)<sup>2/3</sup>), with *c* = (64/9)<sup>1/3</sup> ≈ 1.92.

This growth is sub-exponential in the bit length of *n*. It is far slower than
brute force, but fast enough that RSA keys must be large. Standard deployments use
2048-bit moduli (617 decimal digits), and 3072 bits or more for long-lived
secrets.

## 3. The cryptographic primitives of blockchains

Major blockchains use little or no RSA. Their primitives are:

| System | Transaction signatures | Other primitives |
|---|---|---|
| Bitcoin | ECDSA and, since Taproot (2021), Schnorr signatures on the curve secp256k1 | SHA-256 for proof of work and transaction IDs, RIPEMD-160 in addresses |
| Ethereum | ECDSA on secp256k1 for user accounts | BLS signatures on BLS12-381 for validators, Keccak-256, KZG polynomial commitments |
| Solana, Cardano, Algorand and others | EdDSA (Ed25519) | SHA-2 and BLAKE2 hash families |
| Zero-knowledge systems | Pairing-based SNARKs (Groth16, PLONK with KZG), or hash-based STARKs | Pedersen and Poseidon commitments |

Three observations follow.

**Security rests on two classes of primitive.** Hash functions protect consensus
(proof of work), address derivation and data integrity. Elliptic-curve signatures
protect ownership. As Section 5 shows, these two classes respond very differently
to quantum attack.

**ECDLP is not equivalent to factoring.** The subexponential methods for
factoring and for finite-field discrete logarithms use *index calculus*. These
methods sieve for values that factor completely over a small set of primes, called
*smooth* values. No analogous notion of smoothness is known for points on a
well-chosen elliptic curve. The best classical ECDLP attacks are therefore generic,
taking about √*n* operations (Pollard’s rho). As a result, a 256-bit curve
provides about 128-bit security. A comparable RSA modulus needs about 3,072 bits
[3]. Historically, advances in factoring have not transferred to ECDLP.

**RSA reaches blockchains only through infrastructure.** Exchanges, wallet
back-ends, RPC endpoints, software-update signing and DNSSEC all use RSA. A
practical attack on RSA would compromise these services. It would not, by itself,
allow forgery of on-chain signatures.

## 4. AI-assisted factoring

### 4.1 Recent records

The RSA Factoring Challenge numbers serve as a public benchmark for factoring
capability. The record before 2026 was RSA-250 (829 bits). It was factored in 2020
with the CADO-NFS implementation of GNFS, using about 2,700 CPU core-years [4].
In September 2026 two larger challenge numbers were factored. In both cases, AI
coding agents ported CADO-NFS to GPUs and orchestrated the computation:

| Number | Bits | Date | Reported compute |
|---|---|---|---|
| RSA-260 | 862 | 3 Sept 2026 | ≈ 13.5 GPU-years (estimate) |
| RSA-896 | 896 | 19 Sept 2026 | ≈ 30 GPU-years, up to 2,048 GPUs over ≈ 10 days |

Neither result changed the algorithm [5]. The contribution was engineering. An
agent carried out a substantial port of a mature research code base to new
hardware, work that would normally take specialists months.

### 4.2 Extrapolation to deployed key sizes

The *L<sub>n</sub>*[1/3, 1.92] formula gives the relative work needed for larger
moduli. The table normalises to RSA-896 and ignores the o(1) term, so the figures
are order-of-magnitude estimates:

| Modulus | Relative GNFS work |
|---|---|
| 829 bits (RSA-250) | ≈ 0.15 |
| 896 bits (RSA-896) | 1 |
| 1024 bits | ≈ 30 |
| 2048 bits | ≈ 3 × 10<sup>10</sup> |

Scaling 30 GPU-years by 3 × 10<sup>10</sup> gives roughly 10<sup>12</sup>
GPU-years for RSA-2048. Improved engineering reduces the constant factor but not
the exponent. By this estimate, 1024-bit RSA (already deprecated) is within reach
of a well-resourced effort, while 2048-bit RSA is not threatened by GNFS.

An *algorithmic* advance would be qualitatively different. A classical method that
lowered the complexity of factoring would break RSA directly. It would affect
blockchains only if it also extended to ECDLP, which, for the reasons given in
Section 3, would require a further and separate breakthrough. The prudent
engineering response to this uncertainty is **cryptographic agility**: designing
systems so that primitives can be replaced without redesigning the protocol.

## 5. Quantum computation

### 5.1 Shor’s and Grover’s algorithms

Shor [6] showed that a fault-tolerant quantum computer can solve integer
factorisation and discrete logarithms, including ECDLP, in polynomial time. This
breaks RSA, finite-field and elliptic-curve Diffie–Hellman, ECDSA, Schnorr, EdDSA
and BLS. Unlike the result in Section 4, this is a proven algorithmic result,
limited only by the hardware needed to run it.

Symmetric primitives are much less affected. Grover’s algorithm [7] provides a
quadratic speed-up for unstructured search. It reduces the effective security of
a *k*-bit key to about *k*/2 bits. AES-256 and SHA-256 therefore retain about
128-bit security against quantum attack, which is considered adequate.

### 5.2 Resource estimates

Estimates of the hardware Shor’s algorithm needs have fallen steadily as circuit
constructions and error-correction schemes improve:

| Target | Reference | Physical qubits | Run time |
|---|---|---|---|
| RSA-2048 | Gidney and Ekerå, 2019 [8] | ≈ 2 × 10<sup>7</sup> (surface code) | ≈ 8 hours |
| RSA-2048 | Gidney, 2025 [9] | < 10<sup>6</sup> (surface code) | < 1 week |
| ECDLP-256 | Babbush et al., 2026 [10] | < 5 × 10<sup>5</sup> (superconducting) | ≈ 9–23 minutes per key |
| ECDLP-256 | Cain et al., 2026 [11] | ≈ 1–2.6 × 10<sup>4</sup> (neutral atoms) | ≈ 10 days |

Two points stand out. First, the physical-qubit estimate for RSA-2048 fell about
twentyfold in six years. Second, ECDLP-256 is the cheaper target. It needs about
1,200–1,450 logical qubits, comparable to the roughly 1,400 for RSA-2048 [9]. But
it needs only about 10<sup>8</sup> Toffoli gates, against about
6.5 × 10<sup>9</sup> for RSA-2048, so it runs much faster on the same hardware
[10]. The short keys that make elliptic-curve cryptography efficient also make it
the smaller target. No machine of this scale exists. Engineering roadmaps cited
by the Ethereum Foundation place a cryptographically relevant quantum computer in
the early-to-mid 2030s [12]. The uncertainty on that estimate is large.

### 5.3 Exposure specific to blockchains

For encrypted traffic, the main quantum risk is *harvest now, decrypt later*:
ciphertext recorded today can be decrypted once a quantum computer exists.
Blockchains face a stronger version of this risk, because public keys are
published permanently and anyone can read them.

- **Public keys already on-chain.** These can be attacked offline, at any time.
  They include pay-to-public-key outputs from Bitcoin’s early years, addresses
  that were reused after spending, and Taproot outputs, which commit to a tweaked
  public key directly. Published estimates put several million BTC in these
  categories [13].
- **Public keys behind a hash.** These are exposed only once the owner spends,
  when the key appears in the mempool. If key recovery takes minutes, as [10]
  estimates for superconducting hardware, an attacker could forge a competing
  transaction within roughly one block interval.
- **Unmigratable outputs.** Coins whose keys are lost cannot be moved to new
  schemes. Whether to freeze them or leave them spendable by a future quantum
  adversary is a governance decision, not a cryptographic one.
- **Consensus signatures.** Validator signatures, such as Ethereum’s BLS, secure
  the protocol itself and must also be replaced.

## 6. Post-quantum migration

### 6.1 Standards

NIST published its first post-quantum standards in August 2024 [14]:

| Standard | Scheme | Basis | Role |
|---|---|---|---|
| FIPS 203 | ML-KEM (Kyber) | Module lattices | Key encapsulation |
| FIPS 204 | ML-DSA (Dilithium) | Module lattices | Signatures |
| FIPS 205 | SLH-DSA (SPHINCS+) | Hash functions only | Signatures |
| Draft FIPS 206 | FN-DSA (Falcon) | NTRU lattices | Compact signatures |

HQC was selected in 2025 as a second, code-based key-encapsulation scheme. NIST’s
draft transition guidance proposes deprecating quantum-vulnerable public-key
algorithms after 2030 and disallowing them after 2035 [15]. Hybrid post-quantum
key exchange is already deployed in major browsers.

For blockchains the main cost is size. An ECDSA signature is 64–72 bytes. An
ML-DSA-44 signature is 2,420 bytes and its public key is 1,312 bytes, roughly a
35-fold increase. Hash-based signatures are larger still. Without aggregation or
compression, post-quantum signatures reduce throughput and raise fees.

### 6.2 Bitcoin

Bitcoin has no central body that sets its roadmap, so its migration proceeds
through improvement proposals [13]:

- **BIP-360 (Pay-to-Merkle-Root).** This is a draft output type that resembles
  Taproot but removes the key-path spend. It adds no post-quantum signature
  scheme itself. Instead it provides outputs that do not expose a public key,
  which future post-quantum scripts can build on. It has no activation date.
- **BIP-361 (legacy signature sunset).** This proposes a phased schedule. About
  three years after activation of a quantum-resistant output type, new payments
  to legacy outputs would be disallowed. About two years later, legacy ECDSA and
  Schnorr signatures would cease to validate, freezing unmigrated outputs. This is
  the most contested element of the debate.
- **Compact hash-based signatures** such as SHRINCS. These aim to reduce
  hash-based signatures to a few hundred bytes in the common case. They have not
  yet received independent cryptanalysis.

### 6.3 Ethereum

The Ethereum Foundation’s post-quantum programme has two parts [12]:

- **Consensus layer.** BLS validator signatures would be replaced with a
  hash-based scheme (leanXMSS), aggregated with SNARKs.
- **Execution layer.** Account abstraction would serve as the migration path.
  Accounts become contracts that can adopt a post-quantum verifier (Falcon,
  ML-DSA and SLH-DSA are under evaluation) without a single coordinated switch-over.

The stated target is completion of the L1 protocol upgrades around 2029, with
user migration taking longer.

### 6.4 Other systems

Algorand has signed its state proofs with Falcon since 2022. Solana offers
opt-in hash-based (Winternitz) vaults. QRL has used XMSS since its launch in 2018,
which makes it one of the few chains designed post-quantum from the start [16].

## 7. Conclusions

1. **AI changed the engineering of cryptanalysis, not its complexity.** The 2026
   factoring records lowered constant factors. GNFS scaling leaves 2048-bit RSA
   about 10<sup>10</sup> times harder than the current record.
2. **Factoring and ECDLP are distinct problems.** Classical progress against RSA
   would reach blockchains only through infrastructure, unless it also extended to
   elliptic curves.
3. **Shor’s algorithm defines the actual timeline.** It breaks every signature
   scheme in wide blockchain use, and ECDLP-256 is a cheaper quantum target than
   RSA-2048.
4. **Migration is a systems and governance problem.** Replacement algorithms are
   standardised. The open questions are signature size, coordinating migration
   across millions of independent key holders, and the treatment of outputs that
   can never migrate.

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
