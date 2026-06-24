import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { SendIcon, ImageIcon, X, HeartIcon, ReplyIcon, TrashIcon, AtSignIcon } from './Icons';
import Navbar from './Navbar';
import '../styles/Chat.css';

const PublicChat = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [tags, setTags] = useState([]);
  const [tagSuggestions, setTagSuggestions] = useState([]);
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [tagSearchQuery, setTagSearchQuery] = useState('');
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const [activeHashtag, setActiveHashtag] = useState(null);

  // Load messages
  useEffect(() => {
    loadMessages();
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Reload messages when hashtag filter changes
  useEffect(() => {
    loadMessages();
  }, [activeHashtag]);

  // Render content with clickable hashtags
  const renderContentWithHashtags = (text) => {
    const parts = text.split(/(\#\w+)/g);
    return parts.map((part, idx) => {
      if (part && part.startsWith('#')) {
        return (
          <span
            key={idx}
            className="hashtag-link"
            onClick={() => setActiveHashtag(part.toLowerCase())}
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  const loadMessages = async () => {
    try {
      setLoading(true);
      const params = { page: 1, limit: 100 };
      if (activeHashtag) {
        params.hashtag = activeHashtag;
      }
      const res = await axios.get('http://localhost:5000/api/chat/messages', {
        params
      });
      setMessages(res.data.messages);
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove image
  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle tag search
  const handleTagSearch = async (query) => {
    if (query.length === 0) {
      setTagSuggestions([]);
      setShowTagSuggestions(false);
      return;
    }

    try {
      const res = await axios.get(`http://localhost:5000/api/chat/users/search/${query}`);
      // Filter out already tagged users
      const filtered = res.data.filter(
        u => !tags.find(t => t._id === u._id)
      );
      setTagSuggestions(filtered);
      setShowTagSuggestions(true);
    } catch (error) {
      console.error('Error searching users:', error);
    }
  };

  // Add tag
  const addTag = (tagUser) => {
    if (!tags.find(t => t._id === tagUser._id)) {
      setTags([...tags, tagUser]);
    }
    setTagSearchQuery('');
    setTagSuggestions([]);
    setShowTagSuggestions(false);
  };

  // Remove tag
  const removeTag = (tagId) => {
    setTags(tags.filter(t => t._id !== tagId));
  };

  // Submit message
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim() && !image) {
      return;
    }

    try {
      setLoading(true);
      const messageData = {
        content: content.trim(),
        image: image || null,
        tags: tags.map(t => t._id),
        replyTo: replyingTo?._id || null
      };

      const res = await axios.post('http://localhost:5000/api/chat/messages', messageData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      // Add new message to the bottom (newest messages at bottom)
      setMessages([...messages, res.data]);
      setContent('');
      setImage(null);
      setImagePreview(null);
      setTags([]);
      setReplyingTo(null);
    } catch (error) {
      console.error('Error posting message:', error);
    } finally {
      setLoading(false);
    }
  };

  // Like message
  const handleLike = async (messageId) => {
    try {
      const res = await axios.post(
        `http://localhost:5000/api/chat/messages/${messageId}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      // Update message in state
      setMessages(messages.map(msg => {
        if (msg._id === messageId) {
          return { ...msg, likeCount: res.data.likeCount };
        }
        return msg;
      }));
    } catch (error) {
      console.error('Error liking message:', error);
    }
  };

  // Delete message
  const handleDelete = async (messageId) => {
    if (window.confirm('Yakin ingin menghapus pesan ini?')) {
      try {
        await axios.delete(`http://localhost:5000/api/chat/messages/${messageId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });

        setMessages(messages.filter(msg => msg._id !== messageId));
      } catch (error) {
        console.error('Error deleting message:', error);
      }
    }
  };

  // Format timestamp
  const formatTime = (date) => {
    return new Date(date).toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const MessageItem = ({ msg, isReply = false }) => {
    const isAuthor = user?.id === msg.author?._id;

    return (
      <div className={`message ${isReply ? 'reply-message' : 'main-message'}`}>
        {/* Message Header */}
        <div className="message-header">
          <div className="message-meta">
            <span className="message-author">@{msg.author?.username}</span>
            <span className="message-time">{formatTime(msg.createdAt)}</span>
          </div>
          {isAuthor && (
            <button
              className="btn-delete"
              onClick={() => handleDelete(msg._id)}
              title="Hapus pesan"
            >
              <TrashIcon />
            </button>
          )}
        </div>

        {/* Tagged Users */}
        {msg.taggedNames && msg.taggedNames.length > 0 && (
          <div className="tagged-users">
            {msg.taggedNames.map((name, idx) => (
              <span key={idx} className="tag-badge">
                <AtSignIcon /> {name}
              </span>
            ))}
          </div>
        )}

        {/* Message Content */}
        <div className="message-content">
          {renderContentWithHashtags(msg.content)}
        </div>

        {/* Message Image */}
        {msg.image && (
          <div className="message-image">
            <img src={msg.image} alt="Chat" />
          </div>
        )}

        {/* Message Footer */}
        <div className="message-footer">
          <button
            className="btn-action btn-like"
            onClick={() => handleLike(msg._id)}
            title="Suka pesan"
          >
            <HeartIcon /> {msg.likeCount || 0}
          </button>
          <button
            className="btn-action btn-reply"
            onClick={() => setReplyingTo(msg)}
            title="Balas pesan"
          >
            <ReplyIcon /> Balas
          </button>
        </div>

        {/* Replies */}
        {msg.replies && msg.replies.length > 0 && (
          <div className="replies-section">
            <div className="replies-header">{msg.replies.length} balasan</div>
            {msg.replies.map(reply => (
              <MessageItem key={reply._id} msg={reply} isReply={true} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#0f0f0f' }}>
      <Navbar />
      <div className="public-chat-container">
      {/* Chat Header */}
      <div className="chat-header">
        <div className="chat-title">
          <h2>Public Chat</h2>
          <p className="chat-subtitle">Komunitas WCC - Berbagi Strategi & Berdiskusi</p>
        </div>
      </div>

      {/* Messages Section */}
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-state">
            <p>Belum ada pesan. Jadilah yang pertama memulai percakapan! 💬</p>
          </div>
        ) : (
          messages.map(msg => (
            <MessageItem key={msg._id} msg={msg} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Hashtag Filter Indicator */}
      {activeHashtag && (
        <div className="hashtag-filter-indicator">
          <span>Filter: <strong>{activeHashtag}</strong></span>
          <button
            className="btn-clear-filter"
            onClick={() => setActiveHashtag(null)}
          >
            Lihat Semua
          </button>
        </div>
      )}

      {/* Reply Indicator */}
      {replyingTo && (
        <div className="reply-indicator">
          <div className="reply-info">
            <span className="reply-label">Membalas:</span>
            <span className="reply-content">@{replyingTo.author?.username}: {replyingTo.content.substring(0, 50)}...</span>
          </div>
          <button
            className="btn-cancel-reply"
            onClick={() => setReplyingTo(null)}
          >
            <X />
          </button>
        </div>
      )}

      {/* Input Section */}
      <form onSubmit={handleSubmit} className="chat-input-form">
        {/* Image Preview */}
        {imagePreview && (
          <div className="image-preview-container">
            <img src={imagePreview} alt="Preview" className="image-preview" />
            <button
              type="button"
              className="btn-remove-image"
              onClick={removeImage}
            >
              <X />
            </button>
          </div>
        )}

        {/* Tags Display */}
        {tags.length > 0 && (
          <div className="tags-display">
            {tags.map(tag => (
              <span key={tag._id} className="tag-item">
                @{tag.username}
                <button
                  type="button"
                  className="btn-remove-tag"
                  onClick={() => removeTag(tag._id)}
                >
                  <X />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Input Controls */}
        <div className="input-controls">
          {/* Tip */}
          <div className="input-tip">
            💡 Tip: Ketik <strong>@username</strong> untuk mention user, <strong>#hashtag</strong> untuk kategori
          </div>

          {/* Main Input */}
          <textarea
            className="chat-textarea"
            placeholder="Tulis pesan Anda dengan @mention dan #hashtag... (Shift+Enter untuk baris baru)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            rows="3"
          />

          {/* Button Group */}
          <div className="button-group">
            <button
              type="button"
              className="btn-attach"
              onClick={() => fileInputRef.current?.click()}
              title="Upload gambar"
              disabled={loading}
            >
              <ImageIcon /> Upload Gambar
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: 'none' }}
            />
            <button
              type="submit"
              className="btn-send"
              disabled={!content.trim() && !image || loading}
              title="Kirim pesan (Enter)"
            >
              <SendIcon /> {loading ? 'Mengirim...' : 'Kirim'}
            </button>
          </div>
        </div>
      </form>
    </div>
    </div>
  );
};

export default PublicChat;
