// Demonstration reports. They were written in advance from the linked sources;
// the app did not research them. Evidence descriptions are summaries in our own words.
import type { NewInvestigation } from '../models/types';

const demoLimitation = 'This is a demonstration prepared in advance, not a live investigation.';

export const sampleInvestigations: NewInvestigation[] = [
  {
    claim: 'Taking vitamin C every day stops you from catching colds.',
    assessment: 'contradicted',
    explanation:
      'For the general population, a large review found that regular vitamin C did not meaningfully lower the chance of catching a cold. It did shorten colds slightly, and a small group under heavy physical stress caught fewer.',
    uncertainties: ['The benefit for athletes and soldiers comes from only five trials with 598 people.'],
    limitations: [demoLimitation, 'Based on one review, published in 2013.'],
    isSample: true,
    evidence: [
      {
        title: 'No meaningful drop in colds for the general population',
        source: 'Cochrane Database of Systematic Reviews (Hemilä & Chalker, 2013)',
        description:
          'Community trials with 10,708 people: the risk of catching a cold was about the same with vitamin C (risk ratio 0.97).',
        stance: 'opposing',
        url: 'https://pubmed.ncbi.nlm.nih.gov/23440782/',
      },
      {
        title: 'Fewer colds under heavy physical stress',
        source: 'Cochrane Database of Systematic Reviews (Hemilä & Chalker, 2013)',
        description:
          'In marathon runners, skiers and soldiers in subarctic exercises, regular vitamin C roughly halved the risk.',
        stance: 'supporting',
        url: 'https://pubmed.ncbi.nlm.nih.gov/23440782/',
      },
      {
        title: 'Colds were somewhat shorter',
        source: 'Cochrane Database of Systematic Reviews (Hemilä & Chalker, 2013)',
        description: 'Regular use shortened colds by about 8% in adults and 14% in children. This is not prevention.',
        stance: 'neutral',
        url: 'https://pubmed.ncbi.nlm.nih.gov/23440782/',
      },
    ],
  },
  {
    claim: 'Cracking your knuckles causes arthritis.',
    assessment: 'contradicted',
    explanation:
      'Two studies of older adults found no more hand arthritis among knuckle crackers than among others. One of them did report other hand problems.',
    uncertainties: [
      'Both studies relied on people describing their own habits.',
      'They observed people rather than running a controlled experiment.',
    ],
    limitations: [demoLimitation, 'Only two studies are included.'],
    isSample: true,
    evidence: [
      {
        title: 'No link with hand osteoarthritis',
        source: 'Journal of the American Board of Family Medicine (deWeber et al., 2011)',
        description:
          'Among 215 people aged 50 to 89 with hand X-rays, osteoarthritis was similarly common in crackers and non-crackers.',
        stance: 'opposing',
        url: 'https://pubmed.ncbi.nlm.nih.gov/21383216/',
      },
      {
        title: 'No extra arthritis among 300 patients',
        source: 'Annals of the Rheumatic Diseases (Castellanos & Axelrod, 1990)',
        description: 'Habitual knuckle crackers aged 45 and over did not have more hand arthritis.',
        stance: 'opposing',
        url: 'https://pubmed.ncbi.nlm.nih.gov/2344210/',
      },
      {
        title: 'Swelling and weaker grip reported',
        source: 'Annals of the Rheumatic Diseases (Castellanos & Axelrod, 1990)',
        description:
          'The same study found more hand swelling and lower grip strength in crackers. These are not arthritis.',
        stance: 'neutral',
        url: 'https://pubmed.ncbi.nlm.nih.gov/2344210/',
      },
    ],
  },
  {
    claim: 'People only use 10 percent of their brains.',
    assessment: 'contradicted',
    explanation:
      'Neuroscientists quoted by both sources say virtually the whole brain is used. Not every region is busy at the same instant, which is a different thing.',
    uncertainties: ['Much about how the brain works is still unknown.'],
    limitations: [demoLimitation, 'These are expert explanations in articles, not original experiments.'],
    isSample: true,
    evidence: [
      {
        title: 'The whole brain is in use',
        source: 'MIT McGovern Institute',
        description:
          'Researchers explain that the entire brain is used every day, stays active during sleep and consumes about 20% of the body’s energy.',
        stance: 'opposing',
        url: 'https://mcgovern.mit.edu/2024/01/26/do-we-use-only-10-percent-of-our-brain/',
      },
      {
        title: 'Imaging shows activity across the brain',
        source: 'Scientific American',
        description: 'Neurologists say brain imaging shows most regions are active over the course of a day.',
        stance: 'opposing',
        url: 'https://www.scientificamerican.com/article/do-people-only-use-10-percent-of-their-brains/',
      },
    ],
  },
];
