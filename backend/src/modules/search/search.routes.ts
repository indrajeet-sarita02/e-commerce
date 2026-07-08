import { Router } from 'express';
import { searchController } from './search.controller';

const router = Router();

router.get('/', searchController.search.bind(searchController));
router.get('/suggestions', searchController.suggestions.bind(searchController));

export default router;
