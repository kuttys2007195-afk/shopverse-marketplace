// Backend Helper Utility Functions

// Format Response Standard Structure
const formatResponse = (success, message, data = null, meta = null) => {
    return {
        success,
        message,
        data,
        meta
    };
};

// Sanitize user output excluding sensitive attributes
const sanitizeUser = (user) => {
    if (!user) return null;
    const userObj = typeof user.toJSON === 'function' ? user.toJSON() : { ...user };
    delete userObj.password;
    return userObj;
};

module.exports = {
    formatResponse,
    sanitizeUser
};
