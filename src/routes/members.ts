import express from 'express';
import {
  createMember,
  deleteMember,
  getMemberById,
  getMembers,
  updateMember,
} from '../controllers/members';

const router = express.Router();

router.post('/', createMember);
router.get('/', getMembers);
router.get('/:memberId', getMemberById);
router.patch('/:memberId', updateMember);
router.delete('/:memberId', deleteMember);

export default router;
