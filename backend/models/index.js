const db = require('../config/db');
const createCategoryModel = require('./Category');
const createUserModel = require('./User');
const createProductModel = require('./Product');
const createReviewModel = require('./Review');
const createOrderModel = require('./Order');
const createOfferModel = require('./Offer');
const createWishlistModel = require('./Wishlist');
const createNotificationModel = require('./Notification');
const createConversationModel = require('./Conversation');
const createMessageModel = require('./Message');
const createVerificationModel = require('./Verification');
const createReportModel = require('./Report');

let Category;
let User;
let Product;
let Review;
let Order;
let Offer;
let Wishlist;
let Notification;
let Conversation;
let Message;
let Verification;
let Report;

const initModels = () => {
    Category = createCategoryModel(db.sequelize);
    User = createUserModel(db.sequelize);
    Product = createProductModel(db.sequelize);
    Review = createReviewModel(db.sequelize);
    Order = createOrderModel(db.sequelize);
    Offer = createOfferModel(db.sequelize);
    Wishlist = createWishlistModel(db.sequelize);
    Notification = createNotificationModel(db.sequelize);
    Conversation = createConversationModel(db.sequelize);
    Message = createMessageModel(db.sequelize);
    Verification = createVerificationModel(db.sequelize);
    Report = createReportModel(db.sequelize);

    // Category & Product
    Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });
    Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });

    // User (Seller) & Product
    Product.belongsTo(User, { foreignKey: 'sellerId', as: 'seller' });
    User.hasMany(Product, { foreignKey: 'sellerId', as: 'products' });

    // Reviews
    Product.hasMany(Review, { foreignKey: 'productId', as: 'reviews' });
    Review.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
    Review.belongsTo(User, { foreignKey: 'userId', as: 'user' });
    Review.belongsTo(User, { foreignKey: 'sellerId', as: 'seller' });
    User.hasMany(Review, { foreignKey: 'userId', as: 'userReviews' });
    User.hasMany(Review, { foreignKey: 'sellerId', as: 'sellerReviews' });

    // Offers
    Offer.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
    Offer.belongsTo(User, { foreignKey: 'buyerId', as: 'buyer' });
    Offer.belongsTo(User, { foreignKey: 'sellerId', as: 'seller' });
    Product.hasMany(Offer, { foreignKey: 'productId', as: 'offers' });
    User.hasMany(Offer, { foreignKey: 'buyerId', as: 'sentOffers' });
    User.hasMany(Offer, { foreignKey: 'sellerId', as: 'receivedOffers' });

    // Orders
    Order.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
    Order.belongsTo(User, { foreignKey: 'buyerId', as: 'buyer' });
    Order.belongsTo(User, { foreignKey: 'sellerId', as: 'seller' });
    User.hasMany(Order, { foreignKey: 'buyerId', as: 'buyerOrders' });
    User.hasMany(Order, { foreignKey: 'sellerId', as: 'sellerOrders' });

    // Wishlists (Bidirectional)
    Wishlist.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
    Wishlist.belongsTo(User, { foreignKey: 'userId', as: 'user' });
    User.hasMany(Wishlist, { foreignKey: 'userId', as: 'wishlists' });
    Product.hasMany(Wishlist, { foreignKey: 'productId', as: 'wishlists' });

    // Notifications
    Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });
    Notification.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
    User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });

    // Conversations & Messages
    Conversation.hasMany(Message, { foreignKey: 'conversationId', as: 'messages' });
    Message.belongsTo(Conversation, { foreignKey: 'conversationId', as: 'conversation' });
    Conversation.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
    Conversation.belongsTo(User, { foreignKey: 'buyerId', as: 'buyer' });
    Conversation.belongsTo(User, { foreignKey: 'sellerId', as: 'seller' });
    Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
    Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

    // Verifications
    User.hasOne(Verification, { foreignKey: 'userId', as: 'verification' });
    Verification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

    // Reports
    User.hasMany(Report, { foreignKey: 'reportedBy', as: 'reports' });
    Product.hasMany(Report, { foreignKey: 'productId', as: 'reports' });
    Report.belongsTo(User, { foreignKey: 'reportedBy', as: 'reporter' });
    Report.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

    return { Category, User, Product, Review, Order, Offer, Wishlist, Notification, Conversation, Message, Verification, Report };
};

module.exports = {
    initModels,
    get Category() { if (!Category) initModels(); return Category; },
    get User() { if (!User) initModels(); return User; },
    get Product() { if (!Product) initModels(); return Product; },
    get Review() { if (!Review) initModels(); return Review; },
    get Order() { if (!Order) initModels(); return Order; },
    get Offer() { if (!Offer) initModels(); return Offer; },
    get Wishlist() { if (!Wishlist) initModels(); return Wishlist; },
    get Notification() { if (!Notification) initModels(); return Notification; },
    get Conversation() { if (!Conversation) initModels(); return Conversation; },
    get Message() { if (!Message) initModels(); return Message; },
    get Verification() { if (!Verification) initModels(); return Verification; },
    get Report() { if (!Report) initModels(); return Report; }
};
