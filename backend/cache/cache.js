import NodeCache from 'node-cache';

const stdTTL = Number(process.env.CACHE_TTL_SECONDS) || 300;
const cache = new NodeCache({ stdTTL, checkperiod: 60 });

export default cache;
