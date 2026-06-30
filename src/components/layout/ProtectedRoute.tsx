import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { canAccessPath } from '@/lib/permissions';

export function ProtectedRoute() {
  const { user, loading, error, signOut } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 px-5">
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[#F45A0A]" />
          <p className="mt-4 text-sm font-semibold text-slate-600">Đang tải phiên đăng nhập...</p>
        </div>
      </div>
    );
  }
  if (error && !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 px-5">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h1 className="text-lg font-extrabold text-slate-900">Không tải được phiên đăng nhập</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">{error}</p>
          <div className="mt-5 flex justify-center gap-2">
            <button type="button" onClick={() => window.location.reload()} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50">
              Tải lại
            </button>
            <button type="button" onClick={() => void signOut()} className="rounded-lg bg-[#F45A0A] px-4 py-2 text-sm font-bold text-white hover:opacity-90">
              Đăng xuất
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  const fallback = user.role === 'design' ? '/cms/pages' : '/dashboard';
  if (!canAccessPath(user, location.pathname)) return <Navigate to={fallback} replace />;
  return <Outlet />;
}
