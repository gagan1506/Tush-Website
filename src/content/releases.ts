export type StreamingLinks = {
  spotify: string;
  appleMusic: string;
  youtubeMusic: string;
  amazonMusic: string;
};

export type Track = {
  number: number;
  title: string;
  duration: string;
  lyrics: string;
  story: string;
};

export type Release = {
  slug: string;
  title: string;
  type: "Album" | "EP" | "Single";
  releaseDate: string; // ISO
  genres: string[];
  artwork: string;
  previewAudio?: string;
  links: StreamingLinks;
  tracks: Track[];
};

/** Single release entry for Tushara with active streaming links */
export const releases: Release[] = [
  {
    slug: "reverie",
    title: "Reverie",
    type: "Single",
    releaseDate: "2026-10-10",
    genres: ["Progressive Rock", "Metal"],
    artwork: "/media/releases/reverie.webp",
    previewAudio: "/audio/reverie-preview.mp3",
    links: {
      spotify: "https://open.spotify.com/track/7vJL690BNhkKHb3upoADAo?si=f8fc47e9aa174a45",
      appleMusic: "https://music.apple.com/us/song/reverie/6821146923",
      youtubeMusic: "https://music.youtube.com/watch?v=AM_rQhGoKrU",
      amazonMusic: "https://music.amazon.in/tracks/B0HMK2FKX6?marketplaceId=A21TJRUUN4KGV&musicTerritory=IN&ref=dm_sh_dMif6zMlXXDOoQ5oaBHJ1SJpm",
    },
    tracks: [
      {
        number: 1,
        title: "Reverie",
        duration: "5:11",
        lyrics: `out come the rays of a golden glow
like spears
shining upon distant fields

we, beneath the earth
bound, chains of gold
at the hands of the "chosen ones"
who "save you"

all across the seas and the
mountaintops
no tears
oh, praise the masters

we, beneath the dirt
bound, chains of cold
for the time of reckoning
is upon us

oh as we long for the golden dawn
our sun will set on this reverie`,
        story:
          "Reverie started out as a mellow acoustic thing, which originally was supposed to be a sea shanty, which is crazy. But out of nowhere, Mihir put this growl in, and bam! It set off in a whole different direction.",
      },
    ],
  },
];

export const latestRelease = releases[0]!;