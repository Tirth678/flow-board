const orgModel = require('../models/org.model');
const userModel = require('../models/user.model');
const orgMemberModel = require('../models/orgMember.model');
const boardModel = require('../models/board.model');
const cardModel = require('../models/card.model');
const mongoose = require('mongoose');

async function isOrgMember(orgId, userId) {
    if (!mongoose.isValidObjectId(orgId)) return false;
    return Boolean(await orgMemberModel.exists({ orgId, userId }));
}

async function isOrgAdmin(orgId, userId) {
    if (!mongoose.isValidObjectId(orgId)) return false;
    return Boolean(await orgMemberModel.exists({ orgId, userId, role: 'admin' }));
}

async function createOrg(req, res){
  try{
    const { orgName, description } = req.body;
    const cleanName = typeof orgName === 'string' ? orgName.trim() : '';
    const cleanDescription = typeof description === 'string' ? description.trim() : '';
    if (!cleanName || cleanName.length > 80) return res.status(400).json({message: 'Organisation name is required (80 characters max)' });
    if (cleanDescription.length > 500) return res.status(400).json({message: 'Description must be 500 characters or fewer'});

    // Repair an organization created by this user if its membership write failed previously.
    const existing = await orgModel.findOne({ orgName: cleanName, createdBy: req.user.id });
    if (existing) {
      await orgMemberModel.updateOne(
        { orgId: existing._id, userId: req.user.id },
        { $setOnInsert: { role: 'admin' } },
        { upsert: true }
      );
      return res.status(200).json({ message: 'Existing organization restored', org: {
        _id: existing._id, orgName: existing.orgName, description: existing.description
      }});
    }

    const org = await orgModel.create({
      orgName: cleanName,
      description: cleanDescription,
      createdBy: req.user.id
    });

    try {
      await orgMemberModel.create({ orgId: org._id, userId: req.user.id, role: 'admin' });
    } catch (membershipError) {
      // Do not leave an invisible organization that blocks a user's retry.
      await orgModel.deleteOne({ _id: org._id, createdBy: req.user.id }).catch(() => {});
      throw membershipError;
    }

    return res.status(201).json({message: 'Organization created', org: {
      _id: org._id,
      orgName: org.orgName,
      description: org.description
    }});
  } catch(error){
    if (error.code === 11000) return res.status(409).json({message: 'You already have an organization with this name'});
    console.error('Organization creation failed:', error.message);
    return res.status(500).json({message: 'Unable to create organization'});
  }
}

// fetch all orgs from db
async function getAllOrgs(req, res){
    try {
        // Restore memberships for organizations this user created before a prior partial failure.
        const ownedOrgs = await orgModel.find({ createdBy: req.user.id }).select('_id').lean();
        if (ownedOrgs.length) {
            await orgMemberModel.bulkWrite(ownedOrgs.map((org) => ({
                updateOne: {
                    filter: { orgId: org._id, userId: req.user.id },
                    update: { $setOnInsert: { role: 'admin' } },
                    upsert: true,
                },
            })));
        }
        const memberships = await orgMemberModel.find({userId: req.user.id}).select('orgId').lean();
        const orgIds = memberships.map((membership) => membership.orgId);
        const orgs = await orgModel.find({_id: {$in: orgIds}})
            .select('orgName description createdBy')
            .lean();

        res.status(200).json({orgs,
            message: "all organisations fetched successfully"
        });
    } catch (error) {
        res.status(500).json({message: "error fetching organisations", error: error.message});
    }
}

async function getDashboardSummary(req, res) {
    try {
        const orgIds = await orgMemberModel.distinct('orgId', { userId: req.user.id });
        if (!orgIds.length) {
            return res.status(200).json({ summary: { organizations: 0, members: 0, open: 0, done: 0 } });
        }

        const [memberIds, boards] = await Promise.all([
            orgMemberModel.distinct('userId', { orgId: { $in: orgIds } }),
            boardModel.find({ orgId: { $in: orgIds } }).select('_id').lean(),
        ]);
        const cardCounts = boards.length
            ? await cardModel.aggregate([
                { $match: { boardId: { $in: boards.map((board) => board._id) } } },
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ])
            : [];

        const done = cardCounts.find((group) => group._id === 'done')?.count || 0;
        const total = cardCounts.reduce((sum, group) => sum + group.count, 0);

        return res.status(200).json({ summary: {
            organizations: orgIds.length,
            members: memberIds.length,
            open: total - done,
            done,
        } });
    } catch (error) {
        console.error('Dashboard summary error:', error.message);
        return res.status(500).json({ message: 'error fetching dashboard summary' });
    }
}
async function getOneOrg(req, res){
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) return res.status(404).json({message: 'Organisation not found'});
        if (!await isOrgMember(id, req.user.id)) return res.status(403).json({message: 'You are not a member of this organisation'});
        const org = await orgModel.findById(id).lean();

        if(!org){
            return res.status(404).json({message: "organisation not found"})
        }

        res.status(200).json({org: org,
            message: "organisation found"
        })

    } catch(error) {
        res.status(500).json({message: "error fetching organisation", error: error.message})
    }
};
async function updateOrg(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Organisation not found' });
        if (!await isOrgAdmin(id, req.user.id)) return res.status(403).json({ message: 'Administrator access is required' });

        const { orgName, description } = req.body;
        const cleanName = typeof orgName === 'string' ? orgName.trim() : '';
        const cleanDescription = typeof description === 'string' ? description.trim() : '';
        if (!cleanName || cleanName.length > 80) return res.status(400).json({ message: 'Organisation name is required (80 characters max)' });
        if (cleanDescription.length > 500) return res.status(400).json({ message: 'Description must be 500 characters or fewer' });

        const org = await orgModel.findByIdAndUpdate(
            id,
            { $set: { orgName: cleanName, description: cleanDescription } },
            { new: true, runValidators: true }
        ).lean();
        if (!org) return res.status(404).json({ message: 'Organisation not found' });
        return res.status(200).json({ message: 'Organization updated', org });
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: 'You already have an organization with this name' });
        console.error('Organization update failed:', error.message);
        return res.status(500).json({ message: 'Unable to update organization' });
    }
}

async function deleteOrg(req, res) {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Organisation not found' });
    if (!await isOrgAdmin(id, req.user.id)) return res.status(403).json({ message: 'Administrator access is required' });

    const session = await mongoose.startSession();
    try {
        await session.withTransaction(async () => {
            const boards = await boardModel.find({ orgId: id }).select('_id').session(session).lean();
            const boardIds = boards.map((board) => board._id);
            if (boardIds.length) await cardModel.deleteMany({ boardId: { $in: boardIds } }, { session });
            await boardModel.deleteMany({ orgId: id }, { session });
            await orgMemberModel.deleteMany({ orgId: id }, { session });
            await orgModel.deleteOne({ _id: id }, { session });
        });
        return res.status(200).json({ message: 'Organization and its boards and cards were deleted' });
    } catch (error) {
        console.error('Organization deletion failed:', error.message);
        return res.status(500).json({ message: 'Unable to delete organization. No changes were saved.' });
    } finally {
        await session.endSession();
    }
}

async function inviteUser(req, res){
    try {
        const { orgId } = req.params;
        const { username } = req.body;
        if (!await isOrgAdmin(orgId, req.user.id)) return res.status(403).json({message: 'Administrator access is required'});
        const cleanUsername = typeof username === 'string' ? username.trim() : '';
        if (!cleanUsername || cleanUsername.length > 30) return res.status(400).json({message: 'A valid username is required'});

        // Step 3: Find the user by username
        const user = await userModel.findOne({username: cleanUsername});

        if(!user){
            return res.status(404).json({message: "User not found"})
        }

        // Step 4: Check if org exists
        const org = await orgModel.findById(orgId);
        if(!org){
            return res.status(404).json({message: "Organisation not found"})
        }

        // Step 5: Check if user is already a member
        const existingMember = await orgMemberModel.findOne({
            orgId: orgId,
            userId: user._id
        });

        if(existingMember){
            return res.status(400).json({message: "User is already a member of this organisation"})
        }

        // Step 6: Add user to org
        const orgMember = await orgMemberModel.create({
            orgId: orgId,
            userId: user._id,
            username: user.username,
            role: 'user'
        });

        res.status(201).json({
            message: "User added to organisation successfully",
            member: {
                orgId: orgMember.orgId,
                userId: orgMember.userId,
                role: orgMember.role
            }
        })
    } catch (error) {
        console.error('Error inviting user:', error.message);
        if (error.code === 11000) return res.status(409).json({message: 'User is already a member of this organisation'});
        res.status(500).json({message: 'Unable to add user to organisation'})
    }
};

async function listOrgUser(req, res){
    try {
        if (!await isOrgMember(req.params.id, req.user.id)) return res.status(403).json({message: 'You are not a member of this organisation'});
        const found = await orgMemberModel.find({orgId: req.params.id})
            .populate('userId', 'username email')
            .lean();

        res.status(200).json({members: found, message: "members fetched successfully"})
    } catch (error) {
        res.status(500).json({message: "error in listing users try again later"})
    }
};
async function deleteOrgUser(req, res){
    try {
        if (!await isOrgAdmin(req.params.id, req.user.id)) return res.status(403).json({message: 'Administrator access is required'});
        if (!mongoose.isValidObjectId(req.params.userId)) return res.status(404).json({message: 'Member not found'});
        const target = await orgMemberModel.findOne({orgId: req.params.id, userId: req.params.userId});
        if (!target) return res.status(404).json({message: 'Member not found'});
        if (target.role === 'admin') {
            const admins = await orgMemberModel.countDocuments({orgId: req.params.id, role: 'admin'});
            if (admins <= 1) return res.status(409).json({message: 'Promote another administrator before removing the last administrator'});
        }
        const deletedMember = await orgMemberModel.findOneAndDelete({orgId: req.params.id, userId: req.params.userId})
        
        if(!deletedMember){
            return res.status(404).json({message: "member not found"})
        }

        res.status(200).json({message: "user removed from organisation successfully"})
    } catch (error) {
        res.status(500).json({message: "error removing user from organisation"})
    }
}
module.exports = {createOrg, getAllOrgs, getDashboardSummary, getOneOrg, updateOrg, deleteOrg, inviteUser, listOrgUser, deleteOrgUser}
