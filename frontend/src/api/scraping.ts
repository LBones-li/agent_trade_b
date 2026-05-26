import { skillApi } from './skill'
import type { ScrapingParams } from '../types/scraping'

export const scrapingApi = {
  execute: (params: ScrapingParams) =>
    skillApi.execute('social_scraper', { input_data: params }),
}
