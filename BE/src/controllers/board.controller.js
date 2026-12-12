const boardModel = require('../models/board.model')
const orgMemberModel = require('../models/orgMember.model');
const mongoose = require('mongoose');

async function createBoard(req, res){
    try {
        const {name, description} = req.body;
        const {orgId} = req.params;
        if (!mongoose.isValidObjectId(orgId)) return res.status(404).json({message: 'Organisation not found'});
        const cleanName = typeof name === 'string' ? name.trim() : '';
        const cleanDescription = typeof description === 'string' ? description.trim() : '';
        if (!cleanName || cleanName.length > 120) return res.status(400).json({message: 'Board name is required (120 characters max)'});
        if (cleanDescription.length > 1000) return res.status(400).json({message: 'Description must be 1000 characters or fewer'});

        // Step 3: Check if user is a member of the org
        const membership = await orgMemberModel.findOne({
            orgId: orgId,
            userId: req.user.id
        })

        if(!membership){
            return res.status(403).json({message: "user is not a member of this organisation"})
        }

        // Step 4: Create the board
        const board = await boardModel.create({
            name: cleanName,
            description: cleanDescription,
            orgId,
            createdBy: req.user.id
        })

        res.status(201).json({message: "board created successfully", board})
    } catch(error) {
        console.error('Error creating board:', error.message);
        res.status(500).json({message: "error creating board", error: error.message})
    }
}

async function listBoards(req, res){
    try {
        // Step 1: Verify token
        // Step 2: Get org ID from params
        const {orgId} = req.params;
        if (!mongoose.isValidObjectId(orgId)) return res.status(404).json({message: 'Organisation not found'});

        // Step 3: Check if user is a member of the org
        const membership = await orgMemberModel.findOne({orgId, userId: req.user.id})
        // orgId and userId is required to check if user exist in orgMember model
        if(!membership){
            return res.status(403).json({message: "not a member of this organisation"})
        }

        // Step 4: Get all boards in the org
        const boards = await boardModel.find({orgId}).lean()

        res.status(200).json({boards, message: "boards fetched successfully"})
    } catch(error) {
        console.error('Error listing boards:', error.message);
        res.status(500).json({message: "error fetching boards", error: error.message})
    }
}

async function deleteBoard(req, res){
    try {
        // Verify token
        // Step 2: Get board ID from params
        const { boardId } = req.params;
        if (!mongoose.isValidObjectId(boardId)) return res.status(404).json({message: 'Board not found'});

        //  Find the board
        const board = await boardModel.findById(boardId);
        if(!board){
            return res.status(404).json({message: "board not found"})
        }

        // Check if user is an admin of the org
        const membership = await orgMemberModel.findOne({orgId: board.orgId, userId: req.user.id})
        if(!membership || membership.role !== 'admin'){
            return res.status(403).json({message: "admin access is required to delete boards"})
        }

        // Delete the board
        const deletedBoard = await boardModel.findByIdAndDelete(boardId)
        if(!deletedBoard){
            return res.status(500).json({message: 'error in deleting board, try again later'})
        }

        res.status(200).json({message: 'board deleted successfully'})
    } catch(error) {
        console.error('Error deleting board:', error.message);
        res.status(500).json({message: "error deleting board", error: error.message})
    }
}

module.exports = {createBoard, listBoards, deleteBoard}
