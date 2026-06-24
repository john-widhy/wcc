const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'secretkey';

// Middleware untuk verify JWT
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Extract hashtags dari content
const extractHashtags = (text) => {
  const regex = /#\w+/g;
  const matches = text.match(regex);
  return matches ? matches.map(tag => tag.toLowerCase()) : [];
};

// Extract mentions (@username) dari content
const extractMentions = async (text) => {
  const regex = /@\w+/g;
  const matches = text.match(regex);
  if (!matches) return [];
  
  // Convert @username to User IDs dan names
  const mentions = await Promise.all(
    matches.map(async (mention) => {
      const username = mention.substring(1); // Remove @
      const user = await User.findByUsername(username);
      return user ? { id: user._id, name: user.username } : null;
    })
  );
  
  return mentions.filter(m => m !== null);
};

// Get all messages (dengan pagination dan filter hashtag)
router.get('/messages', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const hashtag = req.query.hashtag ? req.query.hashtag.toLowerCase() : null;
    const limit = parseInt(req.query.limit) || 100;
    const skip = (page - 1) * limit;

    const filter = { replyTo: null };
    if (hashtag) {
      filter.hashtags = hashtag;
    }

    const messages = await Message.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username')
      .populate('tags', 'username')
      .populate('likes', '_id')
      .populate({
        path: 'replies',
        populate: [
          { path: 'author', select: 'username' },
          { path: 'tags', select: 'username' },
          { path: 'likes', select: '_id' }
        ]
      });

    const total = await Message.countDocuments(filter);

    // Reverse array so newest messages appear at bottom
    messages.reverse();

    res.json({
      messages,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    console.error('❌ Get messages error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get single message dengan replies
router.get('/messages/:id', async (req, res) => {
  try {
    const message = await Message.findById(req.params.id)
      .populate('author', 'username')
      .populate('tags', 'username')
      .populate('likes', '_id')
      .populate({
        path: 'replies',
        populate: [
          { path: 'author', select: 'username' },
          { path: 'tags', select: 'username' },
          { path: 'likes', select: '_id' }
        ]
      });

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Post new message
router.post('/messages', verifyToken, async (req, res) => {
  try {
    const { content, image, replyTo } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Content is required' });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Extract hashtags dan mentions dari content
    const hashtags = extractHashtags(content);
    const mentions = await extractMentions(content);

    const message = new Message({
      author: req.userId,
      authorName: user.username,
      content,
      image: image || null,
      tags: mentions.map(m => m.id),
      taggedNames: mentions.map(m => m.name),
      hashtags: hashtags,
      replyTo: replyTo || null
    });

    await message.save();

    // Jika ini adalah reply, tambahkan ke array replies message utama
    if (replyTo) {
      await Message.findByIdAndUpdate(replyTo, {
        $push: { replies: message._id }
      });
    }

    const populatedMessage = await message.populate('author', 'username');

    console.log('✅ Message posted:', message._id);
    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error('❌ Post message error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Like message
router.post('/messages/:id/like', verifyToken, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    const userIndex = message.likes.indexOf(req.userId);
    if (userIndex > -1) {
      // Unlike
      message.likes.splice(userIndex, 1);
    } else {
      // Like
      message.likes.push(req.userId);
    }

    message.likeCount = message.likes.length;
    await message.save();

    res.json({ likeCount: message.likeCount, liked: userIndex === -1 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete message
router.delete('/messages/:id', verifyToken, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Hanya author atau admin bisa hapus
    if (message.author.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this message' });
    }

    // Hapus message
    await Message.findByIdAndDelete(req.params.id);

    // Jika ada reply-to, hapus dari replies array
    if (message.replyTo) {
      await Message.findByIdAndUpdate(message.replyTo, {
        $pull: { replies: req.params.id }
      });
    }

    console.log('✅ Message deleted:', req.params.id);
    res.json({ message: 'Message deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Search users untuk tag autocomplete
router.get('/users/search/:query', async (req, res) => {
  try {
    const query = req.params.query;
    const users = await User.find({
      username: { $regex: query, $options: 'i' }
    })
      .select('_id username')
      .limit(10);

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get trending hashtags
router.get('/hashtags/trending', async (req, res) => {
  try {
    const hashtags = await Message.aggregate([
      { $match: { hashtags: { $exists: true, $ne: [] } } },
      { $unwind: '$hashtags' },
      { $group: { _id: '$hashtags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json(hashtags);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
