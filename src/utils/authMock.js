// حالة مؤقتة قابلة للاستبدال لاحقاً عند الربط بالخادم
export const mockAuth = {
  isAuthenticated: true, // غيّرها إلى false لتجربة التحويل لصفحة الدخول
  role: "admin",         // الأدوار الممكنة: "admin" | "academic" | "student"
};