"""Turns your narration file into timed captions and adds SFX.
Put ONE recording of script.txt in this folder as narration.wav (or .mp3 / .m4a)."""
import difflib, glob, json, os, re, sys
import numpy as np, soundfile as sf

FPS, SR = 30, 24000

# one list per scene. "shown|spoken" when they differ
SCENES = [
 ["What happens when you tap your card?", "One beep,", "and a team gets to work."],
 ["First things first.", "That money isn't yours.", "Not yet!", "Your bank pays first,",
  "like an organized friend", "who writes it down."],
 ["Your card reader asks", "a payment processor,", "then the card network,",
  "which asks your bank.", "Like passing a note,", "just way faster."],
 ["Your bank takes a look.", "Enough credit?", "Does this seem like you?", "One coffee? Sure.",
  "40 blenders at 3 a.m.?|Forty blenders at three A M?", "Hmm, double check.", "All good? Approved!"],
 ["Now, the cool part.", "The store gets paid", "a day or two later,", "minus a small fee.",
  "About $2.50 on $100,|About two fifty on a hundred dollars,", "shared by the bank,",
  "processor, and network.", "Everyone gets a slice."],
 ["So that little beep", "is a whole relay race.", "Pretty neat, right?", "Now ask a friend:|Now ask a friend."],
]

def find():
    hits = [f for f in glob.glob("narration.*") if f.lower().endswith((".wav", ".mp3", ".m4a", ".flac", ".ogg"))]
    if not hits: sys.exit("narration.wav not found. See README.txt, step 1.")
    return hits[0]

def load(path):
    audio, source_sr = sf.read(path, dtype="float64", always_2d=False)
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    if source_sr != SR:
        source_positions = np.arange(len(audio), dtype="float64")
        target_positions = np.arange(
            int(round(len(audio) * SR / source_sr)), dtype="float64"
        ) * source_sr / SR
        audio = np.interp(
            target_positions,
            source_positions,
            audio,
        )
    return audio

def recognise(audio):
    """[(word, start, end)]"""
    from faster_whisper import WhisperModel
    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    model_sr = model.feature_extractor.sampling_rate
    if SR != model_sr:
        source_positions = np.arange(len(audio), dtype="float64")
        target_positions = np.arange(
            int(round(len(audio) * model_sr / SR)), dtype="float64"
        ) * SR / model_sr
        audio = np.interp(target_positions, source_positions, audio)
    segs, _ = model.transcribe(audio, word_timestamps=True, beam_size=5)
    return [(w.word, w.start, w.end) for s in segs for w in s.words]

norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())

def align(words, heard, dur):
    """time every scripted word from what the recogniser heard; returns spans and match ratio"""
    spans = [None] * len(words)
    m = difflib.SequenceMatcher(a=[norm(w) for w in words], b=[norm(h[0]) for h in heard], autojunk=False)
    for i, j, n in m.get_matching_blocks():
        for k in range(n): spans[i+k] = (heard[j+k][1], heard[j+k][2])
    ratio = sum(s is not None for s in spans) / len(words)
    i = 0
    while i < len(words):                          # fill gaps in proportion to word length
        if spans[i] is None:
            j = i
            while j < len(words) and spans[j] is None: j += 1
            a = spans[i-1][1] if i else (heard[0][1] if heard else 0.0)
            b = spans[j][0] if j < len(words) else (heard[-1][2] if heard else dur)
            cum = np.concatenate([[0], np.cumsum([len(w)+2 for w in words[i:j]])])
            cum = a + max(b - a, .05) * cum / cum[-1]
            spans[i:j] = list(zip(cum[:-1], cum[1:])); i = j
        else: i += 1
    return spans, ratio

def main():
    os.makedirs("public", exist_ok=True)
    pairs = [(n, c.split("|") if "|" in c else [c, c]) for n, sc in enumerate(SCENES) for c in sc]
    path = find(); print("Reading", path, "and timing the words...")
    audio = load(path)
    heard = recognise(audio)
    words = " ".join(p[1] for _, p in pairs).split()
    spans, ratio = align(words, heard, len(audio)/SR)
    print(f"Matched {ratio:.0%} of the script to your recording.")
    if ratio < .7: sys.exit("The recording doesn't match script.txt closely enough. Read every line, in order.")
    lines, k = [], 0
    for n, (shown, spoken) in pairs:
        count = len(spoken.split()); sp = spans[k:k+count]; k += count
        sw = shown.split()
        if len(sw) != len(sp):
            x, y = sp[0][0], sp[-1][1]
            cum = np.concatenate([[0], np.cumsum([len(w)+2 for w in sw])]); cum = x + (y-x)*cum/cum[-1]
            sp = list(zip(cum[:-1], cum[1:]))
        lines.append((n, [dict(w=w, s=float(s), e=float(e)) for w, (s, e) in zip(sw, sp)]))
    total = lines[-1][1][-1]["e"] + .35
    cuts = [0.0]
    for n in range(1, len(SCENES)):
        prev = [l for m, l in lines if m == n-1][-1]; nxt = next(l for m, l in lines if m == n)
        cuts.append((prev[-1]["e"] + nxt[0]["s"])/2)
    cuts.append(total)
    scenes = [dict(s=cuts[n], e=cuts[n+1], chunks=[dict(s=l[0]["s"], e=l[-1]["e"], words=l) for m, l in lines if m == n])
              for n in range(len(SCENES))]
    voice = np.zeros(int(total*SR)+1); m = min(len(voice), len(audio)); voice[:m] = audio[:m]
    voice *= 0.89/np.abs(voice).max()

    fx = np.zeros_like(voice); rng = np.random.default_rng(3)
    T = lambda d: np.arange(int(d*SR))/SR
    def whoosh(d=.5):
        x = np.convolve(rng.standard_normal(int(d*SR)), np.ones(24)/24, "same"); return x*np.sin(np.pi*T(d)/d)**3*.3
    def pop(f=520):
        x = T(.11); return np.sin(2*np.pi*(f+f*np.exp(-x*45))*x)*np.exp(-x*38)*np.minimum(1, x*400)*.11
    def chime(f=880):
        x = T(.7); return (np.sin(2*np.pi*f*x)+.4*np.sin(3*np.pi*f*x))*np.exp(-x*7)*np.minimum(1, x*200)*.07
    def put(a, at):
        i = max(0, int(at*SR)); a = a[:len(fx)-i]; fx[i:i+len(a)] += a
    c = lambda s, i: scenes[s]["chunks"][i]["s"]
    for sc in scenes[1:]: put(whoosh(), sc["s"]-.25)
    for k, (s, i) in enumerate([(1,3),(1,4),(2,0),(2,1),(2,2),(2,3),(3,1),(3,2),(3,4),(4,1),(4,5),(4,6),(5,0),(5,1)]):
        put(pop(440 + (k % 4)*80), c(s, i))
    put(chime(), c(0,1)); put(chime(), c(3,6)+.5); put(chime(660), c(4,4))
    mix = voice + fx; mix *= min(1, .97/np.abs(mix).max())
    sf.write("public/audio.wav", mix, SR, subtype="PCM_16")
    json.dump(dict(fps=FPS, total=total, scenes=scenes), open("src/timing.json", "w"), indent=1)
    print(f"Done: {total:.1f} s. Now run: npm run render")

if __name__ == "__main__": main()
