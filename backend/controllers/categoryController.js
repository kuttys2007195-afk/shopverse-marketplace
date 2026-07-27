const { Category } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getCategories = async (req, res) => {
    try {
        const { search } = req.query;
        let whereCondition = {};

        if (search) {
            whereCondition.categoryName = {
                [Op.like]: `%${search}%`
            };
        }

        const categories = await Category.findAll({
            where: whereCondition,
            order: [['categoryName', 'ASC']]
        });

        res.status(200).json({
            success: true,
            count: categories.length,
            data: categories
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve categories',
            error: error.message
        });
    }
};

// @desc    Get single category by ID
// @route   GET /api/categories/:id
// @access  Public
exports.getCategoryById = async (req, res) => {
    try {
        const category = await Category.findByPk(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: `Category not found with id ${req.params.id}`
            });
        }

        res.status(200).json({
            success: true,
            data: category
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching category',
            error: error.message
        });
    }
};

// @desc    Create new category
// @route   POST /api/categories
// @access  Admin / Public
exports.createCategory = async (req, res) => {
    try {
        const { categoryName, categoryImage, productCount } = req.body;

        if (!categoryName || categoryName.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Category name is required'
            });
        }

        const existingCategory = await Category.findOne({
            where: { categoryName: categoryName.trim() }
        });

        if (existingCategory) {
            return res.status(400).json({
                success: false,
                message: 'Category with this name already exists'
            });
        }

        const category = await Category.create({
            categoryName: categoryName.trim(),
            categoryImage: categoryImage || undefined,
            productCount: productCount !== undefined ? parseInt(productCount, 10) : 0
        });

        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            data: category
        });
    } catch (error) {
        if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
            const messages = error.errors.map(e => e.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error while creating category',
            error: error.message
        });
    }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Admin / Public
exports.updateCategory = async (req, res) => {
    try {
        const { categoryName, categoryImage, productCount } = req.body;
        const category = await Category.findByPk(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: `Category not found with id ${req.params.id}`
            });
        }

        if (categoryName && categoryName.trim() !== '') {
            const existingCategory = await Category.findOne({
                where: {
                    categoryName: categoryName.trim(),
                    id: { [Op.ne]: req.params.id }
                }
            });

            if (existingCategory) {
                return res.status(400).json({
                    success: false,
                    message: 'Another category with this name already exists'
                });
            }
            category.categoryName = categoryName.trim();
        }

        if (categoryImage !== undefined) {
            category.categoryImage = categoryImage;
        }

        if (productCount !== undefined) {
            category.productCount = parseInt(productCount, 10);
        }

        await category.save();

        res.status(200).json({
            success: true,
            message: 'Category updated successfully',
            data: category
        });
    } catch (error) {
        if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
            const messages = error.errors.map(e => e.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error updating category',
            error: error.message
        });
    }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Admin / Public
exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findByPk(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: `Category not found with id ${req.params.id}`
            });
        }

        await category.destroy();

        res.status(200).json({
            success: true,
            message: 'Category deleted successfully',
            data: { id: req.params.id }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error deleting category',
            error: error.message
        });
    }
};
