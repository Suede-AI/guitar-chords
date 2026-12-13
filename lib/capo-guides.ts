export const CAPO_PATH = "/capo";

export function capoGuidePath(slug: string): string {
  return `${CAPO_PATH}/${slug}`;
}

interface CapoGuide {
  slug: string;
  title: string;
  description: string;
  intro: string;
  setup: { heading: string; text: string };
  table: { caption: string; columns: string[]; rows: string[][] };
  play: { heading: string; text: string };
  exercise: { question: string; answer: string };
  links: { path: string; label: string }[];
}

export const CAPO_GUIDES: CapoGuide[] = [
  {
    slug: "concert-pitch-chord-chart",
    title: "Turn capo shapes into a concert-pitch chart for your bassist",
    description: "Turn capo shapes into the changes your band hears. Work through a four-bar chart in D, including the slash chord that gives the bass line its movement.",
    intro: "You call out “C” at rehearsal and the bass player comes in a whole step below you. Your hand is holding a C shape, but the capo at fret 2 makes it sound like D. Give the band the sounding chord names, also called concert pitch.",
    setup: {
      heading: "Translate both sides of a slash",
      text: "Take one bar each of C, G/B, Am and F. Capo 2 raises each note two semitones. On G/B, the G names the chord and the B names its lowest note. Count up two semitones from each. G becomes A, B becomes C♯, and the band reads A/C♯.",
    },
    table: {
      caption: "One bar per chord, guitar capo at fret 2",
      columns: ["Bar", "Guitar shape", "Band chart", "Bass note on beat 1"],
      rows: [["1", "C", "D", "D"], ["2", "G/B", "A/C♯", "C♯"], ["3", "Am", "Bm", "B"], ["4", "F", "G", "G"]],
    },
    play: {
      heading: "Listen to the bass line on its own",
      text: "Have the bassist play D, C♯, B and G as whole notes while you strum each bar. The first three notes walk down. If bar two jumps up to A, the chord is still A major, but its bass movement has changed. Label the band's sheet “Concert pitch, key of D” and your own sheet “Capo 2, C shapes.”",
    },
    exercise: {
      question: "At capo 3 you play a D/F♯ shape. Which chord and bass note go on the band's chart?",
      answer: "Write F/A. D moves up three semitones to F, and F♯ moves up three to A. Ask for A in the bass.",
    },
    links: [
      { path: "/keys/d-major", label: "Chords in D major" },
      { path: "/chords/b-minor", label: "B minor chord diagram" },
    ],
  },
  {
    slug: "lower-a-song-for-a-singer",
    title: "Lower a song for a singer with a capo",
    description: "Bring a chorus down a semitone or a whole step with the same guitar shapes. Compare three keys, then find another fingering when you run out of frets.",
    intro: "The verse sits well, but the singer strains on the chorus. Try the chorus first. If you already use a capo, moving it one fret toward the nut lowers the whole song one semitone while your left hand keeps the same shapes.",
    setup: {
      heading: "Find the smallest comfortable change",
      text: "Start with C, G, Am and F shapes at capo 2. The band hears D major. Suppose the chorus peaks on F♯. Move the capo to fret 1 and play the same shapes. The peak becomes F. Remove the capo and the peak becomes E. Sing the lowest verse line as well before choosing a key.",
    },
    table: {
      caption: "C · G · Am · F shapes held at three positions",
      columns: ["Capo", "Sounding key", "Band chords", "Chorus peak"],
      rows: [["2", "D", "D · A · Bm · G", "F♯"], ["1", "D♭", "D♭ · A♭ · B♭m · G♭", "F"], ["Off", "C", "C · G · Am · F", "E"]],
    },
    play: {
      heading: "Change shapes at the nut",
      text: "If the singer wants B♭, the original C shapes have run out of room. Start from a lower shape key. G sits three semitones below B♭, so play G, D, Em and C with the capo at fret 3. Tell the band B♭, F, Gm and E♭. The singer gets the lower key while you keep familiar open shapes.",
    },
    exercise: {
      question: "The band likes D♭, one semitone below the original D. Where does the capo go with C shapes, and what chord does Am become?",
      answer: "Put the capo at fret 1. C sounds D♭ and Am sounds B♭m. Keep the minor quality as you move the root.",
    },
    links: [
      { path: "/sing-and-play#range-calculator", label: "Compare the melody with your vocal range" },
      { path: "/keys/d-flat-major", label: "Chords in D♭ major" },
      { path: "/keys/b-flat-major", label: "Chords in B♭ major" },
    ],
  },
  {
    slug: "second-guitar-capo-voicings",
    title: "Choose a capo position for a second guitar in D major",
    description: "Keep two guitars in D major while giving each part its own color. Compare C shapes at capo 2 with A shapes at capo 5 and hear how the top note changes.",
    intro: "Two guitarists can play the same harmony and still give the listener two parts to follow. Keep guitar one on open D shapes. For guitar two, compare two capo positions while the band loops D, A, Bm and G.",
    setup: {
      heading: "Match the chords before arranging the parts",
      text: "For guitar two, subtract two semitones from each sounding chord to get the shapes for capo 2. Subtract five for capo 5. The third bar is minor in both versions. Play once through with whole-note chords and listen for any clash before working on the rhythm.",
    },
    table: {
      caption: "Three ways to play the same four bars",
      columns: ["Guitar part", "D", "A", "Bm", "G"],
      rows: [["Guitar 1, open", "D", "A", "Bm", "G"], ["Guitar 2, capo 2", "C", "G", "Am", "F"], ["Guitar 2, capo 5", "A", "E", "F♯m", "D"]],
    },
    play: {
      heading: "Let the highest string choose the part",
      text: "Play the first bar and listen to the high E string. A standard C shape at capo 2 leaves that string open for a sounding F♯. An A shape at capo 5 leaves it open for a sounding A. Both belong to D major. Pick the top note that sits better under the vocal. Let guitar one strum the beat while guitar two picks just the top three strings between vocal phrases.",
    },
    exercise: {
      question: "The bass player calls Bm in bar three. What shape do you take at capo 2? What changes if you switch to capo 5?",
      answer: "At capo 2, play Am. At capo 5, play F♯m. Both sound Bm. The familiar F♯m barre requires more fretting than open Am, which can make capo 2 the easier choice for a fast change.",
    },
    links: [
      { path: "/keys/d-major", label: "D major progression chart" },
      { path: "/chords/f-sharp-minor", label: "F♯ minor and easier fingerings" },
    ],
  },
  {
    slug: "read-tab-with-a-capo",
    title: "Read tab and chord charts with a capo",
    description: "Tell relative fret numbers from physical frets when a guitar tab says capo 3. Play a high-string phrase, check the sounding notes and read the chord chart.",
    intro: "A tab marked “Capo 3, frets relative to capo” treats the capo as fret zero. On the high E string, a written 0 means pluck the string without fretting it. With the capo at fret 3 you hear G.",
    setup: {
      heading: "Count up from the capo",
      text: "To find a physical fret, add the capo fret to the number in a relative tab. Try the three notes below on the high E string in standard tuning. Pick 0 with your fretting hand relaxed, then use two fingers to fret 2 and 3 above the capo.",
    },
    table: {
      caption: "High E string, capo at fret 3",
      columns: ["Relative tab", "Physical fret from nut", "Sounding note"],
      rows: [["0", "3 (held by capo)", "G"], ["2", "5", "A"], ["3", "6", "B♭"]],
    },
    play: {
      heading: "Read the chart heading before counting",
      text: "A tab labeled “actual frets” or “frets from nut” already gives physical locations. The same three notes would be written 3, 5 and 6. Chord symbols follow a separate convention. A chart labeled “capo 3, G shapes” asks for a G fingering and sounds B♭. A chart labeled “concert pitch” prints B♭ for that sound. If the sheet leaves the convention unclear, check its chord diagram or match the first note to the recording.",
    },
    exercise: {
      question: "With capo 3, a relative tab shows 5 on the high E string. At which physical fret will you play it, and what note will you hear?",
      answer: "Use physical fret 8. The high E string at fret 8 sounds C. Count five frets above the capo, or check by adding 3 + 5.",
    },
    links: [
      { path: "/chords/g-major", label: "Open G chord diagram" },
      { path: "/tuner", label: "Check a sounding note with the tuner" },
    ],
  },
];
