import { Router } from 'express';
import { createIssue, getIssues, getIssue, updateIssue, deleteIssue } from '../controllers/issue.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { createIssueSchema, updateIssueSchema } from '../validations/issue.validation';

const router = Router();

router.post('/', authenticate, authorize('contributor', 'maintainer'), validate(createIssueSchema), createIssue);
router.get('/', getIssues);
router.get('/:id', getIssue);
router.patch('/:id', authenticate, validate(updateIssueSchema), updateIssue);
router.delete('/:id', authenticate, authorize('maintainer'), deleteIssue);

export const issueRoutes = router;
