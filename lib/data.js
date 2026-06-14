import pipeline from '@/data/pipeline.json';

export function getPipeline() {
  return pipeline.deals || [];
}

export function getMeta() {
  return pipeline.fund || { name: 'Investment Pipeline', tagline: '', owner: '' };
}
