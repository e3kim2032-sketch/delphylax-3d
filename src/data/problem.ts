import { tx } from './text'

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
  /** stats[0] is the record rain of the film's opening; the other two are the problem chapter */
  stats: [
    {
      value: '115',
      label: tx('years: the heaviest daily rain since Seoul began keeping weather records (August 2022)'),
      sources: [{ label: 'The Watchers (9 Aug 2022)', href: 'https://watchers.news/2022/08/09/heaviest-rainfall-in-115-years-hits-seoul-leaving-8-people-dead-and-7-others-missing-south-korea/' }] as Source[],
    },
    {
      value: '3',
      label: tx('Seoul, August 2022: a family of three could not get out of their semi-basement home.'),
      sources: [
        { label: 'NPR (9 Aug 2022)', href: 'https://www.npr.org/2022/08/09/1116455746/historic-rainfall-turns-seouls-roads-into-rivers-and-leaves-8-dead' },
        { label: 'The Kyunghyang Shinmun (10 Aug 2022)', href: 'https://www.khan.co.kr/en/article/202208101342347' },
      ] as Source[],
    },
    {
      value: '14',
      label: tx('Osong, July 2023: a road underpass filled in minutes. Fourteen people died.'),
      sources: [
        { label: 'Al Jazeera', href: 'https://www.aljazeera.com/news/2023/7/16/many-dead-in-s-korea-as-flash-floods-trap-15-vehicles-in-tunnel' },
        { label: 'The Korea Times', href: 'https://www.koreatimes.co.kr/southkorea/society/20230717/49-dead-or-missing-in-downpours-after-4-more-bodies-recovered-from-underground-road' },
        { label: 'Asia Economy', href: 'https://www.asiae.co.kr/en/article/2024071515472983456' },
      ] as Source[],
    },
  ],
  why: tx('Muddy, dark water hides debris, open manholes and live electricity. Rescuers cannot see who is under it.'),
  limit: tx('Delphylax is built for slow street floods, not fast rivers.'),
} as const
