import pipeline from '@/data/pipeline.json';

export function getPipeline() {
  return pipeline.deals || [];
}

export function getMeta() {
  return {
    fundName: pipeline.fundName || 'Investment Pipeline',
    tagline: pipeline.tagline || '',
    updated: pipeline.updated || '',
  };
}
