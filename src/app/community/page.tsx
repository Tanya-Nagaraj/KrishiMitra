'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  ImageIcon,
  Loader2,
  MapPin,
  MessageSquare,
  Plus,
  Send,
  ThumbsUp,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { NavigationShell } from '@/components/NavigationShell';
import { useApp } from '@/components/AppContext';
import { INITIAL_COMMUNITY_POSTS } from '@/lib/data/community';
import { compressImageFile } from '@/lib/image-utils';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/lib/storage';
import type {
  CommunityFilterCategory,
  CommunityPost,
  CommunityPostCategory,
} from '@/lib/types';

const FILTER_CATEGORIES: CommunityFilterCategory[] = [
  'All',
  'Disease Help',
  'Schemes',
  'Market Tips',
];

const POST_CATEGORIES: CommunityPostCategory[] = [
  'Disease Help',
  'Schemes',
  'Market Tips',
];

function PostImage({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/70 p-6 text-center text-xs text-amber-900">
        <ImageIcon className="mx-auto h-7 w-7 text-amber-600 mb-2" />
        <p className="font-bold">Sample image placeholder</p>
        <p className="mt-1 text-amber-800">
          Place <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">fruit-disease-sample.jpg</code> in{' '}
          <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">public/images/</code> to display this photo.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-100 overflow-hidden">
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        className="max-h-80 w-full object-cover"
      />
    </div>
  );
}

export default function CommunityPage() {
  const router = useRouter();
  const { communityDraft, setCommunityDraft, currentWeather, tr } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_COMMUNITY_POSTS);
  const [hydrated, setHydrated] = useState(false);
  const [activeCategory, setActiveCategory] =
    useState<CommunityFilterCategory>('All');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create Post form state
  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] =
    useState<CommunityPostCategory>('Disease Help');
  const [text, setText] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(
    undefined
  );
  const [compressing, setCompressing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Comments UI state
  const [expandedPostIds, setExpandedPostIds] = useState<Record<string, boolean>>({
    sample_fruit_disease_1: true,
  });
  const [replyAuthor, setReplyAuthor] = useState<Record<string, string>>({});
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  useEffect(() => {
    const saved = readStorage<CommunityPost[] | null>(
      STORAGE_KEYS.communityPosts,
      null
    );
    if (Array.isArray(saved) && saved.length > 0) {
      const seedById = new Map(INITIAL_COMMUNITY_POSTS.map((p) => [p.id, p]));
      let changed = false;
      const migrated = saved.map((post) => {
        const seed = seedById.get(post.id);
        if (seed && seed.imageUrl && post.imageUrl !== seed.imageUrl) {
          changed = true;
          return {
            ...post,
            imageUrl: seed.imageUrl,
            imageAlt: post.imageAlt || seed.imageAlt,
          };
        }
        return post;
      });
      setPosts(migrated);
      if (changed) {
        writeStorage(STORAGE_KEYS.communityPosts, migrated);
      }
    } else {
      setPosts(INITIAL_COMMUNITY_POSTS);
      writeStorage(STORAGE_KEYS.communityPosts, INITIAL_COMMUNITY_POSTS);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!communityDraft) return;
    if (communityDraft.category) setCategory(communityDraft.category);
    if (communityDraft.text) setText(communityDraft.text);
    if (communityDraft.imageDataUrl) setPhotoDataUrl(communityDraft.imageDataUrl);
    setLocation((prev) => prev || currentWeather.name);
    setShowCreateForm(true);
    setCommunityDraft(null);
  }, [communityDraft, currentWeather.name, setCommunityDraft]);

  function persistPosts(next: CommunityPost[]) {
    setPosts(next);
    writeStorage(STORAGE_KEYS.communityPosts, next);
  }

  const visiblePosts = useMemo(() => {
    if (activeCategory === 'All') return posts;
    return posts.filter((p) => p.category === activeCategory);
  }, [activeCategory, posts]);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setCompressing(true);
    try {
      const compressed = await compressImageFile(file, 600, 0.6);
      setPhotoDataUrl(compressed.dataUrl);
    } catch {
      setFormError('Could not process this photo. Please try another image.');
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  }

  function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    const cleanAuthor = author.trim();
    const cleanLocation = location.trim() || currentWeather.name;
    const cleanText = text.trim();

    if (!cleanAuthor || !cleanText) {
      setFormError('Please enter your name and your question or caption.');
      return;
    }

    const newPost: CommunityPost = {
      id: `post_${Date.now()}`,
      author: cleanAuthor,
      location: cleanLocation,
      category,
      text: cleanText,
      imageDataUrl: photoDataUrl,
      imageAlt: `${category} post by ${cleanAuthor}`,
      likes: 0,
      likedByMe: false,
      isSample: false,
      createdAt: new Date().toISOString(),
      comments: [],
    };

    persistPosts([newPost, ...posts]);
    setExpandedPostIds((prev) => ({ ...prev, [newPost.id]: true }));
    setAuthor('');
    setLocation('');
    setText('');
    setPhotoDataUrl(undefined);
    setFormError(null);
    setShowCreateForm(false);
    setActiveCategory('All');
  }

  function handleToggleLike(postId: string) {
    const next = posts.map((post) => {
      if (post.id !== postId) return post;
      const alreadyLiked = Boolean(post.likedByMe);
      return {
        ...post,
        likedByMe: !alreadyLiked,
        likes: Math.max(0, post.likes + (alreadyLiked ? -1 : 1)),
      };
    });
    persistPosts(next);
  }

  function handleAddComment(e: React.FormEvent, postId: string) {
    e.preventDefault();
    const name = (replyAuthor[postId] ?? '').trim() || 'Farmer';
    const content = (replyText[postId] ?? '').trim();
    if (!content) return;

    const next = posts.map((post) => {
      if (post.id !== postId) return post;
      return {
        ...post,
        comments: [
          ...post.comments,
          {
            id: `c_${Date.now()}`,
            author: name,
            text: content,
            createdAt: new Date().toISOString(),
          },
        ],
      };
    });
    persistPosts(next);
    setReplyText((prev) => ({ ...prev, [postId]: '' }));
    setExpandedPostIds((prev) => ({ ...prev, [postId]: true }));
  }

  function categoryBadgeClass(cat: CommunityPostCategory): string {
    switch (cat) {
      case 'Disease Help':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Schemes':
        return 'bg-sky-50 text-sky-800 border-sky-200';
      case 'Market Tips':
        return 'bg-emerald-50 text-[#1B5E20] border-emerald-200';
    }
  }

  return (
    <NavigationShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B5E20] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{tr('back_to_home')}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E20] px-4 py-2 text-xs font-bold text-white hover:bg-[#144A18] transition"
          >
            {showCreateForm ? (
              <>
                <X className="h-4 w-4" />
                <span>{tr('close_btn')}</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>{tr('community_create_post')}</span>
              </>
            )}
          </button>
        </div>

        <section className="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#1B5E20]">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {tr('community_title')}
              </h1>
              <p className="text-sm text-gray-600">{tr('community_subtitle')}</p>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {FILTER_CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
                    active
                      ? 'bg-[#1B5E20] border-[#1B5E20] text-white'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-emerald-300'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* Create Post Form */}
        {showCreateForm && (
          <form
            onSubmit={handleCreatePost}
            className="rounded-2xl border border-emerald-300 bg-white p-4 sm:p-5 shadow-xs space-y-3"
          >
            <h2 className="text-base font-bold text-gray-900">
              {tr('community_create_post')}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Author Name
                </label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g., Ramesh Gowda"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Village / District
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={currentWeather.name}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as CommunityPostCategory)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
                >
                  {POST_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Question / Caption
              </label>
              <textarea
                rows={3}
                required
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ask fellow farmers about crop diseases, schemes, or mandi tips..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-[#1B5E20] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />

              {photoDataUrl ? (
                <div className="relative rounded-xl border border-emerald-200 overflow-hidden bg-gray-50 max-w-sm">
                  <img
                    src={photoDataUrl}
                    alt="Post attachment preview"
                    className="max-h-48 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl(undefined)}
                    aria-label="Remove photo"
                    className="absolute top-2 right-2 rounded-full bg-gray-900/75 p-1 text-white hover:bg-gray-900"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={compressing}
                  className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-gray-50 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100 transition"
                >
                  {compressing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>Optional Photo Upload</span>
                </button>
              )}
            </div>

            {formError && (
              <p className="text-xs font-semibold text-red-700">{formError}</p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50"
              >
                {tr('close_btn')}
              </button>
              <button
                type="submit"
                disabled={compressing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E20] px-4 py-2 text-xs font-bold text-white hover:bg-[#144A18] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Post to Community</span>
              </button>
            </div>
          </form>
        )}

        {/* Feed List */}
        {!hydrated ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            Loading community threads...
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            {tr('no_items_found')}
          </div>
        ) : (
          <div className="space-y-4">
            {visiblePosts.map((post) => {
              const isExpanded = Boolean(expandedPostIds[post.id]);
              const displayImgSrc = post.imageDataUrl || post.imageUrl;

              return (
                <article
                  key={post.id}
                  className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-xs space-y-3"
                >
                  {/* Post Header */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-gray-900">
                        {post.author}{' '}
                        <span className="font-medium text-gray-500">
                          • {post.location}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 flex-wrap">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${categoryBadgeClass(
                            post.category
                          )}`}
                        >
                          {post.category}
                        </span>
                        {post.isSample && (
                          <span className="inline-block rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                            {tr('community_sample_badge')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                      <MapPin className="h-3 w-3" />
                      <span>{post.location}</span>
                    </div>
                  </div>

                  {/* Post Content */}
                  <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                    {post.text}
                  </p>

                  {displayImgSrc && (
                    <PostImage
                      src={displayImgSrc}
                      alt={post.imageAlt || `Photo by ${post.author}`}
                    />
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => handleToggleLike(post.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                        post.likedByMe
                          ? 'border-[#1B5E20] bg-[#E8F5E9] text-[#1B5E20]'
                          : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-emerald-300'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>{post.likes}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedPostIds((prev) => ({
                          ...prev,
                          [post.id]: !isExpanded,
                        }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-bold text-gray-700 hover:border-emerald-300 transition"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>
                        {post.comments.length}{' '}
                        {post.comments.length === 1 ? 'Reply' : 'Replies'}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Comments Section */}
                  {isExpanded && (
                    <div className="pt-2 space-y-2.5 border-t border-gray-100">
                      {post.comments.map((comment) => (
                        <div
                          key={comment.id}
                          className="rounded-xl border border-gray-100 bg-gray-50 p-3 text-sm"
                        >
                          <div className="text-xs font-bold text-[#1B5E20]">
                            {comment.author}
                          </div>
                          <p className="mt-1 text-gray-800 leading-relaxed">
                            {comment.text}
                          </p>
                        </div>
                      ))}

                      <form
                        onSubmit={(e) => handleAddComment(e, post.id)}
                        className="flex flex-col sm:flex-row gap-2 pt-1"
                      >
                        <input
                          type="text"
                          value={replyAuthor[post.id] ?? ''}
                          onChange={(e) =>
                            setReplyAuthor((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          placeholder="Your name"
                          className="sm:w-40 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-900 focus:border-[#1B5E20] focus:outline-none"
                        />
                        <input
                          type="text"
                          required
                          value={replyText[post.id] ?? ''}
                          onChange={(e) =>
                            setReplyText((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          placeholder="Write a helpful reply..."
                          className="flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-900 focus:border-[#1B5E20] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#1B5E20] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#144A18] transition shrink-0"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Reply</span>
                        </button>
                      </form>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </NavigationShell>
  );
}
