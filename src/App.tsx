import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { FeedbackProvider, PageLoader } from '@/components/ui/Feedback';
import { Redirect } from '@/components/ui/Redirect';
import { SiteLayout } from '@/components/site/SiteLayout';
import Home from '@/pages/site/Home';

const Listings = lazy(() => import('@/pages/site/Listings'));
const PropertyDetail = lazy(() => import('@/pages/site/PropertyDetail'));
const info = (k: 'About' | 'Services' | 'Contact' | 'Sell' | 'Agents' | 'Privacy' | 'NotFound') => lazy(() => import('@/pages/site/InfoPages').then((m) => ({ default: m[k] })));
const About = info('About'), Services = info('Services'), Contact = info('Contact'), Sell = info('Sell'), Agents = info('Agents'), Privacy = info('Privacy'), NotFound = info('NotFound');

const AdminLogin = lazy(() => import('@/pages/admin/Login'));
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'));
const Overview = lazy(() => import('@/pages/admin/Overview'));
const AdminProperties = lazy(() => import('@/pages/admin/Properties'));
const PropertyForm = lazy(() => import('@/pages/admin/PropertyForm'));
const AdminInquiries = lazy(() => import('@/pages/admin/Inquiries'));
const AdminAgents = lazy(() => import('@/pages/admin/Agents'));
const adm = (k: 'Categories' | 'Locations' | 'ContentPage' | 'Company' | 'SettingsPage' | 'Profile') => lazy(() => import('@/pages/admin/Misc').then((m) => ({ default: m[k] })));
const Categories = adm('Categories'), Locations = adm('Locations'), ContentPage = adm('ContentPage'), Company = adm('Company'), SettingsPage = adm('SettingsPage'), Profile = adm('Profile');

export default function App() {
  return (
    <FeedbackProvider>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="properties" element={<Listings mode="all" />} />
          <Route path="buy" element={<Listings mode="buy" />} />
          <Route path="rent" element={<Listings mode="rent" />} />
          <Route path="featured" element={<Listings mode="featured" />} />
          <Route path="properties/:id" element={<PropertyDetail />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="contact" element={<Contact />} />
          <Route path="sell" element={<Sell />} />
          <Route path="agents" element={<Agents />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin/login" element={<Suspense fallback={<PageLoader />}><AdminLogin /></Suspense>} />
        <Route path="admin" element={<Suspense fallback={<PageLoader />}><AdminLayout /></Suspense>}>
          <Route index element={<Overview />} />
          <Route path="properties" element={<AdminProperties />} />
          <Route path="properties/new" element={<PropertyForm />} />
          <Route path="properties/:id/edit" element={<PropertyForm />} />
          <Route path="inquiries" element={<AdminInquiries />} />
          <Route path="agents" element={<AdminAgents />} />
          <Route path="categories" element={<Categories />} />
          <Route path="locations" element={<Locations />} />
          <Route path="content" element={<ContentPage />} />
          <Route path="company" element={<Company />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<Redirect to="/admin" />} />
        </Route>
      </Routes>
    </FeedbackProvider>
  );
}
