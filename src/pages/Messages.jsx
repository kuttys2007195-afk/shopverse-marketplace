import React, { useState, useEffect, useRef } from 'react';
import {
    Container,
    Row,
    Col,
    Card,
    Form,
    Button,
    Badge,
    Spinner,
    Alert,
    InputGroup,
    Dropdown,
    Modal,
    Toast,
    ToastContainer
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
    FaComments,
    FaSearch,
    FaPaperPlane,
    FaPaperclip,
    FaSmile,
    FaTrash,
    FaEdit,
    FaReply,
    FaCopy,
    FaCircle,
    FaCheckDouble,
    FaEye,
    FaTag,
    FaEllipsisV,
    FaThumbtack,
    FaArchive,
    FaRupeeSign,
    FaImage,
    FaCheck,
    FaExclamationCircle,
    FaUserCircle
} from 'react-icons/fa';
import {
    sendMessageApi,
    fetchMessagesApi,
    fetchConversationsApi,
    markReadApi,
    editMessageApi,
    deleteMessageApi,
    deleteConversationApi
} from '../api/chatApi';

const QUICK_EMOJIS = ['😊', '👍', '🏷️', '🛍️', '❤️', '👏', '🔥', '⚡'];

const Messages = () => {
    const navigate = useNavigate();
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    // Data States
    const [conversations, setConversations] = useState([]);
    const [activeConv, setActiveConv] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loadingConvs, setLoadingConvs] = useState(true);
    const [loadingMsgs, setLoadingMsgs] = useState(false);

    // Input States
    const [inputText, setInputText] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [replyingToMsg, setReplyingToMsg] = useState(null);
    const [editingMsg, setEditingMsg] = useState(null);
    const [isTyping, setIsTyping] = useState(false);

    // Image Modal State
    const [showImageModal, setShowImageModal] = useState(false);
    const [selectedImage, setSelectedImage] = useState('');

    // Toast Feedback
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);

    const formatINR = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price || 0);
    };

    const triggerToast = (msg) => {
        setToastMessage(msg);
        setShowToast(true);
    };

    // Auto Scroll Chat Window
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    // Load Conversations
    const loadConversations = async () => {
        try {
            setLoadingConvs(true);
            const res = await fetchConversationsApi();
            if (res.success && res.data) {
                setConversations(res.data);
                if (res.data.length > 0 && !activeConv) {
                    setActiveConv(res.data[0]);
                }
            }
        } catch (err) {
            console.error('Error fetching conversations:', err);
        } finally {
            setLoadingConvs(false);
        }
    };

    useEffect(() => {
        loadConversations();
    }, []);

    // Load Messages for Active Conversation
    const loadMessages = async (convId) => {
        if (!convId) return;
        try {
            setLoadingMsgs(true);
            const res = await fetchMessagesApi(convId);
            if (res.success) {
                setMessages(res.data || []);
                markReadApi(convId);
            }
        } catch (err) {
            console.error('Error fetching messages:', err);
        } finally {
            setLoadingMsgs(false);
        }
    };

    useEffect(() => {
        if (activeConv) {
            loadMessages(activeConv.id);
        }
    }, [activeConv]);

    // Handle Send Text / Reply / Edit Message
    const handleSendMessage = async (e) => {
        if (e) e.preventDefault();
        if (!inputText.trim() && !editingMsg) return;

        if (editingMsg) {
            // Edit Mode
            try {
                const res = await editMessageApi(editingMsg.id, { message: inputText.trim() });
                if (res.success) {
                    setMessages((prev) =>
                        prev.map((m) => (m.id === editingMsg.id ? { ...m, message: inputText.trim() } : m))
                    );
                    triggerToast('Message updated.');
                }
            } catch (err) {
                console.error('Edit error:', err);
            } finally {
                setEditingMsg(null);
                setInputText('');
            }
            return;
        }

        // Send New Message
        try {
            const payload = {
                conversationId: activeConv.id,
                productId: activeConv.productId,
                message: inputText.trim(),
                messageType: 'text',
                replyToId: replyingToMsg ? replyingToMsg.id : null
            };

            const res = await sendMessageApi(payload);
            if (res.success && res.data) {
                setMessages((prev) => [...prev, res.data.message]);
                setInputText('');
                setReplyingToMsg(null);
                setShowEmojiPicker(false);
                loadConversations();
            }
        } catch (err) {
            console.error('Send message error:', err);
        }
    };

    // Handle Image Upload Message
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            alert('File size exceeds 5 MB limit.');
            return;
        }

        const reader = new FileReader();
        reader.onloadend = async () => {
            try {
                const payload = {
                    conversationId: activeConv.id,
                    productId: activeConv.productId,
                    message: 'Attached Image',
                    messageType: 'image',
                    image: reader.result
                };

                const res = await sendMessageApi(payload);
                if (res.success && res.data) {
                    setMessages((prev) => [...prev, res.data.message]);
                    triggerToast('Image uploaded and sent!');
                    loadConversations();
                }
            } catch (err) {
                console.error('Upload image error:', err);
            }
        };
        reader.readAsDataURL(file);
    };

    // Message Actions
    const handleCopyMessage = (text) => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text);
            triggerToast('Message copied to clipboard.');
        }
    };

    const handleDeleteMessage = async (id) => {
        try {
            const res = await deleteMessageApi(id);
            if (res.success) {
                setMessages((prev) => prev.filter((m) => m.id !== id));
                triggerToast('Message deleted.');
            }
        } catch (err) {
            console.error('Delete message error:', err);
        }
    };

    const handleDeleteConversation = async (id) => {
        if (window.confirm('Are you sure you want to delete this entire conversation?')) {
            try {
                const res = await deleteConversationApi(id);
                if (res.success) {
                    setConversations((prev) => prev.filter((c) => c.id !== id));
                    setActiveConv(null);
                    setMessages([]);
                    triggerToast('Conversation deleted.');
                }
            } catch (err) {
                console.error('Delete conversation error:', err);
            }
        }
    };

    // Filter conversations search
    const filteredConvs = conversations.filter((c) => {
        const otherUser = c.buyer?.fullName || c.seller?.fullName || '';
        const prodName = c.product?.productName || '';
        const query = searchQuery.toLowerCase();
        return otherUser.toLowerCase().includes(query) || prodName.toLowerCase().includes(query);
    });

    return (
        <Container fluid className="py-4 px-lg-5">
            <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-white" style={{ minHeight: '80vh' }}>
                <Row className="g-0 h-100">
                    {/* Left Sidebar: Recent Conversations */}
                    <Col lg={4} className="border-end bg-light d-flex flex-column" style={{ minHeight: '80vh' }}>
                        {/* Sidebar Header */}
                        <div className="p-3 border-bottom bg-white">
                            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2 text-dark">
                                <FaComments className="text-primary" /> Messages
                            </h5>
                            <InputGroup>
                                <InputGroup.Text className="bg-light border-end-0">
                                    <FaSearch className="text-muted" />
                                </InputGroup.Text>
                                <Form.Control
                                    type="text"
                                    placeholder="Search users or items..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="border-start-0 shadow-none py-2"
                                />
                            </InputGroup>
                        </div>

                        {/* Conversations List */}
                        <div className="flex-grow-1 overflow-auto">
                            {loadingConvs ? (
                                <div className="text-center py-5">
                                    <Spinner animation="border" variant="primary" />
                                    <p className="mt-2 text-muted small">Loading chats...</p>
                                </div>
                            ) : filteredConvs.length === 0 ? (
                                <div className="text-center py-5 text-muted">
                                    <FaComments className="display-4 opacity-50 mb-2" />
                                    <p className="small mb-0">No conversations found.</p>
                                </div>
                            ) : (
                                filteredConvs.map((conv) => {
                                    const otherUser = conv.seller?.fullName || conv.buyer?.fullName || 'ShopVerse Member';
                                    const isSelected = activeConv?.id === conv.id;

                                    let prodImg = 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=100&auto=format&fit=crop&q=80';
                                    try {
                                        const parsed = typeof conv.product?.productImages === 'string'
                                            ? JSON.parse(conv.product.productImages)
                                            : conv.product?.productImages;
                                        if (parsed && parsed.length > 0) prodImg = parsed[0];
                                    } catch (e) {}

                                    return (
                                        <div
                                            key={conv.id}
                                            onClick={() => setActiveConv(conv)}
                                            className={`p-3 border-bottom cursor-pointer transition-all ${
                                                isSelected ? 'bg-white border-start border-primary border-4 shadow-sm' : 'hover-bg-light'
                                            }`}
                                        >
                                            <div className="d-flex align-items-center justify-content-between mb-1">
                                                <div className="d-flex align-items-center gap-2">
                                                    <div className="position-relative">
                                                        <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: '40px', height: '40px' }}>
                                                            {otherUser.charAt(0)}
                                                        </div>
                                                        <FaCircle className="position-absolute bottom-0 end-0 text-success border border-white rounded-circle" style={{ fontSize: '10px' }} />
                                                    </div>
                                                    <div>
                                                        <h6 className="fw-bold mb-0 text-dark small">{otherUser}</h6>
                                                        <small className="text-muted d-block text-truncate" style={{ maxWidth: '140px' }}>
                                                            {conv.product?.productName}
                                                        </small>
                                                    </div>
                                                </div>
                                                <div className="text-end">
                                                    <small className="text-muted" style={{ fontSize: '10px' }}>
                                                        {new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </small>
                                                    {conv.unreadCount > 0 && (
                                                        <Badge bg="danger" className="rounded-pill d-block ms-auto mt-1" style={{ fontSize: '10px' }}>
                                                            {conv.unreadCount}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                            <p className="text-muted small mb-0 text-truncate opacity-75 ps-5">
                                                {conv.lastMessage || 'Click to view chat history'}
                                            </p>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </Col>

                    {/* Right Chat Window */}
                    <Col lg={8} className="d-flex flex-column bg-white" style={{ minHeight: '80vh' }}>
                        {activeConv ? (
                            <>
                                {/* Chat Window Header */}
                                <div className="p-3 border-bottom bg-white d-flex align-items-center justify-content-between shadow-xs">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="position-relative">
                                            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold fs-5" style={{ width: '45px', height: '45px' }}>
                                                {(activeConv.seller?.fullName || activeConv.buyer?.fullName || 'U').charAt(0)}
                                            </div>
                                            <FaCircle className="position-absolute bottom-0 end-0 text-success border border-white rounded-circle" style={{ fontSize: '11px' }} />
                                        </div>
                                        <div>
                                            <h6 className="fw-bold mb-0 text-dark">
                                                {activeConv.seller?.fullName || activeConv.buyer?.fullName || 'ShopVerse Member'}
                                            </h6>
                                            <small className="text-success d-flex align-items-center gap-1">
                                                <FaCircle style={{ fontSize: '8px' }} /> Online • Instant Responses
                                            </small>
                                        </div>
                                    </div>

                                    {/* Product Context Banner Button */}
                                    <div className="d-flex align-items-center gap-2">
                                        <div className="d-none d-md-flex align-items-center gap-2 p-2 bg-light rounded-3 border">
                                            <img
                                                src={
                                                    typeof activeConv.product?.productImages === 'string'
                                                        ? JSON.parse(activeConv.product.productImages)[0]
                                                        : activeConv.product?.productImages?.[0] || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=100&auto=format&fit=crop&q=80'
                                                }
                                                alt="Product Thumbnail"
                                                className="rounded object-fit-cover"
                                                style={{ width: '35px', height: '35px' }}
                                            />
                                            <div>
                                                <small className="fw-bold d-block text-truncate" style={{ maxWidth: '160px' }}>
                                                    {activeConv.product?.productName}
                                                </small>
                                                <small className="text-primary fw-bold">{formatINR(activeConv.product?.price)}</small>
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline-primary"
                                            size="sm"
                                            className="fw-bold rounded-3"
                                            onClick={() => navigate(`/products/${activeConv.productId}`)}
                                        >
                                            <FaEye className="me-1" /> Item
                                        </Button>
                                        <Dropdown align="end">
                                            <Dropdown.Toggle variant="light" size="sm" className="border-0 bg-transparent text-secondary p-2">
                                                <FaEllipsisV />
                                            </Dropdown.Toggle>
                                            <Dropdown.Menu className="shadow-sm border-0">
                                                <Dropdown.Item onClick={() => handleDeleteConversation(activeConv.id)} className="text-danger small">
                                                    <FaTrash className="me-2" /> Delete Conversation
                                                </Dropdown.Item>
                                            </Dropdown.Menu>
                                        </Dropdown>
                                    </div>
                                </div>

                                {/* Chat Message Thread List */}
                                <div className="flex-grow-1 p-3 overflow-auto bg-light-subtle" style={{ maxHeight: 'calc(80vh - 160px)' }}>
                                    {loadingMsgs ? (
                                        <div className="text-center py-5">
                                            <Spinner animation="border" variant="primary" size="sm" />
                                            <p className="mt-2 text-muted small">Loading messages...</p>
                                        </div>
                                    ) : messages.length === 0 ? (
                                        <div className="text-center py-5 text-muted">
                                            <p className="small">No messages yet. Say hello!</p>
                                        </div>
                                    ) : (
                                        messages.map((msg) => {
                                            const isMe = msg.senderId !== (activeConv.sellerId === msg.senderId ? activeConv.buyerId : activeConv.sellerId);

                                            return (
                                                <div
                                                    key={msg.id}
                                                    className={`d-flex flex-column mb-3 ${isMe ? 'align-items-end' : 'align-items-start'}`}
                                                >
                                                    <div
                                                        className={`p-3 rounded-4 shadow-xs position-relative ${
                                                            isMe
                                                                ? 'bg-primary text-white rounded-bottom-end-0'
                                                                : 'bg-white text-dark border rounded-bottom-start-0'
                                                        }`}
                                                        style={{ maxWidth: '75%' }}
                                                    >
                                                        {/* Image Attachment */}
                                                        {msg.messageType === 'image' && msg.image && (
                                                            <img
                                                                src={msg.image}
                                                                alt="Attachment"
                                                                className="img-fluid rounded-3 mb-2 cursor-pointer border"
                                                                style={{ maxHeight: '200px' }}
                                                                onClick={() => {
                                                                    setSelectedImage(msg.image);
                                                                    setShowImageModal(true);
                                                                }}
                                                            />
                                                        )}

                                                        {/* Message Text */}
                                                        {msg.message && <p className="mb-0 lh-base">{msg.message}</p>}

                                                        {/* Timestamp & Read Receipt */}
                                                        <div className={`d-flex align-items-center justify-content-end gap-1 mt-1 ${isMe ? 'text-white-50' : 'text-muted'}`} style={{ fontSize: '10px' }}>
                                                            <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                            {isMe && <FaCheckDouble className={msg.isRead ? 'text-info' : ''} />}
                                                        </div>
                                                    </div>

                                                    {/* Message Quick Actions Context */}
                                                    <div className="d-flex gap-2 mt-1 px-1">
                                                        <Button variant="link" className="p-0 text-muted small" onClick={() => handleCopyMessage(msg.message)}>
                                                            <FaCopy />
                                                        </Button>
                                                        {isMe && (
                                                            <Button variant="link" className="p-0 text-danger small" onClick={() => handleDeleteMessage(msg.id)}>
                                                                <FaTrash />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}

                                    {/* Typing Indicator */}
                                    {isTyping && (
                                        <div className="d-flex align-items-center gap-2 text-muted small italic p-2">
                                            <Spinner animation="grow" size="sm" variant="primary" />
                                            <span>Typing...</span>
                                        </div>
                                    )}

                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Replying / Editing Snippet Bar */}
                                {replyingToMsg && (
                                    <div className="px-3 py-2 bg-light border-top d-flex align-items-center justify-content-between small">
                                        <div className="text-truncate">
                                            <FaReply className="text-primary me-2" /> Replying to: <strong>"{replyingToMsg.message}"</strong>
                                        </div>
                                        <Button variant="link" className="p-0 text-muted small" onClick={() => setReplyingToMsg(null)}>
                                            Cancel
                                        </Button>
                                    </div>
                                )}

                                {/* Quick Emoji Bar */}
                                {showEmojiPicker && (
                                    <div className="px-3 py-2 bg-white border-top d-flex gap-2 flex-wrap">
                                        {QUICK_EMOJIS.map((emoji) => (
                                            <span
                                                key={emoji}
                                                className="fs-5 cursor-pointer p-1 rounded hover-bg-light"
                                                onClick={() => setInputText((prev) => prev + emoji)}
                                            >
                                                {emoji}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {/* Chat Input Bar */}
                                <div className="p-3 border-top bg-white">
                                    <Form onSubmit={handleSendMessage}>
                                        <InputGroup>
                                            <Button
                                                variant="outline-secondary"
                                                className="border-end-0"
                                                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                                title="Quick Emojis"
                                            >
                                                <FaSmile />
                                            </Button>

                                            <Button
                                                variant="outline-secondary"
                                                className="border-start-0 border-end-0"
                                                onClick={() => fileInputRef.current.click()}
                                                title="Attach Image"
                                            >
                                                <FaImage />
                                            </Button>

                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageUpload}
                                                style={{ display: 'none' }}
                                            />

                                            <Form.Control
                                                type="text"
                                                placeholder="Write a message..."
                                                value={inputText}
                                                onChange={(e) => setInputText(e.target.value)}
                                                className="shadow-none border-start-0 border-end-0 py-2"
                                            />

                                            <Button variant="primary" type="submit" className="px-4 fw-bold">
                                                <FaPaperPlane />
                                            </Button>
                                        </InputGroup>
                                    </Form>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-5 my-auto text-muted">
                                <FaComments className="display-1 opacity-25 mb-3 text-primary" />
                                <h4 className="fw-bold">Select a Conversation</h4>
                                <p className="small">Choose a buyer or seller chat thread from the left sidebar to start messaging.</p>
                            </div>
                        )}
                    </Col>
                </Row>
            </Card>

            {/* Image Preview Modal */}
            <Modal show={showImageModal} onHide={() => setShowImageModal(false)} centered size="lg">
                <Modal.Header closeButton className="border-0 bg-dark text-white">
                    <Modal.Title className="fs-6">Image Preview</Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-0 text-center bg-dark">
                    <img src={selectedImage} alt="Expanded Preview" className="img-fluid" style={{ maxHeight: '75vh' }} />
                </Modal.Body>
            </Modal>

            {/* Toast Container */}
            <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 9999 }}>
                <Toast show={showToast} onClose={() => setShowToast(false)} delay={3500} autohide bg="primary" className="text-white">
                    <Toast.Header closeButton={false} className="bg-primary text-white fw-bold">
                        <FaComments className="me-2" /> ShopVerse Chat Notification
                    </Toast.Header>
                    <Toast.Body>{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </Container>
    );
};

export default Messages;
