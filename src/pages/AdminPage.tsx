import {
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  FileText,
  Image as ImageIcon,
  Layers,
  Lock,
  MessageSquare,
  Quote,
  UserCheck,
  Users
} from "lucide-react";
import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  AdminLayout,
  DashboardPanel,
  LeadsPanel,
  MessagesPanel,
  ServicesPanel,
  ProjectsPanel,
  CaseStudiesPanel,
  ClientsPanel,
  TestimonialsPanel,
  BlogsPanel,
  FounderPanel,
  MediaPanel,
  AnalyticsPanel,
  AuditLogsPanel,
  SuperAdminPanel
} from "../features/admin";
import { useToast, ErrorBoundary } from "../shared/components";
import { ADMIN_ROUTES } from "../shared/constants";
import { useAuth } from "../shared/providers";
import { applySeo } from "../shared/utils";

const adminModules = [
  { key: "Dashboard", icon: BarChart3 },
  { key: "Lead Management", icon: Users },
  { key: "Contact Messages", icon: MessageSquare },
  { key: "Services CMS", icon: Briefcase },
  { key: "Portfolio", icon: Layers },
  { key: "Case Studies", icon: BookOpen },
  { key: "Clients", icon: Building2 },
  { key: "Testimonials", icon: Quote },
  { key: "Insights CMS", icon: FileText },
  { key: "Founder Profile", icon: UserCheck },
  { key: "Media Library", icon: ImageIcon },
  { key: "Analytics", icon: BarChart3 },
  { key: "Audit Logs", icon: Lock }
];

export default function AdminPage() {
  const { state, logout } = useAuth();
  const navigate = useNavigate();
  const [activeModule, setActiveModule] = useState("Dashboard");
  const toast = useToast();

  useEffect(() => {
    applySeo({
      title: "UPRISE Admin | CMS, CRM & SEO Dashboard",
      description: "UPRISE admin dashboard",
      path: ADMIN_ROUTES.base
    });
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  if (state.status === "unauthenticated") {
    return <Navigate to={ADMIN_ROUTES.login} replace />;
  }

  const handleLogout = () => {
    logout();
    navigate(ADMIN_ROUTES.login);
    toast("success", "Signed out successfully.");
  };

  const modules = [...adminModules];
  const isSuperAdmin = state.status === "authenticated" && state.user.role === "SUPER_ADMIN";
  if (isSuperAdmin) {
    modules.push({ key: "Super Admin Portal", icon: Lock });
  }

  return (
    <AdminLayout
      activeModule={activeModule}
      setActiveModule={setActiveModule}
      adminModules={modules}
      onLogout={handleLogout}
      email={state.status === "authenticated" ? state.user.email : undefined}
    >
      <ErrorBoundary>
        {activeModule === "Dashboard" && <DashboardPanel />}
        {activeModule === "Lead Management" && <LeadsPanel />}
        {activeModule === "Contact Messages" && <MessagesPanel />}
        {activeModule === "Services CMS" && <ServicesPanel />}
        {activeModule === "Portfolio" && <ProjectsPanel />}
        {activeModule === "Case Studies" && <CaseStudiesPanel />}
        {activeModule === "Clients" && <ClientsPanel />}
        {activeModule === "Testimonials" && <TestimonialsPanel />}
        {activeModule === "Insights CMS" && <BlogsPanel />}
        {activeModule === "Founder Profile" && <FounderPanel />}
        {activeModule === "Media Library" && <MediaPanel />}
        {activeModule === "Analytics" && <AnalyticsPanel />}
        {activeModule === "Audit Logs" && <AuditLogsPanel />}
        {activeModule === "Super Admin Portal" && isSuperAdmin && <SuperAdminPanel />}
      </ErrorBoundary>
    </AdminLayout>
  );
}
