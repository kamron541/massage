import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import ProfileView from './components/ProfileView';
import SettingsView from './components/SettingsView';
import NotificationsView from './components/NotificationsView';
import LogoutModal from './components/LogoutModal';
import CallScreen from './components/CallScreen';
import Login from './components/Login';
import Logo from './components/Logo';
import AdminDashboard from './components/AdminDashboard';
import { Toaster, toast } from 'react-hot-toast';
// import { contacts as initialContacts, initialMessages } from './data/mockData'; // Removed fake profiles
import { supabase } from './supabaseClient';
import { translations } from './data/translations';
import './index.css';

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [lang, setLang] = useState(() => localStorage.getItem('appLanguage') || 'uz');
  const t = translations[lang] || translations.en;
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [selectedChatId, setSelectedChatId] = useState(() => {
    const saved = localStorage.getItem('selectedChatId');
    return saved ? saved : null;
  });
  const [contacts, setContacts] = useState(() => {
    const saved = localStorage.getItem('contacts');
    const parsed = saved ? JSON.parse(saved) : [];
    // Filter out old fake profiles (IDs 1-5)
    return parsed.filter(c => typeof c.id === 'string' || c.id > 100);
  });
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('messages');
    return saved ? JSON.parse(saved) : {};
  });

  const [typingStatus, setTypingStatus] = useState({}); // { [chatId]: boolean }

  const [searchQuery, setSearchQuery] = useState('');
  const [activeView, setActiveView] = useState('chats');
  const [currentProfile, setCurrentProfile] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [currentCall, setCurrentCall] = useState(null);
  const [isSidebarHidden, setIsSidebarHidden] = useState(false);

  useEffect(() => {
    // Check active session on mount
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const isPremium = localStorage.getItem(`premium_${session.user.id}`) === 'true';
        const userData = {
          id: session.user.id,
          name: session.user.user_metadata?.full_name || (session.user.email ? session.user.email.split('@')[0] : 'User'),
          avatar: session.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.id}`,
          email: session.user.email,
          phone_number: session.user.user_metadata?.phone_number || '',
          isPremium: isPremium
        };
        setUser(userData);
        setIsAuthenticated(true);
      }
      setLoading(false);
    };

    checkUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const isPremium = localStorage.getItem(`premium_${session.user.id}`) === 'true';
        const userData = {
          id: session.user.id,
          name: session.user.user_metadata?.full_name || (session.user.email ? session.user.email.split('@')[0] : 'User'),
          avatar: session.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.id}`,
          email: session.user.email,
          phone_number: session.user.user_metadata?.phone_number || '',
          isPremium: isPremium
        };
        setUser(userData);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('contacts', JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
    localStorage.setItem('messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    if (selectedChatId !== null) {
      localStorage.setItem('selectedChatId', selectedChatId);
    } else {
      localStorage.removeItem('selectedChatId');
    }
  }, [selectedChatId]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const selectChat = (id) => {
    setSelectedChatId(id);
    setActiveView('chats');
    setContacts(prev => prev.map(c =>
      c.id === id ? { ...c, unread: 0 } : c
    ));
  };

  const deleteChat = (id) => {
    setContacts(contacts.filter(c => c.id !== id));
    const newMessages = { ...messages };
    delete newMessages[id];
    setMessages(newMessages);
    if (selectedChatId === id) {
      setSelectedChatId(contacts[0]?.id || null);
    }
    toast.error(t.chat_deleted);
  };

  const viewProfile = (contact) => {
    setCurrentProfile(contact);
    setActiveView('view-profile');
  };

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (contact.email && contact.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const deleteMessage = (chatId, messageId) => {
    setMessages(prev => {
      const updatedChatMessages = prev[chatId].filter(msg => msg.id !== messageId);
      return { ...prev, [chatId]: updatedChatMessages };
    });
    toast.error(t.message_deleted);
  };

  const markAsRead = async (chatId) => {
    if (!user || !chatId) return;
    try {
      const { error } = await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('receiver_id', user.id)
        .eq('sender_id', chatId)
        .eq('is_read', false);

      if (error) {
        console.error('Mark as read error details:', error);
        throw error;
      }

      setContacts(prev => prev.map(c =>
        c.id === chatId ? { ...c, unread: 0 } : c
      ));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  useEffect(() => {
    const tryMarkAsRead = () => {
      if (selectedChatId && user && document.hasFocus() && document.visibilityState === 'visible') {
        const chatMsgs = messages[selectedChatId] || [];
        const lastMsg = chatMsgs[chatMsgs.length - 1];
        // Faqat bizga kelgan va hali o'qilmagan xabarlar bo'lsagina markAsRead chaqiramiz
        if (lastMsg && lastMsg.sender === 'them' && lastMsg.status !== 'read') {
          markAsRead(selectedChatId);
        }
      }
    };

    tryMarkAsRead();
    window.addEventListener('focus', tryMarkAsRead);
    return () => window.removeEventListener('focus', tryMarkAsRead);
  }, [selectedChatId, messages[selectedChatId]?.length]);

  const startNewChat = () => {
    toast.success('New chat started');
  };

  const fetchMessages = async (chatId) => {
    if (!user) return;
    try {
      if (!user?.id || !chatId) return;
      const isGroup = chatId.toString().startsWith('group_');
      let query = supabase.from('messages').select('*');
      
      if (isGroup) {
        query = query.eq('receiver_id', chatId);
      } else {
        query = query.or(`and(sender_id.eq.${user.id},receiver_id.eq.${chatId}),and(sender_id.eq.${chatId},receiver_id.eq.${user.id})`);
      }

      const { data, error } = await query.order('created_at', { ascending: true });

      if (error) {
        console.error('Fetch messages error details:', error);
        throw error;
      }

      const formattedMessages = await Promise.all(data.map(async m => {
        let senderName = 'User';
        if (isGroup && m.sender_id !== user.id) {
           // Resolve name from contacts or fetch from DB
           const contact = contacts.find(c => c.id === m.sender_id);
           if (contact) {
              senderName = contact.name;
           } else {
              const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', m.sender_id).single();
              if (profile) senderName = profile.full_name;
           }
        }
        
        return {
          id: m.id,
          text: m.content,
          type: m.type,
          sender: m.sender_id === user.id ? 'me' : 'them',
          senderName: senderName,
          status: m.is_read ? 'read' : 'sent',
          timestamp: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
      }));

      setMessages(prev => ({ ...prev, [chatId]: formattedMessages }));
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  useEffect(() => {
    if (!user) return;

    const fetchInitialData = async () => {
      const { data: interactionHistory, error } = await supabase
        .from('messages')
        .select('sender_id, receiver_id')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`);

      if (error) return;

      const otherUserIds = [...new Set(interactionHistory.map(m =>
        m.sender_id === user.id ? m.receiver_id : m.sender_id
      ))];

      if (otherUserIds.length > 0) {
        const { data: userProfiles } = await supabase
          .from('profiles')
          .in('id', otherUserIds);

        if (userProfiles) {
          const newContacts = userProfiles.map(p => ({
            id: p.id,
            name: p.full_name || p.email.split('@')[0],
            avatar: p.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.id}`,
            status: "online",
            lastMessage: "...",
            timestamp: "",
            unread: 0,
            email: p.email
          }));
          setContacts(newContacts);
        }
      }
    };

    fetchInitialData();

    const channel = supabase
      .channel('public:messages')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
      }, async (payload) => {
        const newMessage = payload.new;

        // Faqat menga tegishli xabarlarni filtrlash (RLS buni bazada qiladi, lekin bu yerda ham tekshiramiz)
        const isFromMe = newMessage.sender_id === user.id;
        const isGroupMessage = newMessage.receiver_id?.toString().startsWith('group_');
        const otherPartyId = isGroupMessage ? newMessage.receiver_id : (isFromMe ? newMessage.receiver_id : newMessage.sender_id);

        // If it's a group message we are not part of (locally), we skip it 
        // In a real app, RLS would handle this, but for our local state:
        if (isGroupMessage) {
           const group = contacts.find(c => c.id === newMessage.receiver_id);
           if (!group) {
              // Logic to fetch group info if unknown, for now just accept it if it's in our contacts
           }
        }

        let senderName = 'User';
        if (isGroupMessage && !isFromMe) {
          const contact = contacts.find(c => c.id === newMessage.sender_id);
          if (contact) {
            senderName = contact.name;
          } else {
            const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', newMessage.sender_id).single();
            if (profile) senderName = profile.full_name;
          }
        }

        const formattedMsg = {
          id: newMessage.id,
          text: newMessage.content,
          type: newMessage.type,
          sender: isFromMe ? 'me' : 'them',
          senderName: senderName,
          status: newMessage.is_read ? 'read' : 'sent',
          timestamp: new Date(newMessage.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages(prev => {
          const chatMsgs = prev[otherPartyId] || [];
          // Takroriy xabarlarni oldini olish
          if (chatMsgs.find(m => m.id === formattedMsg.id)) return prev;
          return { ...prev, [otherPartyId]: [...chatMsgs, formattedMsg] };
        });

        if (!isFromMe && otherPartyId === selectedChatId && document.hasFocus() && document.visibilityState === 'visible') {
          markAsRead(otherPartyId);
        }

        // Kontaktlarni va o'qilmagan xabarlarni yangilash
        setContacts(prev => {
          const existing = prev.find(c => c.id === otherPartyId);
          if (existing) {
            return prev.map(c => c.id === otherPartyId ? {
              ...c,
              lastMessage: newMessage.type === 'text' ? newMessage.content : `[${newMessage.type}]`,
              timestamp: 'Just now',
              // Agar chat ochiq bo'lmasa yoki xabar bizdan bo'lmasa unreadni oshirish
              unread: (otherPartyId === selectedChatId || isFromMe) ? 0 : (c.unread || 0) + 1
            } : c);
          } else {
            // Yangi kontaktni bazadan olish
            supabase.from('profiles').select('*').eq('id', otherPartyId).single().then(({ data }) => {
              if (data) {
                setContacts(old => {
                  if (old.find(c => c.id === data.id)) return old;
                  return [{
                    id: data.id,
                    name: data.full_name || data.email.split('@')[0],
                    avatar: data.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.id}`,
                    status: "online",
                    lastMessage: newMessage.content,
                    timestamp: "Just now",
                    unread: isFromMe ? 0 : 1,
                    email: data.email
                  }, ...old];
                });
              }
            });
            return prev;
          }
        });

        // Bildirishnoma (faqat boshqa odamdan kelganda)
        if (!isFromMe && otherPartyId !== selectedChatId) {
          toast(`New message!`, { icon: '💬' });
        }
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'messages',
      }, (payload) => {
        const updatedMsg = payload.new;
        if (updatedMsg.sender_id !== user.id && updatedMsg.receiver_id !== user.id) return;

        const otherPartyId = updatedMsg.sender_id === user.id ? updatedMsg.receiver_id : updatedMsg.sender_id;

        setMessages(prev => {
          const chatMsgs = prev[otherPartyId] || [];
          return {
            ...prev,
            [otherPartyId]: chatMsgs.map(m =>
              m.id === updatedMsg.id ? { ...m, status: updatedMsg.is_read ? 'read' : 'sent' } : m
            )
          };
        });
      })
      .on('broadcast', { event: 'typing' }, (payload) => {
        const { sender_id, receiver_id, is_typing } = payload.payload;
        if (receiver_id === user.id) {
          setTypingStatus(prev => ({ ...prev, [sender_id]: is_typing }));
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Realtime subscription active!');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, selectedChatId]);

  useEffect(() => {
    if (selectedChatId && user) {
      fetchMessages(selectedChatId);
    }
  }, [selectedChatId, user]);

  const handleGlobalSearch = async (email) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    const searchPromise = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .ilike('email', cleanEmail)
        .maybeSingle();

      if (error) throw new Error('Database error');
      if (!data) throw new Error('No user found');
      if (data.id === user.id) throw new Error('You cannot chat with yourself');

      setContacts(prev => {
        if (prev.find(c => c.id === data.id)) return prev;
        return [{
          id: data.id,
          name: data.full_name || cleanEmail.split('@')[0],
          avatar: data.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.id}`,
          status: "online",
          lastMessage: "Start a conversation!",
          timestamp: "Just now",
          unread: 0,
          email: data.email
        }, ...prev];
      });

      setSelectedChatId(data.id);
      setActiveView('chats');
      return `Found ${data.full_name || cleanEmail}`;
    };

    toast.promise(searchPromise(), {
      loading: 'Searching...',
      success: (msg) => msg,
      error: (err) => err.message,
    });
  };

  const handleLogin = (name, supabaseUser) => {
    const newUser = {
      id: supabaseUser.id,
      name,
      avatar: supabaseUser.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${supabaseUser.id}`,
      email: supabaseUser.email,
      phone_number: supabaseUser.user_metadata?.phone_number || ''
    };
    setUser(newUser);
    setIsAuthenticated(true);
    toast.success(`Welcome, ${name}!`);
  };

  const handleUpdateUser = async (updatedUser) => {
    setUser(updatedUser);

    try {
      // 1. Update Auth metadata
      const { error: authError } = await supabase.auth.updateUser({
        data: {
          full_name: updatedUser.name,
          avatar_url: updatedUser.avatar,
          phone_number: updatedUser.phone_number
        }
      });
      if (authError) throw authError;

      // 2. Update Profiles table
      const { error: dbError } = await supabase
        .from('profiles')
        .update({
          full_name: updatedUser.name,
          avatar_url: updatedUser.avatar,
          updated_at: new Date().toISOString()
        })
        .eq('id', updatedUser.id);

      if (dbError) throw dbError;

      toast.success('Profile synced with cloud');
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to sync profile: ' + error.message);
    }
  };

  const logout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    setShowLogoutModal(false);

    const logoutPromise = async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      setIsAuthenticated(false);
      setUser(null);
      localStorage.removeItem('contacts');
      localStorage.removeItem('messages');
      localStorage.removeItem('selectedChatId');
      setContacts([]);
      setMessages({});
      setSelectedChatId(null);
    };

    toast.promise(
      logoutPromise(),
      {
        loading: 'Logging out...',
        success: 'Logged out successfully!',
        error: (err) => `Logout failed: ${err.message}`,
      }
    );
  };

  const handleTyping = (isTyping) => {
    if (!selectedChatId || !user) return;

    supabase.channel('public:messages').send({
      type: 'broadcast',
      event: 'typing',
      payload: {
        sender_id: user.id,
        receiver_id: selectedChatId,
        is_typing: isTyping
      }
    });
  };

  const currentChat = contacts.find(c => c.id === selectedChatId);
  const currentMessages = messages[selectedChatId] || [];
  const isTargetTyping = typingStatus[selectedChatId] || false;

  const sendMessage = async (text, type = 'text', targetChatId = selectedChatId) => {
    if (!targetChatId || !user || (!text.trim() && type === 'text')) return;

    try {
      const { error } = await supabase
        .from('messages')
        .insert([{
          sender_id: user.id,
          receiver_id: targetChatId,
          content: text,
          type: type,
          is_read: false
        }]);

      if (error) throw error;
    } catch (error) {
      console.error('Send error:', error);
      toast.error(`Error: ${error.message || 'Failed to send message'}`);
    }
  };

  const startCall = (contact, type) => {
    setCurrentCall({ contact, type });
  };

  if (loading) {
    return (
      <div className={`loading-screen ${theme}`}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="loading-spinner"
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className={theme}>
        <Toaster position="top-right" />
        <Login
          onLogin={handleLogin}
          t={t}
          currentLang={lang}
          onLanguageChange={(newLang) => {
            setLang(newLang);
            localStorage.setItem('appLanguage', newLang);
          }}
        />
      </div>
    );
  }

  return (
    <div className={`app-container ${theme}`}>
      <Toaster position="top-right" />

      {/* Universal Ambient Background */}
      <div className="ambient-background">
          <div className="ambient-orb orb-1"></div>
          <div className="ambient-orb orb-2"></div>
          <div className="ambient-orb orb-3"></div>
          <div className="glass-overlay"></div>
      </div>

      {!isSidebarHidden && (
        <Sidebar
          contacts={filteredContacts}
          onSelectChat={selectChat}
          activeChatId={selectedChatId}
          theme={theme}
          toggleTheme={toggleTheme}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onNewChat={startNewChat}
          onLogout={logout}
          onViewChange={setActiveView}
          onDeleteChat={deleteChat}
          activeView={activeView}
          user={user}
          onUpdateUser={handleUpdateUser}
          onSearchGlobal={handleGlobalSearch}
          t={t}
          onCreateGroup={async (name, members) => {
            const groupId = 'group_' + Date.now();
            const newGroup = {
              id: groupId,
              name: name,
              avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${name}`,
              lastMessage: "Group created",
              timestamp: "Just now",
              unread: 0,
              isGroup: true,
              members: [...members, user.id]
            };
            setContacts(prev => [newGroup, ...prev]);
            setSelectedChatId(groupId);
            toast.success(`Group "${name}" created!`);
            
            // Send a system message to initialize the group in database
            await sendMessage(`Group "${name}" was created`, 'text', groupId);
          }}
        />
      )}

      <main className={`main-content ${isSidebarHidden ? 'full-width' : ''}`}>
        {activeView === 'view-profile' ? (
          <ProfileView
            user={currentProfile}
            onBack={() => setActiveView('chats')}
            onDeleteChat={() => { deleteChat(currentProfile.id); setActiveView('chats'); }}
            onUpdateUser={handleUpdateUser}
            t={t}
          />
        ) : activeView === 'admin' ? (
          <AdminDashboard user={user} t={t} />
        ) : selectedChatId ? (
          <ChatWindow
            chat={currentChat}
            messages={currentMessages}
            onSendMessage={sendMessage}
            onTyping={handleTyping}
            isTyping={isTargetTyping}
            onDeleteMessage={(msgId) => deleteMessage(selectedChatId, msgId)}
            onViewProfile={() => viewProfile(currentChat)}
            onStartCall={(type) => startCall(currentChat, type)}
            onToggleSidebar={() => setIsSidebarHidden(!isSidebarHidden)}
            isSidebarHidden={isSidebarHidden}
            theme={theme}
            userId={user.id}
          />
        ) : (
          <div className="welcome-screen">
            <Logo size={80} />
            <h1>{t.welcome}</h1>
            <p>{t.select_chat}</p>
          </div>
        )}
      </main>

      <AnimatePresence>
        {showLogoutModal && (
          <LogoutModal
            onConfirm={confirmLogout}
            onCancel={() => setShowLogoutModal(false)}
            t={t}
          />
        )}
        {currentCall && (
          <CallScreen
            contact={currentCall.contact}
            type={currentCall.type}
            onEndCall={() => setCurrentCall(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
