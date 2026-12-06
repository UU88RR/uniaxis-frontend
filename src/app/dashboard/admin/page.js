import RouteGuard from "@/components/RouteGuard";

export default function AdminPage() {
  return (
    <RouteGuard allowedRoles={["admin"]}>
      <h1 className="text-2xl font-bold">صفحة الإدارة (للمشرفين فقط)</h1>
    </RouteGuard>
  );
}