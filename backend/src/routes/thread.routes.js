
const express = require('express');
const router = express.Router();
const threadController = require('../controllers/thread.controller');
const upload = require('../middleware/upload');

router.get('/', threadController.getAllThreads);
router.post('/', upload.single('image'), threadController.createThread);
router.patch('/:id/status', threadController.updateThreadStatus);
router.patch('/:id/pin', threadController.updateThreadPin);
router.post('/:id/comments', upload.single('image'), threadController.addComment);

module.exports = router;
