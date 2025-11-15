
const Thread = require('../models/thread.model');

exports.getAllThreads = async (req, res) => {
  try {
    const threads = await Thread.find().sort({ createdAt: -1 });
    res.json(threads);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createThread = async (req, res) => {
  try {
    const { content, author, email } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const newThread = new Thread({
      content,
      imageUrl,
      author,
      email
    });

    const savedThread = await newThread.save();
    res.status(201).json(savedThread);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateThreadStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const thread = await Thread.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!thread) {
      return res.status(404).json({ message: 'Thread not found' });
    }

    res.json(thread);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateThreadPin = async (req, res) => {
  try {
    const { id } = req.params;
    const { pinned } = req.body;

    const thread = await Thread.findByIdAndUpdate(
      id,
      { pinned },
      { new: true }
    );

    if (!thread) {
      return res.status(404).json({ message: 'Thread not found' });
    }

    res.json(thread);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, author, email, parentId } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const thread = await Thread.findById(id);
    if (!thread) {
      return res.status(404).json({ message: 'Thread not found' });
    }

    const newComment = {
      content,
      author,
      email,
      imageUrl,
      parentId,
      createdAt: new Date()
    };

    thread.comments.push(newComment);
    const updatedThread = await thread.save();
    
    res.status(201).json(newComment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
