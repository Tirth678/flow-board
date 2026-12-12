const boardModel = require('../models/board.model');
const orgMemberModel = require('../models/orgMember.model');
const cardModel = require('../models/card.model');
const mongoose = require('mongoose');
const allowedStatuses = new Set(['up_next', 'in_progress', 'done']);

async function createCard(req, res){
    try {
        const {title, description} = req.body;
        const {boardId} = req.params
        const cleanTitle = typeof title === 'string' ? title.trim() : '';
        const cleanDescription = typeof description === 'string' ? description.trim() : '';
        if (!cleanTitle || cleanTitle.length > 180) return res.status(400).json({message: 'Card title is required (180 characters max)'});
        if (cleanDescription.length > 2000) return res.status(400).json({message: 'Description must be 2000 characters or fewer'});
        if (!mongoose.isValidObjectId(boardId)) return res.status(404).json({message: 'Board not found'});

        const board = await boardModel.findById(boardId);
        if(!board){
            return res.status(404).json({message: "board not found"});
        }

        const membership = await orgMemberModel.findOne({
            orgId: board.orgId,
            userId: req.user.id
        });

        if(!membership){
            return res.status(403).json({message: 'not a member of this organisation'})
        }

        const card = await cardModel.create({
            title: cleanTitle,
            description: cleanDescription,
            boardId,
            createdBy: req.user.id
        })

        res.status(201).json({message: "card created successfully", card})
        
    } catch(error) {
        console.error('Error creating card:', error.message);
        res.status(500).json({message: "error creating card", error: error.message})
    }
}

async function getCards(req, res){
    try {
        const {boardId} = req.params;
        if (!mongoose.isValidObjectId(boardId)) return res.status(404).json({message: 'Board not found'});

        const board = await boardModel.findById(boardId);
        if(!board){
            return res.status(404).json({message: 'board not found'})
        }

        const membership = await orgMemberModel.findOne({
            orgId: board.orgId,
            userId: req.user.id
        });
        if(!membership){
            return res.status(403).json({message: "not a member of this organisation"})
        }

        const cards = await cardModel.find({boardId}).lean();
        res.status(200).json({cards, message: "cards fetched successfully"})
    } catch(error) {
        console.error('Error fetching cards:', error.message);
        res.status(500).json({message: "error fetching cards", error: error.message})
    }
}

async function updateCardStatus(req, res){
    try {
        const {cardId} = req.params
        const {status} = req.body
        if (!allowedStatuses.has(status)) return res.status(400).json({message: 'A valid card status is required'});
        if (!mongoose.isValidObjectId(cardId)) return res.status(404).json({message: 'Card not found'});

        const card = await cardModel.findById(cardId);
        if(!card){
            return res.status(404).json({message: "card not found"})
        }
        const board = await boardModel.findById(card.boardId).select('orgId');
        if (!board) return res.status(404).json({message: 'Board not found'});
        const membership = await orgMemberModel.findOne({orgId: board.orgId, userId: req.user.id});
        if (!membership) return res.status(403).json({message: 'You are not a member of this organisation'});

        card.status = status;
        const savedCard = await card.save();
        if(!savedCard){
            return res.status(500).json({message: "error in saving card, try again"})
        }

        res.status(200).json({message: "status updated successfully", card: savedCard})
    } catch(error) {
        console.error('Error updating card:', error.message);
        res.status(500).json({message: "error updating card", error: error.message})
    }
}

async function deleteCard(req, res){
    try {
        const {cardId} = req.params;
        if (!mongoose.isValidObjectId(cardId)) return res.status(404).json({message: 'Card not found'});

        const card = await cardModel.findById(cardId);
        if(!card){
            return res.status(404).json({message: "card not found"})
        }

        const board = await boardModel.findById(card.boardId);
        if (!board) return res.status(404).json({message: 'Board not found'});
        const membership = await orgMemberModel.findOne({
            orgId: board.orgId,
            userId: req.user.id
        });

        if(!membership || membership.role !== 'admin'){
            return res.status(403).json({message: 'admin access required to delete cards'})
        }

        await cardModel.findByIdAndDelete(cardId);
        res.status(200).json({message: "card deleted successfully"})
    } catch(error) {
        console.error('Error deleting card:', error.message);
        res.status(500).json({message: "error deleting card", error: error.message})
    }
}

module.exports = {createCard, getCards, updateCardStatus, deleteCard}
