import { tx, type Text } from './text'

/**
 * The problem, short. Numbers and wording are the sourced ones already on the site
 * (research.ts CRISIS and INCIDENTS), copied here unchanged so the v2 pages do not
 * depend on the old data file. Every number has its source link.
 */
export interface Source {
  label: string
  href: string
}

export const PROBLEM = {
  headline: tx('Flood water hides what is in it.'),
  stats: [
    {
      value: '115',
      label: tx('years: the heaviest daily rain since Seoul began keeping weather records (August 2022)'),
      sources: [{ label: 'The Watchers (9 Aug 2022)', href: 'https://watchers.news/2022/08/09/heaviest-rainfall-in-115-years-hits-seoul-leaving-8-people-dead-and-7-others-missing-south-korea/' }] as Source[],
    },
    {
      value: '3',
      label: tx('lives lost when water trapped a family inside their semi-basement home'),
      sources: [
        { label: 'NPR (9 Aug 2022)', href: 'https://www.npr.org/2022/08/09/1116455746/historic-rainfall-turns-seouls-roads-into-rivers-and-leaves-8-dead' },
        { label: 'The Kyunghyang Shinmun (10 Aug 2022)', href: 'https://www.khan.co.kr/en/article/202208101342347' },
      ] as Source[],
    },
  ],
  text: tx('The water rose faster than the family could escape, and no one outside could see what was happening inside.'),
  /** covers `text` only */
  textNote: tx('Paraphrased from news reports.'),
  /** the team's own sentence (no news source): printed after the note, as its own paragraph */
  why: tx('Muddy water hides debris, open manholes and live electricity, and no one can tell what, or who, is under it.'),
  floodsLabel: tx('Three floods where rescuers could not see or reach people'),
  floods: [
    {
      date: tx('8 August 2022'),
      place: tx('Seoul, semi-basement home'),
      what: tx('Record rain flooded a semi-basement home. A family of three could not get out, and died.'),
      sources: [
        { label: 'NPR', href: 'https://www.npr.org/2022/08/09/1116455746/historic-rainfall-turns-seouls-roads-into-rivers-and-leaves-8-dead' },
        { label: 'Kyunghyang Shinmun', href: 'https://www.khan.co.kr/en/article/202208101342347' },
      ] as Source[],
    },
    {
      date: tx('6 September 2022'),
      place: tx('Pohang, apartment underground car park'),
      what: tx('Residents went down to move their cars as a typhoon flooded the city, and were trapped. Seven people died; two were rescued alive.'),
      sources: [{ label: 'Al Jazeera', href: 'https://www.aljazeera.com/news/2022/9/7/death-toll-rises-to-10-after-typhoon-hinnamnor-hits-south-korea' }] as Source[],
    },
    {
      date: tx('15 July 2023'),
      place: tx('Cheongju, Osong road underpass'),
      what: tx('A river bank gave way and the underpass filled in as little as two or three minutes, trapping vehicles including a bus. Fourteen people died.'),
      sources: [
        { label: 'Al Jazeera', href: 'https://www.aljazeera.com/news/2023/7/16/many-dead-in-s-korea-as-flash-floods-trap-15-vehicles-in-tunnel' },
        { label: 'The Korea Times', href: 'https://www.koreatimes.co.kr/southkorea/society/20230717/49-dead-or-missing-in-downpours-after-4-more-bodies-recovered-from-underground-road' },
        { label: 'Asia Economy', href: 'https://www.asiae.co.kr/en/article/2024071515472983456' },
      ] as Source[],
    },
  ] as { date: Text; place: Text; what: Text; sources: Source[] }[],
  /** an honest limit, moved here from the old FAQ */
  limit: tx('Delphylax is built for flooded streets. It would not have fitted every one of these spaces, but the problem it works on is the same one.'),
} as const
