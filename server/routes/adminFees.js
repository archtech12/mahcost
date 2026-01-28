const express = require('express');
const { protect, restrictTo } = require('../middleware/auth');
const Fee = require('../models/Fee');
const Program = require('../models/Program');
const router = express.Router();

// All routes protected and only for admins
router.use(protect);
router.use(restrictTo('admin'));

// Get all fees
router.get('/', async (req, res) => {
  try {
    const { type, program, isActive } = req.query;
    const query = {};
    
    if (type) query.type = type;
    if (program) query.program = program;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    const fees = await Fee.find(query)
                         .populate('program', 'name code')
                         .sort({ type: 1, name: 1 });
    
    res.json({
      status: 'success',
      data: {
        fees
      }
    });
  } catch (error) {
    console.error('Get fees error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching fees'
    });
  }
});

// Get single fee
router.get('/:id', async (req, res) => {
  try {
    const fee = await Fee.findById(req.params.id)
                        .populate('program', 'name code');
    
    if (!fee) {
      return res.status(404).json({
        status: 'error',
        message: 'Fee not found'
      });
    }
    
    res.json({
      status: 'success',
      data: {
        fee
      }
    });
  } catch (error) {
    console.error('Get fee error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching fee'
    });
  }
});

// Create new fee
router.post('/', async (req, res) => {
  try {
    const { name, type, amount, description, program, level, isActive } = req.body;
    
    // Validate required fields
    if (!name || !type || !amount) {
      return res.status(400).json({
        status: 'error',
        message: 'Name, type, and amount are required'
      });
    }
    
    // Validate amount
    if (amount < 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Amount must be a positive number'
      });
    }
    
    const feeData = {
      name,
      type,
      amount: parseFloat(amount),
      description,
      level,
      isActive: isActive !== false // Default to true if not specified
    };
    
    // Add program if provided
    if (program) {
      // Verify program exists
      const programExists = await Program.findById(program);
      if (!programExists) {
        return res.status(400).json({
          status: 'error',
          message: 'Program not found'
        });
      }
      feeData.program = program;
    }
    
    const fee = new Fee(feeData);
    await fee.save();
    
    // Populate program for response
    await fee.populate('program', 'name code');
    
    res.status(201).json({
      status: 'success',
      message: 'Fee created successfully',
      data: {
        fee
      }
    });
  } catch (error) {
    console.error('Create fee error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error creating fee'
    });
  }
});

// Update fee
router.put('/:id', async (req, res) => {
  try {
    const { name, type, amount, description, program, level, isActive } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (type) updateData.type = type;
    if (amount !== undefined) {
      if (amount < 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Amount must be a positive number'
        });
      }
      updateData.amount = parseFloat(amount);
    }
    if (description !== undefined) updateData.description = description;
    if (level) updateData.level = level;
    if (isActive !== undefined) updateData.isActive = isActive;
    
    // Handle program update
    if (program !== undefined) {
      if (program) {
        // Verify program exists
        const programExists = await Program.findById(program);
        if (!programExists) {
          return res.status(400).json({
            status: 'error',
            message: 'Program not found'
          });
        }
        updateData.program = program;
      } else {
        // Remove program association
        updateData.program = null;
      }
    }
    
    const fee = await Fee.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('program', 'name code');
    
    if (!fee) {
      return res.status(404).json({
        status: 'error',
        message: 'Fee not found'
      });
    }
    
    res.json({
      status: 'success',
      message: 'Fee updated successfully',
      data: {
        fee
      }
    });
  } catch (error) {
    console.error('Update fee error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error updating fee'
    });
  }
});

// Delete fee (soft delete by setting isActive to false)
router.delete('/:id', async (req, res) => {
  try {
    const fee = await Fee.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    
    if (!fee) {
      return res.status(404).json({
        status: 'error',
        message: 'Fee not found'
      });
    }
    
    res.json({
      status: 'success',
      message: 'Fee deactivated successfully'
    });
  } catch (error) {
    console.error('Delete fee error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting fee'
    });
  }
});

module.exports = router;