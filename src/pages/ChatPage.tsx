import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  MessageSquare,
  Search,
  Send,
  UserPlus,
  UserCheck,
  Users,
  BookOpen,
  BookMarked,
  Sparkles,
  Trash2,
  Share2,
  X,
  Check,
  CheckCheck,
  ArrowLeft,
  RefreshCw,
  LogIn,
  ExternalLink,
  Lock,
  ShieldAlert,
  CornerUpLeft,
  Copy,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { User, DirectMessage } from '../types/schema';

type SidebarTab = 'CHATS' | 'PEOPLE' | 'SEARCH_ALL';
type PeopleSubFilter = 'ALL' | 'FOLLOWING' | 'FOLLOWERS';

interface ShareableItem {
  type: 'WORK' | 'TOPIC' | 'SERIES' | 'SERIES_ENTRY';
  typeLabel: string;
  slug: string;
  url: string;
  title: string;
  subtitle?: string;
}

export const ChatPage: React.FC = () => {
  const { userId: paramUserId } = useParams<{ userId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    currentUser,
    isAuthenticated,
    permissions,
    usersList,
    works,
    topics,
    series,
    directMessages,
    isFollowingUser,
    canMessageUser,
    getFollowersOf,
    getFollowingOf,
    toggleFollowUser,
    sendDirectMessage,
    markConversationRead,
    deleteDirectMessage,
    refreshSocialAndChat,
    requestConfirm,
  } = useApp();

  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('CHATS');
  const [peopleFilter, setPeopleFilter] = useState<PeopleSubFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(
    paramUserId ? Number(paramUserId) : null
  );
  const [messageInput, setMessageInput] = useState('');
  const [attachedItem, setAttachedItem] = useState<ShareableItem | null>(null);
  const [showSharePicker, setShowSharePicker] = useState(false);
  const [shareSearchQuery, setShareSearchQuery] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [staffOverrideByPartnerId, setStaffOverrideByPartnerId] = useState<
    Record<number, boolean>
  >({});
  const [replyingTo, setReplyingTo] = useState<DirectMessage | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<number | null>(null);
  const [activeMobileMsgId, setActiveMobileMsgId] = useState<number | null>(null);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  const streamRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Sync URL param `:userId`
  useEffect(() => {
    if (paramUserId) {
      const idNum = Number(paramUserId);
      if (!Number.isNaN(idNum) && idNum !== currentUser.id) {
        setSelectedPartnerId(idNum);
      }
    }
  }, [paramUserId, currentUser.id]);

  // Pre-fill composer when arriving via "Citar no Chat"
  useEffect(() => {
    const q = searchParams.get('quote');
    if (q) {
      const title = searchParams.get('title');
      const formatted = `“${q}”${title ? ` — ${title}` : ''}\n\n`;
      setMessageInput(formatted);
      searchParams.delete('quote');
      searchParams.delete('title');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Initial & periodic polling (every 5s)
  useEffect(() => {
    refreshSocialAndChat();
    const interval = setInterval(() => {
      refreshSocialAndChat();
    }, 5000);
    return () => clearInterval(interval);
  }, [refreshSocialAndChat]);

  // Mark messages from selectedPartnerId as read whenever viewing conversation
  useEffect(() => {
    if (selectedPartnerId && isAuthenticated) {
      markConversationRead(selectedPartnerId);
    }
  }, [selectedPartnerId, directMessages.length, isAuthenticated, markConversationRead]);

  // Scroll to bottom when active conversation messages change
  const activeMessages = useMemo((): DirectMessage[] => {
    if (!selectedPartnerId) return [];
    return directMessages
      .filter(
        (m) =>
          (Number(m.sender_id) === Number(currentUser.id) &&
            Number(m.recipient_id) === Number(selectedPartnerId)) ||
          (Number(m.sender_id) === Number(selectedPartnerId) &&
            Number(m.recipient_id) === Number(currentUser.id))
      )
      .sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime() ||
          a.id - b.id
      );
  }, [directMessages, currentUser.id, selectedPartnerId]);

  const scrollStreamToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const el = streamRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  };

  useEffect(() => {
    scrollStreamToBottom('smooth');
  }, [activeMessages.length, selectedPartnerId]);

  // All other members (excluding current user and banned accounts)
  const otherUsers = useMemo((): User[] => {
    return usersList.filter(
      (u) => Number(u.id) !== Number(currentUser.id) && !u.is_banned
    );
  }, [usersList, currentUser.id]);

  // Build conversations list with last message & unread count
  const conversations = useMemo(() => {
    const map = new Map<
      number,
      {
        partner: User;
        lastMessage: DirectMessage | null;
        unreadCount: number;
      }
    >();

    // First include all users who have message history with currentUser
    for (const m of directMessages) {
      const isOutgoing = Number(m.sender_id) === Number(currentUser.id);
      const isIncoming = Number(m.recipient_id) === Number(currentUser.id);
      if (!isOutgoing && !isIncoming) continue;

      const partnerId = isOutgoing ? Number(m.recipient_id) : Number(m.sender_id);
      const partnerObj =
        otherUsers.find((u) => Number(u.id) === partnerId) ||
        (isOutgoing ? m.recipient : m.sender);

      if (!partnerObj) continue;

      const prev = map.get(partnerId) || {
        partner: partnerObj,
        lastMessage: null,
        unreadCount: 0,
      };

      if (
        !prev.lastMessage ||
        new Date(m.created_at).getTime() >=
          new Date(prev.lastMessage.created_at).getTime()
      ) {
        prev.lastMessage = m;
      }

      if (isIncoming && !m.read_at) {
        prev.unreadCount += 1;
      }

      map.set(partnerId, prev);
    }

    // Also include users that currentUser follows so they are easy to message right away
    for (const u of otherUsers) {
      if (isFollowingUser(u.id) && !map.has(Number(u.id))) {
        map.set(Number(u.id), {
          partner: u,
          lastMessage: null,
          unreadCount: 0,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      const tA = a.lastMessage ? new Date(a.lastMessage.created_at).getTime() : 0;
      const tB = b.lastMessage ? new Date(b.lastMessage.created_at).getTime() : 0;
      return tB - tA || a.partner.name.localeCompare(b.partner.name);
    });
  }, [directMessages, currentUser.id, otherUsers, isFollowingUser]);

  // Selected partner User object
  const selectedPartner = useMemo((): User | null => {
    if (!selectedPartnerId) return null;
    return (
      otherUsers.find((u) => Number(u.id) === Number(selectedPartnerId)) ||
      conversations.find((c) => Number(c.partner.id) === Number(selectedPartnerId))
        ?.partner ||
      null
    );
  }, [selectedPartnerId, otherUsers, conversations]);

  // All shareable / searchable platform items ("coisas": Obras, Artigos, Ensaios, Séries e Notas)
  const allCatalogItems = useMemo((): ShareableItem[] => {
    const items: ShareableItem[] = [];

    for (const w of works) {
      if (w.status !== 'APPROVED') continue;
      items.push({
        type: 'WORK',
        typeLabel: w.media_type === 'ESSAY' ? 'Artigo & Conceito' : 'Obra / Resenha',
        slug: w.slug,
        url: `/obras/${w.slug}`,
        title: w.title,
        subtitle:
          w.media_type === 'ESSAY'
            ? w.publisher_or_studio || 'Ensaio Livre'
            : `${w.creator} (${w.release_year})`,
      });
    }

    for (const t of topics) {
      if (t.status !== 'APPROVED') continue;
      items.push({
        type: 'TOPIC',
        typeLabel: 'Ensaio / Debate',
        slug: t.slug,
        url: `/topicos/${t.slug}`,
        title: t.title,
        subtitle: t.author?.name ? `por ${t.author.name}` : 'Diálogo Comunitário',
      });
    }

    for (const s of series) {
      items.push({
        type: 'SERIES',
        typeLabel: 'Série & Caderno',
        slug: s.slug,
        url: `/series/${s.slug}`,
        title: s.title,
        subtitle: `${s.entries?.length || s.entries_count} notas • ${s.book_title || s.cadence_label}`,
      });

      for (const e of s.entries || []) {
        items.push({
          type: 'SERIES_ENTRY',
          typeLabel: `Nota #${String(e.entry_number).padStart(2, '0')} (${s.title})`,
          slug: `${s.slug}/${e.slug}`,
          url: `/series/${s.slug}/${e.slug}`,
          title: `${e.reference_label ? `${e.reference_label} — ` : ''}${e.title}`,
          subtitle: e.body.slice(0, 110) + '...',
        });
      }
    }

    return items;
  }, [works, topics, series]);

  // Filtered shareable items for the in-chat Share Picker
  const filteredShareItems = useMemo(() => {
    const q = shareSearchQuery.trim().toLowerCase();
    if (!q) return allCatalogItems.slice(0, 25);
    return allCatalogItems
      .filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          (it.subtitle || '').toLowerCase().includes(q) ||
          it.typeLabel.toLowerCase().includes(q)
      )
      .slice(0, 40);
  }, [allCatalogItems, shareSearchQuery]);

  // Filtered lists for Sidebar Search
  const qLower = searchQuery.trim().toLowerCase();

  const filteredConversations = useMemo(() => {
    if (!qLower) return conversations;
    return conversations.filter(
      (c) =>
        c.partner.name.toLowerCase().includes(qLower) ||
        (c.partner.username || '').toLowerCase().includes(qLower) ||
        (c.partner.title_badge || '').toLowerCase().includes(qLower) ||
        (c.lastMessage?.body || '').toLowerCase().includes(qLower)
    );
  }, [conversations, qLower]);

  const filteredPeople = useMemo(() => {
    return otherUsers.filter((u) => {
      if (peopleFilter === 'FOLLOWING' && !isFollowingUser(u.id)) return false;
      if (peopleFilter === 'FOLLOWERS' && !isFollowingUser(currentUser.id, u.id)) {
        return false;
      }
      if (!qLower) return true;
      return (
        u.name.toLowerCase().includes(qLower) ||
        (u.username || '').toLowerCase().includes(qLower) ||
        (u.email || '').toLowerCase().includes(qLower) ||
        (u.title_badge || '').toLowerCase().includes(qLower) ||
        (u.bio || '').toLowerCase().includes(qLower)
      );
    });
  }, [otherUsers, peopleFilter, isFollowingUser, currentUser.id, qLower]);

  const matchingMessagesInSearch = useMemo(() => {
    if (!qLower) return [];
    return directMessages
      .filter(
        (m) =>
          m.body.toLowerCase().includes(qLower) ||
          (m.shared_title || '').toLowerCase().includes(qLower)
      )
      .slice(-30)
      .reverse();
  }, [directMessages, qLower]);

  const matchingThingsInSearch = useMemo(() => {
    if (!qLower) return allCatalogItems.slice(0, 12);
    return allCatalogItems
      .filter(
        (it) =>
          it.title.toLowerCase().includes(qLower) ||
          (it.subtitle || '').toLowerCase().includes(qLower) ||
          it.typeLabel.toLowerCase().includes(qLower)
      )
      .slice(0, 25);
  }, [allCatalogItems, qLower]);

  const selectPartner = (userId: number) => {
    setSelectedPartnerId(userId);
    setReplyingTo(null);
    setShowSharePicker(false);
    navigate(`/mensagens/${userId}`, { replace: true });
  };

  const formatChatTime = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    if (sameDay) {
      return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) {
      return 'Ontem';
    }
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  const formatDateDivider = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const now = new Date();
    if (d.toDateString() === now.toDateString()) return 'Hoje';
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return 'Ontem';
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  const handleCopyMessage = async (msg: DirectMessage) => {
    try {
      await navigator.clipboard.writeText(msg.body);
      setCopiedMsgId(msg.id);
      setTimeout(() => setCopiedMsgId((prev) => (prev === msg.id ? null : prev)), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleStreamScroll = () => {
    const el = streamRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollToBottom(distanceFromBottom > 180);
  };

  const extractReplyParts = (body: string) => {
    const m = body.match(/^>\s+([^\n]+)\n\n([\s\S]*)$/);
    if (!m) {
      return { replyQuote: null, replyAuthor: null, cleanBody: body };
    }
    const rawQuote = m[1].trim();
    const structured = rawQuote.match(/^\[([^\]]+)\]:\s*([\s\S]+)$/);
    if (structured) {
      return {
        replyAuthor: structured[1].trim(),
        replyQuote: structured[2].trim(),
        cleanBody: m[2],
      };
    }
    return {
      replyAuthor: null,
      replyQuote: rawQuote,
      cleanBody: m[2],
    };
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartner) return;
    const rawBody =
      messageInput.trim() ||
      (attachedItem ? `Compartilhou: ${attachedItem.title}` : '');
    if (!rawBody) return;

    const replyTargetClean = replyingTo
      ? extractReplyParts(replyingTo.body).cleanBody
      : '';
    const replyTargetAuthor = replyingTo
      ? Number(replyingTo.sender_id) === Number(currentUser.id)
        ? currentUser.name
        : selectedPartner.name
      : '';
    const replySnippet = replyingTo
      ? `> [${replyTargetAuthor}]: ${replyTargetClean
          .split('\n')[0]
          .slice(0, 120)}${replyTargetClean.length > 120 ? '…' : ''}\n\n`
      : '';
    const text = `${replySnippet}${rawBody}`;

    setIsSending(true);
    try {
      const dmCheck = canMessageUser(selectedPartner);
      const useStaffOverride =
        !dmCheck.allowed &&
        permissions.can_moderate_queue &&
        Boolean(staffOverrideByPartnerId[selectedPartner.id]);
      await sendDirectMessage(
        selectedPartner.id,
        text,
        attachedItem
          ? {
              type: attachedItem.type,
              slug: attachedItem.slug,
              title: attachedItem.title,
            }
          : undefined,
        useStaffOverride
      );
      setMessageInput('');
      setAttachedItem(null);
      setReplyingTo(null);
      setShowSharePicker(false);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshSocialAndChat();
    } finally {
      setIsRefreshing(false);
    }
  };

  const resolveSharedUrl = (
    type?: string | null,
    slug?: string | null
  ): string => {
    if (!type || !slug) return '/';
    if (type === 'WORK') return `/obras/${slug}`;
    if (type === 'TOPIC') return `/topicos/${slug}`;
    if (type === 'SERIES' || type === 'SERIES_ENTRY') return `/series/${slug}`;
    return '/';
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-14 h-14 rounded-full bg-burgundy/10 dark:bg-gold/15 text-burgundy dark:text-gold flex items-center justify-center mx-auto">
          <MessageSquare className="w-7 h-7" />
        </div>
        <h2 className="font-serif text-3xl font-bold text-ink dark:text-slateDark-text">
          Entre para acessar o Chat Privado &amp; Comunidade
        </h2>
        <p className="text-base text-ink-secondary dark:text-slateDark-muted">
          Faça login na sua conta para seguir autores e membros, pesquisar pessoas e
          textos, e trocar mensagens privadas.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg text-sm font-semibold shadow-sm"
        >
          <LogIn className="w-4 h-4" />
          <span>Entrar ou Criar Conta</span>
        </Link>
      </div>
    );
  }

  const myFollowers = getFollowersOf(currentUser.id);
  const myFollowing = getFollowingOf(currentUser.id);
  const totalUnreadConversations = conversations.reduce(
    (sum, c) => sum + c.unreadCount,
    0
  );

  return (
    <div className="fixed inset-x-0 top-[53px] bottom-0 z-30 bg-parchment dark:bg-slateDark-bg flex flex-col lg:static lg:z-auto lg:bg-transparent lg:max-w-7xl lg:mx-auto lg:px-8 lg:py-4 lg:space-y-3">
      {/* Compact Header Bar (hidden on mobile when a conversation is open) */}
      <div
        className={`${
          selectedPartner ? 'hidden lg:flex' : 'flex'
        } items-center justify-between gap-2 px-3 py-2 border-b border-parchment-deep/70 dark:border-slateDark-border lg:border-b-0 lg:px-1 lg:py-0 shrink-0`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-burgundy/10 dark:bg-gold/15 text-burgundy dark:text-gold flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="font-serif text-base sm:text-xl lg:text-2xl font-bold text-ink dark:text-slateDark-text truncate leading-tight">
              Mensagens &amp; Comunidade
            </h1>
          </div>
          <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full bg-parchment-warm dark:bg-slateDark-card border border-parchment-deep dark:border-slateDark-border text-[11px] font-medium text-ink-secondary dark:text-slateDark-muted">
            {myFollowing.length} seguindo · {myFollowers.length} seguidores
          </span>
        </div>

        <button
          type="button"
          onClick={handleManualRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-card text-xs font-semibold text-ink dark:text-slateDark-text hover:border-burgundy dark:hover:border-gold transition-colors shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${
              isRefreshing ? 'animate-spin text-burgundy dark:text-gold' : ''
            }`}
          />
          <span className="hidden sm:inline">Atualizar</span>
        </button>
      </div>

      {/* Main 2-Column App-Like Chat Shell */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 lg:flex-none lg:h-[calc(100dvh-7.75rem)] lg:min-h-[500px] lg:max-h-[820px] lg:rounded-2xl lg:border border-parchment-deep dark:border-slateDark-border bg-parchment dark:bg-slateDark-card lg:shadow-editorial overflow-hidden">
        {/* LEFT SIDEBAR: SEARCH + TABS */}
        <aside
          className={`${
            selectedPartner ? 'hidden lg:flex' : 'flex'
          } h-full min-h-0 lg:col-span-5 xl:col-span-4 border-b lg:border-b-0 lg:border-r border-parchment-deep dark:border-slateDark-border flex-col bg-parchment-warm/50 dark:bg-slateDark-elevated/35`}
        >
          {/* Universal Search Bar */}
          <div className="p-3 border-b border-parchment-deep/80 dark:border-slateDark-border space-y-2.5 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pesquisar pessoas, mensagens ou obras..."
                className="w-full pl-9 pr-8 py-2 rounded-full border border-parchment-deep dark:border-slateDark-border bg-white/90 dark:bg-slateDark-bg text-xs sm:text-sm text-ink dark:text-slateDark-text placeholder:text-ink-muted/75 focus:outline-none focus:border-burgundy dark:focus:border-gold transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 3 Mode Tabs */}
            <div className="grid grid-cols-3 gap-1 bg-parchment dark:bg-slateDark-bg/80 p-1 rounded-xl border border-parchment-deep/80 dark:border-slateDark-border">
              <button
                type="button"
                onClick={() => setSidebarTab('CHATS')}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                  sidebarTab === 'CHATS'
                    ? 'bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg shadow-xs'
                    : 'text-ink-secondary dark:text-slateDark-muted hover:text-ink'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                <span>Conversas</span>
                {totalUnreadConversations > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold leading-tight ${
                      sidebarTab === 'CHATS'
                        ? 'bg-parchment/20 text-parchment dark:bg-slateDark-bg/20 dark:text-slateDark-bg'
                        : 'bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg'
                    }`}
                  >
                    {totalUnreadConversations}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSidebarTab('PEOPLE')}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                  sidebarTab === 'PEOPLE'
                    ? 'bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg shadow-xs'
                    : 'text-ink-secondary dark:text-slateDark-muted hover:text-ink'
                }`}
              >
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>Pessoas</span>
              </button>

              <button
                type="button"
                onClick={() => setSidebarTab('SEARCH_ALL')}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                  sidebarTab === 'SEARCH_ALL'
                    ? 'bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg shadow-xs'
                    : 'text-ink-secondary dark:text-slateDark-muted hover:text-ink'
                }`}
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span>Explorar</span>
              </button>
            </div>
          </div>

          {/* Sidebar List Content */}
          <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-parchment-deep/40 dark:divide-slateDark-border/40">
            {sidebarTab === 'CHATS' && (
              <>
                {filteredConversations.length === 0 ? (
                  <div className="p-8 text-center space-y-3">
                    <Users className="w-8 h-8 text-burgundy dark:text-gold mx-auto opacity-70" />
                    <p className="font-serif text-base font-bold text-ink dark:text-slateDark-text">
                      Nenhuma conversa iniciada ainda
                    </p>
                    <p className="text-xs text-ink-muted dark:text-slateDark-muted">
                      Clique na aba <strong>Pessoas</strong> para seguir membros e
                      iniciar uma conversa privada!
                    </p>
                    <button
                      type="button"
                      onClick={() => setSidebarTab('PEOPLE')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg text-xs font-semibold"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Ver Pessoas da Comunidade</span>
                    </button>
                  </div>
                ) : (
                  filteredConversations.map(({ partner, lastMessage, unreadCount }) => {
                    const isSelected = Number(selectedPartnerId) === Number(partner.id);
                    const following = isFollowingUser(partner.id);
                    return (
                      <button
                        key={partner.id}
                        type="button"
                        onClick={() => selectPartner(partner.id)}
                        className={`w-full p-3.5 text-left flex items-start gap-3 transition-colors ${
                          isSelected
                            ? 'bg-burgundy/12 dark:bg-gold/15 border-l-4 border-l-burgundy dark:border-l-gold'
                            : 'hover:bg-parchment-warm dark:hover:bg-slateDark-card'
                        }`}
                      >
                        {/* Avatar */}
                        {partner.avatar_url ? (
                          <img
                            src={partner.avatar_url}
                            alt={partner.name}
                            className="w-10 h-10 rounded-full object-cover border border-burgundy/30 dark:border-gold/40 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg font-serif font-bold text-sm flex items-center justify-center shrink-0">
                            {partner.name.charAt(0).toUpperCase()}
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif font-bold text-sm text-ink dark:text-slateDark-text truncate">
                              {partner.name}
                            </span>
                            {lastMessage && (
                              <span className="text-[11px] text-ink-muted shrink-0">
                                {formatChatTime(lastMessage.created_at)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 text-[11px] text-burgundy dark:text-gold font-medium">
                            <span>{partner.role}</span>
                            {following && (
                              <span className="px-1.5 py-0.2 rounded bg-forest/15 text-forest dark:text-emerald-300 text-[10px] font-bold">
                                Seguindo
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 mt-1">
                            <p className="text-xs text-ink-secondary dark:text-slateDark-muted truncate">
                              {lastMessage ? (
                                <>
                                  {Number(lastMessage.sender_id) ===
                                  Number(currentUser.id)
                                    ? 'Você: '
                                    : ''}
                                  {lastMessage.body}
                                </>
                              ) : (
                                <span className="italic text-ink-muted">
                                  Clique para enviar a primeira mensagem...
                                </span>
                              )}
                            </p>
                            {unreadCount > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg text-[10px] font-bold shrink-0">
                                {unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </>
            )}

            {sidebarTab === 'PEOPLE' && (
              <div>
                {/* Sub-filters: Todos | Seguindo | Seguidores */}
                <div className="p-2.5 bg-parchment/70 dark:bg-slateDark-card/70 border-b border-parchment-deep/60 dark:border-slateDark-border/60 flex items-center gap-1.5">
                  {(
                    [
                      { id: 'ALL', label: `Todos (${otherUsers.length})` },
                      { id: 'FOLLOWING', label: `Seguindo (${myFollowing.length})` },
                      { id: 'FOLLOWERS', label: `Seguidores (${myFollowers.length})` },
                    ] as Array<{ id: PeopleSubFilter; label: string }>
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setPeopleFilter(f.id)}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                        peopleFilter === f.id
                          ? 'bg-navy text-parchment dark:bg-gold dark:text-slateDark-bg'
                          : 'bg-parchment-warm dark:bg-slateDark-elevated text-ink-secondary dark:text-slateDark-muted'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {filteredPeople.length === 0 ? (
                  <div className="p-8 text-center text-xs text-ink-muted">
                    Nenhuma pessoa encontrada para este filtro.
                  </div>
                ) : (
                  <div className="divide-y divide-parchment-deep/60 dark:divide-slateDark-border/60">
                    {filteredPeople.map((person) => {
                      const following = isFollowingUser(person.id);
                      const followsMe = isFollowingUser(currentUser.id, person.id);
                      return (
                        <div
                          key={person.id}
                          className="p-3.5 flex items-center justify-between gap-2.5 hover:bg-parchment-warm/80 dark:hover:bg-slateDark-card transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Link to={`/perfil/${person.id}`} className="shrink-0">
                              {person.avatar_url ? (
                                <img
                                  src={person.avatar_url}
                                  alt={person.name}
                                  className="w-10 h-10 rounded-full object-cover border border-burgundy/30 dark:border-gold/40"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg font-serif font-bold text-sm flex items-center justify-center">
                                  {person.name.charAt(0).toUpperCase()}
                                </div>
                              )}
                            </Link>

                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <Link
                                  to={`/perfil/${person.id}`}
                                  className="font-serif font-bold text-sm text-ink dark:text-slateDark-text hover:text-burgundy dark:hover:text-gold truncate"
                                >
                                  {person.name}
                                </Link>
                                {following && followsMe ? (
                                  <span className="px-1.5 py-0.2 rounded bg-forest/15 text-forest dark:text-emerald-300 text-[10px] font-semibold shrink-0">
                                    Mútuo
                                  </span>
                                ) : followsMe ? (
                                  <span className="px-1.5 py-0.2 rounded bg-parchment-deep dark:bg-slateDark-elevated text-[10px] font-semibold text-ink-secondary dark:text-slateDark-muted shrink-0">
                                    Segue você
                                  </span>
                                ) : null}
                              </div>
                              <p className="text-[11px] text-burgundy dark:text-gold truncate">
                                {person.title_badge || person.role}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleFollowUser(person.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                                following
                                  ? 'bg-forest/15 text-forest dark:text-emerald-300 border border-forest/30 hover:bg-red-500/15 hover:text-red-700'
                                  : 'bg-parchment dark:bg-slateDark-elevated border border-parchment-deep dark:border-slateDark-border text-ink dark:text-slateDark-text hover:border-burgundy'
                              }`}
                              title={following ? 'Deixar de seguir' : 'Seguir pessoa'}
                            >
                              {following ? (
                                <>
                                  <UserCheck className="w-3.5 h-3.5" />
                                  <span>Seguindo</span>
                                </>
                              ) : (
                                <>
                                  <UserPlus className="w-3.5 h-3.5" />
                                  <span>Seguir</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                selectPartner(person.id);
                                setSidebarTab('CHATS');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-burgundy hover:bg-burgundy-hover dark:bg-gold dark:text-slateDark-bg text-parchment text-xs font-semibold shadow-2xs"
                              title="Abrir chat privado"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Chat</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {sidebarTab === 'SEARCH_ALL' && (
              <div className="p-3.5 space-y-5">
                {/* 1. Pessoas encontradas */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>Pessoas ({filteredPeople.length})</span>
                  </h4>
                  {filteredPeople.slice(0, 5).map((u) => (
                    <div
                      key={`srch-u-${u.id}`}
                      className="p-2.5 rounded-lg bg-parchment dark:bg-slateDark-card border border-parchment-deep dark:border-slateDark-border flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/perfil/${u.id}`}
                          className="font-serif font-bold text-xs text-ink dark:text-slateDark-text hover:underline block truncate"
                        >
                          {u.name}
                        </Link>
                        <span className="text-[11px] text-ink-muted block truncate">
                          {u.title_badge || u.role}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleFollowUser(u.id)}
                          className="px-2 py-1 rounded border border-parchment-deep dark:border-slateDark-border text-[11px] font-semibold"
                        >
                          {isFollowingUser(u.id) ? 'Seguindo' : 'Seguir'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            selectPartner(u.id);
                            setSidebarTab('CHATS');
                          }}
                          className="px-2 py-1 rounded bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg text-[11px] font-semibold"
                        >
                          Conversar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 2. Mensagens Encontradas */}
                {qLower && (
                  <div className="space-y-2">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>
                        Mensagens no Chat ({matchingMessagesInSearch.length})
                      </span>
                    </h4>
                    {matchingMessagesInSearch.length === 0 ? (
                      <p className="text-xs text-ink-muted">
                        Nenhuma mensagem contém &ldquo;{searchQuery}&rdquo;.
                      </p>
                    ) : (
                      matchingMessagesInSearch.map((m) => {
                        const partnerId =
                          Number(m.sender_id) === Number(currentUser.id)
                            ? Number(m.recipient_id)
                            : Number(m.sender_id);
                        const partner = otherUsers.find(
                          (u) => Number(u.id) === partnerId
                        );
                        return (
                          <button
                            key={`srch-m-${m.id}`}
                            type="button"
                            onClick={() => {
                              selectPartner(partnerId);
                              setSidebarTab('CHATS');
                            }}
                            className="w-full text-left p-2.5 rounded-lg bg-parchment dark:bg-slateDark-card border border-parchment-deep dark:border-slateDark-border hover:border-burgundy space-y-1"
                          >
                            <div className="flex items-center justify-between text-[11px] text-burgundy dark:text-gold font-bold">
                              <span>Conversa com {partner?.name || 'Membro'}</span>
                              <span>
                                {new Date(m.created_at).toLocaleDateString('pt-BR')}
                              </span>
                            </div>
                            <p className="text-xs text-ink dark:text-slateDark-text line-clamp-2">
                              {m.body}
                            </p>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}

                {/* 3. Textos, Obras, Ensaios e Notas da CFW ("Coisas") */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-burgundy dark:text-gold flex items-center gap-1.5">
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>
                      Textos, Séries, Notas &amp; Obras ({matchingThingsInSearch.length})
                    </span>
                  </h4>
                  {matchingThingsInSearch.map((item, idx) => (
                    <div
                      key={`srch-it-${idx}`}
                      className="p-2.5 rounded-lg bg-parchment dark:bg-slateDark-card border border-parchment-deep dark:border-slateDark-border space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-burgundy/15 text-burgundy dark:bg-gold/20 dark:text-gold text-[10px] font-bold uppercase">
                          {item.typeLabel}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {selectedPartner && (
                            <button
                              type="button"
                              onClick={() => {
                                setAttachedItem(item);
                                setSidebarTab('CHATS');
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-forest text-parchment text-[10px] font-bold"
                              title={`Anexar na conversa com ${selectedPartner.name}`}
                            >
                              <Share2 className="w-2.5 h-2.5" />
                              <span>Enviar no Chat</span>
                            </button>
                          )}
                          <Link
                            to={item.url}
                            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-burgundy dark:text-gold hover:underline"
                          >
                            <span>Abrir</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </Link>
                        </div>
                      </div>
                      <p className="font-serif font-bold text-xs text-ink dark:text-slateDark-text">
                        {item.title}
                      </p>
                      {item.subtitle && (
                        <p className="text-[11px] text-ink-muted line-clamp-1">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT PANE: ACTIVE PRIVATE CONVERSATION */}
        <section
          className={`${
            selectedPartner ? 'flex' : 'hidden lg:flex'
          } h-full min-h-0 lg:col-span-7 xl:col-span-8 flex-col bg-parchment dark:bg-slateDark-card relative`}
        >
          {!selectedPartner ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-burgundy/10 dark:bg-gold/15 text-burgundy dark:text-gold flex items-center justify-center">
                <MessageSquare className="w-8 h-8" />
              </div>
              <div className="max-w-md space-y-1.5">
                <h2 className="font-serif text-2xl font-bold text-ink dark:text-slateDark-text">
                  Selecione uma conversa
                </h2>
                <p className="text-xs sm:text-sm text-ink-secondary dark:text-slateDark-muted leading-relaxed">
                  Escolha um membro na lista à esquerda ou pesquise por nome, livro ou
                  nota para iniciar um diálogo privado.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSidebarTab('PEOPLE')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg text-xs sm:text-sm font-semibold shadow-xs"
                >
                  <Users className="w-4 h-4" />
                  <span>Descobrir Pessoas</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Active Partner Header */}
              <header className="px-3.5 py-3 sm:px-5 border-b border-parchment-deep/80 dark:border-slateDark-border bg-parchment-warm/90 dark:bg-slateDark-elevated/80 backdrop-blur-sm flex items-center justify-between gap-2.5 shrink-0">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedPartnerId(null)}
                    className="lg:hidden p-1.5 rounded-lg border border-parchment-deep dark:border-slateDark-border text-ink-secondary hover:bg-parchment dark:hover:bg-slateDark-card"
                    title="Voltar para lista"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  <Link to={`/perfil/${selectedPartner.id}`} className="shrink-0 relative">
                    {selectedPartner.avatar_url ? (
                      <img
                        src={selectedPartner.avatar_url}
                        alt={selectedPartner.name}
                        className="w-10 h-10 rounded-full object-cover border border-burgundy/30 dark:border-gold/50"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg font-serif font-bold text-sm flex items-center justify-center">
                        {selectedPartner.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Link
                        to={`/perfil/${selectedPartner.id}`}
                        className="font-serif font-bold text-sm sm:text-base text-ink dark:text-slateDark-text hover:text-burgundy dark:hover:text-gold truncate"
                      >
                        {selectedPartner.name}
                      </Link>
                      {isFollowingUser(selectedPartner.id) &&
                        isFollowingUser(currentUser.id, selectedPartner.id) && (
                          <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded-full bg-forest/15 text-forest dark:text-emerald-300 text-[10px] font-semibold">
                            Mútuos
                          </span>
                        )}
                    </div>
                    <p className="text-[11px] text-ink-secondary dark:text-slateDark-muted truncate">
                      {selectedPartner.title_badge || selectedPartner.role}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleFollowUser(selectedPartner.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      isFollowingUser(selectedPartner.id)
                        ? 'bg-forest/15 text-forest dark:text-emerald-300 border border-forest/30'
                        : 'bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg'
                    }`}
                  >
                    {isFollowingUser(selectedPartner.id) ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Seguindo</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Seguir</span>
                      </>
                    )}
                  </button>

                  <Link
                    to={`/perfil/${selectedPartner.id}`}
                    className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-parchment-deep dark:border-slateDark-border bg-parchment dark:bg-slateDark-card text-xs font-semibold text-ink dark:text-slateDark-text hover:border-burgundy dark:hover:border-gold"
                  >
                    Perfil
                  </Link>
                </div>
              </header>

              {/* Messages Stream */}
              <div
                ref={streamRef}
                onScroll={handleStreamScroll}
                className="flex-1 min-h-0 p-3.5 sm:p-5 overflow-y-auto bg-parchment/40 dark:bg-slateDark-bg/35 relative"
              >
                {activeMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center py-12 text-center space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-burgundy/10 dark:bg-gold/15 text-burgundy dark:text-gold flex items-center justify-center">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <p className="font-serif text-base font-bold text-ink dark:text-slateDark-text">
                      Inicie sua conversa com {selectedPartner.name}
                    </p>
                    <p className="text-xs text-ink-muted max-w-xs mx-auto">
                      Envie uma mensagem abaixo ou anexe um livro, artigo ou nota de estudo.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {activeMessages.map((msg, idx) => {
                      const isMine =
                        Number(msg.sender_id) === Number(currentUser.id);
                      const prevMsg = idx > 0 ? activeMessages[idx - 1] : null;
                      const currDay = new Date(msg.created_at).toDateString();
                      const prevDay = prevMsg
                        ? new Date(prevMsg.created_at).toDateString()
                        : null;
                      const showDayDivider = currDay !== prevDay;
                      const isGroupedWithPrev =
                        !showDayDivider &&
                        prevMsg &&
                        Number(prevMsg.sender_id) === Number(msg.sender_id) &&
                        new Date(msg.created_at).getTime() -
                          new Date(prevMsg.created_at).getTime() <
                          3 * 60 * 1000;

                      const timeStr = new Date(msg.created_at).toLocaleTimeString(
                        'pt-BR',
                        { hour: '2-digit', minute: '2-digit' }
                      );

                      return (
                        <React.Fragment key={msg.id}>
                          {showDayDivider && (
                            <div className="flex items-center justify-center py-3">
                              <span className="px-3 py-0.5 rounded-full bg-parchment-warm dark:bg-slateDark-elevated border border-parchment-deep/80 dark:border-slateDark-border text-[11px] font-semibold text-ink-muted dark:text-slateDark-muted shadow-2xs">
                                {formatDateDivider(msg.created_at)}
                              </span>
                            </div>
                          )}

                          <div
                            className={`group flex flex-col ${
                              isMine ? 'items-end' : 'items-start'
                            } ${isGroupedWithPrev ? 'mt-0.5' : 'mt-3'}`}
                          >
                            <div
                              className={`flex items-end gap-1.5 w-full ${
                                isMine ? 'justify-end' : 'justify-start'
                              }`}
                            >
                              {/* Desktop hover actions on left for outgoing messages */}
                              {isMine && (
                                <div className="hidden sm:flex opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity items-center gap-0.5 pb-1">
                                  <button
                                    type="button"
                                    onClick={() => setReplyingTo(msg)}
                                    className="p-1 rounded-md text-ink-muted hover:text-burgundy dark:hover:text-gold hover:bg-parchment-warm dark:hover:bg-slateDark-elevated"
                                    title="Responder"
                                  >
                                    <CornerUpLeft className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyMessage(msg)}
                                    className="p-1 rounded-md text-ink-muted hover:text-burgundy dark:hover:text-gold hover:bg-parchment-warm dark:hover:bg-slateDark-elevated"
                                    title="Copiar texto"
                                  >
                                    {copiedMsgId === msg.id ? (
                                      <Check className="w-3.5 h-3.5 text-forest dark:text-emerald-400" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const ok = await requestConfirm({
                                        title: 'Excluir Mensagem',
                                        description:
                                          'Deseja excluir esta mensagem da conversa?',
                                        confirmLabel: 'Sim, Excluir',
                                        cancelLabel: 'Cancelar',
                                        variant: 'danger',
                                      });
                                      if (ok) {
                                        deleteDirectMessage(msg.id);
                                      }
                                    }}
                                    className="p-1 rounded-md text-ink-muted hover:text-red-600 dark:hover:text-red-400 hover:bg-parchment-warm dark:hover:bg-slateDark-elevated"
                                    title="Excluir mensagem"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}

                              <div
                                onClick={() =>
                                  setActiveMobileMsgId((prev) =>
                                    prev === msg.id ? null : msg.id
                                  )
                                }
                                className={`max-w-[88%] sm:max-w-[72%] px-3.5 py-2 shadow-2xs space-y-1.5 cursor-pointer sm:cursor-default ${
                                  isMine
                                    ? `bg-burgundy text-parchment dark:bg-gold dark:text-slateDark-bg rounded-2xl ${
                                        isGroupedWithPrev ? 'rounded-tr-md' : 'rounded-br-sm'
                                      }`
                                    : `bg-parchment-warm dark:bg-slateDark-elevated text-ink dark:text-slateDark-text border border-parchment-deep/80 dark:border-slateDark-border rounded-2xl ${
                                        isGroupedWithPrev ? 'rounded-tl-md' : 'rounded-bl-sm'
                                      }`
                                }`}
                              >
                              {/* Shared Content Card inside Message */}
                              {msg.shared_title && msg.shared_slug && (
                                <Link
                                  to={resolveSharedUrl(
                                    msg.shared_type,
                                    msg.shared_slug
                                  )}
                                  className={`block p-2.5 rounded-xl border text-xs transition-opacity hover:opacity-95 ${
                                    isMine
                                      ? 'bg-black/15 border-white/20 text-parchment dark:bg-black/10 dark:border-black/20 dark:text-slateDark-bg'
                                      : 'bg-parchment dark:bg-slateDark-card border-parchment-deep dark:border-slateDark-border text-ink dark:text-slateDark-text'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 font-bold text-[10px] uppercase tracking-wider opacity-85">
                                    <span className="inline-flex items-center gap-1">
                                      <BookOpen className="w-3 h-3" />
                                      <span>{msg.shared_type}</span>
                                    </span>
                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                  </div>
                                  <p className="font-serif font-bold text-xs sm:text-sm mt-0.5 underline">
                                    {msg.shared_title}
                                  </p>
                                </Link>
                              )}

                              {(() => {
                                const { replyQuote, replyAuthor, cleanBody } =
                                  extractReplyParts(msg.body);
                                return (
                                  <>
                                    {replyQuote && (
                                      <div
                                        className={`px-2.5 py-1.5 rounded-lg border-l-2 text-xs space-y-0.5 ${
                                          isMine
                                            ? 'bg-black/20 border-parchment/70 text-parchment/90 dark:bg-black/15 dark:border-slateDark-bg/60 dark:text-slateDark-bg/90'
                                            : 'bg-parchment dark:bg-slateDark-card border-burgundy dark:border-gold text-ink-secondary dark:text-slateDark-muted'
                                        }`}
                                      >
                                        <span className="block text-[10px] font-bold uppercase tracking-wider opacity-85">
                                          {replyAuthor || 'Em resposta'}
                                        </span>
                                        <p className="line-clamp-2 opacity-90 leading-snug">
                                          {replyQuote}
                                        </p>
                                      </div>
                                    )}
                                    <p className="text-[13px] sm:text-sm whitespace-pre-line leading-relaxed break-words">
                                      {cleanBody}
                                    </p>
                                  </>
                                );
                              })()}

                              <div
                                className={`flex items-center justify-end gap-1.5 text-[10px] leading-none ${
                                  isMine
                                    ? 'text-parchment/80 dark:text-slateDark-bg/75'
                                    : 'text-ink-muted dark:text-slateDark-muted'
                                }`}
                              >
                                <span>{timeStr}</span>
                                {isMine && (
                                  <>
                                    {msg.read_at ? (
                                      <span
                                        className="inline-flex items-center"
                                        title="Visualizada"
                                      >
                                        <CheckCheck className="w-3.5 h-3.5" />
                                      </span>
                                    ) : (
                                      <span
                                        className="inline-flex items-center"
                                        title="Enviada"
                                      >
                                        <Check className="w-3 h-3" />
                                      </span>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Desktop hover actions on right for incoming messages */}
                            {!isMine && (
                              <div className="hidden sm:flex opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity items-center gap-0.5 pb-1">
                                <button
                                  type="button"
                                  onClick={() => setReplyingTo(msg)}
                                  className="p-1 rounded-md text-ink-muted hover:text-burgundy dark:hover:text-gold hover:bg-parchment-warm dark:hover:bg-slateDark-elevated"
                                  title="Responder"
                                >
                                  <CornerUpLeft className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCopyMessage(msg)}
                                  className="p-1 rounded-md text-ink-muted hover:text-burgundy dark:hover:text-gold hover:bg-parchment-warm dark:hover:bg-slateDark-elevated"
                                  title="Copiar texto"
                                >
                                  {copiedMsgId === msg.id ? (
                                    <Check className="w-3.5 h-3.5 text-forest dark:text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            )}
                            </div>

                            {/* Mobile tap-to-open quick action bar */}
                            {activeMobileMsgId === msg.id && (
                              <div className="sm:hidden mt-1 inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-parchment-warm dark:bg-slateDark-elevated border border-parchment-deep dark:border-slateDark-border shadow-xs text-[11px] font-semibold">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyingTo(msg);
                                    setActiveMobileMsgId(null);
                                  }}
                                  className="inline-flex items-center gap-1 text-burgundy dark:text-gold"
                                >
                                  <CornerUpLeft className="w-3 h-3" />
                                  <span>Responder</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleCopyMessage(msg);
                                    setActiveMobileMsgId(null);
                                  }}
                                  className="inline-flex items-center gap-1 text-ink-secondary dark:text-slateDark-muted"
                                >
                                  <Copy className="w-3 h-3" />
                                  <span>Copiar</span>
                                </button>
                                {isMine && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      setActiveMobileMsgId(null);
                                      const ok = await requestConfirm({
                                        title: 'Excluir Mensagem',
                                        description:
                                          'Deseja excluir esta mensagem da conversa?',
                                        confirmLabel: 'Sim, Excluir',
                                        cancelLabel: 'Cancelar',
                                        variant: 'danger',
                                      });
                                      if (ok) {
                                        deleteDirectMessage(msg.id);
                                      }
                                    }}
                                    className="inline-flex items-center gap-1 text-red-700 dark:text-red-400"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Excluir</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Floating Scroll-to-Bottom Button */}
              {showScrollToBottom && (
                <button
                  type="button"
                  onClick={() => scrollStreamToBottom('smooth')}
                  className="absolute right-5 bottom-20 z-10 w-9 h-9 rounded-full bg-parchment-warm dark:bg-slateDark-elevated border border-parchment-deep dark:border-slateDark-border shadow-md flex items-center justify-center text-burgundy dark:text-gold hover:scale-105 transition-transform"
                  title="Ir para as mensagens mais recentes"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              )}

              {/* In-Chat Content Share Picker Drawer ("Pesquisar Coisas no Chat") */}
              {showSharePicker && (
                <div className="p-3.5 border-t border-parchment-deep dark:border-slateDark-border bg-parchment-warm dark:bg-slateDark-elevated space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-burgundy dark:text-gold flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>
                        Pesquisar &amp; Anexar Livro, Artigo, Ensaio ou Nota da CFW
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSharePicker(false)}
                      className="text-ink-muted hover:text-ink"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={shareSearchQuery}
                      onChange={(e) => setShareSearchQuery(e.target.value)}
                      placeholder="Digite o título do livro, capítulo da CFW, artigo ou tema..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-parchment-deep dark:border-slateDark-border bg-white dark:bg-slateDark-bg text-xs text-ink dark:text-slateDark-text focus:outline-none focus:border-burgundy"
                    />
                  </div>

                  <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {filteredShareItems.map((it, i) => (
                      <button
                        key={`pick-${i}`}
                        type="button"
                        onClick={() => {
                          setAttachedItem(it);
                          setShowSharePicker(false);
                        }}
                        className="p-2 rounded-lg border border-parchment-deep dark:border-slateDark-border bg-parchment dark:bg-slateDark-card hover:border-burgundy text-left space-y-0.5"
                      >
                        <span className="text-[10px] font-bold uppercase text-burgundy dark:text-gold block">
                          {it.typeLabel}
                        </span>
                        <p className="font-serif font-bold text-xs text-ink dark:text-slateDark-text truncate">
                          {it.title}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Attached Content Preview Pill */}
              {attachedItem && (
                <div className="px-4 py-2 bg-burgundy/10 dark:bg-gold/15 border-t border-burgundy/25 dark:border-gold/30 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <Share2 className="w-3.5 h-3.5 text-burgundy dark:text-gold shrink-0" />
                    <span className="font-bold text-burgundy dark:text-gold shrink-0">
                      Anexado ({attachedItem.typeLabel}):
                    </span>
                    <span className="font-serif font-bold text-ink dark:text-slateDark-text truncate">
                      {attachedItem.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachedItem(null)}
                    className="text-ink-muted hover:text-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Message Composer Footer OR Privacy Lock Notice */}
              {(() => {
                const dmCheck = canMessageUser(selectedPartner);
                const canSendNow =
                  dmCheck.allowed ||
                  (permissions.can_moderate_queue &&
                    Boolean(staffOverrideByPartnerId[selectedPartner.id]));

                if (!canSendNow) {
                  return (
                    <div className="p-4 sm:p-5 border-t border-parchment-deep dark:border-slateDark-border bg-parchment-warm/80 dark:bg-slateDark-elevated/70 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-burgundy/15 dark:bg-gold/20 text-burgundy dark:text-gold flex items-center justify-center shrink-0">
                          <Lock className="w-4 h-4" />
                        </div>
                        <div className="space-y-1 flex-1">
                          <p className="font-serif font-bold text-sm text-ink dark:text-slateDark-text">
                            Chat Privado Restrito por Privacidade
                          </p>
                          <p className="text-xs text-ink-secondary dark:text-slateDark-muted leading-relaxed">
                            {dmCheck.reason}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {!dmCheck.iFollow ? (
                          <button
                            type="button"
                            onClick={() => toggleFollowUser(selectedPartner.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-burgundy hover:bg-burgundy-hover dark:bg-gold dark:text-slateDark-bg text-parchment text-xs font-semibold shadow-xs"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>
                              {dmCheck.followsMe
                                ? `Seguir de volta e Liberar Chat`
                                : `Seguir ${selectedPartner.name}`}
                            </span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest/15 text-forest dark:text-emerald-300 border border-forest/30 text-xs font-semibold">
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>
                              Você já segue {selectedPartner.name} • aguardando seguir de volta
                            </span>
                          </span>
                        )}

                        {permissions.can_moderate_queue && (
                          <button
                            type="button"
                            onClick={() =>
                              setStaffOverrideByPartnerId((prev) => ({
                                ...prev,
                                [selectedPartner.id]: true,
                              }))
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-parchment-deep dark:border-slateDark-border bg-parchment dark:bg-slateDark-card text-xs font-semibold text-ink-secondary dark:text-slateDark-muted hover:border-burgundy"
                          >
                            <ShieldAlert className="w-3.5 h-3.5 text-burgundy dark:text-gold" />
                            <span>Enviar mensagem como Moderação/Admin</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="border-t border-parchment-deep/80 dark:border-slateDark-border bg-parchment-warm/70 dark:bg-slateDark-elevated/60 shrink-0">
                    {replyingTo && (
                      <div className="px-3.5 py-2 border-b border-parchment-deep/60 dark:border-slateDark-border/60 flex items-center justify-between gap-2 text-xs bg-parchment/80 dark:bg-slateDark-card/80">
                        <div className="flex items-center gap-2 min-w-0">
                          <CornerUpLeft className="w-3.5 h-3.5 text-burgundy dark:text-gold shrink-0" />
                          <div className="min-w-0 border-l-2 border-burgundy dark:border-gold pl-2">
                            <span className="font-semibold text-[11px] text-burgundy dark:text-gold block">
                              Respondendo a{' '}
                              {Number(replyingTo.sender_id) === Number(currentUser.id)
                                ? 'você mesmo'
                                : selectedPartner.name}
                            </span>
                            <p className="text-xs text-ink-secondary dark:text-slateDark-muted truncate">
                              {extractReplyParts(replyingTo.body).cleanBody}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setReplyingTo(null)}
                          className="p-1 text-ink-muted hover:text-ink"
                          title="Cancelar resposta"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <form
                      onSubmit={handleSend}
                      className="p-2.5 sm:p-3.5 flex items-end gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => setShowSharePicker((v) => !v)}
                        title="Pesquisar e anexar livro, ensaio ou nota na mensagem"
                        className={`p-2.5 rounded-full border transition-colors shrink-0 ${
                          showSharePicker
                            ? 'bg-burgundy text-parchment border-burgundy dark:bg-gold dark:text-slateDark-bg'
                            : 'bg-parchment dark:bg-slateDark-card border-parchment-deep dark:border-slateDark-border text-ink-secondary dark:text-gold hover:border-burgundy'
                        }`}
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      <textarea
                        ref={textareaRef}
                        rows={1}
                        value={messageInput}
                        onChange={(e) => {
                          setMessageInput(e.target.value);
                          e.target.style.height = 'auto';
                          e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px`;
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend(e);
                          } else if (e.key === 'Escape') {
                            if (showSharePicker) setShowSharePicker(false);
                            else if (replyingTo) setReplyingTo(null);
                          }
                        }}
                        placeholder={`Mensagem para ${selectedPartner.name}...`}
                        className="flex-1 min-w-0 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl border border-parchment-deep dark:border-slateDark-border bg-white/95 dark:bg-slateDark-bg text-sm text-ink dark:text-slateDark-text focus:outline-none focus:border-burgundy dark:focus:border-gold resize-none max-h-32 overflow-y-auto leading-snug"
                      />

                      <button
                        type="submit"
                        disabled={
                          isSending || (!messageInput.trim() && !attachedItem)
                        }
                        className="inline-flex items-center justify-center gap-1.5 w-10 h-10 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-full bg-burgundy hover:bg-burgundy-hover dark:bg-gold dark:hover:bg-gold-light dark:text-slateDark-bg text-parchment text-xs sm:text-sm font-semibold shadow-sm transition-all disabled:opacity-40 shrink-0"
                        title="Enviar mensagem (Enter)"
                      >
                        <Send className="w-4 h-4" />
                        <span className="hidden sm:inline">Enviar</span>
                      </button>
                    </form>
                  </div>
                );
              })()}
            </>
          )}
        </section>
      </div>
    </div>
  );
};
