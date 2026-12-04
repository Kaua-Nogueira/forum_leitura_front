import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  User,
  UserRole,
  UserPermissions,
  Category,
  Work,
  Topic,
  Comment,
  ModerationFlag,
  ModerationLog,
  UpvoteRecord,
  PlatformSettings,
  FlagReason,
  ReadingSeries,
  SeriesEntry,
  UserFollowRecord,
  DirectMessage,
  UserNotification,
  BookmarkRecord,
  MarginNote,
} from '../types/schema';
import {
  DEMO_USERS,
  INITIAL_CATEGORIES,
  INITIAL_WORKS,
  INITIAL_TOPICS,
  INITIAL_MODERATION_FLAGS,
  INITIAL_SETTINGS,
} from '../data/fallbackData';
import {
  apiService,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  computePermissionsForRole,
} from '../services/api';
import {
  ReadingFontSize,
  ReadingFontFamily,
  ReadingTextAlign,
} from '../components/RichTextRenderer';

interface FlagModalTarget {
  target_type: 'WORK' | 'TOPIC' | 'COMMENT';
  target_id: number;
  target_title: string;
  target_excerpt: string;
  target_author_name: string;
}

export interface ConfirmDialogOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
}

interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  currentUser: User;
  isAuthenticated: boolean;
  permissions: UserPermissions;
  usersList: User[];
  refreshUsersList: () => Promise<void>;
  loginWithCredentials: (email: string, password: string) => Promise<User>;
  registerAccount: (payload: {
    name: string;
    email: string;
    password: string;
    title_badge?: string;
    bio?: string;
  }) => Promise<User>;
  logoutUser: () => Promise<void>;
  updateUserProfile: (payload: {
    name: string;
    title_badge?: string;
    bio?: string;
    avatar_url?: string | null;
    cover_url?: string | null;
    dm_policy?: 'MUTUAL' | 'FOLLOWERS' | 'EVERYONE';
  }) => Promise<void>;
  updateUserRoleRbac: (
    userId: number,
    payload: {
      role?: 'MEMBER' | 'COLUMNIST' | 'MODERATOR' | 'ADMIN';
      is_banned?: boolean;
      title_badge?: string;
    }
  ) => Promise<void>;
  switchRole: (role: UserRole) => void;
  isDark: boolean;
  toggleDark: () => void;
  textAlign: ReadingTextAlign;
  setTextAlign: (align: ReadingTextAlign) => void;
  fontSize: ReadingFontSize;
  setFontSize: (size: ReadingFontSize) => void;
  fontFamily: ReadingFontFamily;
  setFontFamily: (font: ReadingFontFamily) => void;
  categories: Category[];
  works: Work[];
  topics: Topic[];
  series: ReadingSeries[];
  moderationFlags: ModerationFlag[];
  moderationLogs: ModerationLog[];
  refreshSystemLogs: () => Promise<void>;
  hasUserUpvoted: (
    targetType: 'WORK' | 'TOPIC' | 'COMMENT' | 'SERIES_ENTRY',
    targetId: number
  ) => boolean;
  settings: PlatformSettings;
  apiConnected: boolean;
  isLoading: boolean;
  toast: ToastMessage | null;
  showToast: (
    title: string,
    description?: string,
    variant?: 'success' | 'info' | 'warning' | 'error'
  ) => void;
  // Modals
  isNewWorkModalOpen: boolean;
  setIsNewWorkModalOpen: (v: boolean) => void;
  isNewTopicModalOpen: boolean;
  setIsNewTopicModalOpen: (v: boolean) => void;
  flagModalTarget: FlagModalTarget | null;
  setFlagModalTarget: (target: FlagModalTarget | null) => void;
  confirmDialog: ConfirmDialogOptions | null;
  requestConfirm: (options: ConfirmDialogOptions) => Promise<boolean>;
  resolveConfirmDialog: (confirmed: boolean) => void;
  // Actions
  createWork: (data: Partial<Work>) => Promise<Work>;
  updateWork: (workId: number, data: Partial<Work>) => Promise<Work>;
  createTopic: (data: Partial<Topic>) => Promise<Topic>;
  updateTopic: (topicId: number, data: Partial<Topic>) => Promise<Topic>;
  addComment: (payload: {
    body: string;
    rating?: number | null;
    work_id?: number | null;
    topic_id?: number | null;
    series_entry_id?: number | null;
    parent_id?: number | null;
  }) => Promise<void>;
  upvoteItem: (
    targetType: 'TOPIC' | 'COMMENT' | 'SERIES_ENTRY',
    targetId: number,
    workId?: number
  ) => Promise<void>;
  createSeries: (data: Partial<ReadingSeries>) => Promise<ReadingSeries>;
  updateSeries: (seriesId: number, data: Partial<ReadingSeries>) => Promise<ReadingSeries>;
  deleteSeries: (seriesId: number) => Promise<void>;
  createSeriesEntry: (
    seriesId: number,
    data: {
      title: string;
      reference_label?: string;
      entry_number?: number;
      body: string;
    }
  ) => Promise<SeriesEntry>;
  updateSeriesEntry: (
    seriesId: number,
    entryId: number,
    data: Partial<SeriesEntry>
  ) => Promise<SeriesEntry>;
  deleteSeriesEntry: (seriesId: number, entryId: number) => Promise<void>;
  submitFlag: (reason: FlagReason, details: string) => Promise<void>;
  resolveFlag: (
    flagId: number,
    action: 'APPROVE' | 'HIDE' | 'BAN_USER',
    moderatorNote: string
  ) => Promise<void>;
  moderateWorkStatus: (
    workId: number,
    status: 'APPROVED' | 'REJECTED' | 'HIDDEN',
    note?: string,
    affiliate?: {
      affiliate_url?: string;
      affiliate_cta_label?: string;
      affiliate_price_hint?: string;
    }
  ) => Promise<void>;
  updateWorkAffiliate: (
    workId: number,
    payload: {
      affiliate_url: string;
      affiliate_cta_label?: string;
      affiliate_price_hint?: string;
    }
  ) => Promise<void>;
  moderateTopicStatus: (
    topicId: number,
    status: 'APPROVED' | 'REJECTED' | 'HIDDEN',
    note?: string
  ) => Promise<void>;
  deleteContent: (
    targetType: 'WORK' | 'TOPIC' | 'COMMENT',
    targetId: number,
    targetTitle?: string,
    reason?: string,
    targetAuthorName?: string
  ) => Promise<void>;
  deleteByModerator: (
    targetType: 'WORK' | 'TOPIC' | 'COMMENT',
    targetId: number,
    targetTitle: string,
    reason: string,
    targetAuthorName?: string
  ) => Promise<void>;
  updateGlobalSettings: (newSettings: Partial<PlatformSettings>) => Promise<void>;
  trackAffiliateClick: (workId: number) => void;
  // Rede Social (Seguir Pessoas) & Chat Privado
  userFollows: UserFollowRecord[];
  directMessages: DirectMessage[];
  unreadMessagesCount: number;
  notifications: UserNotification[];
  unreadNotificationsCount: number;
  isFollowingUser: (targetUserId: number, followerId?: number) => boolean;
  canMessageUser: (targetUser: User) => {
    allowed: boolean;
    policy: 'MUTUAL' | 'FOLLOWERS' | 'EVERYONE';
    iFollow: boolean;
    followsMe: boolean;
    isMutual: boolean;
    reason: string;
  };
  getFollowersOf: (userId: number) => User[];
  getFollowingOf: (userId: number) => User[];
  toggleFollowUser: (targetUserId: number) => Promise<void>;
  sendDirectMessage: (
    recipientId: number,
    body: string,
    sharedItem?: {
      type: 'WORK' | 'TOPIC' | 'SERIES' | 'SERIES_ENTRY';
      slug: string;
      title: string;
    },
    forceStaffOverride?: boolean
  ) => Promise<DirectMessage | null>;
  markConversationRead: (partnerId: number) => Promise<void>;
  deleteDirectMessage: (messageId: number) => Promise<void>;
  refreshSocialAndChat: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  markNotificationRead: (id: number) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  deleteNotification: (id: number) => Promise<void>;
  // Lista de Leitura (Bookmarks) & Progresso nas Séries
  bookmarks: BookmarkRecord[];
  isBookmarked: (targetType: 'WORK' | 'TOPIC' | 'SERIES', targetId: number) => boolean;
  toggleBookmark: (targetType: 'WORK' | 'TOPIC' | 'SERIES', targetId: number) => Promise<void>;
  readSeriesEntryIds: number[];
  isSeriesEntryRead: (entryId: number) => boolean;
  toggleSeriesEntryRead: (seriesId: number, entryId: number) => Promise<void>;
  marginNotes: MarginNote[];
  addMarginNote: (payload: {
    target_type: 'WORK' | 'TOPIC' | 'SERIES_ENTRY';
    target_id: number;
    quote_excerpt?: string;
    note_body: string;
  }) => Promise<void>;
  deleteMarginNote: (id: number) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_USERS_LIST: User[] = [
  DEMO_USERS.ADMIN,
  DEMO_USERS.MODERATOR,
  DEMO_USERS.MOD_EDITORIAL,
  DEMO_USERS.ADMIN_GERAL,
  DEMO_USERS.MEMBER,
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    const saved = localStorage.getItem(USER_STORAGE_KEY);
    if (token && saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return DEMO_USERS.VISITOR;
  });

  const [permissions, setPermissions] = useState<UserPermissions>(() =>
    computePermissionsForRole(currentUser.role, currentUser.is_banned)
  );

  const [usersList, setUsersList] = useState<User[]>(INITIAL_USERS_LIST);

  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem('veritas_theme') === 'dark';
  });

  const [textAlign, setTextAlignState] = useState<ReadingTextAlign>(() => {
    try {
      const saved = localStorage.getItem('veritas_text_align') as ReadingTextAlign;
      if (saved && ['justify', 'left', 'center', 'right'].includes(saved)) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'justify';
  });

  const setTextAlign = useCallback((val: ReadingTextAlign) => {
    setTextAlignState(val);
    try {
      localStorage.setItem('veritas_text_align', val);
    } catch {
      // ignore
    }
  }, []);

  const [fontSize, setFontSizeState] = useState<ReadingFontSize>(() => {
    try {
      const saved = localStorage.getItem('veritas_font_size') as ReadingFontSize;
      if (saved && ['normal', 'large', 'xlarge'].includes(saved)) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'large';
  });

  const setFontSize = useCallback((val: ReadingFontSize) => {
    setFontSizeState(val);
    try {
      localStorage.setItem('veritas_font_size', val);
    } catch {
      // ignore
    }
  }, []);

  const [fontFamily, setFontFamilyState] = useState<ReadingFontFamily>(() => {
    try {
      const saved = localStorage.getItem('veritas_font_family') as ReadingFontFamily;
      if (saved && ['serif', 'sans'].includes(saved)) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'serif';
  });

  const setFontFamily = useCallback((val: ReadingFontFamily) => {
    setFontFamilyState(val);
    try {
      localStorage.setItem('veritas_font_family', val);
    } catch {
      // ignore
    }
  }, []);

  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [works, setWorks] = useState<Work[]>(() => {
    try {
      localStorage.removeItem('veritas_cache_works_v2');
      localStorage.removeItem('veritas_cache_works');
    } catch {
      // ignore
    }
    return INITIAL_WORKS;
  });
  const [topics, setTopics] = useState<Topic[]>(() => {
    try {
      localStorage.removeItem('veritas_cache_topics_v2');
      localStorage.removeItem('veritas_cache_topics');
    } catch {
      // ignore
    }
    return INITIAL_TOPICS;
  });
  const [series, setSeries] = useState<ReadingSeries[]>([]);
  const [moderationFlags, setModerationFlags] = useState<ModerationFlag[]>(() => {
    try {
      localStorage.removeItem('veritas_cache_flags_v2');
      localStorage.removeItem('veritas_cache_flags');
    } catch {
      // ignore
    }
    return INITIAL_MODERATION_FLAGS;
  });
  const [moderationLogs, setModerationLogs] = useState<ModerationLog[]>([]);
  const [upvotesList, setUpvotesList] = useState<UpvoteRecord[]>(() => {
    const raw = localStorage.getItem('veritas_upvotes');
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // ignore
      }
    }
    return [];
  });
  const [userFollows, setUserFollows] = useState<UserFollowRecord[]>(() => {
    try {
      const raw = localStorage.getItem('veritas_user_follows');
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  });
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>(() => {
    try {
      const raw = localStorage.getItem('veritas_direct_messages');
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  });
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [readSeriesEntryIds, setReadSeriesEntryIds] = useState<number[]>([]);
  const [marginNotes, setMarginNotes] = useState<MarginNote[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>(INITIAL_SETTINGS);
  const [apiConnected, setApiConnected] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [isNewWorkModalOpen, setIsNewWorkModalOpen] = useState(false);
  const [isNewTopicModalOpen, setIsNewTopicModalOpen] = useState(false);
  const [flagModalTarget, setFlagModalTarget] = useState<FlagModalTarget | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogOptions | null>(null);
  const confirmResolverRef = React.useRef<((val: boolean) => void) | null>(null);

  const requestConfirm = useCallback((options: ConfirmDialogOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      confirmResolverRef.current = resolve;
      setConfirmDialog(options);
    });
  }, []);

  const resolveConfirmDialog = useCallback((confirmed: boolean) => {
    setConfirmDialog(null);
    if (confirmResolverRef.current) {
      const fn = confirmResolverRef.current;
      confirmResolverRef.current = null;
      fn(confirmed);
    }
  }, []);

  const isAuthenticated = currentUser.role !== 'VISITOR' && !currentUser.is_banned;

  const hasUserUpvoted = useCallback(
    (targetType: 'WORK' | 'TOPIC' | 'COMMENT' | 'SERIES_ENTRY', targetId: number): boolean => {
      if (!isAuthenticated) return false;
      return upvotesList.some(
        (u) =>
          u.user_id === currentUser.id &&
          u.target_type === targetType &&
          u.target_id === targetId
      );
    },
    [isAuthenticated, upvotesList, currentUser.id]
  );

  useEffect(() => {
    localStorage.setItem('veritas_upvotes', JSON.stringify(upvotesList));
  }, [upvotesList]);

  useEffect(() => {
    try {
      localStorage.setItem('veritas_user_follows', JSON.stringify(userFollows));
    } catch {
      // ignore
    }
  }, [userFollows]);

  useEffect(() => {
    try {
      localStorage.setItem('veritas_direct_messages', JSON.stringify(directMessages));
    } catch {
      // ignore
    }
  }, [directMessages]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('veritas_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('veritas_theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    setPermissions(computePermissionsForRole(currentUser.role, currentUser.is_banned));
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
  }, [currentUser]);

  const showToast = useCallback(
    (
      title: string,
      description?: string,
      variant: 'success' | 'info' | 'warning' | 'error' = 'success'
    ) => {
      const id = Date.now();
      setToast({ id, title, description, variant });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 6000);
    },
    []
  );

  // Sync initial data & verify session from Laravel API
  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    apiService
      .getBootstrap(currentUser.role)
      .then(async (data) => {
        if (!mounted) return;
        if (data.categories?.length) setCategories(data.categories);

        if (data.works && Array.isArray(data.works)) {
          setWorks(data.works);
        }

        if (data.topics && Array.isArray(data.topics)) {
          setTopics(data.topics);
        }

        if (data.series && Array.isArray(data.series)) {
          setSeries(data.series);
        }

        if (data.moderation_flags && Array.isArray(data.moderation_flags)) {
          setModerationFlags(data.moderation_flags);
        }

        if (data.moderation_logs?.length) setModerationLogs(data.moderation_logs);
        if (data.upvotes) setUpvotesList(data.upvotes);
        if (data.user_follows && Array.isArray(data.user_follows)) {
          setUserFollows(data.user_follows);
        }
        if (data.direct_messages && Array.isArray(data.direct_messages)) {
          setDirectMessages(data.direct_messages);
        }
        if (data.notifications && Array.isArray(data.notifications)) {
          setNotifications(data.notifications);
        }
        if (data.bookmarks && Array.isArray(data.bookmarks)) {
          setBookmarks(data.bookmarks);
        }
        if (data.read_series_entry_ids && Array.isArray(data.read_series_entry_ids)) {
          setReadSeriesEntryIds(data.read_series_entry_ids);
        }
        if (data.margin_notes && Array.isArray(data.margin_notes)) {
          setMarginNotes(data.margin_notes);
        }
        if (data.settings) setSettings(data.settings);
        if (data.users?.length) {
          setUsersList(data.users);
          // Sync currentUser with real DB record (e.g. correct ID, name, role, badges)
          if (currentUser.role !== 'VISITOR' && currentUser.email) {
            const dbMatch = data.users.find(
              (u) => u.email.toLowerCase() === currentUser.email.toLowerCase()
            );
            if (dbMatch) {
              setCurrentUser((prev) => {
                const updated = { ...prev, ...dbMatch };
                localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
                return updated;
              });
            }
          }
        }
        setApiConnected(true);

        // Fetch users list if Moderator or Admin
        if (currentUser.role === 'ADMIN' || currentUser.role === 'MODERATOR') {
          try {
            const uRes = await apiService.listUsers(currentUser.role);
            if (mounted && uRes.users?.length) {
              setUsersList(uRes.users);
            }
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {
        if (!mounted) return;
        setApiConnected(false);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [currentUser.role]);

  const refreshSystemLogs = useCallback(async () => {
    try {
      const res = await apiService.listSystemLogs(currentUser.role, 1500);
      if (res.logs && Array.isArray(res.logs)) {
        setModerationLogs(res.logs);
        return;
      }
    } catch {
      // fallback to bootstrap
    }
    try {
      const boot = await apiService.getBootstrap(currentUser.role);
      if (boot.moderation_logs && Array.isArray(boot.moderation_logs)) {
        setModerationLogs(boot.moderation_logs);
      }
    } catch {
      // ignore
    }
  }, [currentUser.role]);

  const prependAuditLog = useCallback((log?: ModerationLog) => {
    if (!log) return;
    setModerationLogs((prev) => [log, ...prev.filter((l) => l.id !== log.id)]);
  }, []);

  const refreshUsersList = useCallback(async () => {
    try {
      const uRes = await apiService.listUsers(currentUser.role);
      if (uRes.users && Array.isArray(uRes.users) && uRes.users.length > 0) {
        setUsersList(uRes.users);
        return;
      }
    } catch {
      // ignore, fallback below
    }

    try {
      const boot = await apiService.getBootstrap(currentUser.role);
      if (boot.users && Array.isArray(boot.users) && boot.users.length > 0) {
        setUsersList(boot.users);
      }
    } catch {
      // ignore
    }
  }, [currentUser.role]);

  const loginWithCredentials = async (
    email: string,
    password: string
  ): Promise<User> => {
    const res = await apiService.login(email, password);
    localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
    setCurrentUser(res.user);
    setPermissions(res.permissions);
    if (res.log) {
      prependAuditLog(res.log);
    }
    showToast(
      `Bem-vindo, ${res.user.name}!`,
      `Autenticado com papel RBAC: ${res.user.role}`,
      'success'
    );
    try {
      const uRes = await apiService.listUsers(res.user.role);
      if (uRes.users?.length) {
        setUsersList(uRes.users);
      }
      if (res.user.role === 'ADMIN' || res.user.role === 'MODERATOR') {
        const lRes = await apiService.listSystemLogs(res.user.role, 1500);
        if (lRes.logs?.length) {
          setModerationLogs(lRes.logs);
        }
      }
    } catch {
      // ignore
    }
    return res.user;
  };

  const registerAccount = async (payload: {
    name: string;
    email: string;
    password: string;
    title_badge?: string;
    bio?: string;
  }): Promise<User> => {
    try {
      const res = await apiService.register(payload);
      localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
      setCurrentUser(res.user);
      setPermissions(res.permissions);
      setUsersList((prev) => [...prev, res.user]);
      if (res.log) {
        prependAuditLog(res.log);
      }
      showToast(
        `Conta criada com sucesso!`,
        `Bem-vindo à cátedra, ${res.user.name} (Papel: ${res.user.role})`,
        'success'
      );
      return res.user;
    } catch (err: any) {
      if (!apiConnected) {
        const fallbackUser: User = {
          id: Date.now(),
          name: payload.name,
          username: payload.name.toLowerCase().replace(/\s+/g, '.'),
          email: payload.email,
          role: 'MEMBER',
          title_badge: payload.title_badge || 'Membro Confrade',
          bio: payload.bio || 'Leitor da comunidade.',
          is_banned: false,
          reputation_score: 50,
          created_at: new Date().toISOString(),
        };
        setCurrentUser(fallbackUser);
        setUsersList((prev) => [...prev, fallbackUser]);
        showToast(`Conta criada: ${fallbackUser.name}`, 'Papel RBAC: MEMBER', 'success');
        return fallbackUser;
      }
      throw err;
    }
  };

  const logoutUser = async () => {
    try {
      if (apiConnected) {
        await apiService.logout();
      }
    } catch {
      // ignore
    }
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(DEMO_USERS.VISITOR));
    setCurrentUser(DEMO_USERS.VISITOR);
    showToast(
      'Sessão encerrada',
      'Você está navegando agora como Visitante (somente leitura).',
      'info'
    );
  };

  const updateUserProfile = async (payload: {
    name: string;
    title_badge?: string;
    bio?: string;
    avatar_url?: string | null;
    cover_url?: string | null;
    dm_policy?: 'MUTUAL' | 'FOLLOWERS' | 'EVERYONE';
  }) => {
    let updatedUser: User = {
      ...currentUser,
      name: payload.name,
      title_badge: payload.title_badge ?? currentUser.title_badge,
      bio: payload.bio ?? currentUser.bio,
      avatar_url:
        payload.avatar_url !== undefined ? payload.avatar_url : currentUser.avatar_url,
      cover_url:
        payload.cover_url !== undefined ? payload.cover_url : currentUser.cover_url,
      dm_policy: payload.dm_policy ?? currentUser.dm_policy ?? 'MUTUAL',
    };

    try {
      if (apiConnected) {
        const res = await apiService.updateProfile(
          {
            ...payload,
            user_id: currentUser.id,
            email: currentUser.email,
          },
          currentUser.role,
          currentUser.id,
          currentUser.email
        );
        if (res.user) {
          updatedUser = res.user;
        }
        if (res.log) {
          prependAuditLog(res.log);
        }
        setCurrentUser(updatedUser);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
        setUsersList((prev) =>
          prev.map((u) => (u.id === updatedUser.id ? updatedUser : u))
        );
        showToast('Perfil atualizado!', res.message || 'Suas informações foram salvas com sucesso.', 'success');
        return;
      }
    } catch (err: any) {
      console.warn('API updateProfile fallback to local save:', err);
    }

    setCurrentUser(updatedUser);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
    setUsersList((prev) =>
      prev.map((u) => (u.id === updatedUser.id ? updatedUser : u))
    );
    showToast('Perfil atualizado!', 'Suas informações foram salvas com sucesso.', 'success');
  };

  const updateUserRoleRbac = async (
    userId: number,
    payload: {
      role?: 'MEMBER' | 'COLUMNIST' | 'MODERATOR' | 'ADMIN';
      is_banned?: boolean;
      title_badge?: string;
    }
  ) => {
    try {
      if (apiConnected) {
        const res = await apiService.updateUserRole(
          userId,
          payload,
          currentUser.role
        );
        setUsersList((prev) =>
          prev.map((u) => (u.id === userId ? res.user : u))
        );
        if (currentUser.id === userId) {
          setCurrentUser(res.user);
        }
        if (res.log) {
          setModerationLogs((prev) => [res.log!, ...prev]);
        }
        showToast('Permissões RBAC Atualizadas', res.message, 'success');
        return;
      }
    } catch (err: any) {
      showToast('Erro de Permissão RBAC', err.message, 'warning');
      return;
    }

    const targetUser = usersList.find((u) => u.id === userId);
    setUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...payload } : u))
    );
    const localLog: ModerationLog = {
      id: Date.now(),
      actor_id: currentUser.id,
      actor_name: currentUser.name,
      actor_role: currentUser.role,
      action_type:
        payload.is_banned !== undefined
          ? payload.is_banned
            ? 'BAN_USER'
            : 'UNBAN_USER'
          : 'UPDATE_USER_ROLE',
      target_type: 'USER',
      target_id: userId,
      target_title: targetUser ? `${targetUser.name} (${targetUser.email})` : `Usuário #${userId}`,
      target_author_name: targetUser?.name || null,
      reason:
        payload.is_banned !== undefined
          ? payload.is_banned
            ? 'Conta suspensa pelo Administrador.'
            : 'Suspensão revogada pelo Administrador.'
          : `Papel RBAC alterado para ${payload.role}.`,
      ip_address: '127.0.0.1',
      created_at: new Date().toISOString(),
    };
    setModerationLogs((prev) => [localLog, ...prev]);
    showToast(
      'Permissões RBAC Atualizadas',
      'O papel do usuário foi atualizado e registrado no log de auditoria.',
      'success'
    );
  };

  const switchRole = async (role: UserRole) => {
    if (role === 'VISITOR') {
      await logoutUser();
      return;
    }

    const demoUser = DEMO_USERS[role] || DEMO_USERS.MEMBER;
    if (apiConnected && demoUser.email) {
      try {
        await loginWithCredentials(demoUser.email, 'password');
        return;
      } catch {
        // fallback below
      }
    }

    setCurrentUser(demoUser);
    showToast(
      `Sessão alternada: ${demoUser.name}`,
      `Nível RBAC ativo: ${role}`,
      'info'
    );
  };

  const toggleDark = () => setIsDark((prev) => !prev);

  const createWork = async (data: Partial<Work>): Promise<Work> => {
    const effectiveRole: UserRole =
      currentUser.role === 'VISITOR' ? 'MEMBER' : currentUser.role;

    try {
      if (apiConnected) {
        const payload = {
          ...data,
          user_id: currentUser.id,
          author_id: currentUser.id,
          submitted_by_id: currentUser.id,
          email: currentUser.email,
        };
        const res = await apiService.createWork(payload, effectiveRole);
        const pendingWork: Work = {
          ...res.work,
          status: 'PENDING',
          submitted_by: res.work.submitted_by || currentUser,
          submitted_by_id: res.work.submitted_by_id || currentUser.id,
        };
        setWorks((prev) => [pendingWork, ...prev.filter((w) => w.id !== pendingWork.id)]);
        if (res.flag) {
          setModerationFlags((prev) => [res.flag!, ...prev.filter((f) => f.id !== res.flag!.id)]);
        }
        if (res.log) {
          prependAuditLog(res.log);
        }
        showToast(
          'Enviado para Revisão da Moderação!',
          `“${pendingWork.title}” foi salvo no banco e aguarda aprovação de um moderador antes de ficar público.`,
          'info'
        );
        return pendingWork;
      }
    } catch (err: any) {
      if (apiConnected && err?.message && !err.message.includes('Failed to fetch')) {
        showToast(
          'Não foi possível enviar o texto',
          err.message,
          'error'
        );
        throw err;
      }
    }

    const cat =
      categories.find((c) => c.id === Number(data.category_id)) || categories[0];
    const slug =
      (data.title || 'obra')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-') +
      '-' +
      Math.floor(Math.random() * 900 + 100);

    const newWork: Work = {
      id: Date.now(),
      title: data.title || 'Nova Obra Clássica',
      subtitle: data.subtitle || '',
      slug,
      creator: data.creator || currentUser.name,
      media_type: data.media_type || 'BOOK',
      release_year: Number(data.release_year) || 1950,
      category_id: cat.id,
      category: cat,
      cover_url:
        data.cover_url ||
        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=85',
      synopsis: data.synopsis || '',
      notable_quotes: data.notable_quotes?.length
        ? data.notable_quotes
        : [
            {
              quote_text: 'A beleza é o esplendor da verdade.',
              source_note: 'Escolástica Clássica',
            },
          ],
      affiliate_url:
        permissions.can_moderate_queue && data.affiliate_url
          ? data.affiliate_url.trim()
          : '',
      affiliate_cta_label: data.affiliate_cta_label || 'Adquirir na Amazon',
      affiliate_price_hint: data.affiliate_price_hint || 'Edição Recomendada',
      affiliate_clicks_count: 0,
      isbn_or_ref: data.isbn_or_ref || 'Catalogação Editorial',
      publisher_or_studio: data.publisher_or_studio || 'Edição Clássica',
      is_featured: Boolean(data.is_featured),
      editorial_rating: 4.9,
      reviews_count: 0,
      status: 'PENDING',
      submitted_by_id: currentUser.id,
      submitted_by: currentUser,
      comments: [],
      created_at: new Date().toISOString(),
    };

    setWorks((prev) => [newWork, ...prev]);

    const autoFlag: ModerationFlag = {
      id: Date.now() + 1,
      target_type: 'WORK',
      target_id: newWork.id,
      target_title: `Revisão de Nova Obra/Resenha: ${newWork.title}`,
      target_excerpt: newWork.synopsis.slice(0, 180) + '...',
      target_author_id: currentUser.id,
      target_author_name: currentUser.name,
      reporter_id: currentUser.id,
      reporter_name: 'Fila Obrigatória de Revisão Editorial',
      reason: 'BROKEN_AFFILIATE_LINK',
      details:
        'Todo texto publicado aguarda revisão obrigatória da moderação antes de ir ao ar.',
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };
    setModerationFlags((prev) => [autoFlag, ...prev]);

    showToast(
      'Enviado para Revisão da Moderação!',
      `“${newWork.title}” aguarda aprovação de um moderador antes de ficar público.`,
      'info'
    );
    return newWork;
  };

  const updateWork = async (workId: number, data: Partial<Work>): Promise<Work> => {
    const existing = works.find((w) => w.id === workId);
    let updatedWork: Work | undefined;

    if (apiConnected) {
      const res = await apiService.updateWork(workId, data, currentUser.role);
      updatedWork = res.work;
      if (res.log) {
        prependAuditLog(res.log);
      }
    }

    const finalWork: Work = updatedWork || {
      ...(existing as Work),
      ...data,
      status: permissions.can_moderate_queue && existing?.status === 'APPROVED' ? 'APPROVED' : 'PENDING',
    };

    setWorks((prev) => prev.map((w) => (w.id === workId ? { ...w, ...finalWork } : w)));

    showToast(
      finalWork.status === 'PENDING'
        ? 'Texto atualizado e reenviado para Moderação!'
        : 'Texto atualizado com sucesso!',
      finalWork.status === 'PENDING'
        ? 'A moderação receberá sua versão corrigida para nova avaliação.'
        : 'As alterações já estão salvas.',
      'success'
    );

    return finalWork;
  };

  const updateTopic = async (topicId: number, data: Partial<Topic>): Promise<Topic> => {
    const existing = topics.find((t) => t.id === topicId);
    let updatedTopic: Topic | undefined;

    if (apiConnected) {
      const res = await apiService.updateTopic(topicId, data, currentUser.role);
      updatedTopic = res.topic;
      if (res.log) {
        prependAuditLog(res.log);
      }
    }

    const finalTopic: Topic = updatedTopic || {
      ...(existing as Topic),
      ...data,
      status: permissions.can_moderate_queue && existing?.status === 'APPROVED' ? 'APPROVED' : 'PENDING',
    };

    setTopics((prev) => prev.map((t) => (t.id === topicId ? { ...t, ...finalTopic } : t)));

    showToast(
      finalTopic.status === 'PENDING'
        ? 'Ensaio atualizado e reenviado para Moderação!'
        : 'Ensaio atualizado com sucesso!',
      finalTopic.status === 'PENDING'
        ? 'A moderação receberá sua versão corrigida para nova avaliação.'
        : 'As alterações já estão salvas.',
      'success'
    );

    return finalTopic;
  };

  const createTopic = async (data: Partial<Topic>): Promise<Topic> => {
    const effectiveRole: UserRole =
      currentUser.role === 'VISITOR' ? 'MEMBER' : currentUser.role;

    try {
      if (apiConnected) {
        const payload = {
          ...data,
          user_id: currentUser.id,
          author_id: currentUser.id,
          email: currentUser.email,
        };
        const res = await apiService.createTopic(payload, effectiveRole);
        const pendingTopic: Topic = {
          ...res.topic,
          status: 'PENDING',
          author: res.topic.author || currentUser,
          author_id: res.topic.author_id || currentUser.id,
        };
        setTopics((prev) => [pendingTopic, ...prev.filter((t) => t.id !== pendingTopic.id)]);
        if (res.flag) {
          setModerationFlags((prev) => [res.flag!, ...prev.filter((f) => f.id !== res.flag!.id)]);
        }
        if (res.log) {
          prependAuditLog(res.log);
        }
        showToast(
          'Ensaio enviado para Revisão da Moderação!',
          `“${pendingTopic.title}” foi salvo no banco e aguarda aprovação de um moderador antes de ser publicado.`,
          'info'
        );
        return pendingTopic;
      }
    } catch (err: any) {
      if (apiConnected && err?.message && !err.message.includes('Failed to fetch')) {
        showToast(
          'Não foi possível enviar o ensaio',
          err.message,
          'error'
        );
        throw err;
      }
    }

    const cat =
      categories.find((c) => c.id === Number(data.category_id)) || categories[0];
    const linkedWork = data.work_id
      ? works.find((w) => w.id === Number(data.work_id)) || null
      : null;

    const slug =
      (data.title || 'debate')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-') +
      '-' +
      Math.floor(Math.random() * 900 + 100);

    const newTopic: Topic = {
      id: Date.now(),
      title: data.title || 'Novo Diálogo Comunitário',
      slug,
      excerpt:
        data.excerpt ||
        (data.body ? data.body.replace(/>/g, '').slice(0, 150) + '...' : ''),
      body: data.body || '',
      category_id: cat.id,
      category: cat,
      work_id: linkedWork?.id || null,
      work: linkedWork,
      author_id: currentUser.id,
      author: currentUser,
      is_pinned: false,
      views_count: 1,
      upvotes_count: 1,
      comments_count: 0,
      tags: data.tags?.length ? data.tags : ['Diálogo Clássico'],
      status: 'PENDING',
      comments: [],
      created_at: new Date().toISOString(),
    };

    setTopics((prev) => [newTopic, ...prev]);

    const autoFlag: ModerationFlag = {
      id: Date.now() + 2,
      target_type: 'TOPIC',
      target_id: newTopic.id,
      target_title: `Revisão de Novo Ensaio: ${newTopic.title}`,
      target_excerpt: newTopic.excerpt,
      target_author_id: currentUser.id,
      target_author_name: currentUser.name,
      reporter_id: currentUser.id,
      reporter_name: 'Fila Obrigatória de Revisão Editorial',
      reason: 'GUIDELINE_VIOLATION',
      details:
        'Todo ensaio publicado aguarda revisão obrigatória da moderação antes de ir ao ar.',
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };
    setModerationFlags((prev) => [autoFlag, ...prev]);

    showToast(
      'Ensaio enviado para Revisão da Moderação!',
      `“${newTopic.title}” aguarda aprovação de um moderador antes de ser publicado.`,
      'info'
    );
    return newTopic;
  };

  const insertReplyIntoTree = (
    list: Comment[],
    parentId: number,
    newComment: Comment
  ): Comment[] => {
    return list.map((item) => {
      if (item.id === parentId) {
        return {
          ...item,
          replies: [...(item.replies || []), newComment],
        };
      }
      if (item.replies && item.replies.length > 0) {
        return {
          ...item,
          replies: insertReplyIntoTree(item.replies, parentId, newComment),
        };
      }
      return item;
    });
  };

  const addComment = async (payload: {
    body: string;
    rating?: number | null;
    work_id?: number | null;
    topic_id?: number | null;
    series_entry_id?: number | null;
    parent_id?: number | null;
  }) => {
    if (!isAuthenticated || !permissions.can_comment) {
      showToast(
        'Conta necessária para comentar',
        'Para curtir e comentar é necessário ter uma conta e estar autenticado.',
        'warning'
      );
      return;
    }

    let createdComment: Comment | null = null;

    try {
      if (apiConnected) {
        const payloadWithUser = {
          ...payload,
          user_id: currentUser.id,
          author_id: currentUser.id,
          email: currentUser.email,
        };
        const res = await apiService.createComment(payloadWithUser, currentUser.role);
        createdComment = res.comment;
        if (res.log) {
          prependAuditLog(res.log);
        }
      }
    } catch (err: any) {
      if (apiConnected && err?.message && !err.message.includes('Failed to fetch')) {
        showToast('Não foi possível comentar', err.message, 'error');
        return;
      }
    }

    if (!createdComment) {
      createdComment = {
        id: Date.now(),
        body: payload.body,
        rating: payload.rating || null,
        work_id: payload.work_id || null,
        topic_id: payload.topic_id || null,
        parent_id: payload.parent_id || null,
        author_id: currentUser.id,
        author: currentUser,
        upvotes_count: 1,
        status: 'APPROVED',
        replies: [],
        created_at: new Date().toISOString(),
      };
    }

    // Ensure author relation always references currentUser
    if (!createdComment.author || !createdComment.author.name) {
      createdComment.author = currentUser;
      createdComment.author_id = currentUser.id;
    }

    if (payload.work_id) {
      setWorks((prev) =>
        prev.map((w) => {
          if (w.id !== payload.work_id) return w;
          const existing = w.comments || [];
          const updatedComments = payload.parent_id
            ? insertReplyIntoTree(existing, payload.parent_id, createdComment!)
            : [createdComment!, ...existing];
          return {
            ...w,
            reviews_count: w.reviews_count + 1,
            comments: updatedComments,
          };
        })
      );
    }

    if (payload.topic_id) {
      setTopics((prev) =>
        prev.map((t) => {
          if (t.id !== payload.topic_id) return t;
          const existing = t.comments || [];
          const updatedComments = payload.parent_id
            ? insertReplyIntoTree(existing, payload.parent_id, createdComment!)
            : [createdComment!, ...existing];
          return {
            ...t,
            comments_count: t.comments_count + 1,
            comments: updatedComments,
          };
        })
      );
    }

    if (payload.series_entry_id) {
      setSeries((prev) =>
        prev.map((s) => ({
          ...s,
          entries: (s.entries || []).map((entry) => {
            if (entry.id !== payload.series_entry_id) return entry;
            const existing = entry.comments || [];
            const updatedComments = payload.parent_id
              ? insertReplyIntoTree(existing, payload.parent_id, createdComment!)
              : [createdComment!, ...existing];
            return {
              ...entry,
              comments_count: entry.comments_count + 1,
              comments: updatedComments,
            };
          }),
        }))
      );
    }

    showToast(
      payload.parent_id
        ? 'Resposta publicada na thread'
        : 'Comentário / Resenha publicado',
      'Sua contribuição foi integrada ao diálogo.',
      'success'
    );
  };

  const incrementCommentUpvote = (list: Comment[], commentId: number): Comment[] =>
    list.map((c) => {
      if (c.id === commentId) {
        return { ...c, upvotes_count: c.upvotes_count + 1 };
      }
      if (c.replies?.length) {
        return { ...c, replies: incrementCommentUpvote(c.replies, commentId) };
      }
      return c;
    });

  const decrementCommentUpvote = (list: Comment[], commentId: number): Comment[] =>
    list.map((c) => {
      if (c.id === commentId) {
        return { ...c, upvotes_count: Math.max(0, c.upvotes_count - 1) };
      }
      if (c.replies?.length) {
        return { ...c, replies: decrementCommentUpvote(c.replies, commentId) };
      }
      return c;
    });

  const upvoteItem = async (
    targetType: 'TOPIC' | 'COMMENT' | 'SERIES_ENTRY',
    targetId: number
  ) => {
    if (!isAuthenticated) {
      showToast(
        'Conta necessária para curtir',
        'Para curtir e comentar é necessário ter uma conta e estar autenticado.',
        'warning'
      );
      return;
    }

    const alreadyLiked = hasUserUpvoted(targetType, targetId);

    // Toggle upvote in local state (add or remove)
    if (alreadyLiked) {
      setUpvotesList((prev) =>
        prev.filter(
          (u) =>
            !(
              u.user_id === currentUser.id &&
              u.target_type === targetType &&
              u.target_id === targetId
            )
        )
      );

      if (targetType === 'TOPIC') {
        setTopics((prev) =>
          prev.map((t) =>
            t.id === targetId
              ? { ...t, upvotes_count: Math.max(0, t.upvotes_count - 1) }
              : t
          )
        );
      } else if (targetType === 'SERIES_ENTRY') {
        setSeries((prev) =>
          prev.map((s) => ({
            ...s,
            entries: (s.entries || []).map((e) =>
              e.id === targetId
                ? { ...e, upvotes_count: Math.max(0, e.upvotes_count - 1) }
                : e
            ),
          }))
        );
      } else {
        setWorks((prev) =>
          prev.map((w) => ({
            ...w,
            comments: decrementCommentUpvote(w.comments || [], targetId),
          }))
        );
        setTopics((prev) =>
          prev.map((t) => ({
            ...t,
            comments: decrementCommentUpvote(t.comments || [], targetId),
          }))
        );
        setSeries((prev) =>
          prev.map((s) => ({
            ...s,
            entries: (s.entries || []).map((e) => ({
              ...e,
              comments: decrementCommentUpvote(e.comments || [], targetId),
            })),
          }))
        );
      }
    } else {
      setUpvotesList((prev) => [
        ...prev,
        {
          user_id: currentUser.id,
          target_type: targetType,
          target_id: targetId,
        },
      ]);

      if (targetType === 'TOPIC') {
        setTopics((prev) =>
          prev.map((t) =>
            t.id === targetId ? { ...t, upvotes_count: t.upvotes_count + 1 } : t
          )
        );
      } else if (targetType === 'SERIES_ENTRY') {
        setSeries((prev) =>
          prev.map((s) => ({
            ...s,
            entries: (s.entries || []).map((e) =>
              e.id === targetId ? { ...e, upvotes_count: e.upvotes_count + 1 } : e
            ),
          }))
        );
      } else {
        setWorks((prev) =>
          prev.map((w) => ({
            ...w,
            comments: incrementCommentUpvote(w.comments || [], targetId),
          }))
        );
        setTopics((prev) =>
          prev.map((t) => ({
            ...t,
            comments: incrementCommentUpvote(t.comments || [], targetId),
          }))
        );
        setSeries((prev) =>
          prev.map((s) => ({
            ...s,
            entries: (s.entries || []).map((e) => ({
              ...e,
              comments: incrementCommentUpvote(e.comments || [], targetId),
            })),
          }))
        );
      }
    }

    try {
      if (apiConnected) {
        const res = await apiService.toggleUpvote(targetType, targetId, currentUser.role);
        if (res.log) {
          prependAuditLog(res.log);
        }
      }
    } catch (err: any) {
      if (apiConnected && err?.message && !err.message.includes('Failed to fetch')) {
        showToast('Não foi possível atualizar a curtida', err.message, 'warning');
      }
    }
  };

  const createSeries = async (data: Partial<ReadingSeries>): Promise<ReadingSeries> => {
    if (!permissions.can_manage_series) {
      showToast(
        'Permissão necessária',
        'Apenas usuários com perfil de Colunista, Moderador ou Admin podem criar Séries & Cadernos.',
        'error'
      );
      throw new Error('Permissão insuficiente.');
    }

    const res = await apiService.createSeries(data, currentUser.role);
    setSeries((prev) => [res.series, ...prev]);
    if (res.log) {
      prependAuditLog(res.log);
    }
    showToast('Série / Caderno criado!', `“${res.series.title}” já está pronto para receber suas notas.`, 'success');
    return res.series;
  };

  const updateSeries = async (
    seriesId: number,
    data: Partial<ReadingSeries>
  ): Promise<ReadingSeries> => {
    const res = await apiService.updateSeries(seriesId, data, currentUser.role);
    setSeries((prev) =>
      prev.map((s) => (s.id === seriesId ? { ...s, ...res.series } : s))
    );
    if (res.log) {
      prependAuditLog(res.log);
    }
    showToast(
      'Série atualizada!',
      `As informações de “${res.series.title}” foram salvas.`,
      'success'
    );
    return res.series;
  };

  const deleteSeries = async (seriesId: number) => {
    const res = await apiService.deleteSeries(seriesId, currentUser.role);
    setSeries((prev) => prev.filter((s) => s.id !== seriesId));
    if (res.log) {
      prependAuditLog(res.log);
    }
    showToast('Série removida', 'A série e suas entradas foram excluídas.', 'info');
  };

  const createSeriesEntry = async (
    seriesId: number,
    data: {
      title: string;
      reference_label?: string;
      entry_number?: number;
      body: string;
    }
  ): Promise<SeriesEntry> => {
    const res = await apiService.createSeriesEntry(seriesId, data, currentUser.role);
    if (res.log) {
      prependAuditLog(res.log);
    }
    setSeries((prev) =>
      prev.map((s) => {
        if (s.id !== seriesId) return s;
        const nextEntries = [...(s.entries || []), res.entry].sort(
          (a, b) => a.entry_number - b.entry_number || a.id - b.id
        );
        return {
          ...s,
          entries_count: nextEntries.length,
          entries: nextEntries,
          updated_at: new Date().toISOString(),
        };
      })
    );
    showToast('Nova nota publicada!', `“${res.entry.title}” adicionada à série.`, 'success');
    return res.entry;
  };

  const updateSeriesEntry = async (
    seriesId: number,
    entryId: number,
    data: Partial<SeriesEntry>
  ): Promise<SeriesEntry> => {
    const res = await apiService.updateSeriesEntry(seriesId, entryId, data, currentUser.role);
    if (res.log) {
      prependAuditLog(res.log);
    }
    setSeries((prev) =>
      prev.map((s) => {
        if (s.id !== seriesId) return s;
        return {
          ...s,
          entries: (s.entries || []).map((e) => (e.id === entryId ? { ...e, ...res.entry } : e)),
        };
      })
    );
    showToast('Nota atualizada!', 'As alterações foram salvas.', 'success');
    return res.entry;
  };

  const deleteSeriesEntry = async (seriesId: number, entryId: number) => {
    const res = await apiService.deleteSeriesEntry(seriesId, entryId, currentUser.role);
    if (res.log) {
      prependAuditLog(res.log);
    }
    setSeries((prev) =>
      prev.map((s) => {
        if (s.id !== seriesId) return s;
        const nextEntries = (s.entries || []).filter((e) => e.id !== entryId);
        return {
          ...s,
          entries_count: nextEntries.length,
          entries: nextEntries,
        };
      })
    );
    showToast('Nota excluída', 'A entrada foi removida da série.', 'info');
  };

  const submitFlag = async (reason: FlagReason, details: string) => {
    if (!flagModalTarget) return;

    const resolvedDetails =
      details?.trim() ||
      (reason === 'INAPPROPRIATE_CONTENT'
        ? 'Conteúdo impróprio ou ofensivo sinalizado pelo leitor para análise da moderação.'
        : 'Sinalização registrada para revisão do Conselho Editorial.');

    const target = { ...flagModalTarget };
    setFlagModalTarget(null);

    try {
      const res = await apiService.createFlag(
        {
          target_type: target.target_type,
          target_id: target.target_id,
          target_title: target.target_title,
          target_excerpt: target.target_excerpt,
          target_author_name: target.target_author_name,
          reason,
          details: resolvedDetails,
        },
        currentUser.role
      );

      if (res?.flag) {
        setModerationFlags((prev) => [
          res.flag,
          ...prev.filter((f) => f.id !== res.flag.id),
        ]);
        if (res.log) {
          prependAuditLog(res.log);
        }
        showToast(
          'Sinalização enviada à Moderação',
          'O item foi registrado na Fila de Moderação com prioridade.',
          'info'
        );
        return;
      }
    } catch (err) {
      console.warn('Falha na API ao sinalizar item, salvando localmente:', err);
    }

    const newFlag: ModerationFlag = {
      id: Date.now(),
      target_type: target.target_type,
      target_id: target.target_id,
      target_title: target.target_title,
      target_excerpt: target.target_excerpt,
      target_author_id: 99,
      target_author_name: target.target_author_name,
      reporter_id: currentUser.id || null,
      reporter_name: currentUser.name || 'Visitante / Leitor Anônimo',
      reason,
      details: resolvedDetails,
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };

    setModerationFlags((prev) => [newFlag, ...prev]);
    showToast(
      'Item sinalizado para a Fila de Moderação',
      'O item foi registrado na Fila de Revisão da Moderação.',
      'info'
    );
  };

  const resolveFlag = async (
    flagId: number,
    action: 'APPROVE' | 'HIDE' | 'BAN_USER',
    moderatorNote: string
  ) => {
    if (!permissions.can_moderate_queue) {
      showToast(
        'Acesso Restrito (RBAC)',
        'Apenas Moderadores e Administradores podem deliberar na fila de moderação.',
        'warning'
      );
      return;
    }

    if (action === 'BAN_USER' && !permissions.can_ban_users) {
      showToast(
        'Acesso Restrito (RBAC)',
        'Apenas Administradores podem banir contas permanentemente.',
        'warning'
      );
      return;
    }

    const targetFlag = moderationFlags.find((f) => f.id === flagId);
    let serverLog: ModerationLog | undefined;

    try {
      if (apiConnected && flagId < 800000) {
        const res = await apiService.resolveModerationFlag(
          flagId,
          action,
          moderatorNote,
          currentUser.role
        );
        serverLog = res.log;
      } else if (apiConnected && targetFlag) {
        const nextStatus = action === 'APPROVE' ? 'APPROVED' : 'HIDDEN';
        if (targetFlag.target_type === 'WORK') {
          const res = await apiService.moderateWorkStatus(
            targetFlag.target_id,
            nextStatus,
            moderatorNote || 'Revisado pela Moderação.',
            currentUser.role
          );
          serverLog = res.log;
        } else if (targetFlag.target_type === 'TOPIC') {
          const res = await apiService.moderateTopicStatus(
            targetFlag.target_id,
            nextStatus,
            moderatorNote || 'Revisado pela Moderação.',
            currentUser.role
          );
          serverLog = res.log;
        }
      }
    } catch (err: any) {
      if (err?.message && err.message.includes('403')) {
        showToast('Acesso Restrito (RBAC)', err.message, 'warning');
        return;
      }
      // If 404 (local demo flag), continue and resolve in local state
    }

    setModerationFlags((prev) =>
      prev.map((f) => {
        if (f.id !== flagId) return f;
        const statusMap = {
          APPROVE: 'RESOLVED_APPROVED' as const,
          HIDE: 'RESOLVED_HIDDEN' as const,
          BAN_USER: 'RESOLVED_BANNED' as const,
        };
        return {
          ...f,
          status: statusMap[action],
          moderator_note:
            moderatorNote ||
            (action === 'APPROVE'
              ? 'Conteúdo aprovado em conformidade com a Carta de Princípios.'
              : action === 'HIDE'
              ? 'Conteúdo ocultado (soft delete) por descumprimento editorial.'
              : 'Usuário banido e conteúdo removido por violação grave.'),
          resolved_at: new Date().toISOString(),
        };
      })
    );

    if (targetFlag) {
      const nextStatus = action === 'APPROVE' ? 'APPROVED' : 'HIDDEN';
      if (targetFlag.target_type === 'WORK') {
        setWorks((prev) =>
          prev.map((w) =>
            w.id === targetFlag.target_id
              ? { ...w, status: nextStatus, moderation_note: moderatorNote }
              : w
          )
        );
      } else if (targetFlag.target_type === 'TOPIC') {
        setTopics((prev) =>
          prev.map((t) =>
            t.id === targetFlag.target_id
              ? { ...t, status: nextStatus, moderation_note: moderatorNote }
              : t
          )
        );
      }
    }

    if (serverLog) {
      setModerationLogs((prev) => [serverLog!, ...prev]);
    } else if (targetFlag) {
      const fallbackLog: ModerationLog = {
        id: Date.now(),
        actor_id: currentUser.id,
        actor_name: currentUser.name,
        actor_role: currentUser.role,
        action_type: `RESOLVE_FLAG_${action}`,
        target_type: targetFlag.target_type,
        target_id: targetFlag.target_id,
        target_title: targetFlag.target_title,
        target_author_name: targetFlag.target_author_name,
        reason: moderatorNote || 'Deliberação registrada na fila de moderação.',
        ip_address: '127.0.0.1',
        created_at: new Date().toISOString(),
      };
      setModerationLogs((prev) => [fallbackLog, ...prev]);
    }

    const actionLabels = {
      APPROVE: 'Item Aprovado e Mantido',
      HIDE: 'Conteúdo Ocultado (Soft Delete)',
      BAN_USER: 'Autor Banido e Conteúdo Ocultado',
    };
    showToast(actionLabels[action], moderatorNote || 'Decisão registrada no log.', 'info');
  };

  const moderateWorkStatus = async (
    workId: number,
    status: 'APPROVED' | 'REJECTED' | 'HIDDEN',
    note?: string,
    affiliate?: {
      affiliate_url?: string;
      affiliate_cta_label?: string;
      affiliate_price_hint?: string;
    }
  ) => {
    let serverLog: ModerationLog | undefined;
    let updatedWorkFromServer: Work | undefined;
    try {
      if (apiConnected) {
        const res = await apiService.moderateWorkStatus(
          workId,
          status,
          note || 'Revisado pela Moderação.',
          currentUser.role,
          affiliate
        );
        serverLog = res.log;
        updatedWorkFromServer = res.work;
      }
    } catch (err: any) {
      showToast('Acesso Restrito (RBAC)', err.message, 'error');
      return;
    }

    const targetWork = works.find((w) => w.id === workId);

    setWorks((prev) =>
      prev.map((w) =>
        w.id === workId
          ? updatedWorkFromServer
            ? { ...w, ...updatedWorkFromServer }
            : {
                ...w,
                status,
                moderation_note: note,
                ...(affiliate?.affiliate_url !== undefined
                  ? { affiliate_url: affiliate.affiliate_url }
                  : {}),
                ...(affiliate?.affiliate_cta_label
                  ? { affiliate_cta_label: affiliate.affiliate_cta_label }
                  : {}),
                ...(affiliate?.affiliate_price_hint !== undefined
                  ? { affiliate_price_hint: affiliate.affiliate_price_hint }
                  : {}),
              }
          : w
      )
    );

    setModerationFlags((prev) =>
      prev.map((f) =>
        f.target_type === 'WORK' && f.target_id === workId && f.status === 'PENDING'
          ? {
              ...f,
              status: status === 'APPROVED' ? 'RESOLVED_APPROVED' : 'RESOLVED_HIDDEN',
              moderator_note: note || 'Revisado pela Moderação.',
              resolved_at: new Date().toISOString(),
            }
          : f
      )
    );

    if (serverLog) {
      setModerationLogs((prev) => [serverLog!, ...prev]);
    } else if (targetWork) {
      setModerationLogs((prev) => [
        {
          id: Date.now(),
          actor_id: currentUser.id,
          actor_name: currentUser.name,
          actor_role: currentUser.role,
          action_type: status === 'APPROVED' ? 'APPROVE_WORK' : 'REJECT_WORK',
          target_type: 'WORK',
          target_id: workId,
          target_title: targetWork.title,
          target_author_name: targetWork.submitted_by?.name || targetWork.creator,
          reason: note || 'Revisado pela Moderação.',
          ip_address: '127.0.0.1',
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }

    showToast(
      status === 'APPROVED'
        ? 'Texto aprovado e publicado no Feed!'
        : 'Texto reprovado / ocultado pela Moderação',
      note || 'Decisão da moderação registrada no Log de Auditoria.',
      status === 'APPROVED' ? 'success' : 'warning'
    );
  };

  const updateWorkAffiliate = async (
    workId: number,
    payload: {
      affiliate_url: string;
      affiliate_cta_label?: string;
      affiliate_price_hint?: string;
    }
  ) => {
    if (!permissions.can_moderate_queue) {
      showToast(
        'Acesso Restrito (RBAC)',
        'Apenas Moderadores e Administradores podem definir ou alterar links de afiliado.',
        'error'
      );
      return;
    }

    let serverLog: ModerationLog | undefined;
    let updatedWorkFromServer: Work | undefined;
    try {
      if (apiConnected) {
        const res = await apiService.updateWorkAffiliate(
          workId,
          payload,
          currentUser.role
        );
        serverLog = res.log;
        updatedWorkFromServer = res.work;
      }
    } catch (err: any) {
      showToast('Erro ao salvar link de afiliado', err.message, 'error');
      return;
    }

    setWorks((prev) =>
      prev.map((w) =>
        w.id === workId
          ? updatedWorkFromServer
            ? { ...w, ...updatedWorkFromServer }
            : {
                ...w,
                affiliate_url: payload.affiliate_url.trim(),
                affiliate_cta_label:
                  payload.affiliate_cta_label || w.affiliate_cta_label || 'Adquirir na Amazon',
                affiliate_price_hint:
                  payload.affiliate_price_hint !== undefined
                    ? payload.affiliate_price_hint
                    : w.affiliate_price_hint,
              }
          : w
      )
    );

    if (serverLog) {
      setModerationLogs((prev) => [serverLog!, ...prev]);
    }

    showToast(
      'Link de Afiliado Atualizado',
      payload.affiliate_url.trim()
        ? 'O link de afiliado Amazon foi salvo pela Moderação.'
        : 'O link de afiliado foi removido desta obra.',
      'success'
    );
  };

  const moderateTopicStatus = async (
    topicId: number,
    status: 'APPROVED' | 'REJECTED' | 'HIDDEN',
    note?: string
  ) => {
    let serverLog: ModerationLog | undefined;
    try {
      if (apiConnected) {
        const res = await apiService.moderateTopicStatus(
          topicId,
          status,
          note || 'Revisado pela Moderação.',
          currentUser.role
        );
        serverLog = res.log;
      }
    } catch (err: any) {
      showToast('Acesso Restrito (RBAC)', err.message, 'error');
      return;
    }

    const targetTopic = topics.find((t) => t.id === topicId);

    setTopics((prev) =>
      prev.map((t) =>
        t.id === topicId ? { ...t, status, moderation_note: note } : t
      )
    );

    setModerationFlags((prev) =>
      prev.map((f) =>
        f.target_type === 'TOPIC' && f.target_id === topicId && f.status === 'PENDING'
          ? {
              ...f,
              status: status === 'APPROVED' ? 'RESOLVED_APPROVED' : 'RESOLVED_HIDDEN',
              moderator_note: note || 'Revisado pela Moderação.',
              resolved_at: new Date().toISOString(),
            }
          : f
      )
    );

    if (serverLog) {
      setModerationLogs((prev) => [serverLog!, ...prev]);
    } else if (targetTopic) {
      setModerationLogs((prev) => [
        {
          id: Date.now(),
          actor_id: currentUser.id,
          actor_name: currentUser.name,
          actor_role: currentUser.role,
          action_type: status === 'APPROVED' ? 'APPROVE_TOPIC' : 'REJECT_TOPIC',
          target_type: 'TOPIC',
          target_id: topicId,
          target_title: targetTopic.title,
          target_author_name: targetTopic.author?.name || 'Autor',
          reason: note || 'Revisado pela Moderação.',
          ip_address: '127.0.0.1',
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }

    showToast(
      status === 'APPROVED'
        ? 'Ensaio aprovado e publicado no Feed!'
        : 'Ensaio reprovado / ocultado pela Moderação',
      note || 'Decisão da moderação registrada no Log de Auditoria.',
      status === 'APPROVED' ? 'success' : 'warning'
    );
  };

  const removeCommentFromTree = (list: Comment[], commentId: number): Comment[] =>
    list
      .filter((c) => c.id !== commentId)
      .map((c) => ({
        ...c,
        replies: c.replies?.length ? removeCommentFromTree(c.replies, commentId) : [],
      }));

  const deleteContent = async (
    targetType: 'WORK' | 'TOPIC' | 'COMMENT',
    targetId: number,
    targetTitle?: string,
    reason?: string,
    targetAuthorName?: string
  ) => {
    if (!isAuthenticated) {
      showToast(
        'Acesso negado',
        'Você precisa estar logado para excluir conteúdos.',
        'error'
      );
      return;
    }

    const cleanReason = (reason && reason.trim())
      ? reason.trim()
      : (permissions.can_moderate_queue ? 'Excluído pela Moderação' : 'Excluído pelo autor');

    let serverLog: ModerationLog | undefined;
    try {
      if (apiConnected) {
        const res = await apiService.deleteContentByModerator(
          {
            target_type: targetType,
            target_id: targetId,
            reason: cleanReason,
          },
          currentUser.role
        );
        serverLog = res.log;
      }
    } catch (err: any) {
      showToast('Erro ao excluir item', err.message, 'error');
      return;
    }

    if (targetType === 'WORK') {
      setWorks((prev) => prev.filter((w) => w.id !== targetId));
    } else if (targetType === 'TOPIC') {
      setTopics((prev) => prev.filter((t) => t.id !== targetId));
    } else if (targetType === 'COMMENT') {
      setWorks((prev) =>
        prev.map((w) => {
          const beforeCount = JSON.stringify(w.comments || []).length;
          const nextComments = removeCommentFromTree(w.comments || [], targetId);
          const changed = JSON.stringify(nextComments).length !== beforeCount;
          return {
            ...w,
            reviews_count: changed ? Math.max(0, w.reviews_count - 1) : w.reviews_count,
            comments: nextComments,
          };
        })
      );
      setTopics((prev) =>
        prev.map((t) => {
          const beforeCount = JSON.stringify(t.comments || []).length;
          const nextComments = removeCommentFromTree(t.comments || [], targetId);
          const changed = JSON.stringify(nextComments).length !== beforeCount;
          return {
            ...t,
            comments_count: changed ? Math.max(0, t.comments_count - 1) : t.comments_count,
            comments: nextComments,
          };
        })
      );
      setSeries((prev) =>
        prev.map((s) => ({
          ...s,
          entries: (s.entries || []).map((e) => {
            const beforeCount = JSON.stringify(e.comments || []).length;
            const nextComments = removeCommentFromTree(e.comments || [], targetId);
            const changed = JSON.stringify(nextComments).length !== beforeCount;
            return {
              ...e,
              comments_count: changed ? Math.max(0, e.comments_count - 1) : e.comments_count,
              comments: nextComments,
            };
          }),
        }))
      );
    }

    setModerationFlags((prev) =>
      prev.map((f) =>
        f.target_type === targetType && f.target_id === targetId && f.status === 'PENDING'
          ? {
              ...f,
              status: 'RESOLVED_HIDDEN',
              moderator_note: `Excluído: ${cleanReason}`,
              resolved_at: new Date().toISOString(),
            }
          : f
      )
    );

    if (serverLog) {
      setModerationLogs((prev) => [serverLog!, ...prev]);
    } else if (permissions.can_moderate_queue) {
      const logEntry: ModerationLog = {
        id: Date.now(),
        actor_id: currentUser.id,
        actor_name: currentUser.name,
        actor_role: currentUser.role,
        action_type: `DELETE_${targetType}`,
        target_type: targetType,
        target_id: targetId,
        target_title: targetTitle || 'Conteúdo',
        target_author_name: targetAuthorName || 'Membro da Comunidade',
        reason: cleanReason,
        ip_address: '127.0.0.1',
        created_at: new Date().toISOString(),
      };
      setModerationLogs((prev) => [logEntry, ...prev]);
    }

    const isSelf = !permissions.can_moderate_queue;
    showToast(
      isSelf ? 'Conteúdo excluído' : 'Conteúdo excluído pela Moderação',
      isSelf
        ? 'Seu conteúdo foi removido com sucesso.'
        : `Exclusão registrada no Log de Auditoria por ${currentUser.name}.`,
      'success'
    );
  };

  const deleteByModerator = async (
    targetType: 'WORK' | 'TOPIC' | 'COMMENT',
    targetId: number,
    targetTitle: string,
    reason: string,
    targetAuthorName?: string
  ) => {
    return deleteContent(targetType, targetId, targetTitle, reason, targetAuthorName);
  };

  const updateGlobalSettings = async (newSettings: Partial<PlatformSettings>) => {
    try {
      if (apiConnected) {
        const res = await apiService.updateSettings(newSettings, currentUser.role);
        setSettings(res.settings);
        if (res.log) {
          setModerationLogs((prev) => [res.log!, ...prev]);
        }
        showToast(
          'Configurações Globais Atualizadas',
          `Tag Amazon ativa: ${res.settings.amazon_associate_tag}`,
          'success'
        );
        return;
      }
    } catch (err: any) {
      showToast('Acesso Restrito (RBAC)', err.message, 'warning');
      return;
    }

    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      showToast(
        'Configurações Globais Atualizadas',
        `Tag Amazon ativa: ${updated.amazon_associate_tag}`,
        'success'
      );
      return updated;
    });
  };

  const trackAffiliateClick = (workId: number) => {
    setWorks((prev) =>
      prev.map((w) =>
        w.id === workId
          ? { ...w, affiliate_clicks_count: w.affiliate_clicks_count + 1 }
          : w
      )
    );
    if (apiConnected) {
      apiService
        .trackAffiliateClick(workId, currentUser.role)
        .then((res) => {
          if (res?.log) {
            prependAuditLog(res.log);
          }
        })
        .catch(() => {});
    }
  };

  // ===========================================================================
  // REDE SOCIAL (SEGUIR PESSOAS) & CHAT PRIVADO (MENSAGENS DIRETAS)
  // ===========================================================================
  const refreshSocialAndChat = useCallback(async () => {
    try {
      const res = await apiService.getSocialOverview(currentUser.role);
      if (res.follows && Array.isArray(res.follows)) {
        setUserFollows(res.follows);
      }
      if (res.users && Array.isArray(res.users) && res.users.length > 0) {
        setUsersList(res.users);
      }
      if (res.messages && Array.isArray(res.messages)) {
        setDirectMessages(res.messages);
      }
      if (res.notifications && Array.isArray(res.notifications)) {
        setNotifications(res.notifications);
      }
    } catch {
      // ignore offline
    }
  }, [currentUser.role]);

  useEffect(() => {
    if (!isAuthenticated || !apiConnected) return;
    const timer = setInterval(() => {
      refreshSocialAndChat();
    }, 20000);
    return () => clearInterval(timer);
  }, [isAuthenticated, apiConnected, refreshSocialAndChat]);

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated || !apiConnected) return;
    try {
      const res = await apiService.listNotifications(currentUser.role);
      if (res.notifications && Array.isArray(res.notifications)) {
        setNotifications(res.notifications);
      }
    } catch {
      // ignore
    }
  }, [isAuthenticated, apiConnected, currentUser.role]);

  const markNotificationRead = useCallback(
    async (id: number) => {
      const nowIso = new Date().toISOString();
      setNotifications((prev) =>
        prev.map((n) => (n.id === id && !n.read_at ? { ...n, read_at: nowIso } : n))
      );
      if (apiConnected) {
        try {
          await apiService.markNotificationRead(id, currentUser.role);
        } catch {
          // ignore
        }
      }
    },
    [apiConnected, currentUser.role]
  );

  const markAllNotificationsRead = useCallback(async () => {
    const nowIso = new Date().toISOString();
    setNotifications((prev) => prev.map((n) => (n.read_at ? n : { ...n, read_at: nowIso })));
    if (apiConnected) {
      try {
        await apiService.markAllNotificationsRead(currentUser.role);
      } catch {
        // ignore
      }
    }
  }, [apiConnected, currentUser.role]);

  const deleteNotification = useCallback(
    async (id: number) => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (apiConnected) {
        try {
          await apiService.deleteNotification(id, currentUser.role);
        } catch {
          // ignore
        }
      }
    },
    [apiConnected, currentUser.role]
  );

  const isBookmarked = useCallback(
    (targetType: 'WORK' | 'TOPIC' | 'SERIES', targetId: number): boolean => {
      return bookmarks.some(
        (b) => b.target_type === targetType && Number(b.target_id) === Number(targetId)
      );
    },
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    async (targetType: 'WORK' | 'TOPIC' | 'SERIES', targetId: number) => {
      if (!isAuthenticated) {
        showToast(
          'Faça login para salvar',
          'Entre na sua conta para adicionar itens à sua Lista de Leitura.',
          'warning'
        );
        return;
      }
      const already = isBookmarked(targetType, targetId);
      setBookmarks((prev) =>
        already
          ? prev.filter(
              (b) => !(b.target_type === targetType && Number(b.target_id) === Number(targetId))
            )
          : [{ target_type: targetType, target_id: targetId }, ...prev]
      );
      if (apiConnected) {
        try {
          const res = await apiService.toggleBookmark(targetType, targetId, currentUser.role);
          if (Array.isArray(res.bookmarks)) {
            setBookmarks(res.bookmarks);
          }
        } catch {
          // keep optimistic state
        }
      }
      showToast(
        already ? 'Removido da Lista de Leitura' : 'Salvo na Lista de Leitura',
        already
          ? 'O item foi retirado dos seus salvos.'
          : 'Acesse seus itens salvos a qualquer momento no seu Perfil.',
        'info'
      );
    },
    [isAuthenticated, isBookmarked, apiConnected, currentUser.role, showToast]
  );

  const isSeriesEntryRead = useCallback(
    (entryId: number): boolean => {
      return readSeriesEntryIds.includes(Number(entryId));
    },
    [readSeriesEntryIds]
  );

  const toggleSeriesEntryRead = useCallback(
    async (seriesId: number, entryId: number) => {
      if (!isAuthenticated) {
        showToast(
          'Faça login para acompanhar seu progresso',
          'Entre na sua conta para marcar notas como lidas.',
          'warning'
        );
        return;
      }
      const already = readSeriesEntryIds.includes(Number(entryId));
      setReadSeriesEntryIds((prev) =>
        already ? prev.filter((id) => Number(id) !== Number(entryId)) : [...prev, Number(entryId)]
      );
      if (apiConnected) {
        try {
          const res = await apiService.toggleSeriesEntryRead(
            seriesId,
            entryId,
            currentUser.role
          );
          if (Array.isArray(res.read_series_entry_ids)) {
            setReadSeriesEntryIds(res.read_series_entry_ids);
          }
        } catch {
          // keep optimistic state
        }
      }
    },
    [isAuthenticated, readSeriesEntryIds, apiConnected, currentUser.role, showToast]
  );

  const addMarginNote = useCallback(
    async (payload: {
      target_type: 'WORK' | 'TOPIC' | 'SERIES_ENTRY';
      target_id: number;
      quote_excerpt?: string;
      note_body: string;
    }) => {
      if (!isAuthenticated) {
        showToast(
          'Faça login para anotar',
          'Entre na sua conta para salvar notas privadas à margem.',
          'warning'
        );
        return;
      }
      if (apiConnected) {
        const res = await apiService.createMarginNote(payload, currentUser.role);
        setMarginNotes((prev) => [res.note, ...prev]);
      } else {
        setMarginNotes((prev) => [
          {
            id: Date.now(),
            user_id: currentUser.id,
            target_type: payload.target_type,
            target_id: payload.target_id,
            quote_excerpt: payload.quote_excerpt || null,
            note_body: payload.note_body,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
      showToast('Nota à margem salva!', 'Sua anotação privada foi registrada.', 'success');
    },
    [isAuthenticated, apiConnected, currentUser.role, currentUser.id, showToast]
  );

  const deleteMarginNote = useCallback(
    async (id: number) => {
      setMarginNotes((prev) => prev.filter((n) => n.id !== id));
      if (apiConnected) {
        try {
          await apiService.deleteMarginNote(id, currentUser.role);
        } catch {
          // ignore
        }
      }
    },
    [apiConnected, currentUser.role]
  );

  const isFollowingUser = useCallback(
    (targetUserId: number, followerId?: number): boolean => {
      const fId = followerId ?? currentUser.id;
      if (!fId) return false;
      return userFollows.some(
        (f) => Number(f.follower_id) === Number(fId) && Number(f.following_id) === Number(targetUserId)
      );
    },
    [userFollows, currentUser.id]
  );

  const canMessageUser = useCallback(
    (targetUser: User) => {
      const policy = (targetUser.dm_policy || 'MUTUAL') as 'MUTUAL' | 'FOLLOWERS' | 'EVERYONE';
      const iFollow = isFollowingUser(targetUser.id);
      const followsMe = isFollowingUser(currentUser.id, targetUser.id);
      const isMutual = iFollow && followsMe;

      const allowed =
        policy === 'EVERYONE' ||
        (policy === 'FOLLOWERS' && iFollow) ||
        (policy === 'MUTUAL' && isMutual);

      let reason = '';
      if (!allowed) {
        if (policy === 'FOLLOWERS') {
          reason = `Siga ${targetUser.name} para enviar mensagens privadas.`;
        } else if (!iFollow && followsMe) {
          reason = `${targetUser.name} já segue você! Siga de volta para liberar o chat privado.`;
        } else if (iFollow && !followsMe) {
          reason = `Você já segue ${targetUser.name} — aguardando seguir de volta para liberar o chat.`;
        } else {
          reason = `Chat privado disponível apenas entre seguidores mútuos. Siga ${targetUser.name} e aguarde ser seguido de volta.`;
        }
      }

      return { allowed, policy, iFollow, followsMe, isMutual, reason };
    },
    [isFollowingUser, currentUser.id]
  );

  const getFollowersOf = useCallback(
    (userId: number): User[] => {
      const followerIds = new Set(
        userFollows
          .filter((f) => Number(f.following_id) === Number(userId))
          .map((f) => Number(f.follower_id))
      );
      return usersList.filter((u) => followerIds.has(Number(u.id)));
    },
    [userFollows, usersList]
  );

  const getFollowingOf = useCallback(
    (userId: number): User[] => {
      const followingIds = new Set(
        userFollows
          .filter((f) => Number(f.follower_id) === Number(userId))
          .map((f) => Number(f.following_id))
      );
      return usersList.filter((u) => followingIds.has(Number(u.id)));
    },
    [userFollows, usersList]
  );

  const toggleFollowUser = async (targetUserId: number) => {
    if (!isAuthenticated) {
      showToast(
        'Faça login para seguir pessoas',
        'Entre na sua conta para seguir autores e membros da comunidade.',
        'warning'
      );
      return;
    }
    if (Number(targetUserId) === Number(currentUser.id)) {
      showToast('Ação inválida', 'Você não pode seguir o próprio perfil.', 'warning');
      return;
    }

    const targetUser = usersList.find((u) => Number(u.id) === Number(targetUserId));
    const currentlyFollowing = isFollowingUser(targetUserId);

    // Optimistic update
    if (currentlyFollowing) {
      setUserFollows((prev) =>
        prev.filter(
          (f) =>
            !(
              Number(f.follower_id) === Number(currentUser.id) &&
              Number(f.following_id) === Number(targetUserId)
            )
        )
      );
    } else {
      setUserFollows((prev) => [
        ...prev,
        {
          follower_id: currentUser.id,
          following_id: targetUserId,
          created_at: new Date().toISOString(),
        },
      ]);
    }

    try {
      if (apiConnected) {
        const res = await apiService.toggleFollowUser(targetUserId, currentUser.role);
        if (res.log) {
          prependAuditLog(res.log);
        }
        showToast(
          res.following
            ? `Seguindo ${targetUser?.name || 'membro'}!`
            : `Deixou de seguir ${targetUser?.name || 'membro'}`,
          res.message,
          res.following ? 'success' : 'info'
        );
        return;
      }
    } catch (err: any) {
      showToast('Não foi possível atualizar', err.message, 'warning');
      return;
    }

    showToast(
      !currentlyFollowing
        ? `Seguindo ${targetUser?.name || 'membro'}!`
        : `Deixou de seguir ${targetUser?.name || 'membro'}`,
      undefined,
      !currentlyFollowing ? 'success' : 'info'
    );
  };

  const sendDirectMessage = async (
    recipientId: number,
    body: string,
    sharedItem?: {
      type: 'WORK' | 'TOPIC' | 'SERIES' | 'SERIES_ENTRY';
      slug: string;
      title: string;
    },
    forceStaffOverride?: boolean
  ): Promise<DirectMessage | null> => {
    if (!isAuthenticated) {
      showToast(
        'Faça login para enviar mensagens',
        'Entre na sua conta para conversar no chat privado.',
        'warning'
      );
      return null;
    }
    const cleanBody = body.trim();
    if (!cleanBody) return null;

    const recipientUser = usersList.find((u) => Number(u.id) === Number(recipientId));

    try {
      if (apiConnected) {
        const res = await apiService.sendDirectMessage(
          {
            recipient_id: recipientId,
            body: cleanBody,
            shared_type: sharedItem?.type ?? null,
            shared_slug: sharedItem?.slug ?? null,
            shared_title: sharedItem?.title ?? null,
            force_staff_override: Boolean(forceStaffOverride),
          },
          currentUser.role
        );
        if (res.log) {
          prependAuditLog(res.log);
        }
        if (res.message_item) {
          setDirectMessages((prev) => [
            ...prev.filter((m) => m.id !== res.message_item.id),
            res.message_item,
          ]);
          return res.message_item;
        }
      }
    } catch (err: any) {
      if (apiConnected && err?.message && !err.message.includes('Failed to fetch')) {
        showToast('Erro ao enviar mensagem', err.message, 'error');
        return null;
      }
    }

    const fallbackMsg: DirectMessage = {
      id: Date.now(),
      sender_id: currentUser.id,
      recipient_id: recipientId,
      sender: currentUser,
      recipient: recipientUser,
      body: cleanBody,
      shared_type: sharedItem?.type ?? null,
      shared_slug: sharedItem?.slug ?? null,
      shared_title: sharedItem?.title ?? null,
      read_at: null,
      created_at: new Date().toISOString(),
    };
    setDirectMessages((prev) => [...prev, fallbackMsg]);
    return fallbackMsg;
  };

  const markConversationRead = useCallback(
    async (partnerId: number) => {
      if (!isAuthenticated) return;
      const nowIso = new Date().toISOString();
      let hasUnread = false;

      setDirectMessages((prev) =>
        prev.map((m) => {
          if (
            Number(m.sender_id) === Number(partnerId) &&
            Number(m.recipient_id) === Number(currentUser.id) &&
            !m.read_at
          ) {
            hasUnread = true;
            return { ...m, read_at: nowIso };
          }
          return m;
        })
      );

      if (hasUnread && apiConnected) {
        try {
          await apiService.markConversationRead(partnerId, currentUser.role);
        } catch {
          // ignore
        }
      }
    },
    [isAuthenticated, currentUser.id, currentUser.role, apiConnected]
  );

  const deleteDirectMessage = async (messageId: number) => {
    setDirectMessages((prev) => prev.filter((m) => m.id !== messageId));
    try {
      if (apiConnected) {
        const res = await apiService.deleteDirectMessage(messageId, currentUser.role);
        if (res.log) {
          prependAuditLog(res.log);
        }
      }
      showToast('Mensagem excluída', 'A mensagem foi removida da conversa.', 'info');
    } catch (err: any) {
      showToast('Erro ao excluir mensagem', err.message, 'warning');
    }
  };

  const unreadMessagesCount = React.useMemo(() => {
    if (!isAuthenticated) return 0;
    return directMessages.filter(
      (m) => Number(m.recipient_id) === Number(currentUser.id) && !m.read_at
    ).length;
  }, [directMessages, isAuthenticated, currentUser.id]);

  const unreadNotificationsCount = React.useMemo(() => {
    if (!isAuthenticated) return 0;
    return notifications.filter((n) => !n.read_at).length;
  }, [notifications, isAuthenticated]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        permissions,
        usersList,
        refreshUsersList,
        refreshSystemLogs,
        loginWithCredentials,
        registerAccount,
        logoutUser,
        updateUserProfile,
        updateUserRoleRbac,
        switchRole,
        isDark,
        toggleDark,
        textAlign,
        setTextAlign,
        fontSize,
        setFontSize,
        fontFamily,
        setFontFamily,
        categories,
        works,
        topics,
        series,
        moderationFlags,
        moderationLogs,
        hasUserUpvoted,
        settings,
        apiConnected,
        isLoading,
        toast,
        showToast,
        isNewWorkModalOpen,
        setIsNewWorkModalOpen,
        isNewTopicModalOpen,
        setIsNewTopicModalOpen,
        flagModalTarget,
        setFlagModalTarget,
        confirmDialog,
        requestConfirm,
        resolveConfirmDialog,
        createWork,
        updateWork,
        createTopic,
        updateTopic,
        addComment,
        upvoteItem,
        createSeries,
        updateSeries,
        deleteSeries,
        createSeriesEntry,
        updateSeriesEntry,
        deleteSeriesEntry,
        submitFlag,
        resolveFlag,
        moderateWorkStatus,
        updateWorkAffiliate,
        moderateTopicStatus,
        deleteContent,
        deleteByModerator,
        updateGlobalSettings,
        trackAffiliateClick,
        userFollows,
        directMessages,
        unreadMessagesCount,
        notifications,
        unreadNotificationsCount,
        isFollowingUser,
        canMessageUser,
        getFollowersOf,
        getFollowingOf,
        toggleFollowUser,
        sendDirectMessage,
        markConversationRead,
        deleteDirectMessage,
        refreshSocialAndChat,
        refreshNotifications,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        bookmarks,
        isBookmarked,
        toggleBookmark,
        readSeriesEntryIds,
        isSeriesEntryRead,
        toggleSeriesEntryRead,
        marginNotes,
        addMarginNote,
        deleteMarginNote,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
