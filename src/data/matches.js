/* ── The 8 MetLife Stadium (East Rutherford, NJ) WC26 matches ──
   kickoff is an ISO string with -04:00 (ET) offset, used for live countdowns.
   Teams reference country codes in themeMap; "TBD" entries are knockout slots. */

export const matches = [
  {
    id: "bra-mar",
    stage: "Group Stage",
    home: { code: "BRA", name: "Brazil", flag: "🇧🇷" },
    away: { code: "MAR", name: "Morocco", flag: "🇲🇦" },
    date: "Jun 13, 2026",
    time: "6:00 PM",
    kickoff: "2026-06-13T18:00:00-04:00",
  },
  {
    id: "fra-sen",
    stage: "Group Stage",
    home: { code: "FRA", name: "France", flag: "🇫🇷" },
    away: { code: "SEN", name: "Senegal", flag: "🇸🇳" },
    date: "Jun 16, 2026",
    time: "3:00 PM",
    kickoff: "2026-06-16T15:00:00-04:00",
  },
  {
    id: "nor-sen",
    stage: "Group Stage",
    home: { code: "NOR", name: "Norway", flag: "🇳🇴" },
    away: { code: "SEN", name: "Senegal", flag: "🇸🇳" },
    date: "Jun 22, 2026",
    time: "8:00 PM",
    kickoff: "2026-06-22T20:00:00-04:00",
  },
  {
    id: "ecu-ger",
    stage: "Group Stage",
    home: { code: "ECU", name: "Ecuador", flag: "🇪🇨" },
    away: { code: "GER", name: "Germany", flag: "🇩🇪" },
    date: "Jun 25, 2026",
    time: "4:00 PM",
    kickoff: "2026-06-25T16:00:00-04:00",
  },
  {
    id: "pan-eng",
    stage: "Group Stage",
    home: { code: "PAN", name: "Panama", flag: "🇵🇦" },
    away: { code: "ENG", name: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
    date: "Jun 27, 2026",
    time: "5:00 PM",
    kickoff: "2026-06-27T17:00:00-04:00",
  },
  {
    id: "r32-1",
    stage: "Round of 32",
    home: { code: "TBD", name: "Winner Group C", flag: "🏆" },
    away: { code: "TBD", name: "Runner-up Group F", flag: "🥈" },
    date: "Jul 1, 2026",
    time: "7:00 PM",
    kickoff: "2026-07-01T19:00:00-04:00",
  },
  {
    id: "r16-1",
    stage: "Round of 16",
    home: { code: "TBD", name: "TBD", flag: "🏆" },
    away: { code: "TBD", name: "TBD", flag: "🏆" },
    date: "Jul 6, 2026",
    time: "4:00 PM",
    kickoff: "2026-07-06T16:00:00-04:00",
  },
  {
    id: "qf-1",
    stage: "Quarter-final",
    home: { code: "TBD", name: "TBD", flag: "🏆" },
    away: { code: "TBD", name: "TBD", flag: "🏆" },
    date: "Jul 11, 2026",
    time: "5:00 PM",
    kickoff: "2026-07-11T17:00:00-04:00",
  },
  {
    id: "sf-1",
    stage: "Semi-final",
    home: { code: "TBD", name: "TBD", flag: "🏆" },
    away: { code: "TBD", name: "TBD", flag: "🏆" },
    date: "Jul 14, 2026",
    time: "3:00 PM",
    kickoff: "2026-07-14T15:00:00-04:00",
  },
  {
    id: "final",
    stage: "Final",
    home: { code: "TBD", name: "TBD", flag: "🏆" },
    away: { code: "TBD", name: "TBD", flag: "🏆" },
    date: "Jul 19, 2026",
    time: "3:00 PM",
    kickoff: "2026-07-19T15:00:00-04:00",
  },
];

export const getMatch = (id) => matches.find((m) => m.id === id);

/* Carpools available, tagged by match id */
export const carpoolsByMatch = {
  "bra-mar": [
    { id: 1, driver: "Maria S.", initials: "MS", origin: "Hoboken, NJ", seats: 3, taken: 1, departure: "3:30 PM", bg: "#009C3B" },
    { id: 2, driver: "Youssef A.", initials: "YA", origin: "Astoria, Queens", seats: 4, taken: 2, departure: "4:00 PM", bg: "#C1272D" },
  ],
  "fra-sen": [
    { id: 3, driver: "Thomas L.", initials: "TL", origin: "Jersey City, NJ", seats: 2, taken: 0, departure: "12:30 PM", bg: "#002395" },
  ],
  "nor-sen": [
    { id: 4, driver: "Fatou D.", initials: "FD", origin: "Harlem, NYC", seats: 3, taken: 1, departure: "5:30 PM", bg: "#00853F" },
  ],
  "ecu-ger": [
    { id: 5, driver: "Lars K.", initials: "LK", origin: "Bay Ridge, Brooklyn", seats: 4, taken: 0, departure: "1:30 PM", bg: "#DD0000" },
  ],
};

/* Fan meetups, tagged by match id */
export const meetupsByMatch = {
  "bra-mar": [
    { id: 1, title: "Samba pre-game at Pier 13", place: "Hoboken, NJ", time: "2:00 PM", host: "Carnival Crew", going: 48 },
    { id: 2, title: "Atlas Lions tailgate", place: "MetLife Lot G", time: "3:30 PM", host: "Morocco NYC", going: 31 },
  ],
  "fra-sen": [
    { id: 3, title: "Les Bleus watch-up & march", place: "Jersey City, NJ", time: "1:00 PM", host: "FRA Supporters Club", going: 26 },
  ],
  "nor-sen": [
    { id: 4, title: "Teranga drum circle", place: "MetLife Lot J", time: "6:30 PM", host: "Senegal Tri-State", going: 19 },
  ],
  "ecu-ger": [
    { id: 5, title: "Die Mannschaft beer garden", place: "Astoria, Queens", time: "2:00 PM", host: "GER Fan Club", going: 37 },
  ],
};
