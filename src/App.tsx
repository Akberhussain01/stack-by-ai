import { Suspense, lazy } from 'react'
import { createBrowserRouter, RouterProvider, type RouteObject } from 'react-router-dom'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { ToastProvider } from '@/contexts/ToastContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { DataProvider } from '@/contexts/DataContext'
import { UserDataProvider } from '@/contexts/UserDataContext'
import { SiteLayout } from '@/components/layout/SiteLayout'
import { AdminShell } from '@/components/layout/AdminShell'
import { RequireAdmin, RequireAuth } from '@/components/layout/guards'
import { Home } from '@/pages/Home'
import { Explore } from '@/pages/Explore'
import { SearchResults } from '@/pages/SearchResults'
import { Categories } from '@/pages/Categories'
import { CategoryDetail } from '@/pages/CategoryDetail'
import { ToolDetail } from '@/pages/ToolDetail'
import { Assistant } from '@/pages/Assistant'
import { FindMyAI } from '@/pages/FindMyAI'
import { Compare } from '@/pages/Compare'
import { Trending } from '@/pages/Trending'
import { Collections } from '@/pages/Collections'
import { CollectionDetail } from '@/pages/CollectionDetail'
import { Premium } from '@/pages/Premium'
import { Pricing } from '@/pages/Pricing'
import { Redirect } from '@/pages/Redirect'
import { About } from '@/pages/About'
import { Contact } from '@/pages/Contact'
import { Privacy, Terms, AffiliateDisclosure } from '@/pages/Legal'
import { MyStack } from '@/pages/MyStack'
import { Account } from '@/pages/Account'
import { Login } from '@/pages/Login'
import { Signup } from '@/pages/Signup'
import { Forbidden } from '@/pages/Forbidden'
import { NotFound } from '@/pages/NotFound'

const AdminDashboard = lazy(() =>
  import('@/pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })),
)
const AdminTools = lazy(() =>
  import('@/pages/admin/AdminTools').then((m) => ({ default: m.AdminTools })),
)
const AdminCategories = lazy(() =>
  import('@/pages/admin/AdminCategories').then((m) => ({ default: m.AdminCategories })),
)
const AdminCollections = lazy(() =>
  import('@/pages/admin/AdminCollections').then((m) => ({ default: m.AdminCollections })),
)
const AdminUsers = lazy(() =>
  import('@/pages/admin/AdminUsers').then((m) => ({ default: m.AdminUsers })),
)
const AdminSubscriptions = lazy(() =>
  import('@/pages/admin/AdminSubscriptions').then((m) => ({ default: m.AdminSubscriptions })),
)
const AdminReviews = lazy(() =>
  import('@/pages/admin/AdminReviews').then((m) => ({ default: m.AdminReviews })),
)
const AdminAnalytics = lazy(() =>
  import('@/pages/admin/AdminAnalytics').then((m) => ({ default: m.AdminAnalytics })),
)
const AdminSettings = lazy(() =>
  import('@/pages/admin/AdminSettings').then((m) => ({ default: m.AdminSettings })),
)

const routes: RouteObject[] = [
  {
    element: <SiteLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'explore', element: <Explore /> },
      { path: 'search', element: <SearchResults /> },
      { path: 'categories', element: <Categories /> },
      { path: 'category/:slug', element: <CategoryDetail /> },
      { path: 'ai/:slug', element: <ToolDetail /> },
      { path: 'assistant', element: <Assistant /> },
      { path: 'find-my-ai', element: <FindMyAI /> },
      { path: 'compare', element: <Compare /> },
      { path: 'trending', element: <Trending /> },
      { path: 'collections', element: <Collections /> },
      { path: 'collections/:slug', element: <CollectionDetail /> },
      { path: 'premium', element: <Premium /> },
      { path: 'pricing', element: <Pricing /> },
      { path: 'go/:slug', element: <Redirect /> },
      { path: 'about', element: <About /> },
      { path: 'contact', element: <Contact /> },
      { path: 'privacy', element: <Privacy /> },
      { path: 'terms', element: <Terms /> },
      { path: 'affiliate-disclosure', element: <AffiliateDisclosure /> },
      { path: 'forbidden', element: <Forbidden /> },
      {
        element: <RequireAuth />,
        children: [
          { path: 'my-stack', element: <MyStack /> },
          { path: 'account', element: <Account /> },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
  { path: '/login', element: <Login /> },
  { path: '/signup', element: <Signup /> },
  {
    element: <RequireAdmin />,
    children: [
      {
        element: <AdminShell />,
        children: [
          { path: 'admin', element: <AdminDashboard /> },
          { path: 'admin/tools', element: <AdminTools /> },
          { path: 'admin/categories', element: <AdminCategories /> },
          { path: 'admin/collections', element: <AdminCollections /> },
          { path: 'admin/users', element: <AdminUsers /> },
          { path: 'admin/subscriptions', element: <AdminSubscriptions /> },
          { path: 'admin/reviews', element: <AdminReviews /> },
          { path: 'admin/analytics', element: <AdminAnalytics /> },
          { path: 'admin/settings', element: <AdminSettings /> },
        ],
      },
    ],
  },
]

const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL.replace(/\/$/, ''),
})

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <DataProvider>
            <UserDataProvider>
              <Suspense
                fallback={
                  <div
                    role="status"
                    className="flex min-h-screen flex-col items-center justify-center gap-3 bg-bg"
                  >
                    <span className="skeleton h-10 w-10 rounded-full" />
                    <span className="text-[11px] tracking-wide text-faint">Loading…</span>
                  </div>
                }
              >
                <RouterProvider router={router} />
              </Suspense>
            </UserDataProvider>
          </DataProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
