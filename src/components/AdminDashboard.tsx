import React, { useState, useEffect } from 'react';
import { 
  Users, 
  MessageSquare, 
  Star, 
  HelpCircle, 
  CheckCircle2, 
  Clock, 
  Search, 
  Filter, 
  ChevronRight,
  Loader2,
  Trash2,
  Reply,
  ShieldCheck,
  LayoutDashboard,
  Bell,
  Settings,
  X,
  Plus,
  Mail,
  Phone,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  db, 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc,
  addDoc,
  serverTimestamp,
  getDocs,
  where
} from '../firebase';
import { Card } from './Card';
import { Badge } from './Badge';
import { cn } from '../lib/utils';

interface AdminDashboardProps {
  onBack: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBack }) => {
  const [activeSubTab, setActiveSubTab] = useState<'users' | 'reviews' | 'contacts' | 'feedback'>('users');
  const [users, setUsers] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    setLoading(true);
    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubReviews = onSnapshot(query(collection(db, 'reviews'), orderBy('timestamp', 'desc')), (snapshot) => {
      setReviews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubContacts = onSnapshot(query(collection(db, 'contacts'), orderBy('timestamp', 'desc')), (snapshot) => {
      setContacts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubFeedback = onSnapshot(query(collection(db, 'feedback'), orderBy('timestamp', 'desc')), (snapshot) => {
      setFeedback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    setLoading(false);
    return () => {
      unsubUsers();
      unsubReviews();
      unsubContacts();
      unsubFeedback();
    };
  }, []);

  const handleReplyReview = async (reviewId: string) => {
    if (!replyText.trim()) return;
    try {
      await updateDoc(doc(db, 'reviews', reviewId), {
        adminReply: replyText,
        repliedAt: new Date().toISOString()
      });
      setReplyingTo(null);
      setReplyText('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveContact = async (contactId: string) => {
    try {
      await updateDoc(doc(db, 'contacts', contactId), {
        status: 'resolved'
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await deleteDoc(doc(db, 'reviews', reviewId));
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <Badge variant="success">Admin Panel</Badge>
          <h2 className="text-4xl font-bold mt-2">Management Dashboard</h2>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="px-4 py-2 bg-stone-100 text-stone-600 rounded-xl font-sans font-medium hover:bg-stone-200 transition-all"
          >
            Switch to User View
          </button>
          <div className="w-12 h-12 bg-orange-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-200">
            <ShieldCheck size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { id: 'users', label: 'Users', icon: Users, count: users.length, color: 'orange' },
          { id: 'reviews', label: 'Reviews', icon: Star, count: reviews.length, color: 'amber' },
          { id: 'contacts', label: 'Contacts', icon: Mail, count: contacts.length, color: 'blue' },
          { id: 'feedback', label: 'Feedback', icon: MessageSquare, count: feedback.length, color: 'stone' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={cn(
              "p-6 rounded-3xl border-2 transition-all text-left group",
              activeSubTab === tab.id 
                ? `bg-white border-orange-500 shadow-xl shadow-orange-50` 
                : "bg-white border-stone-100 hover:border-stone-200"
            )}
          >
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-colors",
              activeSubTab === tab.id ? "bg-orange-600 text-white" : "bg-stone-100 text-stone-400 group-hover:bg-stone-200"
            )}>
              <tab.icon size={24} />
            </div>
            <p className="text-sm text-stone-400 font-sans uppercase tracking-widest mb-1">{tab.label}</p>
            <p className="text-3xl font-bold">{tab.count}</p>
          </button>
        ))}
      </div>

      <Card className="p-0 overflow-hidden border-stone-100">
        <div className="p-6 border-b border-stone-100 bg-stone-50/50 flex items-center justify-between">
          <h3 className="text-xl font-bold capitalize">{activeSubTab} Management</h3>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
              <input 
                type="text" 
                placeholder="Search..."
                className="pl-10 pr-4 py-2 bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-sans text-sm w-48"
              />
            </div>
            <button className="p-2 bg-white border border-stone-200 rounded-xl text-stone-400 hover:text-stone-600 transition-colors">
              <Filter size={18} />
            </button>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-stone-400">
              <Loader2 className="animate-spin mb-4" size={40} />
              <p className="font-sans">Loading data...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeSubTab === 'users' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-sans">
                    <thead>
                      <tr className="text-xs text-stone-400 uppercase tracking-widest border-b border-stone-100">
                        <th className="pb-4 font-semibold">User</th>
                        <th className="pb-4 font-semibold">Role</th>
                        <th className="pb-4 font-semibold">Location</th>
                        <th className="pb-4 font-semibold">Last Active</th>
                        <th className="pb-4 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-50">
                      {users.map((user) => (
                        <tr key={user.id} className="group hover:bg-stone-50/50 transition-colors">
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-stone-100 overflow-hidden">
                                <img src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} alt="" />
                              </div>
                              <div>
                                <p className="font-bold text-stone-900">{user.displayName}</p>
                                <p className="text-xs text-stone-400">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4">
                            <Badge variant={user.role === 'admin' ? 'success' : 'neutral'}>{user.role}</Badge>
                          </td>
                          <td className="py-4 text-sm text-stone-600">{user.location || 'Not set'}</td>
                          <td className="py-4 text-sm text-stone-400">
                            {user.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : 'Never'}
                          </td>
                          <td className="py-4">
                            <button className="p-2 text-stone-300 hover:text-orange-600 transition-colors">
                              <Settings size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeSubTab === 'reviews' && (
                <div className="grid grid-cols-1 gap-6">
                  {reviews.map((review) => (
                    <Card key={review.id} className="bg-stone-50/50 border-stone-100">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-white overflow-hidden border border-stone-100">
                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${review.uid}`} alt="" />
                          </div>
                          <div>
                            <p className="font-bold">{review.userName || 'Anonymous Farmer'}</p>
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  size={12} 
                                  className={cn(i < review.rating ? "text-amber-400 fill-amber-400" : "text-stone-200")} 
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-stone-400 font-sans">
                          {new Date(review.timestamp?.seconds * 1000).toLocaleDateString()}
                        </p>
                      </div>
                      <p className="text-stone-600 text-sm font-sans mb-4 leading-relaxed">{review.comment}</p>
                      
                      {review.adminReply ? (
                        <div className="bg-white p-4 rounded-2xl border border-orange-100 mt-4">
                          <div className="flex items-center gap-2 mb-2">
                            <ShieldCheck size={14} className="text-orange-600" />
                            <span className="text-xs font-bold text-orange-900 uppercase tracking-widest">Admin Response</span>
                          </div>
                          <p className="text-sm text-stone-600 font-sans italic">"{review.adminReply}"</p>
                        </div>
                      ) : (
                        <div className="mt-4">
                          {replyingTo === review.id ? (
                            <div className="space-y-3">
                              <textarea 
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Write your response..."
                                className="w-full p-3 bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-sans text-sm"
                                rows={3}
                              />
                              <div className="flex justify-end gap-2">
                                <button 
                                  onClick={() => setReplyingTo(null)}
                                  className="px-4 py-2 text-stone-400 hover:text-stone-600 transition-colors text-sm font-sans"
                                >
                                  Cancel
                                </button>
                                <button 
                                  onClick={() => handleReplyReview(review.id)}
                                  className="px-4 py-2 bg-orange-600 text-white rounded-xl text-sm font-sans font-bold hover:bg-orange-700 transition-all"
                                >
                                  Post Reply
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button 
                              onClick={() => setReplyingTo(review.id)}
                              className="flex items-center gap-2 text-orange-600 hover:text-orange-700 transition-colors text-sm font-sans font-bold"
                            >
                              <Reply size={16} />
                              Reply to Review
                            </button>
                          )}
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}

              {activeSubTab === 'contacts' && (
                <div className="space-y-4">
                  {contacts.map((contact) => (
                    <Card key={contact.id} className={cn(
                      "border-l-4 transition-all",
                      contact.status === 'resolved' ? "border-l-stone-200 opacity-60" : "border-l-blue-500 bg-blue-50/30"
                    )}>
                      <div className="flex items-start justify-between">
                        <div className="flex gap-4">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 border border-blue-100 shadow-sm">
                            <Mail size={20} />
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <h4 className="font-bold text-stone-900">{contact.subject || 'Support Request'}</h4>
                              <Badge variant={contact.status === 'resolved' ? 'neutral' : 'info'}>{contact.status}</Badge>
                            </div>
                            <p className="text-sm text-stone-500 font-sans mb-3">From: {contact.userName} ({contact.email})</p>
                            <p className="text-stone-700 text-sm font-sans leading-relaxed bg-white/50 p-4 rounded-2xl border border-stone-100">
                              {contact.message}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-stone-400 font-sans mb-4">
                            {new Date(contact.timestamp?.seconds * 1000).toLocaleString()}
                          </p>
                          {contact.status !== 'resolved' && (
                            <button 
                              onClick={() => handleResolveContact(contact.id)}
                              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-sans font-bold hover:bg-blue-700 transition-all"
                            >
                              Mark as Resolved
                            </button>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {activeSubTab === 'feedback' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {feedback.map((f) => (
                    <Card key={f.id} className="bg-white border-stone-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <MessageSquare size={16} className="text-stone-400" />
                          <span className="text-xs font-bold text-stone-400 uppercase tracking-widest">App Feedback</span>
                        </div>
                        <span className="text-xs text-stone-300 font-sans">
                          {new Date(f.timestamp?.seconds * 1000).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-stone-700 font-sans text-sm leading-relaxed mb-4">"{f.message}"</p>
                      <div className="flex items-center gap-2 text-xs text-stone-400 font-sans">
                        <UserIcon size={12} />
                        <span>{f.email || 'Anonymous'}</span>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
