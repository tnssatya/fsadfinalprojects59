import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8081",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const register = (data) => api.post("/api/auth/register", data);
export const login = (data) => api.post("/api/auth/login", data);

export const getUsers = (params) => api.get("/api/users", { params });

export const createProject = (data) => api.post("/api/projects", data);
export const getProjects = () => api.get("/api/projects");
export const getProjectById = (projectId) => api.get(`/api/projects/${projectId}`);
export const updateProject = (projectId, data) => api.put(`/api/projects/${projectId}`, data);
export const deleteProject = (projectId) => api.delete(`/api/projects/${projectId}`);

export const createGroup = (data) => api.post("/api/groups", data);
export const getGroupsByProject = (projectId) => api.get(`/api/groups/project/${projectId}`);
export const addGroupMember = (groupId, data) => api.post(`/api/groups/${groupId}/members`, data);
export const removeGroupMember = (groupId, userId) => api.delete(`/api/groups/${groupId}/members/${userId}`);
export const getGroupMembers = (groupId) => api.get(`/api/groups/${groupId}/members`);
export const getMyGroups = () => api.get("/api/groups/my");

export const createTask = (data) => api.post("/api/tasks", data);
export const getTasksByGroup = (groupId) => api.get(`/api/tasks/group/${groupId}`);
export const updateTaskStatus = (taskId, data) => api.put(`/api/tasks/${taskId}/status`, data);
export const updateTask = (taskId, data) => api.put(`/api/tasks/${taskId}`, data);
export const assignTask = (taskId, data) => api.put(`/api/tasks/${taskId}/assign`, data);

export const createMilestone = (data) => api.post("/api/milestones", data);
export const getMilestonesByProject = (projectId) => api.get(`/api/milestones/project/${projectId}`);
export const updateMilestone = (id, data) => api.put(`/api/milestones/${id}`, data);

export const createSubmission = (data) => api.post("/api/submissions", data);
export const getSubmissionsByGroup = (groupId) => api.get(`/api/submissions/group/${groupId}`);
export const reviewSubmission = (id, data) => api.put(`/api/submissions/${id}/review`, data);

export const addTaskComment = (taskId, data) => api.post(`/api/comments/task/${taskId}`, data);
export const getTaskComments = (taskId) => api.get(`/api/comments/task/${taskId}`);

export const addSubmissionComment = (submissionId, data) => api.post(`/api/comments/submission/${submissionId}`, data);
export const getSubmissionComments = (submissionId) => api.get(`/api/comments/submission/${submissionId}`);

export const getNotifications = () => api.get("/api/notifications");
export const markNotificationRead = (id) => api.put(`/api/notifications/${id}/read`);

export default api;
