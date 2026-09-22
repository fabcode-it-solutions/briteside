import { useAuth } from '@/contexts/AuthContext';
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Group, GroupData, Category, Member, Discussion } from '@/types/group';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';

const cleanParams = <T extends object>(params: T) =>
  Object.entries(params).reduce<Record<string, string>>((acc, [key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      acc[key] = String(value);
    }
    return acc;
  }, {});

export type GroupsTab = 'discover' | 'myGroups';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

const DEFAULT_LIMIT = 12;

const DEFAULT_META: PaginationMeta = {
  page: 1,
  limit: DEFAULT_LIMIT,
  total: 0,
  pages: 0,
};

interface UseGroupsListFilters {
  tab: GroupsTab;
  search?: string;
  categoryId?: string;
  userId?: string;
  isAuthenticated?: boolean;
  country?: string;
  state?: string;
  city?: string;
  priceRange?: string;
  isFree?: boolean;
  isPublic?: boolean;
}

export const useGroupsList = ({
  tab,
  search,
  categoryId,
  userId,
  isAuthenticated,
  country,
  state,
  city,
  priceRange,
  isFree,
  isPublic,
}: UseGroupsListFilters) => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [allGroups, setAllGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationMeta>(DEFAULT_META);

  const filterParams = useMemo(
    () =>
      cleanParams({
        search,
        categoryId: categoryId === 'all' ? '' : categoryId,
        ...(tab === 'discover' && isAuthenticated && userId ? { userId } : {}),
        country,
        state,
        city,
        priceRange,
        isFree: isFree !== undefined ? String(isFree) : undefined,
        isPublic: isPublic !== undefined ? String(isPublic) : undefined,
      }),
    [
      search,
      categoryId,
      tab,
      isAuthenticated,
      userId,
      country,
      state,
      city,
      priceRange,
      isFree,
      isPublic,
    ]
  );

  const fetchGroups = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);
        setError(null);

        if (tab === 'myGroups') {
          const res = await apiClient.get('/groups/my/groups', filterParams);
          const body = res?.data;
          const inner = body?.data ?? body;
          const full: Group[] = Array.isArray(inner) ? inner : (inner?.groups ?? []);
          const total = full.length;
          const pages = Math.ceil(total / DEFAULT_LIMIT);
          const slice = full.slice((page - 1) * DEFAULT_LIMIT, page * DEFAULT_LIMIT);
          setAllGroups(full);
          setGroups(slice);
          setPagination({ page, limit: DEFAULT_LIMIT, total, pages });
        } else {
          const queryParams = cleanParams({
            ...filterParams,
            page: String(page),
            limit: String(DEFAULT_LIMIT),
          });
          const res = await apiClient.get('/groups', queryParams);

          const body = res?.data;
          const inner = body?.data ?? body;
          const fetched: Group[] = inner?.groups ?? (Array.isArray(inner) ? inner : []);
          const pg = inner?.pagination;
          const total: number = pg?.total ?? fetched.length;
          const pages: number = pg?.pages ?? Math.ceil(total / DEFAULT_LIMIT);
          setAllGroups([]);
          setGroups(fetched);
          setPagination({ page, limit: DEFAULT_LIMIT, total, pages });
        }
      } catch (err) {
        console.error('❌ Failed to fetch groups:', err);
        setError('Failed to fetch groups');
        setGroups([]);
        setAllGroups([]);
        setPagination(DEFAULT_META);
      } finally {
        setLoading(false);
      }
    },
    [filterParams, tab]
  );

  const goToPage = useCallback(
    (page: number) => {
      if (tab === 'myGroups') {
        const slice = allGroups.slice((page - 1) * DEFAULT_LIMIT, page * DEFAULT_LIMIT);
        setGroups(slice);
        setPagination(prev => ({ ...prev, page }));
      } else {
        fetchGroups(page);
      }
    },
    [tab, allGroups, fetchGroups]
  );

  useEffect(() => {
    fetchGroups(1);
  }, [fetchGroups]);

  return {
    groups,
    loading,
    error,
    pagination,
    goToPage,
    refetch: () => fetchGroups(pagination.page),
  };
};

export const useGroup = (groupId: string) => {
  const [group, setGroup] = useState<GroupData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroup = useCallback(async () => {
    if (!groupId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient.get(`/groups/slug/${groupId}`);
      setGroup(res.data.group);
    } catch {
      setError('Failed to fetch group');
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    fetchGroup();
  }, [fetchGroup]);

  return { group, loading, error, refetch: fetchGroup };
};

export const useGroupCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/groups/categories');
      setCategories(res.data.categories ?? []);
    } catch {
      setError('Failed to fetch categories');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return { categories, loading, error, refetch: fetchCategories };
};

export const useGroupMembers = (groupId: string) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get(`/groups/groupMembers/${groupId}/members`);
      setMembers(res.data.members);
    } catch {
      setError('Failed to fetch members');
      setMembers([]);
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    if (groupId) fetchMembers();
  }, [fetchMembers, groupId]);

  return {
    members,
    loading,
    error,
    refetch: fetchMembers,
    join: () => apiClient.post(`/groups/join/${groupId}`),
    leave: () => apiClient.delete(`/groups/leave/${groupId}`),
  };
};

export const useGroupActions = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createGroup = useCallback(async (payload: Partial<GroupData>) => {
    try {
      setLoading(true);
      setError(null);
      await apiClient.post('/groups', payload);
    } catch {
      setError('Failed to create group');
      throw new Error('Failed to create group');
    } finally {
      setLoading(false);
    }
  }, []);

  const updateGroup = useCallback(async (groupId: string, payload: Partial<GroupData>) => {
    try {
      setLoading(true);
      setError(null);
      await apiClient.put(`/groups/${groupId}`, payload);
    } catch {
      setError('Failed to update group');
      throw new Error('Failed to update group');
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteGroup = useCallback(async (groupId: string) => {
    try {
      setLoading(true);
      setError(null);
      await apiClient.delete(`/groups/${groupId}`);
    } catch {
      setError('Failed to delete group');
      throw new Error('Failed to delete group');
    } finally {
      setLoading(false);
    }
  }, []);

  const publishGroup = useCallback(async (groupId: string) => {
    try {
      setLoading(true);
      setError(null);
      await apiClient.post(`/groups/${groupId}/publish`);
    } catch {
      setError('Failed to publish group');
      throw new Error('Failed to publish group');
    } finally {
      setLoading(false);
    }
  }, []);

  return { createGroup, updateGroup, deleteGroup, publishGroup, loading, error };
};

/* ===================================================================== */
/* Discussions                                                            */
/* ===================================================================== */

export const DISCUSSIONS_PER_PAGE = 10;

export interface DiscussionPagination {
  page: number;
  totalPages: number;
  total: number;
}

export function useGroupDiscussions(groupId: string | null) {
  const [allDiscussions, setAllDiscussions] = useState<Discussion[]>([]);
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [loading, setLoading] = useState(true);
  const [likingId, setLikingId] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [pagination, setPagination] = useState<DiscussionPagination>({
    page: 1,
    totalPages: 0,
    total: 0,
  });

  const toast = useToast();
  const { isAuthenticated } = useAuth();

  const buildPage = (full: Discussion[], page: number) => {
    const totalPages = Math.ceil(full.length / DISCUSSIONS_PER_PAGE);
    const safePage = Math.min(Math.max(1, page), Math.max(1, totalPages));
    const slice = full.slice(
      (safePage - 1) * DISCUSSIONS_PER_PAGE,
      safePage * DISCUSSIONS_PER_PAGE
    );
    return { slice, totalPages, safePage };
  };

  const applyPage = useCallback((full: Discussion[], page: number) => {
    const { slice, totalPages, safePage } = buildPage(full, page);
    setDiscussions(slice);
    setPagination({ page: safePage, totalPages, total: full.length });
  }, []);

  const fetchDiscussions = useCallback(async () => {
    if (!groupId) return;

    if (!isAuthenticated) {
      setAllDiscussions([]);
      setDiscussions([]);
      setPagination({ page: 1, totalPages: 0, total: 0 });
      setCurrentUserId(null);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const res = await apiClient.get('/groups/getGroupDiscussions', { groupId });

      if (res?.data?.success === false) {
        toast.error(res?.data?.message ?? 'Failed to load discussions.');
        setAllDiscussions([]);
        setDiscussions([]);
        setPagination({ page: 1, totalPages: 0, total: 0 });
        return;
      }

      const full: Discussion[] = res?.data?.discussions?.data ?? [];
      setAllDiscussions(full);
      setCurrentUserId(res?.data?.currentUserId ?? null);
      applyPage(full, 1);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to load discussions.');
      setAllDiscussions([]);
      setDiscussions([]);
      setPagination({ page: 1, totalPages: 0, total: 0 });
    } finally {
      setLoading(false);
    }
  }, [groupId, isAuthenticated]);

  const goToPage = useCallback(
    (page: number) => {
      applyPage(allDiscussions, page);
    },
    [allDiscussions, applyPage]
  );

  const toggleLike = async (discussionId: string) => {
    if (likingId) return;
    setLikingId(discussionId);

    const prevAll = allDiscussions;
    const isCurrentlyLiked = allDiscussions.find(d => d.id === discussionId)?.isLiked ?? false;

    const updated = allDiscussions.map(d => {
      if (d.id !== discussionId) return d;
      const currentLikes = Number(d.likeCount) || 0;
      return {
        ...d,
        isLiked: !isCurrentlyLiked,
        likeCount: String(isCurrentlyLiked ? currentLikes - 1 : currentLikes + 1),
      };
    });

    setAllDiscussions(updated);
    applyPage(updated, pagination.page);

    try {
      await apiClient.post(`/groups/discussion/${discussionId}/likes`);
      toast.success(isCurrentlyLiked ? 'Like removed.' : 'Discussion liked!');
    } catch (err: any) {
      setAllDiscussions(prevAll);
      applyPage(prevAll, pagination.page);
      toast.error(err?.response?.data?.message ?? 'Failed to update like.');
    } finally {
      setLikingId(null);
    }
  };

  const createDiscussion = async (payload: {
    title: string;
    content: string;
    groupId: string;
    mediaUrls: string[];
    location?: {
      lat: number;
      lng: number;
      address: string;
    } | null;
  }) => {
    try {
      const res = await apiClient.post('/groups/discussion', payload);

      if (res?.data?.success === false) {
        const error: any = new Error(res.data.message);
        error.response = { data: res.data };
        throw error;
      }

      await fetchDiscussions();
      toast.success('Discussion posted!');
    } catch (err: any) {
      if (!err?.response?.data?.allowJoin) {
        toast.error(
          err?.response?.data?.message ??
            err?.message ??
            'Failed to post discussion. Please try again.'
        );
      }
      throw err;
    }
  };

  const updateDiscussion = async (
    discussionId: string,
    data: { title: string; content: string }
  ) => {
    try {
      const res = await apiClient.put(`/groups/discussion/${discussionId}`, {
        title: data.title,
        content: data.content,
      });

      if (res?.data?.success === false) {
        toast.error(res?.data?.message ?? 'Failed to update discussion.');
        return;
      }

      // Patch in-place so the UI updates immediately without a full refetch
      const updated = allDiscussions.map(d =>
        d.id === discussionId
          ? { ...d, title: data.title, content: data.content, description: data.content }
          : d
      );
      setAllDiscussions(updated);
      applyPage(updated, pagination.page);
      toast.success('Discussion updated.');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to update discussion.');
      throw err;
    }
  };

  const deleteDiscussion = async (discussionId: string) => {
    try {
      const res = await apiClient.delete(`/groups/discussion/${discussionId}`);

      if (res?.data?.success === false) {
        toast.error(res?.data?.message ?? 'Failed to delete discussion.');
        return;
      }

      const updated = allDiscussions.filter(d => d.id !== discussionId);
      setAllDiscussions(updated);
      const newTotalPages = Math.ceil(updated.length / DISCUSSIONS_PER_PAGE);
      const targetPage =
        pagination.page > newTotalPages ? Math.max(1, newTotalPages) : pagination.page;
      applyPage(updated, targetPage);
      toast.success('Discussion deleted.');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to delete discussion.');
      throw err;
    }
  };

  const updateReplyCount = useCallback(
    (discussionId: string, delta: number) => {
      setAllDiscussions(prev => {
        const updated = prev.map(d =>
          d.id === discussionId
            ? {
                ...d,
                replyCount: String(Math.max(0, (Number(d.replyCount) || 0) + delta)),
              }
            : d
        );
        applyPage(updated, pagination.page);
        return updated;
      });
    },
    [pagination.page, applyPage]
  );

  useEffect(() => {
    fetchDiscussions();
  }, [fetchDiscussions]);

  return {
    discussions,
    loading,
    likingId,
    currentUserId,
    pagination,
    goToPage,
    refetch: fetchDiscussions,
    toggleLike,
    deleteDiscussion,
    createDiscussion,
    updateReplyCount,
    updateDiscussion,
  };
}

interface Tag {
  id: string;
  name: string;
}

export function useGroupTags(groupId: string) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTags = async () => {
    if (!groupId) return;
    setLoading(true);
    try {
      const res = await apiClient.get(`/groups/groups-tags/${groupId}/tags`);
      setTags(res?.data?.data?.tags ?? []);
    } catch (err) {
      console.warn('Failed to fetch group tags', err);
      setTags([]);
    } finally {
      setLoading(false);
    }
  };

  const addTags = async (newTags: string[]) => {
    if (!groupId || !newTags.length) return;
    await apiClient.post(`/groups/groups-tags/${groupId}/tags`, { tags: newTags });
    await fetchTags();
  };

  const removeTag = async (tagId: string) => {
    if (!groupId) return;
    await apiClient.delete(`/groups/groups-tags/${groupId}/tags/${tagId}`);
    setTags(prev => prev.filter(t => t.id !== tagId));
  };

  useEffect(() => {
    fetchTags();
  }, [groupId]);

  return { tags, loading, addTags, removeTag, fetchTags };
}

export const useGroupBySlug = (slug: string) => {
  const [group, setGroup] = useState<GroupData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  const fetchGroup = useCallback(
    async (force = false) => {
      if (!slug) return;
      try {
        setLoading(true);
        setError(null);

        try {
          let res;
          if (!isAuthenticated) {
            res = await apiClient.get(`/groups/getGroupsInfo/${slug}`);
          } else {
            res = await apiClient.get(`/groups/slug/${slug}`);
          }
          const data = res?.data?.data?.group ?? res?.data?.group;
          if (data) {
            const normalized = {
              ...data,
              currentUserMembership: data.currentUserMembership ?? data.userMembership ?? null,
              userMembership: data.userMembership ?? data.currentUserMembership ?? null,
            };
            setGroup(normalized);
            return;
          }
        } catch (authErr: any) {
          const status = authErr?.response?.status;
          if (status !== 401 && status !== 403) {
            throw authErr;
          }
        }

        // Guest fallback
        const params = cleanParams({ slug, isPublic: 'true', limit: '1' });
        const fallbackRes = await apiClient.get('/groups', params);
        const body = fallbackRes?.data?.data ?? fallbackRes?.data;
        const fallbackGroup = body?.groups?.[0] ?? null;

        if (fallbackGroup) {
          setGroup({
            ...fallbackGroup,
            currentUserMembership: fallbackGroup.userMembership ?? null,
            userMembership: fallbackGroup.userMembership ?? null,
          });
        } else {
          setGroup(null);
        }
      } catch (err: any) {
        setError(err?.response?.data?.message ?? err?.message ?? 'Failed to fetch group');
        setGroup(null);
      } finally {
        setLoading(false);
      }
    },
    [slug, isAuthenticated]
  );

  useEffect(() => {
    fetchGroup();
  }, [fetchGroup]);

  return {
    group,
    groupId: group?.id,
    loading,
    error,
    refetch: () => fetchGroup(true),
  };
};

export const useGroupSlug = (groupSlug: string) => {
  const [group, setGroup] = useState<GroupData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroup = useCallback(async () => {
    if (!groupSlug) return;
    try {
      setLoading(true);
      setError(null);
      const data = await apiClient.get(`/groups/slug/${groupSlug}`);
      setGroup(data.data.group);
    } catch (err: unknown) {
      console.error('Group fetch error:', err);
      const errorMessage =
        (err as { response?: { data?: { message?: string } }; message?: string })?.response?.data
          ?.message ||
        (err as Error)?.message ||
        'Group not found';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [groupSlug]);

  useEffect(() => {
    fetchGroup();
  }, [fetchGroup]);

  return {
    group,
    groupId: group?.id,
    loading,
    error,
    refetch: fetchGroup,
  };
};
