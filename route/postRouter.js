const express = require('express');
const mongoose = require('mongoose');
const Post = require('../model/post');
const User = require('../model/user');
const logger = require('../dbconfig/WINSTON');

const router = express.Router();

router.post('/add_post', async (req, res, next) => {
  try {
    const value = req.body;

    if (!value.userId || !value.postName) {
      logger.warn(`POST /add_post - Missing userId or postName`);
      return res.status(400).json({ success: false, message: "userId and postName are required" });
    }

    const userExists = await User.findById(value.userId);
    if (!userExists) {
      logger.warn(`POST /add_post - User not found: ${value.userId}`);
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const post = new Post({
      userId: new mongoose.Types.ObjectId(value.userId),
      postName: value.postName,
      description: value.description || "",
      uploadTime: value.uploadTime || Date.now(),
      tags: value.tags || [],
      imageUrl: value.imageUrl || ""
    });

    await post.save();

    logger.info(`POST /add_post - Post created by user ${value.userId}: ${value.postName}`);
    res.status(201).json({ success: true, post });
  } catch (err) {
    logger.error(`POST /add_post - error: ${err.message}`);
    next(err);
  }
});

router.get('/fatch_posts', async (req, res, next) => {
  try {
    const searchText = req.query.searchText;
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    const tags = req.query.tags ? req.query.tags.split(",") : [];
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const filter = {};

    if (searchText) {
      const regex = new RegExp(searchText, 'i');
      filter.$or = [{ postName: regex }, { description: regex }];
    }

    if (startDate || endDate) {
      filter.uploadTime = {};
      if (startDate) filter.uploadTime.$gte = new Date(startDate);
      if (endDate) filter.uploadTime.$lte = new Date(endDate);
    }

    if (tags.length > 0) {
      filter.tags = { $in: tags };
    }

    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find(filter).sort({ uploadTime: -1 }).skip(skip).limit(limit),
      Post.countDocuments(filter)
    ]);

    logger.info(`GET /fatch_posts - Fetched ${posts.length} posts (page ${page})`);
    res.status(200).json({
      success: true,
      meta: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: posts
    });

  } catch (err) {
    logger.error(`GET /fatch_posts - error: ${err.message}`);
    next(err);
  }
});

module.exports = router;
