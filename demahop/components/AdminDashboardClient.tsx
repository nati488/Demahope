'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Building,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { CustomSelect } from './CustomSelect';
import { auth, googleAuthProvider } from '../src/lib/firebase';
import { formatPropertyPrice } from '../src/lib/property-utils';

interface AdminOverviewData {
  admin: { uid: string; email: string; displayName: string | null; role: string };
  stats: {
    totalProperties: number;
    availableProperties: number;
    soldOrRentedProperties: number;
    totalInquiries: number;
    pendingViewings: number;
    totalViewings: number;
  };
  properties: Array<{
    id: number;
    slug: string;
    title: string;
    subtitle: string;
    listingType: string;
    propertyType: string;
    status: string;
    price: number;
    currency: string;
    location: string;
    bedrooms: number;
    bathrooms: number;
    areaSqm: number;
    heroImage: string;
  }>;
  categories: Array<{ id: number; slug: string; name: string }>;
  projects: Array<{
    id: number;
    slug: string;
    title: string;
    location: string;
    category: string;
    completionStatus: string;
    completionYear: string;
    totalUnits: number;
  }>;
  team: Array<{
    id: number;
    name: string;
    role: string;
    department: string;
    isPlaceholder: boolean;
  }>;
  articles: Array<{
    id: number;
    slug: string;
    title: string;
    category: string;
    publishedAt: string;
  }>;
  inquiries: Array<{
    id: number;
    referenceCode: string;
    fullName: string;
    email: string;
    phone: string;
    inquiryType: string;
    propertyTitle: string | null;
    preferredContact: string;
    message: string;
    status: string;
    internalNotes: string | null;
    createdAt: string;
  }>;
  viewings: Array<{
    id: number;
    referenceCode: string;
    propertyTitle: string;
    fullName: string;
    email: string;
    phone: string;
    preferredDate: string;
    preferredTime: string;
    viewingType: string;
    status: string;
    internalNotes: string | null;
  }>;
}

type AdminTab =
  | 'overview'
  | 'properties'
  | 'inquiries'
  | 'projects'
  | 'team'
  | 'articles';

const IMAGE_PRESETS = [
  {
    label: 'Cantilever Coastal Residence',
    value: '/images/hero_cantilever_residence_1795982612211.jpg',
  },
  {
    label: 'Courtyard Steel & Lime Villa',
    value: '/images/villa_courtyard_exterior_1795982612093.jpg',
  },
  {
    label: 'Double-Height Penthouse Interior',
    value: '/images/penthouse_living_interior_1795982612860.jpg',
  },
  {
    label: 'Limestone & Bronze Estate',
    value: '/images/pavilion_glass_estate_1795982612229.jpg',
  },
  {
    label: 'Terraced Boutique Development',
    value: '/images/architectural_development_aerial_1795982612727.jpg',
  },
];

export function AdminDashboardClient() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [inquiryFilter, setInquiryFilter] = useState('All');

  // New Property Form state
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [propTitle, setPropTitle] = useState('');
  const [propSubtitle, setPropSubtitle] = useState('');
  const [propListingType, setPropListingType] = useState<'sale' | 'rent'>('sale');
  const [propType, setPropType] = useState('Villa');
  const [propPrice, setPropPrice] = useState('4500000');
  const [propLocation, setPropLocation] = useState('');
  const [propCity, setPropCity] = useState('');
  const [propCountry, setPropCountry] = useState('');
  const [propBedrooms, setPropBedrooms] = useState('4');
  const [propBathrooms, setPropBathrooms] = useState('4');
  const [propArea, setPropArea] = useState('480');
  const [propSummary, setPropSummary] = useState('');
  const [propImage, setPropImage] = useState(IMAGE_PRESETS[0].value);

  // New Project Form state
  const [projTitle, setProjTitle] = useState('');
  const [projLocation, setProjLocation] = useState('');
  const [projCategory, setProjCategory] = useState('Boutique Development');
  const [projStatus, setProjStatus] = useState<
    'Completed' | 'In Development' | 'Upcoming'
  >('In Development');
  const [projYear, setProjYear] = useState('2027');
  const [projUnits, setProjUnits] = useState('12');
  const [projSummary, setProjSummary] = useState('');

  // New Team Form state
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState('');
  const [memberDept, setMemberDept] = useState('Advisory');
  const [memberBio, setMemberBio] = useState('');

  // New Article Form state
  const [artTitle, setArtTitle] = useState('');
  const [artCat, setArtCat] = useState('Architecture & Design');
  const [artExcerpt, setArtExcerpt] = useState('');
  const [artContent, setArtContent] = useState('');

  const fetchOverview = useCallback(async (token: string) => {
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAuthError(
          'Your Google account does not currently hold administrator access for DEMAHOP.'
        );
        setData(null);
        return;
      }
      if (!res.ok) {
        setAuthError('Unable to load administration overview from PostgreSQL.');
        return;
      }
      const json = (await res.json()) as AdminOverviewData;
      setData(json);
    } catch {
      setAuthError('Connection error while loading dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        const token = await currentUser.getIdToken();
        setIdToken(token);
        await fetchOverview(token);
      } else {
        setIdToken(null);
        setData(null);
      }
    });
    return () => unsub();
  }, [fetchOverview]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const token = await cred.user.getIdToken();
      setIdToken(token);
      await fetchOverview(token);
    } catch (err) {
      console.error('Google Sign-In error:', err);
      setAuthError('Sign-in was cancelled or blocked by the browser popup settings.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIdToken(null);
    setData(null);
  };

  const getToken = async () => {
    if (user) {
      return await user.getIdToken();
    }
    return idToken;
  };

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    if (!token) return;

    const res = await fetch('/api/properties', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: propTitle,
        subtitle: propSubtitle || 'Architectural Residence',
        categoryId: data?.categories[0]?.id ?? null,
        listingType: propListingType,
        propertyType: propType,
        status: 'Available',
        price: Number(propPrice),
        currency: 'USD',
        location: propLocation || `${propCity} · ${propCountry}`,
        neighborhood: propCity || 'Central',
        city: propCity || 'New York',
        country: propCountry || 'United States',
        bedrooms: Number(propBedrooms),
        bathrooms: Number(propBathrooms),
        areaSqm: Number(propArea),
        summary: propSummary,
        description: `${propSummary}\n\nManaged via DEMAHOP Administration.`,
        heroImage: propImage,
        featured: true,
      }),
    });

    if (res.ok) {
      setShowAddProperty(false);
      setPropTitle('');
      setPropSubtitle('');
      setPropSummary('');
      setActionMsg('Property added to PostgreSQL catalog.');
      await fetchOverview(token);
    } else {
      setActionMsg('Please fill all required property fields (summary min 10 chars).');
    }
  };

  const handleUpdatePropertyStatus = async (id: number, status: string) => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch(`/api/properties/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setActionMsg(`Property #${id} status updated to ${status}.`);
      await fetchOverview(token);
    }
  };

  const handleDeleteProperty = async (id: number, title: string) => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch(`/api/properties/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setActionMsg(`Removed "${title}" from catalog.`);
      await fetchOverview(token);
    }
  };

  const handleUpdateInquiry = async (
    id: number,
    status: string,
    internalNotes?: string
  ) => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch(`/api/inquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, internalNotes }),
    });
    if (res.ok) {
      setActionMsg(`Inquiry #${id} updated.`);
      await fetchOverview(token);
    }
  };

  const handleUpdateViewing = async (id: number, status: string) => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch(`/api/viewings/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setActionMsg(`Viewing #${id} updated to ${status}.`);
      await fetchOverview(token);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: projTitle,
        location: projLocation,
        category: projCategory,
        completionStatus: projStatus,
        completionYear: projYear,
        totalUnits: Number(projUnits),
        architect: 'DEMAHOP Advisory',
        summary: projSummary,
        description: projSummary,
      }),
    });
    if (res.ok) {
      setProjTitle('');
      setProjLocation('');
      setProjSummary('');
      setActionMsg('Development project created.');
      await fetchOverview(token);
    }
  };

  const handleDeleteProject = async (id: number) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/projects/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await fetchOverview(token);
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/team', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: memberName,
        role: memberRole,
        department: memberDept,
        bio: memberBio,
        isPlaceholder: false,
      }),
    });
    if (res.ok) {
      setMemberName('');
      setMemberRole('');
      setMemberBio('');
      setActionMsg('Team member added.');
      await fetchOverview(token);
    }
  };

  const handleDeleteMember = async (id: number) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/team/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await fetchOverview(token);
  };

  const handleAddArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/articles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: artTitle,
        category: artCat,
        excerpt: artExcerpt,
        content: artContent,
      }),
    });
    if (res.ok) {
      setArtTitle('');
      setArtExcerpt('');
      setArtContent('');
      setActionMsg('Journal article published.');
      await fetchOverview(token);
    }
  };

  const handleDeleteArticle = async (id: number) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/articles/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await fetchOverview(token);
  };

  if (!authReady) {
    return (
      <div className="pt-32 pb-24 min-h-screen bg-[#F7F6F3] flex items-center justify-center">
        <p className="text-sm text-[#585A5E]">Initializing authentication...</p>
      </div>
    );
  }

  if (!user || !data) {
    return (
      <div className="pt-32 pb-24 min-h-screen bg-[#F7F6F3] flex items-center justify-center px-5">
        <div className="max-w-md w-full bg-white border border-black/15 p-8 sm:p-10 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A84A24]">
              DEMAHOP Administration
            </p>
            <h1 className="font-display text-3xl text-[#141516]">
              Authorized Access
            </h1>
            <p className="text-sm text-[#585A5E] leading-relaxed">
              Sign in with your authorized Google account to manage properties,
              inquiries, viewing requests, projects, team profiles, and journal
              articles.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-900 px-4 py-3 text-xs"
            >
              {authError}
            </div>
          )}

          {loading ? (
            <div className="py-4 text-sm text-[#585A5E]">
              Verifying administrator permissions...
            </div>
          ) : user ? (
            <div className="space-y-3">
              <p className="text-xs text-[#585A5E]">
                Signed in as <span className="font-medium">{user.email}</span>
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full border border-black/20 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#141516] hover:bg-[#ECEAE4]"
              >
                Switch Account
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full bg-[#141516] hover:bg-[#A84A24] text-white py-3.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
            >
              Sign in with Google
            </button>
          )}

          <div className="pt-4 border-t border-black/10 text-xs text-[#76787D]">
            <Link href="/" className="hover:text-[#141516]">
              Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'properties',
      label: 'Properties',
      icon: <Building className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'inquiries',
      label: 'Inquiries & Viewings',
      icon: <MessageSquare className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'projects',
      label: 'Projects',
      icon: <FolderKanban className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'team',
      label: 'Team',
      icon: <Users className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'articles',
      label: 'Journal',
      icon: <FileText className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  const filteredInquiries =
    inquiryFilter === 'All'
      ? data.inquiries
      : data.inquiries.filter((i) => i.status === inquiryFilter);

  return (
    <div className="pt-20 min-h-screen bg-[#F7F6F3]">
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row min-h-[calc(100vh-80px)]">
        {/* Sidebar */}
        <aside className="w-full lg:w-[260px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-black/10 p-6 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#A84A24]">
                Admin Console
              </p>
              <p className="text-xs text-[#585A5E] mt-1 truncate">
                {data.admin.email}
              </p>
            </div>

            <nav aria-label="Admin sections" className="flex lg:flex-col gap-1 overflow-x-auto">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    activeTab === item.id
                      ? 'bg-[#141516] text-white'
                      : 'text-[#585A5E] hover:bg-[#ECEAE4] hover:text-[#141516]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#585A5E] hover:text-[#141516] pt-4 border-t border-black/10"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </aside>

        {/* Main Viewport */}
        <div className="flex-1 p-6 sm:p-10 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-5">
            <div>
              <p className="text-xs text-[#585A5E]">
                DEMAHOP / {navItems.find((n) => n.id === activeTab)?.label}
              </p>
              <h1 className="font-display text-3xl text-[#141516] mt-1">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
            {actionMsg && (
              <div className="bg-white border border-black/15 px-4 py-2 text-xs text-[#141516]">
                {actionMsg}
              </div>
            )}
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Properties', value: data.stats.totalProperties },
                  { label: 'Available', value: data.stats.availableProperties },
                  {
                    label: 'Sold / Rented',
                    value: data.stats.soldOrRentedProperties,
                  },
                  { label: 'Total Inquiries', value: data.stats.totalInquiries },
                  { label: 'Viewing Requests', value: data.stats.totalViewings },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white border border-black/10 rounded-[24px] p-5 space-y-1"
                  >
                    <p className="text-xs text-[#585A5E]">{stat.label}</p>
                    <p className="font-display text-3xl tabular-nums text-[#141516]">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white border border-black/10 p-6 space-y-4">
                  <h2 className="font-display text-xl text-[#141516]">
                    Recent Inquiries
                  </h2>
                  {data.inquiries.length === 0 ? (
                    <p className="text-sm text-[#585A5E]">
                      No contact inquiries submitted yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-black/10">
                      {data.inquiries.slice(0, 5).map((inq) => (
                        <div key={inq.id} className="py-3 flex justify-between gap-4 text-xs">
                          <div>
                            <p className="font-medium text-[#141516]">
                              {inq.fullName} · {inq.inquiryType}
                            </p>
                            <p className="text-[#585A5E] mt-0.5">{inq.email}</p>
                          </div>
                          <span className="font-mono-tabular text-[#A84A24]">
                            {inq.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-black/10 p-6 space-y-4">
                  <h2 className="font-display text-xl text-[#141516]">
                    Recent Viewing Requests
                  </h2>
                  {data.viewings.length === 0 ? (
                    <p className="text-sm text-[#585A5E]">
                      No private viewing requests logged yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-black/10">
                      {data.viewings.slice(0, 5).map((vw) => (
                        <div key={vw.id} className="py-3 flex justify-between gap-4 text-xs">
                          <div>
                            <p className="font-medium text-[#141516]">
                              {vw.propertyTitle}
                            </p>
                            <p className="text-[#585A5E] mt-0.5">
                              {vw.fullName} · {vw.preferredDate} ({vw.preferredTime})
                            </p>
                          </div>
                          <span className="font-mono-tabular text-[#A84A24]">
                            {vw.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PROPERTIES TAB */}
          {activeTab === 'properties' && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddProperty((prev) => !prev)}
                  className="inline-flex items-center gap-2 bg-[#141516] hover:bg-[#A84A24] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{showAddProperty ? 'Cancel' : 'Add Property'}</span>
                </button>
              </div>

              {showAddProperty && (
                <form
                  onSubmit={handleCreateProperty}
                  className="bg-white border border-black/15 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  <input
                    required
                    placeholder="Property Title *"
                    value={propTitle}
                    onChange={(e) => setPropTitle(e.target.value)}
                    className="border border-black/20 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Subtitle *"
                    value={propSubtitle}
                    onChange={(e) => setPropSubtitle(e.target.value)}
                    className="border border-black/20 px-3 py-2 text-sm"
                  />
                  <CustomSelect
                    ariaLabel="Listing type"
                    size="sm"
                    value={propListingType}
                    onChange={(val) => setPropListingType(val as 'sale' | 'rent')}
                    options={[
                      { value: 'sale', label: 'For Sale' },
                      { value: 'rent', label: 'For Lease' },
                    ]}
                  />
                  <input
                    required
                    placeholder="Property Type (Villa, Penthouse...)"
                    value={propType}
                    onChange={(e) => setPropType(e.target.value)}
                    className="border border-black/20 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    type="number"
                    placeholder="Price (USD) *"
                    value={propPrice}
                    onChange={(e) => setPropPrice(e.target.value)}
                    className="border border-black/20 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Location Label *"
                    value={propLocation}
                    onChange={(e) => setPropLocation(e.target.value)}
                    className="border border-black/20 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="City *"
                    value={propCity}
                    onChange={(e) => setPropCity(e.target.value)}
                    className="border border-black/20 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Country *"
                    value={propCountry}
                    onChange={(e) => setPropCountry(e.target.value)}
                    className="border border-black/20 px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      placeholder="Beds"
                      value={propBedrooms}
                      onChange={(e) => setPropBedrooms(e.target.value)}
                      className="border border-black/20 px-2 py-2 text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Baths"
                      value={propBathrooms}
                      onChange={(e) => setPropBathrooms(e.target.value)}
                      className="border border-black/20 px-2 py-2 text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Sq m"
                      value={propArea}
                      onChange={(e) => setPropArea(e.target.value)}
                      className="border border-black/20 px-2 py-2 text-sm"
                    />
                  </div>
                  <CustomSelect
                    ariaLabel="Hero image preset"
                    size="sm"
                    value={propImage}
                    onChange={setPropImage}
                    options={IMAGE_PRESETS.map((img) => ({
                      value: img.value,
                      label: img.label,
                    }))}
                  />
                  <input
                    required
                    placeholder="Architectural Summary (min 10 chars) *"
                    value={propSummary}
                    onChange={(e) => setPropSummary(e.target.value)}
                    className="sm:col-span-2 border border-black/20 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="bg-[#A84A24] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em]"
                  >
                    Save Property
                  </button>
                </form>
              )}

              <div className="bg-white border border-black/10 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-black/10 text-[#585A5E]">
                    <tr>
                      <th className="py-3.5 px-4 font-medium">Residence</th>
                      <th className="py-3.5 px-4 font-medium">Location</th>
                      <th className="py-3.5 px-4 font-medium">Price</th>
                      <th className="py-3.5 px-4 font-medium">Status</th>
                      <th className="py-3.5 px-4 font-medium text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/10">
                    {data.properties.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F7F6F3]">
                        <td className="py-3.5 px-4 font-medium text-[#141516]">
                          {p.title}
                        </td>
                        <td className="py-3.5 px-4 text-[#585A5E]">{p.location}</td>
                        <td className="py-3.5 px-4 font-mono-tabular text-[#141516]">
                          {formatPropertyPrice(p.price, p.currency, p.listingType)}
                        </td>
                        <td className="py-3.5 px-4 min-w-[140px]">
                          <CustomSelect
                            ariaLabel={`Availability status for ${p.title}`}
                            size="sm"
                            menuAlign="right"
                            value={p.status}
                            onChange={(val) => handleUpdatePropertyStatus(p.id, val)}
                            options={[
                              { value: 'Available', label: 'Available' },
                              { value: 'Reserved', label: 'Reserved' },
                              { value: 'Sold', label: 'Sold' },
                              { value: 'Rented', label: 'Rented' },
                            ]}
                          />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteProperty(p.id, p.title)}
                            aria-label={`Delete ${p.title}`}
                            className="text-red-700 hover:text-red-900 p-1"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* INQUIRIES & VIEWINGS TAB */}
          {activeTab === 'inquiries' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-display text-2xl text-[#141516]">
                    Contact Inquiries
                  </h2>
                  <div className="flex gap-1.5">
                    {['All', 'New', 'In Review', 'Responded', 'Archived'].map(
                      (status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setInquiryFilter(status)}
                          className={`px-3 py-1 text-xs border ${
                            inquiryFilter === status
                              ? 'bg-[#141516] text-white border-[#141516]'
                              : 'bg-white text-[#585A5E] border-black/15'
                          }`}
                        >
                          {status}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="bg-white border border-black/10 divide-y divide-black/10">
                  {filteredInquiries.length === 0 ? (
                    <p className="p-6 text-sm text-[#585A5E]">
                      No inquiries match this filter.
                    </p>
                  ) : (
                    filteredInquiries.map((inq) => (
                      <div key={inq.id} className="p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="text-xs">
                            <span className="font-mono-tabular text-[#A84A24] font-semibold">
                              {inq.referenceCode}
                            </span>{' '}
                            · <span className="font-semibold">{inq.fullName}</span> ·{' '}
                            {inq.email} · {inq.phone}
                          </div>
                          <div className="min-w-[140px]">
                            <CustomSelect
                              ariaLabel={`Status for inquiry ${inq.referenceCode}`}
                              size="sm"
                              menuAlign="right"
                              value={inq.status}
                              onChange={(val) =>
                                handleUpdateInquiry(
                                  inq.id,
                                  val,
                                  inq.internalNotes ?? undefined
                                )
                              }
                              options={[
                                { value: 'New', label: 'New' },
                                { value: 'In Review', label: 'In Review' },
                                { value: 'Responded', label: 'Responded' },
                                { value: 'Archived', label: 'Archived' },
                              ]}
                            />
                          </div>
                        </div>
                        <p className="text-xs text-[#585A5E]">
                          {inq.inquiryType}
                          {inq.propertyTitle ? ` · ${inq.propertyTitle}` : ''} ·
                          Preferred: {inq.preferredContact}
                        </p>
                        <p className="text-sm text-[#141516]">{inq.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="font-display text-2xl text-[#141516]">
                  Viewing Requests
                </h2>
                <div className="bg-white border border-black/10 divide-y divide-black/10">
                  {data.viewings.length === 0 ? (
                    <p className="p-6 text-sm text-[#585A5E]">
                      No viewing requests recorded yet.
                    </p>
                  ) : (
                    data.viewings.map((vw) => (
                      <div
                        key={vw.id}
                        className="p-5 flex flex-wrap items-center justify-between gap-4 text-xs"
                      >
                        <div className="space-y-1">
                          <p className="font-semibold text-[#141516]">
                            <span className="font-mono-tabular text-[#A84A24]">
                              {vw.referenceCode}
                            </span>{' '}
                            · {vw.propertyTitle}
                          </p>
                          <p className="text-[#585A5E]">
                            {vw.fullName} ({vw.email} · {vw.phone}) —{' '}
                            {vw.preferredDate} at {vw.preferredTime} ({vw.viewingType})
                          </p>
                        </div>
                        <div className="min-w-[140px]">
                          <CustomSelect
                            ariaLabel={`Status for viewing ${vw.referenceCode}`}
                            size="sm"
                            menuAlign="right"
                            value={vw.status}
                            onChange={(val) => handleUpdateViewing(vw.id, val)}
                            options={[
                              { value: 'Pending', label: 'Pending' },
                              { value: 'Confirmed', label: 'Confirmed' },
                              { value: 'Completed', label: 'Completed' },
                              { value: 'Cancelled', label: 'Cancelled' },
                            ]}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PROJECTS TAB */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateProject}
                className="bg-white border border-black/10 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
              >
                <input
                  required
                  placeholder="Development Title"
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  className="border border-black/20 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Location"
                  value={projLocation}
                  onChange={(e) => setProjLocation(e.target.value)}
                  className="border border-black/20 px-3 py-2 text-sm"
                />
                <CustomSelect
                  ariaLabel="Project completion status"
                  size="sm"
                  value={projStatus}
                  onChange={(val) =>
                    setProjStatus(
                      val as 'Completed' | 'In Development' | 'Upcoming'
                    )
                  }
                  options={[
                    { value: 'Completed', label: 'Completed' },
                    { value: 'In Development', label: 'In Development' },
                    { value: 'Upcoming', label: 'Upcoming' },
                  ]}
                />
                <input
                  required
                  placeholder="Category"
                  value={projCategory}
                  onChange={(e) => setProjCategory(e.target.value)}
                  className="border border-black/20 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Completion Year"
                  value={projYear}
                  onChange={(e) => setProjYear(e.target.value)}
                  className="border border-black/20 px-3 py-2 text-sm"
                />
                <input
                  required
                  type="number"
                  placeholder="Units"
                  value={projUnits}
                  onChange={(e) => setProjUnits(e.target.value)}
                  className="border border-black/20 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Project Summary"
                  value={projSummary}
                  onChange={(e) => setProjSummary(e.target.value)}
                  className="sm:col-span-2 border border-black/20 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="bg-[#141516] hover:bg-[#A84A24] text-white px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em]"
                >
                  Add Development
                </button>
              </form>

              <div className="bg-white border border-black/10 divide-y divide-black/10">
                {data.projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-5 flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#141516]">
                        {proj.title}
                      </p>
                      <p className="text-[#585A5E]">
                        {proj.location} · {proj.completionStatus} ·{' '}
                        {proj.totalUnits} Units
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(proj.id)}
                      aria-label={`Delete project ${proj.title}`}
                      className="text-red-700 hover:text-red-900 p-1"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEAM TAB */}
          {activeTab === 'team' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddMember}
                className="bg-white border border-black/10 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <input
                  required
                  placeholder="Full Name"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  className="border border-black/20 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Title / Role"
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value)}
                  className="border border-black/20 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Department"
                  value={memberDept}
                  onChange={(e) => setMemberDept(e.target.value)}
                  className="border border-black/20 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Short Biography"
                  value={memberBio}
                  onChange={(e) => setMemberBio(e.target.value)}
                  className="border border-black/20 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 bg-[#141516] hover:bg-[#A84A24] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em]"
                >
                  Add Team Member
                </button>
              </form>

              <div className="bg-white border border-black/10 divide-y divide-black/10">
                {data.team.map((member) => (
                  <div
                    key={member.id}
                    className="p-5 flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#141516]">
                        {member.name}
                      </p>
                      <p className="text-[#585A5E]">
                        {member.role} · {member.department}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteMember(member.id)}
                      aria-label={`Remove ${member.name}`}
                      className="text-red-700 hover:text-red-900 p-1"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ARTICLES TAB */}
          {activeTab === 'articles' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddArticle}
                className="bg-white border border-black/10 p-6 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Article Title"
                    value={artTitle}
                    onChange={(e) => setArtTitle(e.target.value)}
                    className="border border-black/20 px-3 py-2 text-sm"
                  />
                  <CustomSelect
                    ariaLabel="Article category"
                    size="sm"
                    value={artCat}
                    onChange={setArtCat}
                    options={[
                      {
                        value: 'Architecture & Design',
                        label: 'Architecture & Design',
                      },
                      { value: 'Market Insights', label: 'Market Insights' },
                      { value: 'Property Guides', label: 'Property Guides' },
                      { value: 'Company News', label: 'Company News' },
                    ]}
                  />
                </div>
                <input
                  required
                  placeholder="Short Excerpt"
                  value={artExcerpt}
                  onChange={(e) => setArtExcerpt(e.target.value)}
                  className="w-full border border-black/20 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={4}
                  placeholder="Full Article Content"
                  value={artContent}
                  onChange={(e) => setArtContent(e.target.value)}
                  className="w-full border border-black/20 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="bg-[#141516] hover:bg-[#A84A24] text-white px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em]"
                >
                  Publish Article
                </button>
              </form>

              <div className="bg-white border border-black/10 divide-y divide-black/10">
                {data.articles.map((art) => (
                  <div
                    key={art.id}
                    className="p-5 flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#141516]">
                        {art.title}
                      </p>
                      <p className="text-[#585A5E]">
                        {art.category} · {art.publishedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(art.id)}
                      aria-label={`Delete article ${art.title}`}
                      className="text-red-700 hover:text-red-900 p-1"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
