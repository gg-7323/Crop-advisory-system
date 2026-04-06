/**
 * AgroSmart Tech Stack:
 * - Frontend: React 19, Vite, TypeScript, Tailwind CSS 4
 * - Animations: Motion (motion/react)
 * - Icons: Lucide React
 * - Data Visualization: Recharts
 * - AI: Google Gemini API (@google/genai)
 * - Backend/Database: Firebase (Firestore, Auth)
 * - Mapping: Leaflet, React-Leaflet
 */

import React, { useState, useEffect } from 'react';
import { AIChatbot } from './components/AIChatbot';
import { 
  Cloud, 
  Droplets, 
  Thermometer, 
  Sprout, 
  Calendar, 
  MapPin, 
  Search, 
  ChevronRight,
  Wind,
  Sun,
  AlertCircle,
  CheckCircle,
  X,
  History,
  Info,
  Trash2,
  Plus,
  Map as MapIcon,
  MessageSquare,
  Filter,
  ArrowLeft,
  TrendingUp,
  CloudRain,
  Users,
  Camera,
  Upload,
  HardDrive,
  Settings,
  Bell,
  LayoutDashboard,
  HelpCircle,
  BookOpen,
  Star,
  MessageCircle,
  CheckCircle2,
  Circle,
  Clock,
  Check,
  Tag,
  Zap,
  Sparkles,
  User as UserIcon,
  LogOut,
  LogIn,
  Menu,
  MoreHorizontal,
  Share2,
  Download,
  ExternalLink,
  Shield,
  Lock,
  Eye,
  EyeOff,
  Mail,
  Phone,
  Globe,
  Languages,
  Mic,
  Volume2,
  Leaf,
  Loader2,
  ChevronDown,
  ChevronUp,
  Heart,
  Calendar as CalendarIcon,
  AlertTriangle,
  Bug,
  RefreshCw,
  Send,
  Scale,
  Columns,
  Compass
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  Legend
} from 'recharts';
import Markdown from 'react-markdown';
import { 
  getAIWeatherAdvice, 
  getCropRecommendations, 
  getManagementAdvice, 
  getSeasonalCalendar,
  getCropRotationAdvice,
  getPestAndDiseaseAlerts,
  getCriticalWeatherAlerts,
  getHistoricalWeatherImpact,
  getCompanionPlantingInsights,
  getMarketInsights,
  analyzePlantAndSoilHealth,
  getDetailedWeatherData,
  getCompleteWeatherData,
  getDetailedCropInfo,
  CropRecommendation,
  SeasonalCrop,
  WeatherData,
  onRateLimitChange
} from './services/geminiService';
import { cn } from './lib/utils';
import {
  enrichRecommendationImages,
  getCropImage as getFallbackImage,
  normalizeRecommendationImages,
} from './lib/cropImages';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot,
  collection,
  query,
  orderBy,
  addDoc,
  serverTimestamp,
  deleteDoc,
  updateDoc,
  User,
  OperationType,
  handleFirestoreError,
  limit
} from './firebase';

import { Auth } from './components/Auth';
import { AdminDashboard } from './components/AdminDashboard';
import { Card } from './components/Card';
import { Badge } from './components/Badge';
import { WeatherRadar } from './components/WeatherRadar';
import { CameraCapture } from './components/CameraCapture';
import { DrivePicker } from './components/DrivePicker';
import { SoilHealthTrends } from './components/SoilHealthTrends';

// --- Main App ---

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const SoilHealthChart = ({ data }: { data: any[] }) => {
  if (!data || data.length === 0) return null;

  return (
    <div className="h-[300px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            stroke="#888888" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
          />
          <YAxis 
            stroke="#888888" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="ph" 
            name="pH Level" 
            stroke="#f97316" 
            strokeWidth={3} 
            dot={{ r: 4, fill: '#f97316' }} 
            activeDot={{ r: 6 }} 
          />
          <Line 
            type="monotone" 
            dataKey="n" 
            name="Nitrogen (N)" 
            stroke="#22c55e" 
            strokeWidth={2} 
            dot={{ r: 3 }} 
          />
          <Line 
            type="monotone" 
            dataKey="p" 
            name="Phosphorus (P)" 
            stroke="#3b82f6" 
            strokeWidth={2} 
            dot={{ r: 3 }} 
          />
          <Line 
            type="monotone" 
            dataKey="k" 
            name="Potassium (K)" 
            stroke="#a855f7" 
            strokeWidth={2} 
            dot={{ r: 3 }} 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<'user' | 'admin'>('user');
  const [showAuth, setShowAuth] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [mapLocation, setMapLocation] = useState('California');
  const [searchLocation, setSearchLocation] = useState('California');
  const [showDetailedResults, setShowDetailedResults] = useState(false);
  const [weatherAdvice, setWeatherAdvice] = useState('');
  const [weatherData, setWeatherData] = useState<WeatherData | null>({
    location: 'California',
    temperature: 24,
    humidity: 65,
    condition: 'Sunny',
    windSpeed: 12,
    pressure: 1012,
    visibility: 10,
    scenario: 'Clear skies with mild breeze',
    timestamp: new Date().toISOString(),
    forecast: []
  });
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [soilType, setSoilType] = useState('Loamy');
  const [soilAnalysis, setSoilAnalysis] = useState('pH: 6.5, N: 50mg/kg, P: 30mg/kg, K: 150mg/kg');
  const [farmArea, setFarmArea] = useState<number>(5);
  const [season, setSeason] = useState('Spring');
  const [activeTab, setActiveTab] = useState<'weather' | 'recommend' | 'manage' | 'calendar' | 'map' | 'profile' | 'dashboard' | 'settings' | 'admin'>('dashboard');
  const [settingsView, setSettingsView] = useState<'main' | 'discussion' | 'reviews' | 'help' | 'guide' | 'support' | 'feedback'>('main');
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);
  const [selectedCropDetails, setSelectedCropDetails] = useState<CropRecommendation | null>(null);
  const [managementAdvice, setManagementAdvice] = useState('');
  const [seasonalCalendar, setSeasonalCalendar] = useState<SeasonalCrop[]>([]);
  const [pestAlerts, setPestAlerts] = useState('');
  const [rotationAdvice, setRotationAdvice] = useState('');
  const [weatherAlerts, setWeatherAlerts] = useState<string>('');
  const [currentStage, setCurrentStage] = useState('Vegetative');
  const [rotationHistory, setRotationHistory] = useState<{ id: string; cropName: string; season: string; impact: string; weatherImpact?: string; ph: number; nitrogen: number; phosphorus: number; potassium: number; date: any }[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [companionPlanting, setCompanionPlanting] = useState('');
  const [marketInsights, setMarketInsights] = useState('');
  const [comparisonList, setComparisonList] = useState<CropRecommendation[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  
  // Filter states
  const [minSuitability, setMinSuitability] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPlantingTime, setFilterPlantingTime] = useState('');
  const [filterHarvestTime, setFilterHarvestTime] = useState('');
  const [filterSoilReq, setFilterSoilReq] = useState('');
  const [sowingMonth, setSowingMonth] = useState('');
  const [harvestingMonth, setHarvestingMonth] = useState('');

  // Health Analysis state
  const [analysisResult, setAnalysisResult] = useState('');
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [showDrive, setShowDrive] = useState(false);
  const [apiKeyRequired, setApiKeyRequired] = useState(false);

  // Notifications
  const [notifications, setNotifications] = useState<{ id: string; title: string; message: string; type: 'info' | 'warning' | 'success'; date: Date }[]>([
    { id: '1', title: 'Irrigation Alert', message: 'Low soil moisture detected in Sector A. Scheduled irrigation in 2 hours.', type: 'warning', date: new Date() },
    { id: '2', title: 'Weather Update', message: 'Heavy rain expected tomorrow. Consider delaying fertilization.', type: 'info', date: new Date() },
    { id: '3', title: 'Task Completed', message: 'Pest control for Corn (Vegetative) successfully logged.', type: 'success', date: new Date() }
  ]);

  // Feedback state
  const [feedback, setFeedback] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [discussions, setDiscussions] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [newDiscussionMessage, setNewDiscussionMessage] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [isSubmittingDiscussion, setIsSubmittingDiscussion] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  // Task state
  const [tasks, setTasks] = useState<{ id: string; title: string; priority: 'High' | 'Medium' | 'Low'; completed: boolean; cropName: string; createdAt: any }[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // --- Firebase Auth & Profile Sync ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
      
      if (currentUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUserRole(data.role || 'user');
            setMapLocation(data.location || mapLocation);
            setSearchLocation(data.location || mapLocation);
            setSoilType(data.soilType || soilType);
            setSoilAnalysis(data.soilAnalysis || soilAnalysis);
            if (data.role === 'admin') {
              setActiveTab('admin');
              setIsAdminView(true);
            }
          } else {
            // Initialize user doc
            const initialRole = currentUser.email === 'sriramkrishnav4949@gmail.com' ? 'admin' : 'user';
            await setDoc(doc(db, 'users', currentUser.uid), {
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: currentUser.displayName,
              photoURL: currentUser.photoURL,
              location: mapLocation,
              soilType,
              soilAnalysis,
              role: initialRole,
              updatedAt: new Date().toISOString()
            });
            setUserRole(initialRole);
            if (initialRole === 'admin') {
              setActiveTab('admin');
              setIsAdminView(true);
            }
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}`);
        }
      } else {
        setUserRole('user');
        setIsAdminView(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setRotationHistory([]);
      return;
    }

    const rotationsRef = collection(db, 'users', user.uid, 'rotations');
    const q = query(rotationsRef, orderBy('date', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const history = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data(),
        date: doc.data().date?.toDate() || new Date()
      } as any));
      setRotationHistory(history);
    }, (error) => {
      if (error.code === 'unavailable') {
        console.warn("Rotations: Firestore is unavailable, retrying...");
      } else {
        handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/rotations`);
      }
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      return;
    }

    const tasksRef = collection(db, 'users', user.uid, 'tasks');
    const q = query(tasksRef, orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const taskList = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as any));
      setTasks(taskList);
    }, (error) => {
      if (error.code === 'unavailable') {
        console.warn("Tasks: Firestore is unavailable, retrying...");
      } else {
        handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/tasks`);
      }
    });

    return () => unsubscribe();
  }, [user]);

  const addTask = async () => {
    if (!user || !newTaskTitle.trim() || !selectedCrop) return;
    try {
      await addDoc(collection(db, 'users', user.uid, 'tasks'), {
        title: newTaskTitle,
        priority: newTaskPriority,
        completed: false,
        cropName: selectedCrop,
        createdAt: serverTimestamp()
      });
      setNewTaskTitle('');
      showToast("Task added!");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/tasks`);
    }
  };

  const toggleTask = async (taskId: string, completed: boolean) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid, 'tasks', taskId), {
        completed: !completed
      });
      if (!completed) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f97316', '#fb923c', '#fdba74']
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/tasks/${taskId}`);
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'tasks', taskId));
      showToast("Task deleted!");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/tasks/${taskId}`);
    }
  };

  const logRotation = async (crop: string, impact: string) => {
    if (!user) return;
    
    // Simple parsing of current soil analysis for history
    const ph = parseFloat(soilAnalysis.match(/pH:\s*([\d.]+)/)?.[1] || "6.5");
    const n = parseFloat(soilAnalysis.match(/N:\s*([\d.]+)/)?.[1] || "50");
    const p = parseFloat(soilAnalysis.match(/P:\s*([\d.]+)/)?.[1] || "30");
    const k = parseFloat(soilAnalysis.match(/K:\s*([\d.]+)/)?.[1] || "150");

    try {
      const weatherImpact = await getHistoricalWeatherImpact(crop, mapLocation, season);
      await addDoc(collection(db, 'users', user.uid, 'rotations'), {
        cropName: crop,
        season,
        impact,
        weatherImpact,
        ph,
        nitrogen: n,
        phosphorus: p,
        potassium: k,
        date: serverTimestamp()
      });
      showToast("Rotation logged successfully!");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/rotations`);
    }
  };

  useEffect(() => {
    if (!db || !isAuthReady) return;
    const q = query(collection(db, 'discussions'), orderBy('createdAt', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setDiscussions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      if (error.code === 'unavailable') {
        console.warn("Discussions: Firestore is unavailable, retrying...");
      } else {
        handleFirestoreError(error, OperationType.GET, 'discussions');
      }
    });
    return () => unsubscribe();
  }, [db, isAuthReady]);

  useEffect(() => {
    if (!db || !isAuthReady) return;
    const q = query(collection(db, 'reviews'), orderBy('timestamp', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReviews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      if (error.code === 'unavailable') {
        console.warn("Reviews: Firestore is unavailable, retrying...");
      } else {
        handleFirestoreError(error, OperationType.GET, 'reviews');
      }
    });
    return () => unsubscribe();
  }, [db, isAuthReady]);

  const submitDiscussion = async () => {
    if (!user || !newDiscussionMessage.trim()) return;
    setIsSubmittingDiscussion(true);
    try {
      await addDoc(collection(db, 'discussions'), {
        uid: user.uid,
        authorName: user.displayName || 'Anonymous',
        authorPhoto: user.photoURL || '',
        message: newDiscussionMessage.trim(),
        createdAt: serverTimestamp()
      });
      setNewDiscussionMessage('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'discussions');
    } finally {
      setIsSubmittingDiscussion(false);
    }
  };

  const submitReview = async () => {
    if (!user || !newReviewComment.trim() || !newReviewTitle.trim()) return;
    setIsSubmittingReview(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        uid: user.uid,
        userName: user.displayName || 'Anonymous',
        title: newReviewTitle.trim(),
        comment: newReviewComment.trim(),
        rating: newReviewRating,
        timestamp: serverTimestamp()
      });
      setNewReviewComment('');
      setNewReviewTitle('');
      setNewReviewRating(5);
      setShowReviewForm(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
    } finally {
      setIsSubmittingReview(false);
    }
  };
  const submitContact = async () => {
    if (!user || !contactMessage.trim() || !contactSubject.trim()) return;
    setIsSubmittingContact(true);
    try {
      await addDoc(collection(db, 'contacts'), {
        uid: user.uid,
        userName: user.displayName || 'Anonymous',
        email: user.email,
        subject: contactSubject.trim(),
        message: contactMessage.trim(),
        status: 'pending',
        timestamp: serverTimestamp()
      });
      setContactMessage('');
      setContactSubject('');
      showToast("Message sent successfully! We'll get back to you soon.");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'contacts');
    } finally {
      setIsSubmittingContact(false);
    }
  };
  const submitFeedback = async () => {
    if (!user || !feedback.trim()) return;
    setIsSubmittingFeedback(true);
    try {
      await addDoc(collection(db, 'feedback'), {
        uid: user.uid,
        email: user.email,
        message: feedback,
        timestamp: serverTimestamp()
      });
      setFeedback('');
      showToast("Thank you for your feedback!");
    } catch (error) {
      console.error("Feedback error", error);
      showToast("Failed to submit feedback", "error");
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const deleteRotation = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'rotations', id));
      showToast("Rotation deleted!");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/rotations/${id}`);
    }
  };

  const saveProfile = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'users', user.uid), {
        location,
        soilType,
        soilAnalysis,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      showToast("Farm details saved successfully!");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    setShowAuth(true);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setActiveTab('weather');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const weatherFetchingRef = React.useRef(false);
  const recommendationsFetchingRef = React.useRef(false);
  const calendarFetchingRef = React.useRef(false);
  const managementFetchingRef = React.useRef(false);
  const companionFetchingRef = React.useRef(false);

  const fetchWeather = async (locationOverride?: string) => {
    const location = locationOverride || mapLocation;
    if (weatherFetchingRef.current) return;
    weatherFetchingRef.current = true;
    setLoading(true);
    try {
      const { advice, alerts, detailed } = await getCompleteWeatherData(location);
      setWeatherAdvice(advice || '');
      if (alerts && !alerts.includes("No active critical weather alerts")) {
        setWeatherAlerts(alerts);
      } else {
        setWeatherAlerts('');
      }
      if (detailed) {
        setWeatherData(detailed);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      weatherFetchingRef.current = false;
    }
  };

  useEffect(() => {
    if (selectedCropDetails) {
      if (companionFetchingRef.current) return;
      companionFetchingRef.current = true;
      setLoading(true);
      getCompanionPlantingInsights(selectedCropDetails.cropName)
        .then(setCompanionPlanting)
        .catch(console.error)
        .finally(() => {
          setLoading(false);
          companionFetchingRef.current = false;
        });
    } else {
      setCompanionPlanting('');
    }
  }, [selectedCropDetails]);

  const handleSelectCropDetails = async (crop: CropRecommendation) => {
    setSelectedCropDetails(crop);
    
    // Check if we need to fetch more details
    if (!crop.varieties || !crop.marketPrice || !crop.yieldStrategy) {
      setLoading(true);
      try {
        const details = await getDetailedCropInfo(crop.cropName, mapLocation, soilType);
        if (details) {
          setSelectedCropDetails(prev => prev ? { ...prev, ...details } : null);
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const fetchRecommendations = async (locationOverride?: string) => {
    const location = locationOverride || mapLocation;
    if (recommendationsFetchingRef.current) return;
    recommendationsFetchingRef.current = true;
    setLoading(true);
    setShowDetailedResults(true);
    setApiKeyRequired(false);
    try {
      const recs = await getCropRecommendations(location, soilType, soilAnalysis, season, sowingMonth, harvestingMonth);
      const normalizedRecommendations = normalizeRecommendationImages(recs);
      setRecommendations(normalizedRecommendations);

      const enrichedRecommendations = await enrichRecommendationImages(normalizedRecommendations);
      setRecommendations(enrichedRecommendations);
      
      if (searchQuery) {
        const insights = await getMarketInsights(searchQuery, location);
        setMarketInsights(insights);
      }
    } catch (error: any) {
      console.error(error);
      if (error.message === 'API_KEY_REQUIRED') {
        setApiKeyRequired(true);
      } else {
        showToast("Failed to fetch recommendations. Please try again.", "error");
      }
    } finally {
      setLoading(false);
      recommendationsFetchingRef.current = false;
    }
  };

  const processImage = async (base64: string, mimeType: string) => {
    setSelectedImage(`data:${mimeType};base64,${base64}`);
    setAnalysisLoading(true);
    try {
      const result = await analyzePlantAndSoilHealth(base64, mimeType);
      setAnalysisResult(result);
    } catch (error) {
      console.error("Analysis failed", error);
      showToast("Failed to analyze health", "error");
    } finally {
      setAnalysisLoading(false);
    }
  };

  const analyzeHealth = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = (reader.result as string).split(',')[1];
      processImage(base64, file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleCapture = (base64: string) => {
    processImage(base64, 'image/jpeg');
    setShowCamera(false);
  };

  const handleDriveSelect = (base64: string, mimeType: string) => {
    processImage(base64, mimeType);
    setShowDrive(false);
  };

  const fetchCalendar = async (locationOverride?: string) => {
    const location = locationOverride || mapLocation;
    if (calendarFetchingRef.current) return;
    calendarFetchingRef.current = true;
    setLoading(true);
    setApiKeyRequired(false);
    try {
      const calendar = await getSeasonalCalendar(location, soilType);
      setSeasonalCalendar(calendar);
    } catch (error: any) {
      console.error(error);
      if (error.message === 'API_KEY_REQUIRED') {
        setApiKeyRequired(true);
      }
    } finally {
      setLoading(false);
      calendarFetchingRef.current = false;
    }
  };

  const fetchManagement = async (crop: string, stage: string = 'Vegetative', locationOverride?: string) => {
    const location = locationOverride || mapLocation;
    if (managementFetchingRef.current) return;
    managementFetchingRef.current = true;
    setLoading(true);
    setSelectedCrop(crop);
    setCurrentStage(stage);
    try {
      const advice = await getManagementAdvice(crop, stage, weatherAdvice);
      setManagementAdvice(advice || '');
      
      const pests = await getPestAndDiseaseAlerts(crop, stage, location, weatherAdvice);
      setPestAlerts(pests || '');
      
      const nextSeason = season === 'Spring' ? 'Summer' : season === 'Summer' ? 'Autumn' : season === 'Autumn' ? 'Winter' : 'Spring';
      const rotation = await getCropRotationAdvice(crop, location, soilType, nextSeason);
      setRotationAdvice(rotation || '');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      managementFetchingRef.current = false;
    }
  };

  const handleShare = (title: string, text: string) => {
    if (navigator.share) {
      navigator.share({
        title,
        text,
        url: window.location.href,
      }).catch(console.error);
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(`${title}\n\n${text}`).then(() => {
        showToast("Copied to clipboard!");
      });
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const unsubscribe = onRateLimitChange((limited) => {
      setRateLimited(limited);
      if (limited) {
        showToast("AI Rate Limit reached. Pausing for 60 seconds to reset quota.", "error");
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchWeather();
    }, 1000); // Debounce mapLocation changes by 1s
    return () => clearTimeout(timer);
  }, [mapLocation]);

  const toggleComparison = (crop: CropRecommendation) => {
    setComparisonList(prev => {
      const exists = prev.find(c => c.cropName === crop.cropName);
      if (exists) {
        return prev.filter(c => c.cropName !== crop.cropName);
      }
      if (prev.length >= 3) {
        showToast("You can compare up to 3 crops at once.", "error");
        return prev;
      }
      return [...prev, crop];
    });
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleOpenSelectKey = async () => {
    try {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      setApiKeyRequired(false);
    } catch (e) {
      console.error("Failed to open key selector", e);
    }
  };

  const navTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'weather', label: 'Weather', icon: Cloud },
    { id: 'recommend', label: 'Recommend', icon: Sprout },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'manage', label: 'Manage', icon: Compass },
    { id: 'map', label: 'Map', icon: MapIcon },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-stone-900 font-serif flex">
      {rateLimited && (
        <div className="fixed top-0 left-0 w-full bg-red-600 text-white py-3 px-4 z-[200] flex items-center justify-center gap-3 font-sans font-bold shadow-xl animate-pulse">
          <AlertTriangle size={20} />
          <span>AI Quota Exceeded. Pausing all AI requests for 60 seconds to allow reset.</span>
          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin ml-2" />
        </div>
      )}
      {/* Top Center Popup */}
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 bg-orange-600 text-white rounded-2xl shadow-2xl flex items-center gap-3 font-sans font-bold text-sm"
        >
          <Sparkles size={18} className="animate-pulse" />
          Need help? Try our AgroMate AI, on the bottom right corner!
          <button onClick={(e) => {
            const target = e.currentTarget.parentElement;
            if (target) target.style.display = 'none';
          }} className="ml-4 p-1 hover:bg-white/20 rounded-lg transition-colors">
            <X size={16} />
          </button>
        </motion.div>
      </AnimatePresence>

      {/* Sidebar Navigation */}
      <aside 
        className={cn(
          "fixed left-0 top-0 h-full bg-white text-stone-900 flex flex-col z-50 transition-all duration-300 border-r border-stone-200",
          isSidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="p-6 flex items-center gap-3 border-b border-stone-100">
          <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-900/20 flex-shrink-0">
            <Leaf size={24} />
          </div>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h1 className="text-xl font-bold tracking-tight font-sans text-stone-900">AgroMate</h1>
              <p className="text-[10px] text-stone-400 font-sans uppercase tracking-widest">Precision Ag</p>
            </motion.div>
          )}
        </div>

        <nav className="flex-1 py-8 px-4 space-y-2">
          {navTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setIsAdminView(false);
                if (tab.id === 'calendar' && seasonalCalendar.length === 0) fetchCalendar();
              }}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all group",
                activeTab === tab.id && !isAdminView 
                  ? "bg-orange-600 text-white shadow-lg shadow-orange-900/20" 
                  : "text-stone-500 hover:bg-stone-50 hover:text-stone-900"
              )}
            >
              <tab.icon size={22} className={cn(
                "flex-shrink-0 transition-transform group-hover:scale-110",
                activeTab === tab.id && !isAdminView ? "text-white" : "text-stone-400"
              )} />
              {isSidebarOpen && (
                <span className="font-sans font-medium text-sm">{tab.label}</span>
              )}
            </button>
          ))}

          {userRole === 'admin' && (
            <button
              onClick={() => {
                setActiveTab('admin');
                setIsAdminView(true);
              }}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all group",
                isAdminView 
                  ? "bg-orange-600 text-white shadow-lg shadow-orange-900/50" 
                  : "text-stone-500 hover:bg-stone-50 hover:text-stone-900"
              )}
            >
              <Settings size={22} className={cn(
                "flex-shrink-0 transition-transform group-hover:scale-110",
                isAdminView ? "text-white" : "text-stone-500"
              )} />
              {isSidebarOpen && (
                <span className="font-sans font-medium text-sm">Admin Panel</span>
              )}
            </button>
          )}
        </nav>

        <div className="p-4 border-t border-stone-100">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center justify-center p-3 hover:bg-stone-50 rounded-xl transition-colors text-stone-400"
          >
            <Menu size={20} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={cn(
        "flex-1 flex flex-col transition-all duration-300 bg-white",
        isSidebarOpen ? "ml-64" : "ml-20"
      )}>
        {/* Header */}
        <header className="border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-40 h-20 flex items-center px-8 justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold font-sans text-stone-900">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold font-sans">{user.displayName}</p>
                  <p className="text-[10px] text-stone-400 font-sans uppercase tracking-widest">{userRole}</p>
                </div>
                <button 
                  onClick={() => {
                    setActiveTab('profile');
                    setIsAdminView(false);
                  }}
                  className="w-10 h-10 rounded-full border-2 border-orange-500 overflow-hidden hover:scale-105 transition-transform shadow-md"
                >
                  <img src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} alt="Profile" referrerPolicy="no-referrer" />
                </button>
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="flex items-center gap-2 px-6 py-2.5 bg-orange-600 text-white rounded-2xl text-sm font-medium hover:bg-orange-700 transition-all shadow-lg shadow-orange-200"
              >
                <LogIn size={18} />
                Sign In
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-8 lg:p-12">
          <AnimatePresence mode="wait">
            {showAuth ? (
              <Auth 
                onBack={() => setShowAuth(false)} 
                onSuccess={() => setShowAuth(false)} 
              />
            ) : (
              <>
                {weatherAlerts && activeTab !== 'settings' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-8 overflow-hidden"
                  >
                <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 flex items-start gap-4 shadow-sm">
                  <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 flex-shrink-0">
                    <AlertTriangle size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-amber-900 font-sans mb-1">Critical Weather Alert</h3>
                    <p className="text-amber-800 font-sans text-sm leading-relaxed">{weatherAlerts}</p>
                  </div>
                  <button 
                    onClick={() => setWeatherAlerts('')}
                    className="p-2 hover:bg-amber-100 rounded-xl text-amber-400 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
              </motion.div>
            )}

          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className={`fixed bottom-8 right-8 z-50 px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 font-sans ${
                toast.type === 'success' ? 'bg-orange-600 text-white' : 'bg-red-600 text-white'
              }`}
            >
              {toast.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
              {toast.message}
            </motion.div>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Sidebar / Controls */}
            {activeTab !== 'settings' && (
              <div className="lg:col-span-4 space-y-6">
                {activeTab === 'dashboard' && (
                  <Card className="bg-orange-900 text-white border-none space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold uppercase tracking-widest text-orange-400 font-sans">Notifications</h3>
                      <Bell size={18} className="text-orange-400" />
                    </div>
                    <div className="space-y-4">
                      {notifications.map(n => (
                        <div key={n.id} className="p-3 bg-white/10 rounded-2xl border border-white/10">
                          <div className="flex items-center gap-2 mb-1">
                            {n.type === 'warning' ? <AlertTriangle size={14} className="text-orange-400" /> : n.type === 'success' ? <CheckCircle2 size={14} className="text-orange-400" /> : <Info size={14} className="text-blue-400" />}
                            <span className="text-xs font-bold font-sans">{n.title}</span>
                          </div>
                          <p className="text-[11px] text-orange-100 font-sans leading-relaxed">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
                <Card className="space-y-6">
                  <div>
                    <label className="block text-xs font-semibold text-stone-400 uppercase tracking-widest mb-2 font-sans">Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                      <input 
                        type="text" 
                        value={searchLocation}
                        onChange={(e) => setSearchLocation(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            setMapLocation(searchLocation);
                          }
                        }}
                        className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-sans"
                        placeholder="Enter region..."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-400 uppercase tracking-widest mb-2 font-sans">Soil Type</label>
                      <select 
                        value={soilType}
                        onChange={(e) => setSoilType(e.target.value)}
                        className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none font-sans"
                      >
                        <option>Loamy</option>
                        <option>Sandy</option>
                        <option>Clay</option>
                        <option>Silty</option>
                        <option>Peaty</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-400 uppercase tracking-widest mb-2 font-sans">Season</label>
                      <select 
                        value={season}
                        onChange={(e) => setSeason(e.target.value)}
                        className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none font-sans"
                      >
                        <option>Spring</option>
                        <option>Summer</option>
                        <option>Autumn</option>
                        <option>Winter</option>
                      </select>
                    </div>
                  </div>

                  {activeTab === 'recommend' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-stone-400 uppercase tracking-widest mb-2 font-sans">Sowing Month</label>
                        <select 
                          value={sowingMonth}
                          onChange={(e) => setSowingMonth(e.target.value)}
                          className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none font-sans text-sm"
                        >
                          <option value="">Any Month</option>
                          {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-400 uppercase tracking-widest mb-2 font-sans">Harvest Month</label>
                        <select 
                          value={harvestingMonth}
                          onChange={(e) => setHarvestingMonth(e.target.value)}
                          className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none font-sans text-sm"
                        >
                          <option value="">Any Month</option>
                          {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-stone-400 uppercase tracking-widest mb-2 font-sans">Soil Analysis (pH, NPK)</label>
                    <textarea 
                      value={soilAnalysis}
                      onChange={(e) => setSoilAnalysis(e.target.value)}
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-sans text-sm"
                      placeholder="e.g. pH: 6.5, N: 50mg/kg..."
                      rows={2}
                    />
                  </div>

                    <button 
                      onClick={() => {
                        const locationChanged = searchLocation !== mapLocation;
                        setMapLocation(searchLocation);
                        
                        if (activeTab === 'weather' || activeTab === 'map' || activeTab === 'dashboard') {
                          fetchWeather(searchLocation);
                        } else if (activeTab === 'calendar') {
                          fetchCalendar(searchLocation);
                        } else if (activeTab === 'manage') {
                          fetchWeather(searchLocation);
                          if (selectedCrop) fetchManagement(selectedCrop, currentStage, searchLocation);
                        } else {
                          fetchRecommendations(searchLocation);
                        }
                      }}
                      disabled={loading}
                      className="w-full py-4 bg-stone-900 text-white rounded-2xl font-sans font-semibold hover:bg-stone-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
                      {activeTab === 'weather' || activeTab === 'map' || activeTab === 'dashboard' || activeTab === 'manage' ? 'Update Forecast' : 'Get Recommendations'}
                    </button>
                </Card>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-4 flex flex-col items-center justify-center text-center">
                    <Thermometer className="text-orange-500 mb-2" size={24} />
                    <span className="text-2xl font-bold font-sans">{weatherData?.temperature || '24'}°C</span>
                    <span className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Avg Temp</span>
                  </Card>
                  <Card className="p-4 flex flex-col items-center justify-center text-center">
                    <Droplets className="text-blue-500 mb-2" size={24} />
                    <span className="text-2xl font-bold font-sans">{weatherData?.humidity || '65'}%</span>
                    <span className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Humidity</span>
                  </Card>
                </div>
              </div>
            )}

            {/* Main Content Area */}
            <div className={activeTab === 'settings' ? "lg:col-span-12" : "lg:col-span-8"}>
              {apiKeyRequired && (
                <div className="mb-8 p-6 bg-orange-50 border border-orange-200 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-orange-100 rounded-2xl text-orange-600">
                      <AlertCircle size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-orange-900">API Key Required</h4>
                      <p className="text-sm text-orange-700">Advanced features like Google Search grounding require a paid API key.</p>
                      <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-xs font-bold underline text-orange-800">Learn about billing</a>
                    </div>
                  </div>
                  <button 
                    onClick={handleOpenSelectKey}
                    className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-2xl font-bold transition-all"
                  >
                    Select API Key
                  </button>
                </div>
              )}
              <AnimatePresence mode="wait">
              {activeTab === 'dashboard' && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <Badge variant="success">Overview</Badge>
                      <h2 className="text-4xl font-bold mt-2">Farm Dashboard</h2>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-stone-400 font-sans text-sm">Active Crops</p>
                        <p className="text-2xl font-bold font-sans">12</p>
                      </div>
                      <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
                        <LayoutDashboard size={24} />
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button 
                      onClick={() => setActiveTab('recommend')}
                      className="p-4 bg-white border border-stone-100 rounded-3xl hover:border-orange-500 transition-all group text-left"
                    >
                      <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600 mb-3 group-hover:scale-110 transition-transform">
                        <Sprout size={20} />
                      </div>
                      <p className="text-xs font-bold font-sans text-stone-900">New Crop</p>
                      <p className="text-[10px] text-stone-400 font-sans">Get Advice</p>
                    </button>
                    <button 
                      onClick={() => setActiveTab('weather')}
                      className="p-4 bg-white border border-stone-100 rounded-3xl hover:border-blue-500 transition-all group text-left"
                    >
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-3 group-hover:scale-110 transition-transform">
                        <Cloud size={20} />
                      </div>
                      <p className="text-xs font-bold font-sans text-stone-900">Weather</p>
                      <p className="text-[10px] text-stone-400 font-sans">Live Radar</p>
                    </button>
                    <button 
                      onClick={() => setActiveTab('manage')}
                      className="p-4 bg-white border border-stone-100 rounded-3xl hover:border-green-500 transition-all group text-left"
                    >
                      <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600 mb-3 group-hover:scale-110 transition-transform">
                        <Compass size={20} />
                      </div>
                      <p className="text-xs font-bold font-sans text-stone-900">Manage</p>
                      <p className="text-[10px] text-stone-400 font-sans">Farm Ops</p>
                    </button>
                    <button 
                      onClick={() => setActiveTab('calendar')}
                      className="p-4 bg-white border border-stone-100 rounded-3xl hover:border-purple-500 transition-all group text-left"
                    >
                      <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 mb-3 group-hover:scale-110 transition-transform">
                        <Calendar size={20} />
                      </div>
                      <p className="text-xs font-bold font-sans text-stone-900">Calendar</p>
                      <p className="text-[10px] text-stone-400 font-sans">Sowing Plan</p>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="bg-white border-stone-100">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold font-sans">Crop Lifecycle</h3>
                        <TrendingUp size={20} className="text-orange-500" />
                      </div>
                      <div className="space-y-6">
                        {[
                          { name: 'Corn', stage: 'Vegetative', progress: 60 },
                          { name: 'Wheat', stage: 'Flowering', progress: 85 },
                          { name: 'Soybeans', stage: 'Germination', progress: 25 }
                        ].map((c, i) => (
                          <div key={i} className="space-y-2">
                            <div className="flex justify-between text-sm font-sans">
                              <span className="font-bold">{c.name}</span>
                              <span className="text-stone-400">{c.stage}</span>
                            </div>
                            <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${c.progress}%` }}
                                className="h-full bg-orange-500"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>

                    <Card className="bg-white border-stone-100">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold font-sans">Soil Health Index</h3>
                        <Droplets size={20} className="text-blue-500" />
                      </div>
                      <div className="flex items-center justify-center py-4">
                        <div className="relative w-32 h-32">
                          <svg className="w-full h-full" viewBox="0 0 36 36">
                            <path
                              className="text-stone-100"
                              strokeDasharray="100, 100"
                              strokeWidth="3"
                              stroke="currentColor"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            <path
                              className="text-orange-500"
                              strokeDasharray="75, 100"
                              strokeWidth="3"
                              strokeLinecap="round"
                              stroke="currentColor"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-2xl font-bold font-sans">75</span>
                            <span className="text-[10px] text-stone-400 uppercase font-sans">Optimal</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-center text-stone-500 font-sans mt-4">Your soil health is 15% better than last month.</p>
                    </Card>

                    <Card className="bg-white border-stone-100">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold font-sans">Yield Forecast</h3>
                        <Sprout size={20} className="text-green-500" />
                      </div>
                      <div className="flex items-center justify-center py-4">
                        <div className="text-center">
                          <p className="text-4xl font-bold font-sans text-stone-900">+12%</p>
                          <p className="text-xs text-stone-400 uppercase font-sans mt-1">Expected Increase</p>
                        </div>
                      </div>
                      <p className="text-xs text-center text-stone-500 font-sans mt-4">Based on current soil health and weather patterns.</p>
                    </Card>
                  </div>


                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
                        <Thermometer size={20} />
                      </div>
                      <div>
                        <p className="text-[10px] text-stone-400 uppercase font-sans">Temp</p>
                        <p className="text-lg font-bold font-sans">{weatherData?.temperature}°C</p>
                      </div>
                    </Card>
                    <Card className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                        <Droplets size={20} />
                      </div>
                      <div>
                        <p className="text-[10px] text-stone-400 uppercase font-sans">Humidity</p>
                        <p className="text-lg font-bold font-sans">{weatherData?.humidity}%</p>
                      </div>
                    </Card>
                    <Card className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
                        <Wind size={20} />
                      </div>
                      <div>
                        <p className="text-[10px] text-stone-400 uppercase font-sans">Wind Speed</p>
                        <p className="text-lg font-bold font-sans">{weatherData?.windSpeed} km/h</p>
                      </div>
                    </Card>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
                        <Scale size={20} />
                      </div>
                      <div>
                        <p className="text-[10px] text-stone-400 uppercase font-sans">Pressure</p>
                        <p className="text-lg font-bold font-sans">{weatherData?.pressure} hPa</p>
                      </div>
                    </Card>
                    <Card className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
                        <Eye size={20} />
                      </div>
                      <div>
                        <p className="text-[10px] text-stone-400 uppercase font-sans">Visibility</p>
                        <p className="text-lg font-bold font-sans">{weatherData?.visibility} km</p>
                      </div>
                    </Card>
                    <Card className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                        <Clock size={20} />
                      </div>
                      <div>
                        <p className="text-[10px] text-stone-400 uppercase font-sans">Last Updated</p>
                        <p className="text-xs font-bold font-sans">{weatherData?.timestamp ? new Date(weatherData.timestamp).toLocaleTimeString() : 'N/A'}</p>
                      </div>
                    </Card>
                  </div>

                  {weatherData?.scenario && (
                    <Card className="bg-stone-50 border-stone-200">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-stone-600 shadow-sm">
                          <Cloud size={20} />
                        </div>
                        <div>
                          <p className="text-[10px] text-stone-400 uppercase font-sans">Current Scenario</p>
                          <p className="text-sm font-medium text-stone-700">{weatherData.scenario}</p>
                        </div>
                      </div>
                    </Card>
                  )}
                </motion.div>
              )}

              {activeTab === 'weather' && (
                <motion.div
                  key="weather"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <Badge>Current Forecast</Badge>
                      <h2 className="text-4xl font-bold mt-2">Weather Insights</h2>
                    </div>
                    <div className="text-right">
                      <p className="text-stone-400 font-sans text-sm">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                    </div>
                  </div>

                  <Card className="prose prose-stone max-w-none">
                    {loading ? (
                      <div className="py-20 flex flex-col items-center justify-center text-stone-400 gap-4">
                        <Loader2 className="animate-spin" size={40} />
                        <p className="font-sans">Analyzing atmospheric data...</p>
                      </div>
                    ) : (
                      <div className="markdown-body font-sans text-stone-700 leading-relaxed">
                        <Markdown>{weatherAdvice || "Enter a location and click update to see weather insights."}</Markdown>
                      </div>
                    )}
                  </Card>

                  {/* Weather Radar Map */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <MapIcon size={20} className="text-orange-600" />
                      <h3 className="text-lg font-bold font-sans">Live Weather Radar</h3>
                    </div>
                    <WeatherRadar location={mapLocation} />
                    <p className="text-xs text-stone-400 font-sans italic">
                      Radar data provided by RainViewer. Showing precipitation and storm movement in near real-time.
                    </p>
                  </div>

                  {/* Simulated Chart */}
                  <Card className="h-64">
                    <label className="block text-[10px] font-semibold text-stone-400 uppercase tracking-widest mb-4 font-sans">7-Day Temperature Trend</label>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={[
                        { name: 'Mon', temp: 22 },
                        { name: 'Tue', temp: 24 },
                        { name: 'Wed', temp: 21 },
                        { name: 'Thu', temp: 25 },
                        { name: 'Fri', temp: 28 },
                        { name: 'Sat', temp: 26 },
                        { name: 'Sun', temp: 23 },
                      ]}>
                        <defs>
                          <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#a8a29e' }} dy={10} />
                        <YAxis hide />
                        <Tooltip 
                          contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        />
                        <Area type="monotone" dataKey="temp" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorTemp)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Card>
                </motion.div>
              )}

              {activeTab === 'recommend' && (
                <motion.div
                  key="recommend"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  {selectedCropDetails ? (
                    <div className="space-y-8">
                      <button 
                        onClick={() => setSelectedCropDetails(null)}
                        className="flex items-center gap-2 text-stone-500 hover:text-orange-600 transition-colors font-sans font-medium"
                      >
                        <ArrowLeft size={20} />
                        Back to Recommendations
                      </button>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-8">
                            <div className="relative h-80 rounded-[40px] overflow-hidden shadow-2xl">
                              <img 
                                src={selectedCropDetails.imageUrl || getFallbackImage(selectedCropDetails.cropName, 1200)} 
                                alt={selectedCropDetails.cropName}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  const fallback = getFallbackImage(selectedCropDetails.cropName, 1200);
                                  if (target.src !== fallback) {
                                    target.src = fallback;
                                  }
                                }}
                              />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-10">
                              <Badge variant="success">Suitability: {selectedCropDetails.suitabilityScore}%</Badge>
                              <h2 className="text-5xl font-bold text-white">{selectedCropDetails.cropName}</h2>
                            </div>
                          </div>
                          <Card className="prose prose-stone max-w-none bg-white border-stone-100">
                            <h3 className="text-xl font-bold mb-4">Why this crop?</h3>
                            <p className="text-stone-600 font-sans leading-relaxed">{selectedCropDetails.reasoning}</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                              <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100">
                                <h4 className="text-sm font-bold text-orange-900 uppercase tracking-widest mb-2 font-sans">Planting Tips</h4>
                                <p className="text-sm text-orange-800 font-sans">{selectedCropDetails.plantingTips}</p>
                              </div>
                              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                                <h4 className="text-sm font-bold text-amber-900 uppercase tracking-widest mb-2 font-sans">Estimated Yield</h4>
                                <p className="text-sm text-amber-800 font-sans">{selectedCropDetails.estimatedYield}</p>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                              <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                                    <Clock size={16} />
                                  </div>
                                  <div>
                                    <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Lifetime</p>
                                    <p className="text-sm font-bold">{selectedCropDetails.lifetime || 'N/A'}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                                    <Tag size={16} />
                                  </div>
                                  <div>
                                    <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Varieties</p>
                                    <p className="text-sm font-bold">{selectedCropDetails.varieties?.join(', ') || 'N/A'}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                                    <TrendingUp size={16} />
                                  </div>
                                  <div>
                                    <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Market Price</p>
                                    <p className="text-sm font-bold">{selectedCropDetails.marketPrice || 'N/A'}</p>
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                                    <CloudRain size={16} />
                                  </div>
                                  <div>
                                    <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Requirements</p>
                                    <p className="text-sm font-bold">{selectedCropDetails.requirements || 'N/A'}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                                    <Thermometer size={16} />
                                  </div>
                                  <div>
                                    <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Conditions</p>
                                    <p className="text-sm font-bold">{selectedCropDetails.conditions || 'N/A'}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                                    <Zap size={16} />
                                  </div>
                                  <div>
                                    <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Yield Strategy</p>
                                    <p className="text-sm font-bold">{selectedCropDetails.yieldStrategy || 'N/A'}</p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {companionPlanting && (
                              <div className="mt-8 p-6 bg-indigo-50 rounded-3xl border border-indigo-100">
                                <div className="flex items-center gap-3 mb-4">
                                  <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                                    <Users size={20} />
                                  </div>
                                  <h4 className="text-lg font-bold text-indigo-900 font-sans">Companion Planting Insights</h4>
                                </div>
                                <div className="markdown-body text-indigo-800 font-sans text-sm leading-relaxed">
                                  <Markdown>{companionPlanting}</Markdown>
                                </div>
                              </div>
                            )}
                          </Card>
                        </div>

                        <div className="space-y-6">
                          <Card className="bg-stone-900 text-white border-none">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-stone-400 mb-6 font-sans">Timeline</h3>
                            <div className="space-y-6">
                              <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400 shrink-0">
                                  <Calendar size={20} />
                                </div>
                                <div>
                                  <p className="text-xs text-stone-400 uppercase tracking-widest font-sans">Planting Time</p>
                                  <p className="text-lg font-bold">{selectedCropDetails.plantingTime}</p>
                                </div>
                              </div>
                              <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                                  <Leaf size={20} />
                                </div>
                                <div>
                                  <p className="text-xs text-stone-400 uppercase tracking-widest font-sans">Harvesting Time</p>
                                  <p className="text-lg font-bold">{selectedCropDetails.harvestingTime}</p>
                                </div>
                              </div>
                            </div>
                            <button 
                              onClick={() => {
                                setSelectedCrop(selectedCropDetails.cropName);
                                setActiveTab('manage');
                                fetchManagement(selectedCropDetails.cropName);
                              }}
                              className="w-full mt-8 py-4 bg-orange-500 text-white rounded-2xl font-sans font-bold hover:bg-orange-600 transition-all"
                            >
                              Start Managing
                            </button>
                          </Card>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                          <Badge variant="success">AI Recommendations</Badge>
                          <h2 className="text-4xl font-bold mt-2">Optimal Crops</h2>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          {comparisonList.length > 0 && (
                            <button
                              onClick={() => setShowComparison(true)}
                              className="flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-xl text-sm font-bold hover:bg-orange-200 transition-all"
                            >
                              <Scale size={16} />
                              Compare ({comparisonList.length})
                            </button>
                          )}
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
                            <input 
                              type="text" 
                              placeholder="Search crops..."
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="pl-10 pr-4 py-2 bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-sans text-sm w-48"
                            />
                          </div>
                          <div className="flex items-center gap-2 bg-white border border-stone-200 rounded-xl px-3 py-2">
                            <Filter className="text-stone-400" size={16} />
                            <select 
                              value={minSuitability}
                              onChange={(e) => setMinSuitability(Number(e.target.value))}
                              className="bg-transparent focus:outline-none font-sans text-sm"
                            >
                              <option value={0}>Min Score</option>
                              <option value={70}>70%+</option>
                              <option value={80}>80%+</option>
                              <option value={90}>90%+</option>
                            </select>
                          </div>
                          <button
                            onClick={() => {
                              fetchRecommendations();
                              setShowDetailedResults(true);
                            }}
                            disabled={loading}
                            className="px-4 py-2 bg-orange-600 text-white rounded-xl text-sm font-bold hover:bg-orange-700 transition-all flex items-center gap-2"
                          >
                            {loading ? <Loader2 className="animate-spin" size={16} /> : "Go"}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
                          <input 
                            type="text" 
                            placeholder="Sowing Month"
                            value={sowingMonth}
                            onChange={(e) => setSowingMonth(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-sans text-sm"
                          />
                        </div>
                        <div className="relative">
                          <CheckCircle2 className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
                          <input 
                            type="text" 
                            placeholder="Harvesting Month"
                            value={harvestingMonth}
                            onChange={(e) => setHarvestingMonth(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-sans text-sm"
                          />
                        </div>
                        <div className="relative">
                          <Leaf className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
                          <input 
                            type="text" 
                            placeholder="Soil Req (e.g. Well-drained)"
                            value={filterSoilReq}
                            onChange={(e) => setFilterSoilReq(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-sans text-sm"
                          />
                        </div>
                      </div>

                      <div className="flex justify-center">
                        <button 
                          onClick={() => fetchRecommendations()}
                          disabled={loading}
                          className="px-8 py-3 bg-orange-600 text-white rounded-2xl font-sans font-bold hover:bg-orange-700 transition-all flex items-center gap-2"
                        >
                          {loading ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
                          Search Optimal Crops
                        </button>
                      </div>

                      {loading ? (
                        <div className="py-20 flex flex-col items-center justify-center text-stone-400 gap-4">
                          <Loader2 className="animate-spin text-orange-500" size={40} />
                          <p className="font-sans text-lg font-medium">AgroMate is analyzing your soil and weather data...</p>
                          <p className="text-sm opacity-60">Finding the best crops for your land</p>
                        </div>
                      ) : (
                        <div className="space-y-8">
                          {marketInsights && searchQuery && (
                            <motion.div
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="space-y-6"
                            >
                              <Card className="bg-orange-50 border-orange-100">
                                <div className="flex items-center gap-3 mb-4">
                                  <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
                                    <TrendingUp size={20} />
                                  </div>
                                  <h3 className="text-lg font-bold text-orange-900 font-sans">Market Insights: {searchQuery}</h3>
                                </div>
                                <div className="markdown-body text-orange-800 font-sans text-sm leading-relaxed">
                                  <Markdown>{marketInsights}</Markdown>
                                </div>
                              </Card>

                              {recommendations.find(c => c.cropName.toLowerCase() === searchQuery.toLowerCase()) && (
                                <Card className="bg-white border-stone-100 p-6">
                                  <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
                                      <Info size={20} />
                                    </div>
                                    <h3 className="text-lg font-bold font-sans">Crop Details: {searchQuery}</h3>
                                  </div>
                                  {(() => {
                                    const crop = recommendations.find(c => c.cropName.toLowerCase() === searchQuery.toLowerCase())!;
                                    return (
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        <div className="space-y-1">
                                          <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Lifetime</p>
                                          <p className="text-sm font-bold">{crop.lifetime || 'N/A'}</p>
                                        </div>
                                        <div className="space-y-1">
                                          <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Varieties</p>
                                          <p className="text-sm font-bold">{crop.varieties?.join(', ') || 'N/A'}</p>
                                        </div>
                                        <div className="space-y-1">
                                          <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Requirements</p>
                                          <p className="text-sm font-bold">{crop.requirements || 'N/A'}</p>
                                        </div>
                                        <div className="space-y-1">
                                          <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Conditions</p>
                                          <p className="text-sm font-bold">{crop.conditions || 'N/A'}</p>
                                        </div>
                                        <div className="space-y-1">
                                          <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Market Price</p>
                                          <p className="text-sm font-bold">{crop.marketPrice || 'N/A'}</p>
                                        </div>
                                        <div className="space-y-1">
                                          <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Yield Strategy</p>
                                          <p className="text-sm font-bold">{crop.yieldStrategy || 'N/A'}</p>
                                        </div>
                                      </div>
                                    );
                                  })()}
                                </Card>
                              )}
                            </motion.div>
                          )}

                          {showDetailedResults && recommendations.length > 0 ? (
                            (() => {
                              const filteredOptimal = recommendations
                                .filter(crop => !crop.isWorst)
                                .filter(crop => 
                                  crop.suitabilityScore >= minSuitability &&
                                  (filterPlantingTime === '' || crop.plantingTime?.toLowerCase().includes(filterPlantingTime.toLowerCase())) &&
                                  (filterHarvestTime === '' || crop.harvestingTime?.toLowerCase().includes(filterHarvestTime.toLowerCase())) &&
                                  (filterSoilReq === '' || crop.soilRequirements?.toLowerCase().includes(filterSoilReq.toLowerCase()))
                                );
                              
                              const filteredWorst = recommendations
                                .filter(crop => crop.isWorst)
                                .filter(crop => 
                                  (filterPlantingTime === '' || crop.plantingTime?.toLowerCase().includes(filterPlantingTime.toLowerCase())) &&
                                  (filterHarvestTime === '' || crop.harvestingTime?.toLowerCase().includes(filterHarvestTime.toLowerCase())) &&
                                  (filterSoilReq === '' || crop.soilRequirements?.toLowerCase().includes(filterSoilReq.toLowerCase()))
                                );

                              if (filteredOptimal.length === 0 && filteredWorst.length === 0) {
                                return (
                                  <Card className="py-20 text-center text-stone-400">
                                    <Sprout size={48} className="mx-auto mb-4 opacity-20" />
                                    <p className="font-sans">No recommendations match your current filters. Try clearing some filters.</p>
                                  </Card>
                                );
                              }

                              return (
                                <div className="space-y-12">
                                  {/* Optimal Crops */}
                                  {filteredOptimal.length > 0 && (
                                    <div>
                                      <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
                                          <CheckCircle2 size={20} />
                                        </div>
                                        <h3 className="text-2xl font-bold font-sans">Optimal Recommendations</h3>
                                      </div>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {filteredOptimal.map((crop, idx) => (
                                          <motion.div
                                            key={crop.cropName}
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: idx * 0.1 }}
                                          >
                                            <Card 
                                              onClick={() => handleSelectCropDetails(crop)}
                                              className="group h-full flex flex-col cursor-pointer hover:shadow-xl transition-all"
                                            >
                                              <div className="relative h-48 rounded-2xl overflow-hidden mb-6">
                                                <img 
                                                  src={crop.imageUrl || getFallbackImage(crop.cropName, 600)} 
                                                  alt={crop.cropName}
                                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                  referrerPolicy="no-referrer"
                                                  onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    const fallback = getFallbackImage(crop.cropName, 600);
                                                    if (target.src !== fallback) {
                                                      target.src = fallback;
                                                    }
                                                  }}
                                                />
                                                <div className="absolute top-4 right-4">
                                                  <div className="bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-orange-600 shadow-sm">
                                                    {crop.suitabilityScore}% Match
                                                  </div>
                                                </div>
                                              </div>
                                              <h3 className="text-xl font-bold mb-2">{crop.cropName}</h3>
                                              <p className="text-stone-500 text-sm font-sans line-clamp-2 mb-6 flex-grow">
                                                {crop.reasoning}
                                              </p>
                                              <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                                                <div className="flex items-center gap-2">
                                                  <button
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      toggleComparison(crop);
                                                    }}
                                                    className={cn(
                                                      "p-2 rounded-lg transition-all",
                                                      comparisonList.find(c => c.cropName === crop.cropName)
                                                        ? "bg-orange-600 text-white"
                                                        : "bg-stone-100 text-stone-400 hover:text-orange-600"
                                                    )}
                                                    title="Add to comparison"
                                                  >
                                                    <Scale size={16} />
                                                  </button>
                                                  <div className="flex items-center gap-1 text-stone-400 text-xs font-sans">
                                                    <Calendar size={14} />
                                                    {crop.plantingTime}
                                                  </div>
                                                </div>
                                                <ChevronRight className="text-stone-300 group-hover:text-orange-500 transition-colors" size={20} />
                                              </div>
                                            </Card>
                                          </motion.div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* Worst Crops */}
                                  {filteredWorst.length > 0 && (
                                    <div>
                                      <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-red-600">
                                          <AlertTriangle size={20} />
                                        </div>
                                        <h3 className="text-2xl font-bold font-sans">Worst Performing Crops</h3>
                                      </div>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {filteredWorst.map((crop, idx) => (
                                          <motion.div
                                            key={crop.cropName}
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: idx * 0.1 }}
                                          >
                                            <Card 
                                              onClick={() => handleSelectCropDetails(crop)}
                                              className="group h-full flex flex-col border-red-100 bg-red-50/30 cursor-pointer hover:shadow-xl transition-all"
                                            >
                                              <div className="relative h-48 rounded-2xl overflow-hidden mb-6">
                                                <img 
                                                  src={crop.imageUrl || getFallbackImage(crop.cropName, 600)} 
                                                  alt={crop.cropName}
                                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 grayscale-[0.5]"
                                                  referrerPolicy="no-referrer"
                                                  onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    const fallback = getFallbackImage(crop.cropName, 600);
                                                    if (target.src !== fallback) {
                                                      target.src = fallback;
                                                    }
                                                  }}
                                                />
                                                <div className="absolute top-4 right-4">
                                                  <div className="bg-red-500/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm">
                                                    Worst Choice
                                                  </div>
                                                </div>
                                              </div>
                                              <h3 className="text-xl font-bold mb-2 text-red-900">{crop.cropName}</h3>
                                              <p className="text-red-700/70 text-sm font-sans line-clamp-3 mb-6 flex-grow">
                                                <span className="font-bold">Reason:</span> {crop.worstReason || crop.reasoning}
                                              </p>
                                              <div className="flex items-center justify-between pt-4 border-t border-red-100">
                                                <div className="flex items-center gap-2">
                                                  <div className="flex items-center gap-1 text-red-400 text-xs font-sans">
                                                    <AlertTriangle size={14} />
                                                    Not Recommended
                                                  </div>
                                                </div>
                                                <ChevronRight className="text-red-300 group-hover:text-red-500 transition-colors" size={20} />
                                              </div>
                                            </Card>
                                          </motion.div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })()
                          ) : (
                            <Card className="py-20 text-center text-stone-400">
                              <Sprout size={48} className="mx-auto mb-4 opacity-20" />
                              <p className="font-sans">
                                {showDetailedResults && recommendations.length === 0 
                                  ? "No recommendations found for these criteria. Try adjusting your inputs." 
                                  : "No recommendations yet. Click the button on the left to get started."}
                              </p>
                            </Card>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </motion.div>
              )}

              {activeTab === 'calendar' && (
                <motion.div
                  key="calendar"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <Badge variant="default">Seasonal Roadmap</Badge>
                      <h2 className="text-4xl font-bold mt-2">Crop Calendar</h2>
                    </div>
                    <button 
                      onClick={() => handleShare("Seasonal Crop Calendar", "Check out my seasonal crop roadmap generated by AgroSmart!")}
                      className="flex items-center gap-2 px-4 py-2 border border-stone-200 rounded-xl text-sm font-medium hover:bg-stone-50 transition-colors"
                    >
                      <Share2 size={18} />
                      Share Calendar
                    </button>
                  </div>

                  {loading ? (
                    <div className="py-20 flex flex-col items-center justify-center text-stone-400 gap-4">
                      <Loader2 className="animate-spin" size={40} />
                      <p className="font-sans">Generating seasonal roadmap...</p>
                    </div>
                  ) : seasonalCalendar.length > 0 ? (
                    <div className="space-y-12">
                      {seasonalCalendar.map((seasonData, sIdx) => (
                        <div key={sIdx} className="space-y-4">
                          <div className="flex items-center gap-4">
                            <h3 className="text-2xl font-bold text-orange-800">{seasonData.season}</h3>
                            <div className="flex-1 h-px bg-stone-200" />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {seasonData.crops.map((crop, cIdx) => (
                              <Card key={cIdx} className="p-5 border-l-4 border-l-orange-500 overflow-hidden">
                                <div className="flex gap-4">
                                  <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-stone-100">
                                    <img 
                                      src={crop.imageUrl || getFallbackImage(crop.name, 200)} 
                                      alt={crop.name} 
                                      className="w-full h-full object-cover"
                                      referrerPolicy="no-referrer"
                                      onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        const fallback = getFallbackImage(crop.name, 200);
                                        if (target.src !== fallback) {
                                          target.src = fallback;
                                        }
                                      }}
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex justify-between items-start mb-2">
                                      <h4 className="text-lg font-bold font-sans">{crop.name}</h4>
                                      <Badge variant="success">Recommended</Badge>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 mb-3">
                                      <div className="space-y-1">
                                        <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Planting</p>
                                        <p className="text-sm font-semibold font-sans flex items-center gap-1">
                                          <Calendar size={14} className="text-orange-600" />
                                          {crop.planting}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-[10px] text-stone-400 uppercase tracking-widest font-sans">Harvesting</p>
                                        <p className="text-sm font-semibold font-sans flex items-center gap-1">
                                          <CheckCircle2 size={14} className="text-amber-600" />
                                          {crop.harvesting}
                                        </p>
                                      </div>
                                    </div>
                                    <p className="text-stone-500 text-xs font-sans leading-relaxed">{crop.description}</p>
                                  </div>
                                </div>
                              </Card>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Card className="py-20 text-center text-stone-400">
                      <Calendar size={48} className="mx-auto mb-4 opacity-20" />
                      <p className="font-sans">Click "Update Forecast" or refresh to generate your seasonal calendar.</p>
                    </Card>
                  )}
                </motion.div>
              )}

              {activeTab === 'manage' && (
                <motion.div
                  key="manage"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <Badge variant="warning">Management Console</Badge>
                      <h2 className="text-4xl font-bold mt-2">
                        {selectedCrop ? `${selectedCrop} Management` : 'Crop Management'}
                      </h2>
                    </div>
                    {selectedCrop && (
                      <div className="w-24 h-24 rounded-3xl overflow-hidden border-4 border-white shadow-xl">
                        <img 
                          src={getFallbackImage(selectedCrop, 300)} 
                          alt={selectedCrop} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            const fallback = getFallbackImage(selectedCrop, 300);
                            if (target.src !== fallback) {
                              target.src = fallback;
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {!selectedCrop ? (
                    <div className="space-y-8">
                      {/* My Land Section */}
                      <Card className="bg-white border-stone-100 overflow-hidden">
                        <div className="flex items-center justify-between mb-6">
                          <div>
                            <h3 className="text-lg font-bold font-sans">My Land</h3>
                            <p className="text-xs text-stone-400 font-sans">Current environmental and land status</p>
                          </div>
                          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
                            <MapPin size={20} />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                            <p className="text-[10px] text-stone-400 uppercase tracking-widest mb-1 font-sans">Area</p>
                            <p className="text-sm font-bold font-sans">{farmArea} Acres</p>
                          </div>
                          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                            <p className="text-[10px] text-stone-400 uppercase tracking-widest mb-1 font-sans">Temperature</p>
                            <p className="text-sm font-bold font-sans">{weatherData?.temperature || '--'}°C</p>
                          </div>
                          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                            <p className="text-[10px] text-stone-400 uppercase tracking-widest mb-1 font-sans">Humidity</p>
                            <p className="text-sm font-bold font-sans">{weatherData?.humidity || '--'}%</p>
                          </div>
                          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                            <p className="text-[10px] text-stone-400 uppercase tracking-widest mb-1 font-sans">Soil Type</p>
                            <p className="text-sm font-bold font-sans">{soilType}</p>
                          </div>
                          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                            <p className="text-[10px] text-stone-400 uppercase tracking-widest mb-1 font-sans">Climate</p>
                            <p className="text-sm font-bold font-sans capitalize">{weatherData?.condition || 'Stable'}</p>
                          </div>
                          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                            <p className="text-[10px] text-stone-400 uppercase tracking-widest mb-1 font-sans">Location</p>
                            <p className="text-sm font-bold font-sans truncate" title={mapLocation}>{mapLocation}</p>
                          </div>
                        </div>

                        {rotationHistory.length > 0 && (
                          <div className="mt-8 pt-8 border-t border-stone-100">
                            <div className="flex items-center justify-between mb-4">
                              <div>
                                <h4 className="text-sm font-bold font-sans">Soil Health Trends</h4>
                                <p className="text-[10px] text-stone-400 font-sans">Historical pH and NPK levels from logged rotations</p>
                              </div>
                              <TrendingUp size={18} className="text-orange-500" />
                            </div>
                            <SoilHealthChart data={rotationHistory.map(h => ({
                              date: h.date instanceof Date ? h.date.toLocaleDateString() : 'N/A',
                              ph: h.ph,
                              n: h.nitrogen,
                              p: h.phosphorus,
                              k: h.potassium
                            })).reverse()} />
                          </div>
                        )}
                      </Card>

                      {/* Health Detection Section */}
                      <Card className="bg-white border-stone-100">
                        <div className="flex items-center justify-between mb-6">
                          <div>
                            <h3 className="text-lg font-bold font-sans">Health Detection</h3>
                            <p className="text-xs text-stone-400 font-sans">Analyze plant or soil health using images</p>
                          </div>
                          <Camera size={24} className="text-stone-300" />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                          <button 
                            onClick={() => setShowCamera(true)}
                            className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-stone-200 rounded-3xl hover:border-orange-500 hover:bg-orange-50 transition-all cursor-pointer group"
                          >
                            <Camera size={32} className="text-stone-300 group-hover:text-orange-500 mb-2" />
                            <span className="text-xs font-bold font-sans text-stone-500 group-hover:text-orange-700">Camera</span>
                          </button>
                          <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-stone-200 rounded-3xl hover:border-orange-500 hover:bg-orange-50 transition-all cursor-pointer group"
                          >
                            <Upload size={32} className="text-stone-300 group-hover:text-orange-500 mb-2" />
                            <span className="text-xs font-bold font-sans text-stone-500 group-hover:text-orange-700">Device</span>
                          </button>
                          <button 
                            onClick={() => setShowDrive(true)}
                            className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-stone-200 rounded-3xl hover:border-orange-500 hover:bg-orange-50 transition-all cursor-pointer group"
                          >
                            <HardDrive size={32} className="text-stone-300 group-hover:text-orange-500 mb-2" />
                            <span className="text-xs font-bold font-sans text-stone-500 group-hover:text-orange-700">Drive</span>
                          </button>
                          <input 
                            type="file" 
                            ref={fileInputRef}
                            accept="image/*" 
                            className="hidden" 
                            onChange={analyzeHealth} 
                          />
                        </div>

                        {selectedImage && (
                          <div className="space-y-6">
                            <div className="relative h-64 rounded-3xl overflow-hidden shadow-lg">
                              <img src={selectedImage} alt="Selected" className="w-full h-full object-cover" />
                              {analysisLoading && (
                                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center text-white gap-3">
                                  <Loader2 className="animate-spin" size={32} />
                                  <p className="font-sans text-sm font-bold">Analyzing Health...</p>
                                </div>
                              )}
                            </div>
                            {analysisResult && (
                              <div className="p-6 bg-stone-900 text-white rounded-3xl font-sans text-sm leading-relaxed">
                                <div className="flex items-center gap-2 mb-4 text-orange-400">
                                  <CheckCircle2 size={18} />
                                  <span className="font-bold uppercase tracking-widest text-[10px]">Analysis Result</span>
                                </div>
                                <div className="markdown-body prose prose-invert prose-sm max-w-none">
                                  <Markdown>{analysisResult}</Markdown>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </Card>

                      <Card className="py-20 text-center text-stone-400">
                        <Calendar size={48} className="mx-auto mb-4 opacity-20" />
                        <p className="font-sans">Select a crop from recommendations or enter one below to get management advice.</p>
                        <div className="mt-6 max-w-xs mx-auto flex gap-2">
                          <input 
                            type="text" 
                            placeholder="e.g. Tomatoes"
                            className="flex-1 px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none font-sans"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') fetchManagement((e.target as HTMLInputElement).value);
                            }}
                          />
                        </div>
                      </Card>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2 space-y-6">
                        <Card className="prose prose-stone max-w-none relative">
                          <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                              <AlertCircle className="text-amber-500" size={20} />
                              <h3 className="text-lg font-bold m-0">AI Action Plan</h3>
                            </div>
                            <button 
                              onClick={() => handleShare(`${selectedCrop} Action Plan`, managementAdvice)}
                              className="p-2 hover:bg-stone-100 rounded-lg text-stone-400 transition-colors"
                            >
                              <Share2 size={18} />
                            </button>
                          </div>
                          {loading ? (
                            <div className="py-10 flex justify-center">
                              <Loader2 className="animate-spin text-stone-300" size={32} />
                            </div>
                          ) : (
                            <div className="markdown-body font-sans text-stone-700">
                              <Markdown>{managementAdvice}</Markdown>
                            </div>
                          )}
                        </Card>

                        <Card className="bg-amber-50 border-amber-100">
                          <div className="flex items-center gap-2 mb-4">
                            <Bug className="text-amber-600" size={20} />
                            <h3 className="text-lg font-bold m-0 text-amber-900">Pest & Disease Alerts</h3>
                          </div>
                          {loading ? (
                            <div className="py-6 flex justify-center">
                              <Loader2 className="animate-spin text-amber-300" size={24} />
                            </div>
                          ) : (
                            <div className="markdown-body font-sans text-amber-800 text-sm">
                              <Markdown>{pestAlerts}</Markdown>
                            </div>
                          )}
                        </Card>

                        <Card className="bg-orange-50 border-orange-100">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <RefreshCw className="text-orange-600" size={20} />
                              <h3 className="text-lg font-bold m-0 text-orange-900">Crop Rotation Advisor</h3>
                            </div>
                            {selectedCrop && rotationAdvice && (
                              <button 
                                onClick={() => logRotation(selectedCrop, rotationAdvice)}
                                className="flex items-center gap-1 px-3 py-1 bg-orange-600 text-white rounded-lg text-xs font-medium hover:bg-orange-700 transition-colors"
                              >
                                <Plus size={14} />
                                Log Rotation
                              </button>
                            )}
                          </div>
                          {loading ? (
                            <div className="py-6 flex justify-center">
                              <Loader2 className="animate-spin text-orange-300" size={24} />
                            </div>
                          ) : (
                            <div className="markdown-body font-sans text-orange-800 text-sm">
                              <Markdown>{rotationAdvice}</Markdown>
                            </div>
                          )}
                        </Card>

                        {/* Management Tasks */}
                        <Card className="bg-white border-stone-100">
                          <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="text-orange-500" size={20} />
                              <h3 className="text-lg font-bold m-0">Management Tasks</h3>
                            </div>
                            <Badge variant="default">{tasks.filter(t => t.cropName === selectedCrop && !t.completed).length} Pending</Badge>
                          </div>

                          <div className="space-y-4 mb-6">
                            <div className="flex gap-2">
                              <input 
                                type="text" 
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                placeholder="Add a new task..."
                                className="flex-1 px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none font-sans text-sm"
                                onKeyDown={(e) => e.key === 'Enter' && addTask()}
                              />
                              <select 
                                value={newTaskPriority}
                                onChange={(e) => setNewTaskPriority(e.target.value as any)}
                                className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none font-sans text-sm"
                              >
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                              </select>
                              <button 
                                onClick={addTask}
                                className="p-2 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-colors"
                              >
                                <Plus size={20} />
                              </button>
                            </div>
                          </div>

                          <div className="space-y-2">
                            {tasks.filter(t => t.cropName === selectedCrop).length > 0 ? (
                              tasks.filter(t => t.cropName === selectedCrop).map((task) => (
                                <div 
                                  key={task.id} 
                                  className={cn(
                                    "flex items-center justify-between p-4 rounded-3xl border transition-all shadow-sm",
                                    task.completed ? "bg-stone-50 border-stone-100 opacity-60" : 
                                    task.priority === 'High' ? "bg-red-50 border-red-100" :
                                    task.priority === 'Medium' ? "bg-amber-50 border-amber-100" :
                                    "bg-blue-50 border-blue-100"
                                  )}
                                >
                                  <div className="flex items-center gap-4">
                                    <button 
                                      onClick={() => toggleTask(task.id, task.completed)}
                                      className={cn(
                                        "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                                        task.completed ? "bg-green-500 border-green-500 text-white" : "border-stone-300 hover:border-orange-500"
                                      )}
                                    >
                                      {task.completed && <Check size={14} />}
                                    </button>
                                    <div>
                                      <p className={cn("text-sm font-bold font-sans", task.completed && "line-through text-stone-400")}>
                                        {task.title}
                                      </p>
                                      <div className="flex items-center gap-2 mt-1">
                                        <Badge 
                                          variant={task.priority === 'High' ? 'error' : task.priority === 'Medium' ? 'warning' : 'default'}
                                          className="text-[8px] px-1.5 py-0 font-bold uppercase tracking-tighter"
                                        >
                                          {task.priority}
                                        </Badge>
                                        <span className="text-[10px] text-stone-400 font-sans flex items-center gap-1">
                                          <Clock size={10} />
                                          {task.createdAt instanceof Date ? task.createdAt.toLocaleDateString() : 'Just now'}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                  <button 
                                    onClick={() => deleteTask(task.id)}
                                    className="p-2 text-stone-300 hover:text-red-500 transition-colors"
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                              ))
                            ) : (
                              <div className="py-8 text-center text-stone-400">
                                <p className="text-sm font-sans">No tasks for this crop yet.</p>
                              </div>
                            )}
                          </div>
                        </Card>

                        {/* Rotation History Log */}
                        <Card className="bg-white border-stone-100">
                          <div className="flex items-center gap-2 mb-6">
                            <History className="text-stone-400" size={20} />
                            <h3 className="text-lg font-bold m-0">Rotation History</h3>
                          </div>
                          <div className="space-y-4">
                            {rotationHistory.length > 0 ? (
                              rotationHistory.map((log) => (
                                <div key={log.id} className="p-4 bg-stone-50 rounded-2xl border border-stone-100 relative group">
                                  <button 
                                    onClick={() => deleteRotation(log.id)}
                                    className="absolute top-4 right-4 p-2 text-stone-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                  <div className="flex items-center gap-3 mb-2">
                                    <Badge variant="success">{log.season}</Badge>
                                    <span className="text-sm font-bold font-sans">{log.cropName}</span>
                                    <span className="text-[10px] text-stone-400 font-sans ml-auto">
                                      {log.date.toLocaleDateString()}
                                    </span>
                                  </div>
                                  <div className="text-xs text-stone-600 font-sans leading-relaxed mb-3">
                                    <Markdown>{log.impact}</Markdown>
                                  </div>
                                  {log.weatherImpact && (
                                    <div className="mt-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                                      <div className="flex items-center gap-2 mb-1">
                                        <CloudRain size={14} className="text-blue-500" />
                                        <span className="text-[10px] font-bold text-blue-700 uppercase tracking-widest">Weather Impact Insights</span>
                                      </div>
                                      <p className="text-[11px] text-blue-800 font-sans leading-relaxed italic">
                                        {log.weatherImpact}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              ))
                            ) : (
                              <div className="py-10 text-center text-stone-400">
                                <History size={32} className="mx-auto mb-2 opacity-20" />
                                <p className="text-sm font-sans">No rotation history logged yet.</p>
                              </div>
                            )}
                          </div>
                        </Card>

                        {/* Soil Health Trends */}
                        <SoilHealthTrends data={rotationHistory} />
                      </div>

                      <div className="space-y-6">
                        <Card>
                          <h3 className="text-sm font-bold uppercase tracking-widest text-stone-400 mb-4 font-sans">Growth Stage</h3>
                          <div className="space-y-4">
                            {['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Harvest'].map((stageLabel, i) => {
                              const stages = ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Harvest'];
                              const currentIdx = stages.indexOf(currentStage);
                              const isDone = i < currentIdx;
                              const isActive = i === currentIdx;
                              
                              return (
                                <button 
                                  key={i} 
                                  onClick={() => fetchManagement(selectedCrop!, stageLabel)}
                                  disabled={loading}
                                  className="flex items-center gap-3 w-full text-left group disabled:opacity-50"
                                >
                                  <div className={cn(
                                    "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                                    isDone ? "bg-orange-500 border-orange-500 text-white" : 
                                    isActive ? "border-orange-500 text-orange-500" : "border-stone-200 group-hover:border-orange-300"
                                  )}>
                                    {isDone && <CheckCircle2 size={14} />}
                                    {isActive && <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />}
                                  </div>
                                  <span className={cn(
                                    "text-sm font-sans transition-colors",
                                    isActive ? "font-bold text-stone-900" : "text-stone-400 group-hover:text-stone-600"
                                  )}>{stageLabel}</span>
                                </button>
                              );
                            })}
                          </div>
                        </Card>

                        <Card className="bg-orange-900 text-white border-none">
                          <h3 className="text-sm font-bold uppercase tracking-widest text-orange-400 mb-4 font-sans">Quick Tip</h3>
                          <p className="text-sm font-sans italic">"Early morning irrigation reduces evaporation and prevents fungal growth on leaves."</p>
                        </Card>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
              {activeTab === 'map' && (
                <motion.div
                  key="map"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <Badge>Farm Location</Badge>
                      <h2 className="text-4xl font-bold mt-2">Geospatial View</h2>
                    </div>
                  </div>

                  <Card className="p-0 overflow-hidden h-[600px] relative">
                    <iframe
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      style={{ border: 0 }}
                      src={`https://www.google.com/maps?q=${encodeURIComponent(mapLocation)}&output=embed&t=k`}
                      key={mapLocation}
                      allowFullScreen
                    ></iframe>
                    <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur p-6 rounded-3xl shadow-xl border border-white/20 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center text-white">
                          <MapPin size={24} />
                        </div>
                        <div>
                          <h3 className="font-bold text-stone-900">{mapLocation}</h3>
                          <p className="text-xs text-stone-500 font-sans">Primary Farm Location</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => window.open(`https://www.openstreetmap.org/search?query=${encodeURIComponent(mapLocation)}`, '_blank')}
                        className="px-6 py-3 bg-stone-900 text-white rounded-2xl font-sans font-bold hover:bg-stone-800 transition-all flex items-center gap-2"
                      >
                        <ExternalLink size={18} />
                        View on OpenStreetMap
                      </button>
                    </div>
                  </Card>
                </motion.div>
              )}
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <Badge>Profile</Badge>
                      <h2 className="text-4xl font-bold mt-2">User Profile</h2>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors font-sans font-medium"
                    >
                      <LogOut size={18} />
                      Sign Out
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <Card className="md:col-span-1 flex flex-col items-center text-center py-10">
                      <div className="w-24 h-24 rounded-full border-4 border-orange-500 overflow-hidden mb-4">
                        <img src={user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}`} alt="Profile" referrerPolicy="no-referrer" />
                      </div>
                      <h3 className="text-xl font-bold">{user?.displayName}</h3>
                      <p className="text-stone-400 text-sm font-sans mb-6">{user?.email}</p>
                      <div className="w-full pt-6 border-t border-stone-100 flex flex-col gap-2">
                        <div className="flex justify-between text-sm font-sans">
                          <span className="text-stone-400">Member Since</span>
                          <span className="font-medium">March 2026</span>
                        </div>
                        <div className="flex justify-between text-sm font-sans">
                          <span className="text-stone-400">Farm Status</span>
                          <Badge variant="success">Active</Badge>
                        </div>
                      </div>
                    </Card>

                    <Card className="md:col-span-2 space-y-6">
                      <h3 className="text-xl font-bold border-b border-stone-100 pb-4">Farm Preferences</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-stone-400 uppercase tracking-widest mb-2 font-sans">Default Location</label>
                          <input 
                            type="text" 
                            value={mapLocation}
                            onChange={(e) => setMapLocation(e.target.value)}
                            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none font-sans"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-stone-400 uppercase tracking-widest mb-2 font-sans">Soil Type</label>
                            <select 
                              value={soilType}
                              onChange={(e) => setSoilType(e.target.value)}
                              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none font-sans"
                            >
                              <option>Loamy</option>
                              <option>Sandy</option>
                              <option>Clay</option>
                              <option>Silty</option>
                              <option>Peaty</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-stone-400 uppercase tracking-widest mb-2 font-sans">Season</label>
                            <select 
                              value={season}
                              onChange={(e) => setSeason(e.target.value)}
                              className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none font-sans"
                            >
                              <option>Spring</option>
                              <option>Summer</option>
                              <option>Autumn</option>
                              <option>Winter</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-400 uppercase tracking-widest mb-2 font-sans">Soil Analysis</label>
                          <textarea 
                            value={soilAnalysis}
                            onChange={(e) => setSoilAnalysis(e.target.value)}
                            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none font-sans"
                            rows={3}
                          />
                        </div>
                        <button 
                          onClick={saveProfile}
                          disabled={loading}
                          className="w-full py-4 bg-orange-600 text-white rounded-2xl font-sans font-semibold hover:bg-orange-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {loading ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle2 size={20} />}
                          Save Farm Details
                        </button>
                      </div>
                    </Card>

                    <Card className="md:col-span-3 bg-stone-50 border-dashed border-2 border-stone-200">
                      <div className="flex flex-col items-center text-center py-8">
                        <MessageSquare className="text-stone-300 mb-4" size={40} />
                        <h3 className="text-xl font-bold mb-2">App Feedback</h3>
                        <p className="text-sm text-stone-500 font-sans mb-6 max-w-md">
                          Help us improve AgroSmart. Share your thoughts, report bugs, or suggest new features.
                        </p>
                        <div className="w-full max-w-xl space-y-4">
                          <textarea 
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            placeholder="Your feedback here..."
                            className="w-full px-4 py-3 bg-white border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-sans text-sm"
                            rows={4}
                          />
                          <button 
                            onClick={submitFeedback}
                            disabled={isSubmittingFeedback || !feedback.trim()}
                            className="px-8 py-3 bg-stone-900 text-white rounded-2xl font-sans font-bold hover:bg-stone-800 transition-all disabled:opacity-50 flex items-center gap-2 mx-auto"
                          >
                            {isSubmittingFeedback ? <Loader2 className="animate-spin" size={18} /> : <Share2 size={18} />}
                            Submit Feedback
                          </button>
                        </div>
                      </div>
                    </Card>
                  </div>
                </motion.div>
              )}
              {activeTab === 'admin' && (
                <motion.div
                  key="admin"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <AdminDashboard onBack={() => {
                    setActiveTab('dashboard');
                    setIsAdminView(false);
                  }} />
                </motion.div>
              )}

              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between">
                    <div className="flex items-center gap-4">
                      {settingsView !== 'main' && (
                        <button 
                          onClick={() => setSettingsView('main')}
                          className="p-2 hover:bg-stone-100 rounded-xl transition-colors"
                        >
                          <ArrowLeft size={24} />
                        </button>
                      )}
                      <div>
                        <Badge>Configuration</Badge>
                        <h2 className="text-4xl font-bold mt-2">
                          {settingsView === 'main' ? 'Settings' : 
                           settingsView === 'discussion' ? 'Community Discussion' :
                           settingsView === 'reviews' ? 'Ratings & Review' :
                           settingsView === 'help' ? 'Help & Feedback' : 'Instruction & Guide'}
                        </h2>
                      </div>
                    </div>
                    <div className="w-12 h-12 bg-stone-100 rounded-2xl flex items-center justify-center text-stone-600">
                      <Settings size={24} />
                    </div>
                  </div>

                  {settingsView === 'main' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card className="space-y-6">
                        <h3 className="text-lg font-bold font-sans mb-4">Account & Community</h3>
                        <button 
                          onClick={() => setShowAuth(true)}
                          className="w-full flex items-center justify-between p-4 bg-stone-50 rounded-2xl hover:bg-orange-50 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <UserIcon size={20} className="text-stone-400 group-hover:text-orange-600" />
                            <span className="font-sans font-medium">Switch Profile</span>
                          </div>
                          <ChevronRight size={18} className="text-stone-300" />
                        </button>
                        <button 
                          onClick={() => setSettingsView('discussion')}
                          className="w-full flex items-center justify-between p-4 bg-stone-50 rounded-2xl hover:bg-orange-50 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <Users size={20} className="text-stone-400 group-hover:text-orange-600" />
                            <span className="font-sans font-medium">Community Discussion</span>
                          </div>
                          <ChevronRight size={18} className="text-stone-300" />
                        </button>
                        <button 
                          onClick={() => setSettingsView('reviews')}
                          className="w-full flex items-center justify-between p-4 bg-stone-50 rounded-2xl hover:bg-orange-50 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <Star size={20} className="text-stone-400 group-hover:text-orange-600" />
                            <span className="font-sans font-medium">Ratings & Review</span>
                          </div>
                          <ChevronRight size={18} className="text-stone-300" />
                        </button>
                      </Card>

                      <Card className="space-y-6">
                        <h3 className="text-lg font-bold font-sans mb-4">Support & Learning</h3>
                        <button 
                          onClick={() => setSettingsView('help')}
                          className="w-full flex items-center justify-between p-4 bg-stone-50 rounded-2xl hover:bg-orange-50 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <HelpCircle size={20} className="text-stone-400 group-hover:text-orange-600" />
                            <span className="font-sans font-medium">Help & Resources</span>
                          </div>
                          <ChevronRight size={18} className="text-stone-300" />
                        </button>
                        <button 
                          onClick={() => setSettingsView('guide')}
                          className="w-full flex items-center justify-between p-4 bg-stone-50 rounded-2xl hover:bg-orange-50 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <BookOpen size={20} className="text-stone-400 group-hover:text-orange-600" />
                            <span className="font-sans font-medium">Instruction & Guide</span>
                          </div>
                          <ChevronRight size={18} className="text-stone-300" />
                        </button>
                        <button 
                          onClick={() => setSettingsView('feedback')}
                          className="w-full flex items-center justify-between p-4 bg-stone-50 rounded-2xl hover:bg-orange-50 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <Sparkles size={20} className="text-stone-400 group-hover:text-orange-600" />
                            <span className="font-sans font-medium">Feedback</span>
                          </div>
                          <ChevronRight size={18} className="text-stone-300" />
                        </button>
                        <button 
                          onClick={() => setSettingsView('support')}
                          className="w-full flex items-center justify-between p-4 bg-stone-50 rounded-2xl hover:bg-orange-50 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <MessageCircle size={20} className="text-stone-400 group-hover:text-orange-600" />
                            <span className="font-sans font-medium">Contact Support</span>
                          </div>
                          <ChevronRight size={18} className="text-stone-300" />
                        </button>
                      </Card>
                    </div>
                  ) : settingsView === 'discussion' ? (
                    <div className="space-y-6">
                      <Card className="p-8">
                        <Users size={48} className="mx-auto text-stone-200 mb-4" />
                        <h3 className="text-xl font-bold mb-2 text-center">Join the Conversation</h3>
                        <p className="text-stone-500 font-sans mb-6 text-center">Connect with other farmers, share tips, and ask questions.</p>
                        
                        <div className="max-w-2xl mx-auto space-y-4 mb-8 max-h-[400px] overflow-y-auto pr-2">
                          {discussions.length > 0 ? discussions.map((msg) => (
                            <div key={msg.id} className="p-4 bg-stone-50 rounded-2xl text-left border border-stone-100">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-xs font-bold overflow-hidden">
                                  {msg.authorPhoto ? <img src={msg.authorPhoto} alt={msg.authorName} referrerPolicy="no-referrer" /> : msg.authorName.substring(0, 2).toUpperCase()}
                                </div>
                                <span className="font-bold text-sm">{msg.authorName}</span>
                                <span className="text-xs text-stone-400">
                                  {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                                </span>
                              </div>
                              <p className="text-sm font-sans text-stone-600">{msg.message}</p>
                            </div>
                          )) : (
                            <p className="text-center text-stone-400 font-sans py-10">No discussions yet. Be the first to start one!</p>
                          )}
                        </div>

                        <div className="max-w-2xl mx-auto flex gap-3">
                          <input 
                            type="text"
                            value={newDiscussionMessage}
                            onChange={(e) => setNewDiscussionMessage(e.target.value)}
                            placeholder="Type your message..."
                            className="flex-1 px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-sans text-sm"
                            onKeyPress={(e) => e.key === 'Enter' && submitDiscussion()}
                          />
                          <button 
                            onClick={submitDiscussion}
                            disabled={isSubmittingDiscussion || !newDiscussionMessage.trim()}
                            className="px-6 py-3 bg-orange-600 text-white rounded-2xl font-sans font-bold hover:bg-orange-700 transition-all disabled:opacity-50"
                          >
                            {isSubmittingDiscussion ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                          </button>
                        </div>
                      </Card>
                    </div>
                  ) : settingsView === 'reviews' ? (
                    <div className="space-y-6">
                      <Card className="p-8">
                        <div className="flex items-center justify-between mb-8">
                          <div>
                            <h3 className="text-xl font-bold">Community Ratings</h3>
                            <div className="flex items-center gap-1 mt-1">
                              {[1, 2, 3, 4, 5].map(i => {
                                const avgRating = reviews.length > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length : 0;
                                return <Star key={i} size={16} className={i <= Math.round(avgRating) ? "text-orange-500 fill-orange-500" : "text-stone-200"} />;
                              })}
                              <span className="text-sm font-bold ml-2">
                                {reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : '0.0'} / 5.0
                              </span>
                            </div>
                          </div>
                          <button 
                            onClick={() => setShowReviewForm(!showReviewForm)}
                            className="px-6 py-2 bg-stone-900 text-white rounded-xl font-sans text-sm font-bold hover:bg-stone-800 transition-all"
                          >
                            {showReviewForm ? 'Cancel' : 'Write a Review'}
                          </button>
                        </div>

                        {showReviewForm && (
                          <motion.div 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-10 p-6 bg-stone-50 rounded-3xl border border-stone-200 space-y-4"
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-sm font-bold font-sans">Rating:</span>
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map(i => (
                                  <button key={i} onClick={() => setNewReviewRating(i)}>
                                    <Star size={24} className={i <= newReviewRating ? "text-orange-500 fill-orange-500" : "text-stone-300"} />
                                  </button>
                                ))}
                              </div>
                            </div>
                            <input 
                              type="text"
                              value={newReviewTitle}
                              onChange={(e) => setNewReviewTitle(e.target.value)}
                              placeholder="Review Title (e.g. Excellent Tool!)"
                              className="w-full px-4 py-3 bg-white border border-stone-200 rounded-2xl focus:outline-none font-sans text-sm"
                            />
                            <textarea 
                              value={newReviewComment}
                              onChange={(e) => setNewReviewComment(e.target.value)}
                              placeholder="Your detailed review..."
                              className="w-full px-4 py-3 bg-white border border-stone-200 rounded-2xl focus:outline-none font-sans text-sm"
                              rows={3}
                            />
                            <button 
                              onClick={submitReview}
                              disabled={isSubmittingReview || !newReviewTitle.trim() || !newReviewComment.trim()}
                              className="w-full py-4 bg-orange-600 text-white rounded-2xl font-sans font-bold hover:bg-orange-700 transition-all disabled:opacity-50"
                            >
                              {isSubmittingReview ? <Loader2 className="animate-spin" size={20} /> : 'Submit Review'}
                            </button>
                          </motion.div>
                        )}

                        <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
                          {reviews.length > 0 ? reviews.map((review) => (
                            <div key={review.id} className="border-b border-stone-100 last:border-0 pb-6">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-bold">{review.title}</span>
                                <div className="flex gap-0.5">
                                  {[1, 2, 3, 4, 5].map(i => (
                                    <Star key={i} size={12} className={i <= review.rating ? "text-orange-500 fill-orange-500" : "text-stone-200"} />
                                  ))}
                                </div>
                              </div>
                              <p className="text-sm font-sans text-stone-600">{review.comment}</p>
                              <div className="flex items-center justify-between mt-2">
                                <p className="text-[10px] text-stone-400 font-sans uppercase tracking-widest">
                                  {review.userName} • {review.timestamp?.toDate ? review.timestamp.toDate().toLocaleDateString() : 'Just now'}
                                </p>
                                {review.reply && (
                                  <div className="mt-2 p-3 bg-orange-50 rounded-xl border border-orange-100">
                                    <p className="text-[10px] font-bold text-orange-800 uppercase tracking-widest mb-1">Admin Reply</p>
                                    <p className="text-xs font-sans text-orange-900">{review.reply}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          )) : (
                            <p className="text-center text-stone-400 font-sans py-10">No reviews yet. Be the first to rate us!</p>
                          )}
                        </div>
                      </Card>
                    </div>
                  ) : settingsView === 'help' ? (
                    <div className="space-y-6">
                      <button onClick={() => setSettingsView('main')} className="flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors">
                        <ArrowLeft size={20} />
                        Back to Settings
                      </button>
                      <h2 className="text-2xl font-bold">Help & Resources</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card className="p-6">
                          <h3 className="font-bold mb-4 flex items-center gap-2">
                            <BookOpen size={18} className="text-orange-600" />
                            Frequently Asked Questions
                          </h3>
                          <div className="space-y-4 text-sm text-stone-600">
                            <div>
                              <p className="font-bold text-stone-900">How do I get crop recommendations?</p>
                              <p>Navigate to the "Recommend" tab, set your preferences, and click "Go".</p>
                            </div>
                            <div>
                              <p className="font-bold text-stone-900">How does the AI Chatbot work?</p>
                              <p>Click the bubble in the bottom right to ask AgroMate AI anything about your farm.</p>
                            </div>
                            <div>
                              <p className="font-bold text-stone-900">Can I use the app offline?</p>
                              <p>Currently, an active internet connection is required for AI and Map features.</p>
                            </div>
                          </div>
                        </Card>
                        
                        <Card className="p-6">
                          <h3 className="font-bold mb-4 flex items-center gap-2">
                            <Zap size={18} className="text-orange-600" />
                            Quick Start Guide
                          </h3>
                          <div className="space-y-4 text-sm text-stone-600">
                            <p>1. Complete your profile with soil and location details.</p>
                            <p>2. Check the weather forecast for upcoming alerts.</p>
                            <p>3. Use the management tab to log your crop progress.</p>
                            <p>4. Consult AgroMate AI for any specific farming challenges.</p>
                          </div>
                        </Card>
                      </div>
                    </div>
                  ) : settingsView === 'feedback' ? (
                    <div className="space-y-6">
                      <button onClick={() => setSettingsView('main')} className="flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors">
                        <ArrowLeft size={20} />
                        Back to Settings
                      </button>
                      <h2 className="text-2xl font-bold">Share Your Feedback</h2>
                      <Card className="p-8 max-w-2xl mx-auto">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                            <Sparkles size={24} />
                          </div>
                          <div>
                            <h3 className="font-bold">Help Us Improve</h3>
                            <p className="text-xs text-stone-500">Your insights drive our innovation.</p>
                          </div>
                        </div>
                        <textarea 
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          placeholder="What features would you like to see? How can we make AgroMate better for you?"
                          className="w-full p-4 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none font-sans text-sm h-48 mb-6"
                        />
                        <button 
                          onClick={submitFeedback}
                          disabled={isSubmittingFeedback || !feedback.trim()}
                          className="w-full py-4 bg-stone-900 text-white rounded-xl font-bold hover:bg-stone-800 transition-all disabled:opacity-50"
                        >
                          {isSubmittingFeedback ? <Loader2 className="animate-spin mx-auto" size={20} /> : "Submit Feedback"}
                        </button>
                      </Card>
                    </div>
                  ) : settingsView === 'support' ? (
                    <div className="space-y-6">
                      <button onClick={() => setSettingsView('main')} className="flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors">
                        <ArrowLeft size={20} />
                        Back to Settings
                      </button>
                      <h2 className="text-2xl font-bold">Contact Technical Support</h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2">
                          <Card className="p-6">
                            <div className="flex items-center gap-4 mb-6">
                              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                                <HelpCircle size={24} />
                              </div>
                              <div>
                                <h3 className="font-bold">Submit a Support Ticket</h3>
                                <p className="text-xs text-stone-500">We typically respond within 2-4 hours.</p>
                              </div>
                            </div>
                            <div className="space-y-4">
                              <input 
                                type="text"
                                value={contactSubject}
                                onChange={(e) => setContactSubject(e.target.value)}
                                placeholder="Issue Subject (e.g., App Crash, Data Sync)"
                                className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none font-sans text-sm"
                              />
                              <textarea 
                                value={contactMessage}
                                onChange={(e) => setContactMessage(e.target.value)}
                                placeholder="Please provide details about the issue you're experiencing..."
                                className="w-full p-4 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none font-sans text-sm h-48"
                              />
                              <button 
                                onClick={submitContact}
                                disabled={isSubmittingContact || !contactMessage.trim()}
                                className="w-full py-4 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700 transition-all disabled:opacity-50"
                              >
                                {isSubmittingContact ? <Loader2 className="animate-spin mx-auto" size={20} /> : "Send Support Request"}
                              </button>
                            </div>
                          </Card>
                        </div>
                        <div className="space-y-6">
                          <Card className="p-6">
                            <h4 className="font-bold mb-4 flex items-center gap-2">
                              <Mail size={18} className="text-orange-600" />
                              Direct Email
                            </h4>
                            <p className="text-sm text-stone-600 mb-2">For business inquiries:</p>
                            <p className="text-sm font-bold text-stone-900">support@agromate.ai</p>
                          </Card>
                          <Card className="p-6">
                            <h4 className="font-bold mb-4 flex items-center gap-2">
                              <Phone size={18} className="text-orange-600" />
                              Phone Support
                            </h4>
                            <p className="text-sm text-stone-600 mb-2">Available Mon-Fri, 9am-6pm:</p>
                            <p className="text-sm font-bold text-stone-900">+1 (800) AGRO-HELP</p>
                          </Card>
                          <Card className="p-6 bg-stone-50 border-none">
                            <h4 className="font-bold mb-2 text-sm">Support Status</h4>
                            <div className="flex items-center gap-2 text-green-600 text-xs font-bold">
                              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                              SYSTEMS OPERATIONAL
                            </div>
                          </Card>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <Card className="p-8 prose prose-stone max-w-none">
                        <h3 className="text-xl font-bold mb-6">Getting Started with AgroSmart</h3>
                        <div className="space-y-6 font-sans text-stone-600">
                          <section>
                            <h4 className="text-stone-900 font-bold mb-2">1. Set Up Your Profile</h4>
                            <p className="text-sm">Enter your farm's location and soil type in the Profile tab to get personalized recommendations.</p>
                          </section>
                          <section>
                            <h4 className="text-stone-900 font-bold mb-2">2. Get Recommendations</h4>
                            <p className="text-sm">Use the Recommendations tab to find the best crops for your current season and soil conditions.</p>
                          </section>
                          <section>
                            <h4 className="text-stone-900 font-bold mb-2">3. Monitor Health</h4>
                            <p className="text-sm">Upload photos of your plants in the Management tab to detect pests or nutrient deficiencies early.</p>
                          </section>
                        </div>
                        <div className="mt-8 p-6 bg-stone-900 text-white rounded-3xl">
                          <div className="flex items-center gap-3 mb-4">
                            <BookOpen className="text-orange-500" size={24} />
                            <h4 className="font-bold m-0">Pro Tip</h4>
                          </div>
                          <p className="text-sm font-sans text-stone-300 italic">"Regularly updating your soil analysis data ensures the AI provides the most accurate management advice for your specific farm conditions."</p>
                        </div>
                      </Card>
                    </div>
                  )}

                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </>
    )}
  </AnimatePresence>

  {/* Crop Comparison Modal */}
  <AnimatePresence>
    {showComparison && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-stone-900/80 backdrop-blur-md flex items-center justify-center p-6"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-white w-full max-w-5xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          <div className="p-8 border-b border-stone-100 flex items-center justify-between bg-stone-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center text-white">
                <Scale size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-bold font-sans">Crop Comparison</h3>
                <p className="text-xs text-stone-400 font-sans uppercase tracking-widest">Side-by-side analysis</p>
              </div>
            </div>
            <button 
              onClick={() => setShowComparison(false)}
              className="w-10 h-10 rounded-full bg-stone-200 flex items-center justify-center text-stone-500 hover:bg-stone-300 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-x-auto p-8">
            <div className="min-w-[800px]">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="p-4 text-left border-b-2 border-stone-100 font-sans text-stone-400 uppercase tracking-widest text-[10px]">Feature</th>
                    {comparisonList.map(crop => (
                      <th key={crop.cropName} className="p-4 text-center border-b-2 border-stone-100 min-w-[200px]">
                        <div className="flex flex-col items-center gap-2">
                          <img 
                            src={crop.imageUrl || getFallbackImage(crop.cropName, 100)} 
                            alt={crop.cropName}
                            className="w-16 h-16 rounded-xl object-cover shadow-sm"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              const fallback = getFallbackImage(crop.cropName, 100);
                              if (target.src !== fallback) {
                                target.src = fallback;
                              }
                            }}
                          />
                          <span className="text-lg font-bold">{crop.cropName}</span>
                          <Badge variant="success">{crop.suitabilityScore}% Match</Badge>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="font-sans">
                  <tr>
                    <td className="p-4 font-bold text-stone-600 border-b border-stone-50">Planting Time</td>
                    {comparisonList.map(crop => (
                      <td key={crop.cropName} className="p-4 text-center border-b border-stone-50 text-sm">{crop.plantingTime}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-bold text-stone-600 border-b border-stone-50">Harvesting Time</td>
                    {comparisonList.map(crop => (
                      <td key={crop.cropName} className="p-4 text-center border-b border-stone-50 text-sm">{crop.harvestingTime}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-bold text-stone-600 border-b border-stone-50">Estimated Yield</td>
                    {comparisonList.map(crop => (
                      <td key={crop.cropName} className="p-4 text-center border-b border-stone-50 text-sm">{crop.estimatedYield}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-bold text-stone-600 border-b border-stone-50">Soil Requirements</td>
                    {comparisonList.map(crop => (
                      <td key={crop.cropName} className="p-4 text-center border-b border-stone-50 text-sm">{crop.soilRequirements}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-bold text-stone-600 border-b border-stone-50">Key Benefits</td>
                    {comparisonList.map(crop => (
                      <td key={crop.cropName} className="p-4 text-center border-b border-stone-50 text-xs leading-relaxed text-stone-500">{crop.reasoning}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-8 border-t border-stone-100 bg-stone-50 flex justify-between items-center">
            <button 
              onClick={() => {
                setComparisonList([]);
                setShowComparison(false);
              }}
              className="text-stone-400 hover:text-red-600 transition-colors flex items-center gap-2 font-sans text-sm font-bold"
            >
              <Trash2 size={18} />
              Clear Comparison
            </button>
            <button 
              onClick={() => setShowComparison(false)}
              className="px-8 py-3 bg-stone-900 text-white rounded-2xl font-sans font-bold hover:bg-stone-800 transition-all"
            >
              Close Comparison
            </button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>

  {/* Camera Modal */}
  <AnimatePresence>
    {showCamera && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[110] bg-stone-900/90 backdrop-blur-md flex items-center justify-center p-6"
      >
        <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden">
          <div className="p-6 border-b border-stone-100 flex items-center justify-between">
            <h3 className="text-xl font-bold font-sans">Capture Plant Photo</h3>
            <button 
              onClick={() => setShowCamera(false)}
              className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200"
            >
              <X size={24} />
            </button>
          </div>
          <div className="p-6">
            <CameraCapture onCapture={handleCapture} onClose={() => setShowCamera(false)} />
          </div>
        </div>
      </motion.div>
    )}
  </AnimatePresence>

  {/* Drive Modal */}
  <AnimatePresence>
    {showDrive && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[110] bg-stone-900/90 backdrop-blur-md flex items-center justify-center p-6"
      >
        <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden">
          <div className="p-6 border-b border-stone-100 flex items-center justify-between">
            <h3 className="text-xl font-bold font-sans">Select from Google Drive</h3>
            <button 
              onClick={() => setShowDrive(false)}
              className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200"
            >
              <X size={24} />
            </button>
          </div>
          <div className="p-8">
            <DrivePicker onSelect={handleDriveSelect} onClose={() => setShowDrive(false)} />
          </div>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
</main>

      {/* Footer */}
      <footer className="border-t border-stone-200 py-12 bg-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-stone-400 text-sm font-sans">© 2026 AgroSmart System. All rights reserved.</p>
        </div>
      </footer>
      <AIChatbot />
    </div>
  </div>
  );
}
