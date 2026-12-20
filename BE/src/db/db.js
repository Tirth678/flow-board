const mongoose = require('mongoose');
const orgModel = require('../models/org.model');
require('dotenv').config()
async function connectDB(){
    try {
        await mongoose.connect(process.env.MONGO_URI)
        // Older deployments used a global unique orgName index, which incorrectly
        // prevented different accounts from using the same organization name.
        const indexes = await orgModel.collection.indexes().catch((error) => {
            if (error.code === 26 || error.codeName === 'NamespaceNotFound') return [];
            throw error;
        });
        const globalNameIndex = indexes.find((index) =>
            index.unique && Object.keys(index.key || {}).length === 1 && index.key.orgName === 1
        );
        if (globalNameIndex) await orgModel.collection.dropIndex(globalNameIndex.name);
        await orgModel.collection.createIndex({ orgName: 1, createdBy: 1 }, { unique: true });
        console.log('connected to DB')
    } catch (error) {
        console.error('failed to connect DB', error)
        throw error
    }
}
module.exports = connectDB;