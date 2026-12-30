const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  listAccounts,
  createAccount,
  updateAccount,
  toggleAccountStatus,
  issueResetToken,
  exportAccountsCsv,
  importAccountsCsv,
  deleteAccount,
} = require('../controllers/accountAdminController');

router.use(protect, authorize('admin'));

router.get('/export', exportAccountsCsv);
router.post('/import', importAccountsCsv);

router.route('/').get(listAccounts).post(createAccount);
router.route('/:id').put(updateAccount).delete(deleteAccount);
router.patch('/:id/status', toggleAccountStatus);
router.post('/:id/reset-token', issueResetToken);

module.exports = router;
