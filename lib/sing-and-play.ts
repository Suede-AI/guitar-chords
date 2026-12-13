export const SING_PATH = "/sing-and-play";

export function singGuidePath(slug: string): string {
  return `${SING_PATH}/${slug}`;
}

export interface SingGuide {
  slug: string;
  title: string;
  description: string;
  intro: string;
  steps: { title: string; text: string }[];
  example: { caption: string; columns: string[]; rows: string[][]; note: string };
  exercise: { question: string; answer: string };
  nextLinks: { href: string; label: string; reason: string }[];
}

export const SING_GUIDES: SingGuide[] = [
  {
    slug: "sing-on-the-offbeat",
    title: "Sing an offbeat entrance over a steady guitar strum",
    description: "Place your first syllable on the silent upstroke after beat two. Use a one-bar guitar pattern, then count back the recorded entry to check your timing.",
    intro: "The first word of this phrase lands between two guitar attacks. Hold an Em shape and sing “let me in” on one comfortable note. The job is to land “let” on the and of two while your pick passes the strings in silence.",
    steps: [
      {
        title: "Give the silent stroke a place",
        text: "Set four clicks per bar at 60 BPM. Say “one and two and three and four and.” Move the pick down on numbers and up on each “and.” Strum the four downstrokes. Let the pick clear the strings on the first two upstrokes, then catch them on the last two. The arm keeps moving through the gaps.",
      },
      {
        title: "Place one syllable in the gap",
        text: "Play one bar to settle the strum. In the next bar, say just “let” on the silent upstroke after two. Your hand should be rising when your mouth opens. If you hear an extra upstrum under that word, mute the strings with your fretting hand and try the stroke in the air again.",
      },
      {
        title: "Finish the phrase without resetting",
        text: "Add “me” on three and “in” on four. Hold each vowel through the upstroke that follows it. Loop an instrumental bar followed by a sung bar. On playback, tap the four numbered beats and check that “let” falls halfway from the second tap to the third.",
      },
    ],
    example: {
      caption: "One bar of Em in 4/4. Read each row as one beat and its following eighth note.",
      columns: ["Count", "Pick on the beat", "Pick on “and”", "Voice"],
      rows: [
        ["1 and", "Down, sound", "Up, silent", "Rest"],
        ["2 and", "Down, sound", "Up, silent", "Enter with “let” on the and"],
        ["3 and", "Down, sound", "Up, sound", "Sing “me” on three and sustain"],
        ["4 and", "Down, sound", "Up, sound", "Sing “in” on four and sustain"],
      ],
      note: "At 60 BPM the space from two to three is one second. The entrance is half a second after the click on two.",
    },
    exercise: {
      question: "A take has the correct six guitar attacks, but “let” and “me” both begin after the click on three. Which two landmarks should you repair first?",
      answer: "Keep the same strum. Put “let” on the silent upstroke after two and align “me” with the downstroke on three. Try only those two words until you can hear space between them.",
    },
    nextLinks: [
      { href: "/metronome", label: "Set a four-beat click", reason: "Use 60 BPM in 4/4 to leave a full eighth-note gap for the entry." },
      { href: "https://guitarhub.org/how-to-practice-strumming", label: "Practice the strumming motion", reason: "Use GuitarHub’s wrist and counting drills if the pick stops during a silent upstroke." },
      { href: "https://sing.suedeai.ai/recorder", label: "Compare two takes", reason: "Record a spoken pass and a sung pass locally, then listen for the same entrance in both." },
    ],
  },
  {
    slug: "find-your-starting-note",
    title: "Find your first vocal note in an open C guitar chord",
    description: "Match your voice to an E in an open C guitar chord. Choose between E3 and E4, hear the note before the first lyric and sing a three-note vocal entrance.",
    intro: "A C major chord contains C, E and G. If the melody opens on E, a full strum can leave you guessing which pitch to sing. Pick one string for a cue, then bring the whole chord back once you can hear that first note in your head.",
    steps: [
      {
        title: "Choose a cue in your singing register",
        text: "Use standard tuning and an open C shape, x32010. The open first string gives E4. The fourth string at fret 2 gives E3, one octave lower. Pick whichever E fits your voice, listen through its decay, then hum it. Middle C is C4 in the note names used here.",
      },
      {
        title: "Leave a beat of silence",
        text: "In one bar of four, strum C on one and pick your E on three. Stop the strings on four and hear the pitch through the rest. Begin the next bar on that E. After the entrance, pick the same string again and compare the two notes. A tuner or keyboard can confirm whether your E is in the octave you chose.",
      },
      {
        title: "Give the cue a musical destination",
        text: "Sing E, D, C on “here I am,” with “am” held for two beats. For the higher version, play the reference notes in the table, then take your hand off the strings and sing the line from the E cue alone. The D is a passing note on the way to C.",
      },
    ],
    example: {
      caption: "An original entrance over C major, in standard tuning",
      columns: ["Beat", "Word", "Vocal pitch", "Guitar reference"],
      rows: [
        ["1", "Here", "E4", "First string, open"],
        ["2", "I", "D4", "Second string, fret 3"],
        ["3 and 4", "Am", "C4", "Second string, fret 1"],
      ],
      note: "For the lower version, sing E3, D3 and C3. Check them on the fourth string at fret 2, the open fourth string and the fifth string at fret 3.",
    },
    exercise: {
      question: "The next song opens on the third of D major. In an open D shape (xx0232), which high string and fret give that opening pitch?",
      answer: "Pick the first string at fret 2 for F♯4. The notes of D major are D, F♯ and A, and F♯ is its major third. If F♯3 suits your voice better, fret the fourth string at fret 4 to hear that lower cue.",
    },
    nextLinks: [
      { href: "/chords/c-major", label: "Inspect the C major diagram", reason: "Compare the six string positions with the pitches you used as cues." },
      { href: "https://sing.suedeai.ai/tools", label: "Check with a reference keyboard", reason: "Pick your guitar cue and compare it with the same pitch on Suede Sing’s browser keyboard." },
      { href: "https://sing.suedeai.ai/studio", label: "Check the octave of your entrance", reason: "Sing the E into Suede Sing’s live pitch display and read the note and octave after the attack settles." },
    ],
  },
  {
    slug: "sing-through-a-chord-change",
    title: "Carry one sung note across a difficult chord change",
    description: "Hold a C through a C-to-F guitar change and hear whether the voice or the fretting hand moves early. Rebuild the two-bar passage one attack at a time.",
    intro: "A chord change often makes a singer take an extra breath or shorten a word. Give the voice a job it can keep through the move. C belongs to both C major and F major, so you can hold that one pitch while the chord underneath it changes.",
    steps: [
      {
        title: "Set a target for each hand",
        text: "Set the metronome to 56 BPM in 4/4. Use open C (x32010) and a four-string F major (xx3211). Pick C4 on the second string at fret 1 as a cue. Play C on beat one of the first bar and F on beat one of the next. Let the other beats ring.",
      },
      {
        title: "Sustain the word across the bar line",
        text: "Sing “stay” on C4 starting on beat three of the C bar. Carry the vowel through beats one and two of the F bar. Start with a single bass note from each chord if the change feels crowded. Use C on the fifth string at fret 3, then F on the fourth string at fret 3.",
      },
      {
        title: "Build the strum back around the voice",
        text: "On the next pass, play both full shapes once per bar. Add a light downstroke on three only after F lands on one and the vowel stays connected. Record two loops. Listen once to the vowel across the change, then again to the timing of the first F chord.",
      },
    ],
    example: {
      caption: "Two bars in C major. “Stay with me” begins halfway through the first bar.",
      columns: ["Bar and beat", "Guitar", "Voice"],
      rows: [
        ["Bar 1, beats 1–2", "Strum C on one", "Rest, then breathe"],
        ["Bar 1, beats 3–4", "Let C ring", "Start “stay” on C4"],
        ["Bar 2, beats 1–2", "Strum F on one", "Continue the same C4 vowel"],
        ["Bar 2, beats 3–4", "Let F ring", "“With” on A3, “me” on C4"],
      ],
      note: "C4 changes its role from root of C to fifth of F. A3 on “with” is the third of F. Move the whole line down an octave if that sits more comfortably.",
    },
    exercise: {
      question: "The recording has a continuous “stay,” but the F chord arrives on beat two. What can you simplify while keeping the same vocal and harmonic timing?",
      answer: "Play just F on the fourth string at fret 3 on beat one. Keep the vowel through beat two. Restore the other fretted notes a string at a time, checking the first beat on each pass.",
    },
    nextLinks: [
      { href: "/chords/f-major", label: "Compare F major fingerings", reason: "Choose a four-string F or a fuller barre before adding more strums." },
      { href: "https://guitarhub.org/tempo", label: "Bring the change up to tempo", reason: "Once the chord and held note land together, use GuitarHub’s tempo practice to raise the speed in small steps." },
      { href: "https://sing.suedeai.ai/guides/how-to-sing-and-play-guitar-at-the-same-time", label: "Work on full-song coordination", reason: "Use Suede Sing’s longer coordination guide when this two-bar loop holds together." },
    ],
  },
  {
    slug: "sing-a-harmony-over-chords",
    title: "Build a lower vocal harmony over four guitar chords",
    description: "Find a lower vocal harmony for a C, Am, F and G progression. Use chord tones, test a held common note, then compare the two vocal lines against the guitar.",
    intro: "Loop C, Am, F and G with one chord per bar. The lead part below sings G, E, F and D. A second singer can outline the same chords while taking a smoother route underneath. Use the guitar to check each pair of pitches before trying the whole phrase.",
    steps: [
      {
        title: "Find one chord tone under the lead",
        text: "Over C major, pick G4 at fret 3 on the high E string. Sing it as the lead. Then pick open high E for E4 and sing that lower pitch. Strum C and alternate the two notes. E and G both fit, and putting E underneath gives you a minor third between the voices.",
      },
      {
        title: "Keep a note when the chords allow it",
        text: "Move the lower voice to C4 for Am. When the next bar goes to F, keep the same C4 while the lead moves from E4 to F4. C is the third of Am and the fifth of F. The distance between voices widens by a semitone while the harmony singer stays put.",
      },
      {
        title: "Listen to the two parts together",
        text: "Record a four-bar guitar-and-lead pass on a comfortable vowel, then play it back and sing only the lower line. With a partner, swap roles for the second pass. On G, sing B3 under D4 and listen to B3 rise a semitone to C4 if you finish on a C chord.",
      },
    ],
    example: {
      caption: "Four bars in C major. Hold each vocal note for four beats.",
      columns: ["Guitar", "Lead voice", "Lower voice", "Lower-note cue on guitar"],
      rows: [
        ["C", "G4", "E4", "First string, open"],
        ["Am", "E4", "C4", "Second string, fret 1"],
        ["F", "F4", "C4", "Second string, fret 1"],
        ["G", "D4", "B3", "Second string, open"],
      ],
      note: "The voices make thirds over C, Am and G. Over F they make a perfect fourth, C4 up to F4. Both notes belong to the chord. To use a lower register, take both parts down an octave together.",
    },
    exercise: {
      question: "Change the lead in the G bar from D4 to G4. Which nearby chord tone could the lower voice take if it wants to move up from the preceding C4?",
      answer: "Try D4 on the second string at fret 3. C4 to D4 is a whole step, and D is the fifth of G. Sing D4 against G4 and compare it with the original B3 option.",
    },
    nextLinks: [
      { href: "/keys/c-major", label: "Check the chords in C major", reason: "Trace the roots and chord tones before writing a harmony for a different progression." },
      { href: "https://sing.suedeai.ai/guides/how-to-sing-harmony", label: "Practice holding an independent harmony", reason: "Follow Suede Sing’s harmony exercises to carry your line while another voice moves." },
      { href: "https://sing.suedeai.ai/tools", label: "Hear the two pitches on a keyboard", reason: "Compare C4 under E4 with C4 under F4 before you sing the Am-to-F change." },
    ],
  },
];
