import { Router } from 'express';
import healthCheck from './health-check.js';
import dbdSearch from './dbd-search.js';

const router = Router();

export default () => {
    router.get('/health', healthCheck);
    router.get('/dbd/search', dbdSearch);

    return router;
};
