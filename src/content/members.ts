export type Member = {
  slug: string;
  name: string;
  role: string;
  image: string;
  bio: string;
  gear: string[];
  socials: { label: "Instagram" | "YouTube" | "Website"; href: string }[];
};

export const members: Member[] = [
  {
    slug: "sharan",
    name: "Sharan",
    role: "Lead Vocals",
    image: "/media/members/sharan.webp",
    bio: "Sharan writes most of our words on the last bus home. Raised on Carnatic recitals and late-night grunge radio, he sings like he is trying to keep a secret and lose it at the same time.",
    gear: ["Shure SM7B (studio)", "Shure Beta 58A (live)", "TC-Helicon VoiceLive Play", "Sennheiser IEM G4"],
    socials: [{ label: "Instagram", href: "https://instagram.com/tushara.sharan" }],
  },
  {
    slug: "shreyas",
    name: "Shreyas",
    role: "Lead Guitar",
    image: "/media/members/shreyas.webp",
    bio: "Shreyas treats the guitar as a weather system: long delays, slow swells, sudden storms. He builds most of his own pedals and refuses to label any of them.",
    gear: ["Fender American Pro II Jazzmaster", "Vox AC30C2", "Strymon Timeline", "Chase Bliss Mood MkII", "Self-built fuzz x3"],
    socials: [
      { label: "Instagram", href: "https://instagram.com/tushara.shreyas" },
      { label: "YouTube", href: "https://youtube.com/@shreyasplays" },
    ],
  },
  {
    slug: "mihir",
    name: "Mihir",
    role: "Rhythm Guitar / Backing Vocals",
    image: "/media/members/mihir.webp",
    bio: "Mihir is the floor the rest of us stand on. Open tunings, stubborn downstrokes and the high harmony you only notice when it is gone.",
    gear: ["Gibson SG Standard '61", "Martin D-18 (acoustic)", "Orange Rockerverb 50 MkIII", "Walrus Audio Julia"],
    socials: [{ label: "Instagram", href: "https://instagram.com/tushara.mihir" }],
  },
  {
    slug: "abhyas",
    name: "Abhyas",
    role: "Bass",
    image: "/media/members/abhyas.webp",
    bio: "Abhyas came from jazz school and never fully left. He plays the bass like a second melody and argues for every passing note in rehearsal.",
    gear: ["Fender Precision Bass '75 reissue", "Darkglass Microtubes B7K Ultra", "Ampeg SVT Classic", "Flatwound strings, always"],
    socials: [{ label: "Instagram", href: "https://instagram.com/tushara.abhyas" }],
  },
  {
    slug: "arjun",
    name: "Arjun",
    role: "Keyboards / Synthesizers",
    image: "/media/members/arjun.webp",
    bio: "Arjun is responsible for every sound you cannot place. Tape loops, field recordings from Kodaikanal, and a Juno that has survived three monsoons.",
    gear: ["Roland Juno-106", "Nord Stage 4 Compact", "Sequential Prophet-6", "Elektron Octatrack MkII", "Teenage Engineering OP-1 Field"],
    socials: [
      { label: "Instagram", href: "https://instagram.com/tushara.arjun" },
      { label: "Website", href: "https://arjun.audio" },
    ],
  },
  {
    slug: "kaza",
    name: "Kaza",
    role: "Drums / Percussion",
    image: "/media/members/kaza.webp",
    bio: "Kaza holds the tempo and then quietly moves it. Trained on mridangam before he ever touched a kit, he hears every song as a conversation between hands.",
    gear: ["Ludwig Classic Maple (22/13/16)", "Zildjian K Custom Dark cymbals", "Roland SPD-SX Pro", "Mridangam (studio)"],
    socials: [{ label: "Instagram", href: "https://instagram.com/tushara.kaza" }],
  },
];
