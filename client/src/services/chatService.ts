import api from "./api";

export interface ChatHistoryItem {
  role: "user" | "model";
  text: string;
}

interface ChatResponse {
  success: boolean;
  answer: string;
}

export const sendChatMessage = async (
  message: string,
  history: ChatHistoryItem[] = []
): Promise<string> => {
  const response = await api.post<ChatResponse>("/chat", {
    message,
    history,
  });

  return response.data.answer;
};