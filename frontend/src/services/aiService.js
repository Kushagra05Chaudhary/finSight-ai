/**
 * FinSight AI — AI advisor API service
 */

import api from "./api"

export const aiService = {
  getInsights: () => api.get("/ai/insights/"),
  getChats: () => api.get("/ai/chats/"),
  getChat: (id) => api.get(`/ai/chats/${id}/`),
  askQuestion: (question) => api.post("/ai/chat/", { question }),
  deleteChat: (id) => api.delete(`/ai/chats/${id}/`),
}
