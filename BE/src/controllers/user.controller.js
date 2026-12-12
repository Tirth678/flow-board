const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const userModel = require('../models/user.model')
const config = require('../config/config')
const sessionModel = require('../models/session.model')

const refreshCookieOptions = (includeLifetime = true) => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    ...(includeLifetime ? { maxAge: 7 * 24 * 60 * 60 * 1000 } : {}),
    path: '/api/auth',
});

async function issueSession(user, req, res) {
    const refreshToken = jwt.sign({ id: user._id, role: user.role }, config.JWT_SECRET, { expiresIn: '7d' });
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    const session = await sessionModel.create({
        user: user._id,
        refreshTokenHash,
        ip: req.ip || 'unknown',
        userAgent: req.headers['user-agent'] || 'unknown',
    });
    const accessToken = jwt.sign({ id: user._id, role: user.role, sessionId: session._id }, config.JWT_SECRET, { expiresIn: '15m' });
    res.cookie('refreshToken', refreshToken, refreshCookieOptions());
    return accessToken;
}


// register new user
async function registerUser(req, res){
    try {
        const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
        const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        const {password} = req.body;

        // if user already exist
        const userAlreadyExist = await userModel.findOne({
            $or:[
                {username},
                {email}
            ]
        })
        if(userAlreadyExist){
            return res.status(409).json({message: "User already exist"})
        }
        
        // hashing logic
        const hash = await bcrypt.hash(password, 10)

        const user = await userModel.create({
            username,
            email,
            password: hash,
            role: 'user'
        })

        const accessToken = await issueSession(user, req, res);

        res.status(201).json({
            message: "user registration successful",
            user: {id: user._id, username: user.username, role: user.role},
            accessToken
        })
    } catch(error) {
        if (error.code === 11000) return res.status(409).json({message: 'Username or email is already in use'});
        console.error('Registration error:', error.message);
        res.status(500).json({message: 'Unable to complete registration'});
    }
}


// login existing user
async function loginUser(req, res){
    try {
        const {username, email, password} = req.body;

        // if password doesn't come in request
        if(!password){
            return res.status(400).json({message: "password is required to login"})
        }

        const identifier = (email || username || '').trim();
        if (!identifier) return res.status(400).json({message: 'Email or username is required'});
        const user = await userModel.findOne({
            $or: [
                {username: identifier},
                {email: identifier.toLowerCase()}
            ]
        })
        
        // if user not found
        if(!user){
            return res.status(401).json({message: 'Invalid email, username, or password'});
        }

        // is password valid?
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid){
            return res.status(401).json({message: 'Invalid email, username, or password'});
        }
    
        const accessToken = await issueSession(user, req, res);

        res.status(200).json({
            message: "user login successful",
            user: {id: user._id, username: user.username, role: user.role},
            accessToken
        })

    } catch (error) {
        console.error('Login error:', error.message);
        res.status(500).json({message: "there are some issues in login, come again later!"})
    }
}

async function getCurrentUser(req, res) {
    try {
        const user = await userModel.findById(req.user.id).select('username role');
        if (!user) {
            return res.status(404).json({message: 'user not found'});
        }

        return res.status(200).json({
            user: {id: user._id, username: user.username, role: user.role}
        });
    } catch (error) {
        console.error('Current user lookup error:', error.message);
        return res.status(500).json({message: 'error fetching current user'});
    }
}

// logout user
async function logoutUser(req, res){
    const refreshToken = req.cookies?.refreshToken;
    if(!refreshToken){
        res.clearCookie('refreshToken', refreshCookieOptions(false));
        return res.status(200).json({message: 'logout successful'});
    }
    try {
        const decoded = jwt.verify(refreshToken, config.JWT_SECRET);
        const sessions = await sessionModel.find({user: decoded.id, revoked: false});
        for (const session of sessions) {
            if (await bcrypt.compare(refreshToken, session.refreshTokenHash)) {
                session.revoked = true;
                await session.save();
                break;
            }
        }
    } catch (error) {
        if (!['JsonWebTokenError', 'TokenExpiredError'].includes(error.name)) {
            console.error('Logout session revocation failed:', error.message);
            res.clearCookie('refreshToken', refreshCookieOptions(false));
            return res.status(503).json({message: 'Unable to revoke session right now'});
        }
    }
    res.clearCookie('refreshToken', refreshCookieOptions(false));
    return res.status(200).json({message: 'logout successful'});
}

async function refreshToken(req, res){
    try {
        const refreshTokenCookie = req.cookies?.refreshToken;
        if(!refreshTokenCookie){
            return res.status(401).json({
                message: 'refresh token not found'
            })
        }

        const decoded = jwt.verify(refreshTokenCookie, config.JWT_SECRET)
        const sessions = await sessionModel.find({user: decoded.id, revoked: false});
        let session = null;
        for (const candidate of sessions) {
            if (await bcrypt.compare(refreshTokenCookie, candidate.refreshTokenHash)) {
                session = candidate;
                break;
            }
        }
        if (!session) return res.status(403).json({message: 'Refresh session is invalid or revoked'});
        const user = await userModel.findById(decoded.id).select('_id role');
        if (!user) return res.status(403).json({message: 'Refresh session is invalid or revoked'});

        const newRefreshToken = jwt.sign({
            id: user._id,
            role: user.role
        }, config.JWT_SECRET, {
            expiresIn: '7d'
        })
        session.refreshTokenHash = await bcrypt.hash(newRefreshToken, 10);
        await session.save();
        const accessToken = jwt.sign({ id: user._id, role: user.role, sessionId: session._id }, config.JWT_SECRET, { expiresIn: '15m' });
        res.cookie('refreshToken', newRefreshToken, refreshCookieOptions());

        res.status(200).json({
            message: "access token generated successfully",
            accessToken
        })
    } catch(error) {
        console.error('Refresh token error:', error.message);
        res.status(403).json({message: 'Invalid or expired refresh token'})
    }
}



module.exports = {registerUser, loginUser, getCurrentUser, logoutUser, refreshToken}
