const express = require('express');
const Subject = require('../models/Subject');
const Program = require('../models/Program');
const { protect, restrictTo } = require('../middleware/auth');
const router = express.Router();

// Get all subjects
router.get('/', async (req, res) => {
  try {
    const { program, level, semester, isActive } = req.query;
    const query = {};
    
    if (program) query.program = program;
    if (level) query.level = level;
    if (semester) query.semester = semester;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    const subjects = await Subject.find(query)
      .populate('program', 'name code')
      .populate('prerequisites', 'name code')
      .sort({ program: 1, level: 1, semester: 1, code: 1 });
    
    res.json({
      status: 'success',
      data: {
        subjects
      }
    });
  } catch (error) {
    console.error('Get subjects error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching subjects'
    });
  }
});

// Get single subject
router.get('/:id', async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id)
      .populate('program', 'name code')
      .populate('prerequisites', 'name code');
    
    if (!subject) {
      return res.status(404).json({
        status: 'error',
        message: 'Subject not found'
      });
    }
    
    res.json({
      status: 'success',
      data: {
        subject
      }
    });
  } catch (error) {
    console.error('Get subject error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching subject'
    });
  }
});

// Create new subject (admin only)
router.post('/', protect, restrictTo('admin'), async (req, res) => {
  try {
    const { name, code, description, program, level, semester, credits, prerequisites, isActive } = req.body;
    
    // Validate required fields
    if (!name || !code || !program || !level || !semester) {
      return res.status(400).json({
        status: 'error',
        message: 'Name, code, program, level, and semester are required'
      });
    }
    
    // Validate program exists
    const programExists = await Program.findById(program);
    if (!programExists) {
      return res.status(400).json({
        status: 'error',
        message: 'Program not found'
      });
    }
    
    // Validate prerequisites if provided
    if (prerequisites && prerequisites.length > 0) {
      const validPrerequisites = await Subject.find({
        _id: { $in: prerequisites },
        program: program
      });
      
      if (validPrerequisites.length !== prerequisites.length) {
        return res.status(400).json({
          status: 'error',
          message: 'Some prerequisites are invalid or do not belong to the same program'
        });
      }
    }
    
    const subjectData = {
      name,
      code,
      description,
      program,
      level,
      semester,
      credits: credits || 3,
      prerequisites: prerequisites || [],
      isActive: isActive !== false // Default to true if not specified
    };
    
    const subject = new Subject(subjectData);
    await subject.save();
    
    // Populate for response
    await subject.populate('program', 'name code');
    await subject.populate('prerequisites', 'name code');
    
    res.status(201).json({
      status: 'success',
      message: 'Subject created successfully',
      data: {
        subject
      }
    });
  } catch (error) {
    console.error('Create subject error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error creating subject'
    });
  }
});

// Update subject (admin only)
router.put('/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    const { name, code, description, program, level, semester, credits, prerequisites, isActive } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (code) updateData.code = code;
    if (description !== undefined) updateData.description = description;
    if (program) updateData.program = program;
    if (level) updateData.level = level;
    if (semester) updateData.semester = semester;
    if (credits !== undefined) updateData.credits = credits;
    if (isActive !== undefined) updateData.isActive = isActive;
    
    // Handle prerequisites update
    if (prerequisites !== undefined) {
      // Validate prerequisites if provided
      if (prerequisites && prerequisites.length > 0) {
        const validPrerequisites = await Subject.find({
          _id: { $in: prerequisites }
        });
        
        if (validPrerequisites.length !== prerequisites.length) {
          return res.status(400).json({
            status: 'error',
            message: 'Some prerequisites are invalid'
          });
        }
        
        updateData.prerequisites = prerequisites;
      } else {
        updateData.prerequisites = [];
      }
    }
    
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('program', 'name code')
     .populate('prerequisites', 'name code');
    
    if (!subject) {
      return res.status(404).json({
        status: 'error',
        message: 'Subject not found'
      });
    }
    
    res.json({
      status: 'success',
      message: 'Subject updated successfully',
      data: {
        subject
      }
    });
  } catch (error) {
    console.error('Update subject error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error updating subject'
    });
  }
});

// Delete subject (admin only)
router.delete('/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);
    
    if (!subject) {
      return res.status(404).json({
        status: 'error',
        message: 'Subject not found'
      });
    }
    
    res.json({
      status: 'success',
      message: 'Subject deleted successfully'
    });
  } catch (error) {
    console.error('Delete subject error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting subject'
    });
  }
});

module.exports = router;