import { apiClient } from '@/lib/api-client';
import type {
  AdminUserParams,
  AdminEventParams,
  AdminGroupParams,
  AdminPostParams,
  AdminReportParams,
  AdminTalentParams,
  AdminReservationParams,
  AdminContactMessageParams,
  AdminAnalyticsParams,
  UpdateUserBody,
  SuspendUserBody,
  UnsuspendUserBody,
  AssignRoleBody,
  CancelEventBody,
  DeleteEventBody,
  UpdateEventBody,
  DeleteGroupBody,
  UpdateGroupBody,
  RemoveMemberBody,
  DeletePostBody,
  DeleteCommentBody,
  UpdateReportStatusBody,
  ResolveReportBody,
  BulkStatusBody,
  CreateCategoryBody,
  UpdateCategoryBody,
  VerifyTalentBody,
  UpdatePlatformFeeBody,
  UpdateReservationStatusBody,
  UpdateContactMessageStatusBody,
  CreateSubscriptionPlanBody,
  UpdateSubscriptionPlanBody,
  AddSubscriptionFeatureBody,
  GrantSubscriptionBody,
  RevokeSubscriptionBody,
} from '@/types/admin';

function toQueryString<T extends object>(params: T): Record<string, string> {
  const query: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      query[key] = String(value);
    }
  }
  return query;
}

export class AdminApi {
  // --- Dashboard ---

  static async getDashboard() {
    return apiClient.get('/admin/dashboard');
  }

  // --- User Management ---

  static async getUsers(params: AdminUserParams = {}) {
    return apiClient.get('/admin/users', toQueryString(params));
  }

  static async getUser(userId: string) {
    return apiClient.get(`/admin/users/${userId}`);
  }

  static async updateUser(userId: string, data: UpdateUserBody) {
    return apiClient.patch(`/admin/users/${userId}`, data);
  }

  static async deleteUser(userId: string) {
    return apiClient.delete(`/admin/users/${userId}`);
  }

  static async suspendUser(userId: string, data: SuspendUserBody) {
    return apiClient.patch(`/admin/users/${userId}/suspension`, data);
  }

  static async unsuspendUser(userId: string) {
    const data: UnsuspendUserBody = { isSuspended: false };
    return apiClient.patch(`/admin/users/${userId}/suspension`, data);
  }

  static async assignRole(userId: string, data: AssignRoleBody) {
    return apiClient.post(`/admin/users/${userId}/roles`, data);
  }

  static async removeRole(userId: string, roleName: string) {
    return apiClient.delete(`/admin/users/${userId}/roles/${roleName}`);
  }

  // --- Event Moderation ---

  static async getEvents(params: AdminEventParams = {}) {
    return apiClient.get('/admin/events', toQueryString(params));
  }

  static async getEvent(eventId: string) {
    return apiClient.get(`/admin/events/${eventId}`);
  }

  static async cancelEvent(eventId: string, data: CancelEventBody) {
    return apiClient.patch(`/admin/events/${eventId}/cancel`, data);
  }

  static async deleteEvent(eventId: string, data?: DeleteEventBody) {
    return apiClient.delete(`/admin/events/${eventId}`, data ?? {});
  }

  static async updateEvent(eventId: string, data: UpdateEventBody) {
    return apiClient.patch(`/admin/events/${eventId}`, data);
  }

  // --- Group Moderation ---

  static async getGroups(params: AdminGroupParams = {}) {
    return apiClient.get('/admin/groups', toQueryString(params));
  }

  static async getGroup(groupId: string) {
    return apiClient.get(`/admin/groups/${groupId}`);
  }

  static async deleteGroup(groupId: string, data?: DeleteGroupBody) {
    return apiClient.delete(`/admin/groups/${groupId}`, data ?? {});
  }

  static async updateGroup(groupId: string, data: UpdateGroupBody) {
    return apiClient.patch(`/admin/groups/${groupId}`, data);
  }

  static async removeGroupMember(groupId: string, userId: string, data?: RemoveMemberBody) {
    return apiClient.delete(`/admin/groups/${groupId}/members/${userId}`, data ?? {});
  }

  // --- Post Moderation ---

  static async getPosts(params: AdminPostParams = {}) {
    return apiClient.get('/admin/posts', toQueryString(params));
  }

  static async deletePost(postId: string, data?: DeletePostBody) {
    return apiClient.delete(`/admin/posts/${postId}`, data ?? {});
  }

  static async getPost(postId: string) {
    return apiClient.get(`/social/posts/${postId}`);
  }

  static async deleteComment(commentId: string, data?: DeleteCommentBody) {
    return apiClient.delete(`/admin/comments/${commentId}`, data ?? {});
  }

  // --- Reports ---

  static async getReports(params: AdminReportParams = {}) {
    return apiClient.get('/admin/reports', toQueryString(params));
  }

  static async getReportStatistics() {
    return apiClient.get('/admin/reports/statistics');
  }

  static async getReport(reportId: string) {
    return apiClient.get(`/admin/reports/${reportId}`);
  }

  static async updateReportStatus(reportId: string, data: UpdateReportStatusBody) {
    return apiClient.patch(`/admin/reports/${reportId}/status`, data);
  }

  static async resolveReport(reportId: string, data: ResolveReportBody) {
    return apiClient.post(`/admin/reports/${reportId}/resolve`, data);
  }

  static async bulkUpdateReportStatus(data: BulkStatusBody) {
    return apiClient.patch('/admin/reports/bulk-status', data);
  }

  // --- Categories ---

  static async createCategory(data: CreateCategoryBody) {
    return apiClient.post('/admin/categories', data);
  }

  static async updateCategory(categoryId: string, data: UpdateCategoryBody) {
    return apiClient.patch(`/admin/categories/${categoryId}`, data);
  }

  static async deleteCategory(categoryId: string) {
    return apiClient.delete(`/admin/categories/${categoryId}`);
  }

  // --- Talent Verification ---

  static async getTalent(params: AdminTalentParams = {}) {
    return apiClient.get('/admin/talent', toQueryString(params));
  }

  static async verifyTalent(talentProfileId: string, data: VerifyTalentBody) {
    return apiClient.patch(`/admin/talent/${talentProfileId}/verify`, data);
  }

  // --- Platform Fee ---

  static async getPlatformFee() {
    return apiClient.get('/admin/platform-fee/manage');
  }

  static async updatePlatformFee(data: UpdatePlatformFeeBody) {
    return apiClient.patch('/admin/platform-fee', data);
  }

  // --- Subscription Plans ---

  static async createSubscriptionPlan(data: CreateSubscriptionPlanBody) {
    return apiClient.post('/admin/subscriptions/plans', data);
  }

  static async getSubscriptionPlans() {
    return apiClient.get('/admin/subscriptions/plans');
  }

  static async getSubscriptionPlan(planId: string) {
    return apiClient.get(`/admin/subscriptions/plans/${planId}`);
  }

  static async updateSubscriptionPlan(planId: string, data: UpdateSubscriptionPlanBody) {
    return apiClient.patch(`/admin/subscriptions/plans/${planId}`, data);
  }

  static async deactivateSubscriptionPlan(planId: string) {
    return apiClient.patch(`/admin/subscriptions/plans/${planId}/deactivate`);
  }

  static async addSubscriptionFeature(planId: string, data: AddSubscriptionFeatureBody) {
    return apiClient.post(`/admin/subscriptions/plans/${planId}/features`, data);
  }

  static async removeSubscriptionFeature(planId: string, featureId: string) {
    return apiClient.delete(`/admin/subscriptions/plans/${planId}/features/${featureId}`);
  }

  // --- User Subscriptions ---

  static async getUserSubscriptions(
    params: {
      page?: number;
      limit?: number;
      status?: string;
      search?: string;
      sortBy?: string;
    } = {}
  ) {
    return apiClient.get('/admin/subscriptions', toQueryString(params));
  }

  static async getUserSubscription(subscriptionId: string) {
    return apiClient.get(`/admin/subscriptions/${subscriptionId}`);
  }

  static async grantSubscription(data: GrantSubscriptionBody) {
    return apiClient.post('/admin/subscriptions/grant', data);
  }

  static async revokeSubscription(subscriptionId: string, data: RevokeSubscriptionBody) {
    return apiClient.patch(`/admin/subscriptions/${subscriptionId}/revoke`, data);
  }

  static async getSubscriptionAnalytics() {
    return apiClient.get('/admin/subscriptions/analytics');
  }

  // --- Username Reservations ---

  static async getReservationStatistics() {
    return apiClient.get('/admin/reservations/statistics');
  }

  static async getReservations(params: AdminReservationParams = {}) {
    return apiClient.get('/admin/reservations', toQueryString(params));
  }

  static async getReservation(reservationId: string) {
    return apiClient.get(`/admin/reservations/${reservationId}`);
  }

  static async updateReservationStatus(reservationId: string, data: UpdateReservationStatusBody) {
    return apiClient.patch(`/admin/reservations/${reservationId}/status`, data);
  }

  // --- Contact Messages ---

  static async getContactMessages(params: AdminContactMessageParams = {}) {
    return apiClient.get('/admin/contact-messages', toQueryString(params));
  }

  static async getContactMessage(id: string) {
    return apiClient.get(`/admin/contact-messages/${id}`);
  }

  static async updateContactMessageStatus(id: string, data: UpdateContactMessageStatusBody) {
    return apiClient.patch(`/admin/contact-messages/${id}/status`, data);
  }

  // --- Event Analytics (Admin) ---

  static async getEventAnalyticsList(params: AdminAnalyticsParams = {}) {
    return apiClient.get('/admin/analytics/events', toQueryString(params));
  }

  static async getEventAnalytics(eventId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/analytics/events/${eventId}`, toQueryString(params));
  }

  static async getEventSalesAnalytics(eventId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/analytics/events/${eventId}/sales`, toQueryString(params));
  }

  static async getEventAudienceAnalytics(eventId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/analytics/events/${eventId}/audience`, toQueryString(params));
  }

  static async getEventTicketPerformance(eventId: string) {
    return apiClient.get(`/admin/analytics/events/${eventId}/tickets`);
  }

  static async getEventEngagement(eventId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/analytics/events/${eventId}/engagement`, toQueryString(params));
  }

  // --- Ticket Sales (Platform-wide) ---

  static async getTicketSales(params: AdminAnalyticsParams = {}) {
    return apiClient.get('/admin/analytics/ticket-sales', toQueryString(params));
  }

  // --- Group Analytics (Admin) ---

  static async getGroupAnalyticsOverview(groupId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/analytics/groups/${groupId}/overview`, toQueryString(params));
  }

  static async getGroupMemberStats(groupId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/analytics/groups/${groupId}/members`, toQueryString(params));
  }

  static async getGroupMemberTrends(groupId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(
      `/admin/analytics/groups/${groupId}/members/trends`,
      toQueryString(params)
    );
  }

  static async getGroupDiscussionStats(groupId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/analytics/groups/${groupId}/discussions`, toQueryString(params));
  }

  static async getGroupEngagementMetrics(groupId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/analytics/groups/${groupId}/engagement`, toQueryString(params));
  }

  static async getGroupTopContributors(groupId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/analytics/groups/${groupId}/contributors`, toQueryString(params));
  }

  static async getGroupCategoryBreakdown(groupId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/analytics/groups/${groupId}/categories`, toQueryString(params));
  }

  static async getGroupGrowthComparison(groupId: string, params: Record<string, string>) {
    return apiClient.get(`/admin/analytics/groups/${groupId}/growth`, params);
  }

  // --- Social Analytics (Admin) ---

  static async getSocialOverview(params: AdminAnalyticsParams = {}) {
    return apiClient.get('/admin/analytics/social/overview', toQueryString(params));
  }

  static async getSocialUserAnalytics(userId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/analytics/users/${userId}/social`, toQueryString(params));
  }

  // --- User Data (Tickets, Orders, Refunds) ---

  static async getUserTickets(userId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/users/${userId}/tickets`, toQueryString(params));
  }

  static async getUserOrders(userId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/users/${userId}/orders`, toQueryString(params));
  }

  static async getUserRefunds(userId: string, params: AdminAnalyticsParams = {}) {
    return apiClient.get(`/admin/users/${userId}/refunds`, toQueryString(params));
  }
}
