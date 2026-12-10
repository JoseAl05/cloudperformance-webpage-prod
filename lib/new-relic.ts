export const isNewRelicEnabled = () =>
  process.env.NODE_ENV === 'production' && process.env.NEW_RELIC_ENABLED === 'true';
