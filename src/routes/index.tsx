import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  Heart,
  Lock,
  MessageCircle,
  MessageSquare,
  Navigation,
  Newspaper,
  Play,
  Radar,
  Radio,
  Scale,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  User,
  UserCheck,
  UserPlus,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { FeedPostMediaAndRoute } from "@/components/feed/FeedPostMediaAndRoute";
import { ConfirmDialog } from "@/components/revv/ConfirmDialog";
import { JakartaRouteLiveMap } from "@/components/revv/JakartaRouteLiveMap";
import { RevvAvatar, VerifiedCheckBadge } from "@/components/revv/RevvAvatar";
import { SiteFooter, SiteHeader } from "@/components/revv/chrome";
import { CockpitShowcaseSection } from "@/components/revv/phone-mockups";
import {
  LANDING_COPY,
  type CapabilityCardCopy,
  type SecurityPillarCopy,
} from "@/components/revv/cockpit-showcase-i18n";
import { Wordmark } from "@/components/revv/wordmark";
import heroRiders from "@/assets/hero-riders.webp";
import bikeDetail from "@/assets/bike-detail.webp";
import {
  acceptFriendRequest,
  createFeedComment,
  createStatusPost,
  deleteFeedComment,
  deleteFeedPost,
  fetchFeedComments,
  fetchFeedPosts,
  fetchFriendRequests,
  fetchFriends,
  fetchPublicStoreLinks,
  likeFeedPost,
  type PublicStoreLinks,
  rejectFriendRequest,
  resolveMediaUrl,
  searchRiders,
  followRider,
  unlikeFeedPost,
  type FeedPostItem,
  type FriendRequestItem,
  type FriendUserItem,
  type PostCommentItem,
  type RiderProfile,
  type SocialRiderSearchResult,
} from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import { formatRelativeTime } from "@/lib/date";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "REVV- Web — Friendly Neighborhood Riding Companion" },
      {
        name: "description",
        content:
          "REVV- Web is the motorcycle portal for neighborhood crews: turn-by-turn HUD navigation, rider feed, clubs, group voice intercom, and digital garage telemetry.",
      },
      { property: "og:site_name", content: "REVV- Web" },
      { property: "og:title", content: "REVV- Web — Friendly Neighborhood Riding Companion" },
      {
        property: "og:description",
        content:
          "The riding companion for neighborhood crews: turn-by-turn navigation, rider feed, communities, group voice, and a digital garage. Start rides, share routes, and stay connected.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://revv.one" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "REVV — Friendly Neighborhood Riding Companion" },
      {
        name: "twitter:description",
        content:
          "Turn-by-turn navigation, crew feeds, communities, group voice, and a digital garage. Every road has a story.",
      },
      {
        name: "keywords",
        content:
          "REVV, revv.one, riding companion, motorcycle navigation, turn by turn HUD, motorcycle garage, rider community, intercom",
      },
    ],
    links: [{ rel: "canonical", href: "https://revv.one" }],
  }),
  component: HomePage,
});

function HomePage() {
  return <MarketingLandingPage />;
}

/* ==========================================================================
   AUTHENTICATED RIDER HOME (FEED + FRIENDS ROSTER + DEBOUNCED SEARCH)
   ========================================================================== */

function AuthenticatedHome({ user }: { user: RiderProfile | null }) {
  // Feed state
  const [posts, setPosts] = useState<FeedPostItem[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [socialError, setSocialError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<
    { kind: "post"; postId: string } | { kind: "comment"; postId: string; commentId: string } | null
  >(null);
  const [deletingItem, setDeletingItem] = useState(false);

  // Status composer state
  const [statusCaption, setStatusCaption] = useState("");
  const [statusBikeLabel, setStatusBikeLabel] = useState("");
  const [statusVisibility, setStatusVisibility] = useState("PUBLIC");
  const [posting, setPosting] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);

  // Feed Comments state
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [postComments, setPostComments] = useState<Record<string, PostCommentItem[]>>({});
  const [newCommentText, setNewCommentText] = useState<Record<string, string>>({});
  const [submittingComment, setSubmittingComment] = useState<Record<string, boolean>>({});

  // Friends & Requests state
  const [friends, setFriends] = useState<FriendUserItem[]>([]);
  const [requests, setRequests] = useState<FriendRequestItem[]>([]);
  const [loadingSocial, setLoadingSocial] = useState(true);

  // Search state with debounce
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SocialRiderSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const setActionNotice = useCallback((msg: string | null) => {
    if (!msg) return;
    if (/failed|error|unable|could not/i.test(msg)) {
      toast.error(msg);
    } else {
      toast.success(msg);
    }
  }, []);

  // Active tab on mobile / small screens
  const [activeTab, setActiveTab] = useState<"feed" | "friends">("feed");

  // Debounce search input (350ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Execute rider search when debounced query changes
  useEffect(() => {
    if (!debouncedQuery) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    let active = true;
    setIsSearching(true);

    searchRiders(debouncedQuery)
      .then((data) => {
        if (active) {
          setSearchResults(data);
        }
      })
      .catch((err) => {
        console.warn("Search riders error:", err);
        if (active) setSearchResults([]);
      })
      .finally(() => {
        if (active) setIsSearching(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery]);

  const loadFeed = async () => {
    setLoadingFeed(true);
    setFeedError(null);
    try {
      const data = await fetchFeedPosts();
      setPosts(data);
    } catch (e: unknown) {
      setFeedError(e instanceof Error ? e.message : "Could not load crew updates right now.");
    } finally {
      setLoadingFeed(false);
    }
  };

  const loadSocial = async () => {
    setLoadingSocial(true);
    setSocialError(null);
    try {
      const [friendsData, requestsData] = await Promise.allSettled([
        fetchFriends(),
        fetchFriendRequests(),
      ]);
      if (friendsData.status === "fulfilled") {
        setFriends(friendsData.value);
      } else {
        setSocialError("Could not refresh crew connections.");
      }
      if (requestsData.status === "fulfilled") {
        setRequests(requestsData.value.filter((r) => !r.is_outgoing));
      }
    } catch (e: unknown) {
      setSocialError(e instanceof Error ? e.message : "Could not refresh crew connections.");
    } finally {
      setLoadingSocial(false);
    }
  };

  useEffect(() => {
    void loadFeed();
    void loadSocial();
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusCaption.trim()) return;
    setPosting(true);
    setComposerError(null);
    try {
      await createStatusPost({
        caption: statusCaption.trim(),
        ...(statusBikeLabel.trim() ? { motorcycle_label: statusBikeLabel.trim() } : {}),
        visibility: statusVisibility,
      });
      setStatusCaption("");
      setStatusBikeLabel("");
      await loadFeed();
    } catch (err: unknown) {
      setComposerError(err instanceof Error ? err.message : "Failed to publish post");
    } finally {
      setPosting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeletingItem(true);
    try {
      if (pendingDelete.kind === "post") {
        await deleteFeedPost(pendingDelete.postId);
        setPosts((prev) => prev.filter((p) => p.id !== pendingDelete.postId));
        setActionNotice("Post removed.");
      } else {
        await deleteFeedComment(pendingDelete.postId, pendingDelete.commentId);
        setPostComments((prev) => ({
          ...prev,
          [pendingDelete.postId]: (prev[pendingDelete.postId] || []).filter(
            (c) => c.id !== pendingDelete.commentId,
          ),
        }));
        setPosts((prev) =>
          prev.map((p) =>
            p.id === pendingDelete.postId
              ? { ...p, comment_count: Math.max(0, p.comment_count - 1) }
              : p,
          ),
        );
        setActionNotice("Comment deleted.");
      }
      setTimeout(() => setActionNotice(null), 3000);
    } catch (err: unknown) {
      setActionNotice(err instanceof Error ? err.message : "Failed to delete item.");
    } finally {
      setDeletingItem(false);
      setPendingDelete(null);
    }
  };

  const handleToggleLike = async (post: FeedPostItem) => {
    const isLiked =
      post.is_liked_by_me ??
      (post as FeedPostItem & { viewer_has_liked?: boolean }).viewer_has_liked ??
      false;
    // Optimistic update
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? {
              ...p,
              is_liked_by_me: !isLiked,
              viewer_has_liked: !isLiked,
              like_count: isLiked ? Math.max(0, p.like_count - 1) : p.like_count + 1,
            }
          : p,
      ),
    );

    try {
      const res = isLiked ? await unlikeFeedPost(post.id) : await likeFeedPost(post.id);
      // Sync authoritative state from backend
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? {
                ...p,
                is_liked_by_me: res.liked,
                viewer_has_liked: res.liked,
                like_count: res.like_count,
              }
            : p,
        ),
      );
    } catch {
      void loadFeed();
    }
  };

  const handleToggleComments = async (postId: string) => {
    const isOpening = !expandedComments[postId];
    setExpandedComments((prev) => ({ ...prev, [postId]: isOpening }));

    if (isOpening && !postComments[postId]) {
      try {
        const comments = await fetchFeedComments(postId);
        setPostComments((prev) => ({ ...prev, [postId]: comments }));
      } catch {
        // ignore
      }
    }
  };

  const handleAddComment = async (postId: string) => {
    const text = newCommentText[postId]?.trim();
    if (!text) return;
    setSubmittingComment((prev) => ({ ...prev, [postId]: true }));
    try {
      const comment = await createFeedComment(postId, text);
      setPostComments((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), comment],
      }));
      setNewCommentText((prev) => ({ ...prev, [postId]: "" }));
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, comment_count: p.comment_count + 1 } : p)),
      );
    } catch (err) {
      console.warn("Failed to add comment:", err);
    } finally {
      setSubmittingComment((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const handleAcceptRequest = async (requestId: string) => {
    try {
      await acceptFriendRequest(requestId);
      setActionNotice("Friend request accepted!");
      setTimeout(() => setActionNotice(null), 3000);
      await loadSocial();
    } catch (e) {
      console.warn("Accept friend request failed:", e);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      await rejectFriendRequest(requestId);
      setActionNotice("Friend request declined.");
      setTimeout(() => setActionNotice(null), 3000);
      setRequests((prev) => prev.filter((r) => r.id !== requestId));
    } catch (e) {
      console.warn("Reject friend request failed:", e);
    }
  };

  const handleFollowRider = async (targetId: string) => {
    try {
      const res = await followRider(targetId);
      setActionNotice(
        res.is_mutual_friend
          ? "You are now mutual friends!"
          : "You are following this rider",
      );
      setTimeout(() => setActionNotice(null), 3000);
      setSearchResults((prev) =>
        prev.map((item) =>
          item.id === targetId
            ? {
                ...item,
                friendship_status: res.is_mutual_friend
                  ? "friends"
                  : "outgoing_request",
              }
            : item,
        ),
      );
    } catch (e: unknown) {
      setActionNotice(e instanceof Error ? e.message : "Failed to follow rider");
      setTimeout(() => setActionNotice(null), 3500);
    }
  };

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8 animate-fade-in space-y-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex size-2 rounded-full bg-emerald-500 animate-pulse" />
            <h1 className="text-2xl font-bold text-foreground tracking-tight">
              Rider Community &amp; Feed
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Welcome back,{" "}
            <span className="font-semibold text-foreground">@{user?.username || "rider"}</span>. Road
            alerts, maintenance logs, and brotherhood chatter.
          </p>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="flex rounded-xl border border-border bg-card p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setActiveTab("feed")}
          className={cn(
            "flex-1 py-2 text-center font-display text-xs font-bold uppercase tracking-wider rounded-lg transition-colors",
            activeTab === "feed"
              ? "bg-primary text-primary-foreground shadow"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          Feed & Updates
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("friends")}
          className={cn(
            "flex-1 py-2 text-center font-display text-xs font-bold uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5",
            activeTab === "friends"
              ? "bg-primary text-primary-foreground shadow"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <span>Friends & Crew</span>
          {requests.length > 0 && (
            <span className="size-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
              {requests.length}
            </span>
          )}
        </button>
      </div>

      {/* Main 2-Column Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ===================================================================
            FEED COLUMN (7 Cols)
            =================================================================== */}
        <div className={cn("space-y-6 lg:col-span-7", activeTab !== "feed" && "hidden lg:block")}>
          {/* Status Composer */}
          <form
            onSubmit={handleCreatePost}
            className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-sm hover:border-primary/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/20 font-bold text-primary text-sm font-display border border-primary/30">
                {user?.username?.charAt(0).toUpperCase() || "R"}
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-foreground">
                  Post a Status Update
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Broadcast hazards, road conditions, or garage milestones.
                </p>
              </div>
            </div>

            <textarea
              rows={3}
              placeholder="What's happening on your route or in your garage today?"
              value={statusCaption}
              onChange={(e) => setStatusCaption(e.target.value)}
              className="w-full rounded-xl border border-border bg-secondary/30 p-3.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none transition-colors"
            />

            {composerError && <p className="text-xs text-destructive">{composerError}</p>}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Tag Bike (e.g. ZX-25R, XSR155)"
                  value={statusBikeLabel}
                  onChange={(e) => setStatusBikeLabel(e.target.value)}
                  className="rounded-lg border border-border bg-secondary/30 px-3 py-1.5 text-xs focus:border-primary focus:outline-none"
                />
                <select
                  value={statusVisibility}
                  onChange={(e) => setStatusVisibility(e.target.value)}
                  className="rounded-lg border border-border bg-secondary/30 px-3 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="PUBLIC">Public</option>
                  <option value="FRIENDS_ONLY">Friends Only</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={posting || !statusCaption.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 font-display text-xs font-bold uppercase tracking-wider text-primary-foreground shadow transition hover:bg-primary/90 disabled:opacity-50"
              >
                <Send className="size-3.5" />
                {posting ? "Publishing..." : "Post Update"}
              </button>
            </div>
          </form>

          {/* Feed Posts List */}
          {loadingFeed ? (
            <div className="rounded-2xl border border-border bg-card/50 p-12 text-center">
              <div className="mx-auto size-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p className="text-xs text-muted-foreground mt-3">
                Loading crew updates...
              </p>
            </div>
          ) : feedError ? (
            <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-8 text-center space-y-3">
              <p className="font-display text-sm font-bold uppercase text-destructive">
                Feed Temporarily Unavailable
              </p>
              <p className="text-xs text-muted-foreground">{feedError}</p>
              <button
                type="button"
                onClick={() => void loadFeed()}
                className="min-h-[44px] rounded-lg bg-primary px-5 py-2 font-display text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
              >
                Retry
              </button>
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center space-y-3 bg-card/30">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                <Radio className="size-6" />
              </div>
              <p className="font-display text-base font-bold uppercase text-foreground">
                No Feed Posts Yet
              </p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Be the first rider in the crew to share an update from your machine or weekend ride!
              </p>
            </div>
          ) : (
            <div className="max-h-[760px] space-y-4 overflow-y-auto overscroll-contain pr-1">
              {posts.map((post) => {
                const bikeBadge = post.motorcycle_label || post.bike_label;
                const canDeletePost =
                  Boolean(user?.id && post.author_id === user.id) ||
                  user?.role?.toLowerCase() === "administrator" ||
                  user?.role?.toLowerCase() === "moderator";

                return (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-sm hover:border-primary/20 transition-colors"
                  >
                    {/* Author Header */}
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to="/id/$username"
                        params={{ username: post.author_username }}
                        className="group flex items-center gap-3 min-w-0"
                      >
                        <RevvAvatar
                          src={post.author_avatar_url || post.author_avatar}
                          name={post.author_display_name || post.author_username}
                          frameCode={post.author_frame_code}
                          showVerifiedBadge={post.author_is_verified}
                          size={40}
                        />
                        <div className="min-w-0">
                          <h4 className="flex items-center gap-1.5 font-display text-sm font-bold text-foreground group-hover:text-primary transition-colors truncate">
                            <span className="truncate">
                              {post.author_display_name || post.author_username}
                            </span>
                            {post.author_is_verified && <VerifiedCheckBadge size={14} />}
                          </h4>
                          <span className="text-xs text-muted-foreground">
                            @{post.author_username} · {formatRelativeTime(post.created_at)}
                          </span>
                        </div>
                      </Link>

                      <div className="flex items-center gap-2 shrink-0">
                        {bikeBadge && (
                          <span className="rounded-md border border-border bg-secondary/50 px-2 py-0.5 text-[10px] font-bold text-primary uppercase">
                            {bikeBadge}
                          </span>
                        )}
                        {canDeletePost && (
                          <button
                            type="button"
                            onClick={() => setPendingDelete({ kind: "post", postId: post.id })}
                            aria-label="Delete post"
                            title="Delete post"
                            className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-destructive/15 hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Post Media & Attached Route */}
                    <FeedPostMediaAndRoute post={post} />

                    {/* Caption */}
                    {post.caption && (
                      <p className="text-sm text-foreground/95 leading-relaxed font-sans whitespace-pre-line">
                        {post.caption}
                      </p>
                    )}

                    {/* Actions Footer */}
                    <div className="flex items-center gap-6 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                      <button
                        type="button"
                        onClick={() => handleToggleLike(post)}
                        className={cn(
                          "flex items-center gap-1.5 transition-colors",
                          post.is_liked_by_me || post.viewer_has_liked
                            ? "text-rose-500 font-bold"
                            : "hover:text-foreground",
                        )}
                      >
                        <Heart
                          className={cn(
                            "size-4",
                            (post.is_liked_by_me || post.viewer_has_liked) && "fill-rose-500",
                          )}
                        />
                        <span>{post.like_count}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleComments(post.id)}
                        className="flex items-center gap-1.5 hover:text-foreground transition-colors"
                      >
                        <MessageCircle className="size-4" />
                        <span>{post.comment_count} Comments</span>
                      </button>
                    </div>

                    {/* Comments Section */}
                    {expandedComments[post.id] && (
                      <div className="space-y-3 border-t border-border/40 pt-3">
                        <div className="space-y-2">
                          {(postComments[post.id] || []).map((c) => {
                            const canDeleteComment =
                              Boolean(user?.id && c.author_id === user.id) || canDeletePost;
                            return (
                              <div
                                key={c.id}
                                className="rounded-lg bg-secondary/30 p-2.5 text-xs space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <Link
                                    to="/id/$username"
                                    params={{ username: c.author_username }}
                                    className="font-bold text-foreground hover:text-primary transition-colors"
                                  >
                                    @{c.author_username}
                                  </Link>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-muted-foreground">
                                      {formatRelativeTime(c.created_at)}
                                    </span>
                                    {canDeleteComment && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setPendingDelete({
                                            kind: "comment",
                                            postId: post.id,
                                            commentId: c.id,
                                          })
                                        }
                                        aria-label="Delete comment"
                                        className="rounded p-1 text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                                      >
                                        <Trash2 className="size-3" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                                <p className="text-muted-foreground font-sans">
                                  {c.comment ||
                                    (c as PostCommentItem & { comment_text?: string }).comment_text}
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Write a comment..."
                            value={newCommentText[post.id] || ""}
                            onChange={(e) =>
                              setNewCommentText((prev) => ({
                                ...prev,
                                [post.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                void handleAddComment(post.id);
                              }
                            }}
                            className="flex-1 rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={submittingComment[post.id]}
                            onClick={() => handleAddComment(post.id)}
                            className="rounded-lg bg-primary px-3 py-1.5 font-display text-xs font-bold uppercase text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
                          >
                            Send
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* ===================================================================
            FRIENDS & SEARCH COLUMN (5 Cols)
            =================================================================== */}
        <div
          className={cn("space-y-6 lg:col-span-5", activeTab !== "friends" && "hidden lg:block")}
        >
          {/* Friend Search Card (Debounced) */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <Search className="size-4 text-primary" />
                Find Riders
              </h3>
              {isSearching && (
                <div className="size-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              )}
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Search riders by username, name, or city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-border bg-secondary/30 px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none pr-8 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Search Results */}
            {debouncedQuery && (
              <div className="space-y-2 pt-1 border-t border-border/50">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Search Results ({searchResults.length})
                </p>

                {searchResults.length === 0 && !isSearching ? (
                  <p className="text-xs text-muted-foreground py-2 text-center">
                    No riders found matching "{debouncedQuery}"
                  </p>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {searchResults.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between rounded-xl border border-border/60 bg-secondary/20 p-2.5 text-xs"
                      >
                        <Link
                          to="/id/$username"
                          params={{ username: r.username }}
                          className="flex items-center gap-2.5 overflow-hidden group"
                        >
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary font-display text-xs font-bold text-primary overflow-hidden border border-border">
                            {resolveMediaUrl(r.avatar_url) ? (
                              <>
                                <img
                                  src={resolveMediaUrl(r.avatar_url) ?? ""}
                                  alt={r.display_name}
                                  className="size-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.classList.add("hidden");
                                    e.currentTarget.nextElementSibling?.classList.remove("hidden");
                                  }}
                                />
                                <span className="hidden">
                                  {r.username.charAt(0).toUpperCase()}
                                </span>
                              </>
                            ) : (
                              r.username.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div className="truncate">
                            <h5 className="font-display font-bold text-foreground group-hover:text-primary truncate">
                              {r.display_name}
                            </h5>
                            <span className="text-[11px] text-muted-foreground truncate block">
                              @{r.username} {r.city ? `· ${r.city}` : ""}
                            </span>
                          </div>
                        </Link>

                        <div className="shrink-0 pl-2">
                          {r.friendship_status === "friends" ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-500 border border-emerald-500/30">
                              <Check className="size-3" /> Friends
                            </span>
                          ) : r.friendship_status === "outgoing_request" ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-500 border border-amber-500/30">
                              <Clock className="size-3" /> Pending
                            </span>
                          ) : r.friendship_status === "incoming_request" ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary border border-primary/30">
                              Incoming
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleFollowRider(r.id)}
                              className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 font-display text-[11px] font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90 transition"
                            >
                              <UserPlus className="size-3" /> Follow
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Pending Requests Box */}
          {requests.length > 0 && (
            <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5 space-y-3 shadow-sm">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-primary flex items-center justify-between">
                <span>Friend Requests</span>
                <span className="size-5 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center">
                  {requests.length}
                </span>
              </h3>

              <div className="space-y-2">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between rounded-xl border border-border/80 bg-card p-3 text-xs shadow-xs"
                  >
                    <Link
                      to="/id/$username"
                      params={{ username: req.username }}
                      className="flex items-center gap-2.5 overflow-hidden group"
                    >
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary font-display text-xs font-bold text-primary overflow-hidden border border-border">
                        {resolveMediaUrl(req.avatar_url) ? (
                          <>
                            <img
                              src={resolveMediaUrl(req.avatar_url) ?? ""}
                              alt={req.display_name}
                              className="size-full object-cover"
                              onError={(e) => {
                                e.currentTarget.classList.add("hidden");
                                e.currentTarget.nextElementSibling?.classList.remove("hidden");
                              }}
                            />
                            <span className="hidden">
                              {req.username.charAt(0).toUpperCase()}
                            </span>
                          </>
                        ) : (
                          req.username.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="truncate">
                        <h5 className="font-display font-bold text-foreground group-hover:text-primary truncate">
                          {req.display_name}
                        </h5>
                        <span className="text-[11px] text-muted-foreground truncate block">
                          @{req.username}
                        </span>
                      </div>
                    </Link>

                    <div className="flex items-center gap-1.5 shrink-0 pl-2">
                      <button
                        type="button"
                        onClick={() => handleAcceptRequest(req.id)}
                        className="rounded-lg bg-primary px-2.5 py-1 font-display text-[11px] font-bold uppercase text-primary-foreground hover:bg-primary/90 transition"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectRequest(req.id)}
                        className="rounded-lg border border-border bg-secondary px-2 py-1 font-display text-[11px] font-bold text-muted-foreground hover:text-foreground transition"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Friends List Roster */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <Users className="size-4 text-primary" />
                Your Crew & Friends
              </h3>
              <div className="flex items-center gap-2">
                <Link
                  to="/messages"
                  className="text-[11px] font-semibold uppercase text-primary hover:underline"
                >
                  Messages →
                </Link>
                <span className="rounded-md border border-border bg-secondary/50 px-2 py-0.5 text-[11px] text-muted-foreground">
                  {friends.length} Friends
                </span>
              </div>
            </div>

            {socialError && (
              <div className="flex items-center justify-between rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] text-destructive">
                <span>{socialError}</span>
                <button
                  type="button"
                  onClick={() => void loadSocial()}
                  className="underline uppercase"
                >
                  Retry
                </button>
              </div>
            )}

            {loadingSocial ? (
              <div className="py-6 text-center">
                <div className="mx-auto size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
            ) : friends.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center space-y-2">
                <p className="font-display text-xs font-bold uppercase text-foreground">
                  No Friends Connected
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Search riders above to add companions to your crew!
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {friends.map((friend) => (
                  <Link
                    key={friend.friend_id}
                    to="/id/$username"
                    params={{ username: friend.username }}
                    className="flex items-center justify-between rounded-xl border border-border/50 bg-secondary/15 p-2.5 transition hover:border-primary/40 hover:bg-secondary/30 group"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary font-display text-xs font-bold text-primary overflow-hidden border border-border">
                        {resolveMediaUrl(friend.avatar_url) ? (
                          <>
                            <img
                              src={resolveMediaUrl(friend.avatar_url) ?? ""}
                              alt={friend.display_name}
                              className="size-full object-cover"
                              onError={(e) => {
                                e.currentTarget.classList.add("hidden");
                                e.currentTarget.nextElementSibling?.classList.remove("hidden");
                              }}
                            />
                            <span className="hidden">
                              {friend.username.charAt(0).toUpperCase()}
                            </span>
                          </>
                        ) : (
                          friend.username.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="truncate">
                        <h4 className="font-display text-xs font-bold text-foreground group-hover:text-primary transition-colors truncate">
                          {friend.display_name}
                        </h4>
                        <span className="text-[11px] text-muted-foreground truncate block">
                          @{friend.username} {friend.city ? `· ${friend.city}` : ""}
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] text-muted-foreground shrink-0 pl-2">
                      Connected
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={pendingDelete?.kind === "post" ? "Delete Post?" : "Delete Comment?"}
        message={
          pendingDelete?.kind === "post"
            ? "This post and its replies will be permanently removed from the crew feed."
            : "This comment will be permanently removed from the post."
        }
        confirmLabel="Delete"
        busy={deletingItem}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

/* ==========================================================================
   PUBLIC MARKETING LANDING PAGE (UNAUTHENTICATED — 4-LANGUAGE EN / ID / JA / DE)
   ========================================================================== */

function capabilityIcon(key: CapabilityCardCopy["key"]) {
  switch (key) {
    case "intercom":
      return Radio;
    case "navigation":
      return Navigation;
    case "replay":
      return Play;
    case "radar":
      return Radar;
    case "garage":
      return Wrench;
    case "community":
      return Users;
  }
}

function securityPillarIcon(key: SecurityPillarCopy["key"]) {
  switch (key) {
    case "encryption":
      return Lock;
    case "voice":
      return Radio;
    case "compliance":
      return Scale;
    case "iso27001":
      return FileCheck2;
  }
}

function MarketingLandingPage() {
  const { locale } = useI18n();
  const copy = LANDING_COPY[locale] ?? LANDING_COPY.en;
  const [storeLinks, setStoreLinks] = useState<PublicStoreLinks>({
    googlePlayUrl: "",
    appStoreUrl: "",
  });
  const [slideIdx, setSlideIdx] = useState(0);
  const [slideVisible, setSlideVisible] = useState(true);

  useEffect(() => {
    let active = true;
    void fetchPublicStoreLinks().then((links) => {
      if (active) setStoreLinks(links);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      setSlideVisible(false);
      fadeTimer = setTimeout(() => {
        setSlideIdx((prev) => (prev + 1) % copy.heroSlides.length);
        setSlideVisible(true);
      }, 220);
    }, 4000);
    return () => {
      clearInterval(interval);
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, [copy.heroSlides.length]);

  const handleSelectSlide = (nextIdx: number) => {
    if (nextIdx === slideIdx) return;
    setSlideVisible(false);
    setTimeout(() => {
      setSlideIdx(nextIdx);
      setSlideVisible(true);
    }, 180);
  };

  const activeSlide = copy.heroSlides[slideIdx] ?? copy.heroSlides[0];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* Hero — full-bleed responsive identity with REVV wordmark, friendly tagline & store buttons */}
      <section className="relative flex min-h-[82vh] flex-col items-center justify-center overflow-hidden bg-background">
        <img
          src={heroRiders}
          alt="A crew of sport motorcycle riders on the road"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Balanced theme-aware vignette & gradient overlay */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-background/15 dark:bg-background/30"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_32%,var(--background)_96%)] opacity-60"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/35 to-background/20"
        />

        <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center px-4 pb-16 pt-28 text-center sm:px-6 sm:pt-32">
          <Wordmark className="text-[clamp(3.75rem,15vw,10.5rem)] leading-none" />
          <p className="eyebrow mt-3 text-[11px] tracking-[0.22em] text-foreground/90 sm:text-xs">
            {copy.heroEyebrow}
          </p>

          {/* Store Buttons (configured via Admin Console -> General Settings; shows Coming soon when empty) */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {storeLinks.googlePlayUrl ? (
              <a
                href={storeLinks.googlePlayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 rounded-xl border border-border/80 bg-card/90 px-5 py-3 text-left text-foreground shadow-lg backdrop-blur-md transition hover:border-primary/60 hover:bg-card"
              >
                <Play className="size-5 fill-primary text-primary shrink-0" />
                <div className="leading-tight">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {copy.storeButtons.googlePlaySub}
                  </span>
                  <span className="block font-display text-sm font-extrabold">
                    {copy.storeButtons.googlePlayTitle}
                  </span>
                </div>
              </a>
            ) : (
              <div
                aria-disabled="true"
                className="inline-flex items-center gap-3 rounded-xl border border-border/70 bg-card/80 px-5 py-3 text-left text-foreground/85 shadow-md backdrop-blur-md"
              >
                <Play className="size-5 text-muted-foreground shrink-0" />
                <div className="leading-tight">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {copy.storeButtons.googlePlaySub} {copy.storeButtons.googlePlayTitle}
                  </span>
                  <span className="block font-display text-xs font-bold uppercase tracking-wider text-primary">
                    {copy.storeButtons.comingSoon}
                  </span>
                </div>
              </div>
            )}

            {storeLinks.appStoreUrl ? (
              <a
                href={storeLinks.appStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 rounded-xl border border-border/80 bg-card/90 px-5 py-3 text-left text-foreground shadow-lg backdrop-blur-md transition hover:border-primary/60 hover:bg-card"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-5 fill-current text-foreground shrink-0"
                  aria-hidden="true"
                >
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.68-.82 1.14-1.97 1.01-3.11-.98.04-2.17.65-2.87 1.47-.62.72-1.17 1.89-1.02 3.01 1.1.08 2.2-.55 2.88-1.37z" />
                </svg>
                <div className="leading-tight">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {copy.storeButtons.appStoreSub}
                  </span>
                  <span className="block font-display text-sm font-extrabold">
                    {copy.storeButtons.appStoreTitle}
                  </span>
                </div>
              </a>
            ) : (
              <div
                aria-disabled="true"
                className="inline-flex items-center gap-3 rounded-xl border border-border/70 bg-card/80 px-5 py-3 text-left text-foreground/85 shadow-md backdrop-blur-md"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-5 fill-current text-muted-foreground shrink-0"
                  aria-hidden="true"
                >
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.68-.82 1.14-1.97 1.01-3.11-.98.04-2.17.65-2.87 1.47-.62.72-1.17 1.89-1.02 3.01 1.1.08 2.2-.55 2.88-1.37z" />
                </svg>
                <div className="leading-tight">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {copy.storeButtons.appStoreSub} {copy.storeButtons.appStoreTitle}
                  </span>
                  <span className="block font-display text-xs font-bold uppercase tracking-wider text-primary">
                    {copy.storeButtons.comingSoon}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Story Progress Bar (01/03 -> 02/03 -> 03/03 auto-advancing every 4s with 0->100% fill & fade) */}
      <section className="bg-background py-10 sm:py-16">
        <style>{`
          @keyframes revvStoryProgressFill {
            from { width: 0%; }
            to { width: 100%; }
          }
        `}</style>
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="rounded-3xl border border-white/10 bg-[#151A24] p-6 sm:p-10 shadow-2xl">
            <div className="max-w-2xl">
              <div className="flex gap-2.5" role="tablist" aria-label="Story highlights">
                {copy.heroSlides.map((slide, idx) => {
                  const active = idx === slideIdx;
                  const completed = idx < slideIdx;
                  return (
                    <button
                      key={slide.step}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={slide.step}
                      onClick={() => handleSelectSlide(idx)}
                      className="group flex-1 py-2 text-left focus:outline-none"
                    >
                      <span className="relative block h-1.5 w-full overflow-hidden rounded-full bg-white/15 transition-colors group-hover:bg-primary/30">
                        {completed && <span className="absolute inset-0 rounded-full bg-primary" />}
                        {active && (
                          <span
                            key={`progress-${slideIdx}`}
                            className="absolute inset-y-0 left-0 rounded-full bg-primary"
                            style={{ animation: "revvStoryProgressFill 4000ms linear forwards" }}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                className={`transition-opacity duration-300 ${
                  slideVisible ? "opacity-100" : "opacity-0"
                }`}
              >
                <p className="eyebrow mt-4 text-primary">{activeSlide.step}</p>
                <h1 className="display-heading mt-3 text-[clamp(2rem,5.2vw,4rem)] text-white sm:mt-4">
                  {activeSlide.title}
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:mt-5 sm:text-lg">
                  {activeSlide.subtitle}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 sm:mt-8 sm:gap-4">
                <Link to="/login" className="btn-primary">
                  {copy.heroCtaPrimary}
                  <ArrowRight className="size-5" />
                </Link>
                <Link
                  to="/leaderboard"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-6 py-3 font-display text-sm font-bold uppercase tracking-wide text-white transition hover:bg-white/10"
                >
                  {copy.heroCtaSecondary}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars — editorial three-column card grid */}
      <section className="bg-background pb-14 sm:pb-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="grid gap-5 md:grid-cols-3">
            {copy.pillars.map((pillar) => (
              <div
                key={pillar.number}
                className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#151A24] p-7 sm:p-8 shadow-lg"
              >
                <div>
                  <span className="inline-flex items-center rounded-full bg-primary/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary">
                    {pillar.number}
                  </span>
                  <h3 className="display-heading mt-5 text-2xl font-bold uppercase text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-slate-200/90">
                    {pillar.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Mobile Cockpit Showcase */}
      <CockpitShowcaseSection />

      {/* Everything REVV Can Do — High-Contrast Feature Card (Motouring-inspired clean readability) */}
      <section className="bg-background py-14 sm:py-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="rounded-3xl bg-[#F5F5F0] p-7 text-[#111318] shadow-2xl sm:p-12">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-[#E11D48]">
                  {copy.capabilitiesEyebrow}
                </p>
                <h2 className="display-heading mt-3 text-[clamp(1.8rem,4vw,2.85rem)] font-black text-[#111318]">
                  {copy.capabilitiesTitle}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#475569] sm:text-lg">
                  {copy.capabilitiesSubtitle}
                </p>
              </div>
              <Link
                to="/login"
                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#E11D48] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#BE123C]"
              >
                {copy.heroCtaPrimary}
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {copy.capabilities.map((cap) => {
                const Icon = capabilityIcon(cap.key);
                return (
                  <div
                    key={cap.key}
                    className="flex flex-col rounded-2xl border border-black/8 bg-white p-6 shadow-xs transition hover:border-[#E11D48]/40 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-[#E11D48]/10 text-[#E11D48]">
                        <Icon className="size-5" />
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                        {cap.badge}
                      </span>
                    </div>
                    <h3 className="font-display mt-4 text-lg font-extrabold text-[#111318]">
                      {cap.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">{cap.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Feature showcase: Digital Garage */}
      <section className="bg-background pb-14 sm:pb-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 rounded-3xl border border-white/10 bg-[#151A24] p-7 shadow-2xl sm:p-12 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/35 bg-primary/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                <Wrench className="size-3.5" />
                {copy.garageTag}
              </div>
              <h2 className="display-heading mt-5 text-[clamp(1.9rem,4.2vw,3rem)] font-black uppercase text-white">
                {copy.garageTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-200">{copy.garageBody}</p>
              <div className="mt-7">
                <Link to="/login" className="btn-primary">
                  {copy.garageCta}
                  <ArrowRight className="size-5" />
                </Link>
              </div>
            </div>
            <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-white/10 bg-[#0F131B] shadow-xl">
              <img
                src={bikeDetail}
                alt="Motorcycle rider and digital garage care"
                className="size-full object-cover object-center"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feature showcase: Navigation HUD — Static Cached Route Preview */}
      <section className="bg-background pb-14 sm:pb-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 rounded-3xl border border-white/10 bg-[#151A24] p-7 shadow-2xl sm:p-12 lg:grid-cols-2">
            <div className="order-2 lg:order-1">
              <JakartaRouteLiveMap />
            </div>
            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/35 bg-primary/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                <Navigation className="size-3.5" />
                {copy.navTag}
              </div>
              <h2 className="display-heading mt-5 text-[clamp(1.9rem,4.2vw,3rem)] font-black uppercase text-white">
                {copy.navTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-200">{copy.navBody}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy & Trust Showcase */}
      <section className="bg-background pb-14 sm:pb-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#151A24] p-7 shadow-2xl sm:p-12">
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                background:
                  "radial-gradient(ellipse at 15% 20%, rgba(16, 185, 129, 0.28) 0%, transparent 60%)",
              }}
              aria-hidden="true"
            />
            <div className="relative">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl">
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                    <ShieldCheck className="size-3.5" />
                    {copy.securityEyebrow}
                  </div>
                  <h2 className="display-heading mt-5 text-[clamp(1.85rem,4vw,2.85rem)] font-black text-white">
                    {copy.securityTitle}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
                    {copy.securitySubtitle}
                  </p>
                </div>
                <Link to="/security" className="btn-primary w-fit shrink-0">
                  {copy.securityCta}
                  <ArrowRight className="size-5" />
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-2.5">
                {copy.securityBadges.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    <CheckCircle2 className="size-3.5 text-emerald-400" />
                    {badge}
                  </span>
                ))}
              </div>

              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {copy.securityPillars.map((pillar) => {
                  const Icon = securityPillarIcon(pillar.key);
                  return (
                    <div
                      key={pillar.key}
                      className="flex flex-col rounded-2xl border border-white/10 bg-[#1B2130] p-6 transition-colors hover:border-emerald-400/45"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                          <Icon className="size-4" />
                        </span>
                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                          {pillar.badge}
                        </span>
                      </div>
                      <h3 className="font-display mt-4 text-base font-extrabold text-white">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">{pillar.body}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* News teaser */}
      <section className="panel border-t border-panel-border">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <div className="panel-card flex flex-col gap-6 p-9 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="eyebrow-panel">{copy.newsEyebrow}</p>
              <h2 className="display-heading-panel mt-3 text-2xl sm:text-3xl">
                {copy.newsTitle}
              </h2>
              <p className="mt-2 text-lg text-panel-muted">
                {copy.newsBody}
              </p>
            </div>
            <Link
              to="/news"
              className="btn-ghost-panel w-fit shrink-0"
              aria-label={copy.newsCta}
            >
              {copy.newsCta}
              <ArrowRight className="size-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA — red band */}
      <section className="bg-primary">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-6 py-24 text-center">
          <h2 className="font-display text-[clamp(2.5rem,7vw,5rem)] font-black uppercase leading-none tracking-tight text-primary-foreground">
            {copy.ctaTitle}
          </h2>
          <p className="max-w-lg text-lg leading-relaxed text-primary-foreground/90">
            {copy.ctaBody}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-foreground px-9 py-4 font-display text-base font-bold uppercase tracking-wide text-background transition-opacity hover:opacity-90"
            >
              {copy.ctaSignIn}
              <ArrowRight className="size-5" />
            </Link>
            <Link
              to="/leaderboard"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary-foreground/50 px-8 py-4 font-display text-base font-bold uppercase tracking-wide text-primary-foreground transition-colors hover:bg-primary-foreground/10"
            >
              {copy.ctaLeaderboard}
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
