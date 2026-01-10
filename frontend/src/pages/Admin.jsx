import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import mapiaLogo from '../assets/mapia_logo.png';
import {
  Users, Store, ShieldCheck, Search, Filter,
  LayoutDashboard, Menu, X, ShoppingBag, BarChart3
} from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('restaurants');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [restaurants, setRestaurants] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // ---------- HELPERS ----------
  const mapStatus = (role, approvalStatus) => {
    if (role === 'customer') return 'Active';
    if (approvalStatus === 'pending') return 'Pending';
    if (approvalStatus === 'approved') return 'Active';
    if (approvalStatus === 'rejected') return 'Rejected';
    return 'Pending';
  };

  // ---------- FETCH USERS ----------
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("adminToken");
      if (!token) return;

      const res = await fetch("http://localhost:5000/api/admin/approved-users", {
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        credentials: "include",
      });
      if (!res.ok) return console.error("Failed to fetch users");

      const data = await res.json();
      if (!Array.isArray(data)) return;

      const usersData = data.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        approvalStatus: u.approvalStatus,
        status: mapStatus(u.role, u.approvalStatus),
        date: new Date(u.createdAt).toLocaleDateString(),
        initial: u.name?.slice(0, 2).toUpperCase(),
      }));

      setRestaurants(usersData.filter(u => u.role === 'restaurant'));
      setUsers(usersData.filter(u => u.role === 'customer' || u.role === 'rider'));

    } catch (err) {
      console.error("Failed to load users:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingCount = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      if (!token) return console.error("No token found. Please log in.");

      const res = await fetch("http://localhost:5000/api/admin/pending-count", {
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        credentials: "include",
      });

      if (res.status === 401) return console.error("Unauthorized: Invalid or missing token");

      const data = await res.json();
      if (!data || typeof data.pendingCount !== "number") return console.error("Invalid pending count response:", data);

      setPendingCount(data.pendingCount);

    } catch (err) {
      console.error("Failed to load pending count:", err);
    }
  };

  // ---------- EFFECT ----------
  useEffect(() => {
    fetchUsers();
    fetchPendingCount();
  }, []);

  // ---------- FILTER ----------
  const getFilteredData = () => {
    let data = [];
    if (activeTab === 'restaurants') data = restaurants;
    else if (activeTab === 'users') data = users;
    else if (activeTab === 'orders') data = orders;

    if (activeTab !== 'orders') {
      data = data.filter(item =>
        item.role === 'customer' || item.approvalStatus?.toLowerCase() === 'approved'
      );
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      data = data.filter(item =>
        item.name?.toLowerCase().includes(term) ||
        item.email?.toLowerCase().includes(term)
      );
    }

    return data;
  };

  // ---------- STATS ----------
  const stats = {
    totalRevenue: "₱124,500",
    activeOrders: orders.filter(o => o.status === 'Pending').length,
    issues: restaurants.filter(r => r.status === 'Rejected').length + users.filter(u => u.status === 'Rejected').length,
  };

  // ---------- UI HELPERS ----------
  const colors = {
    primary: '#FF6B35',
    secondary: '#00A8A8',
    bg: '#F8F9FA',
    textMain: '#2D3047',
    orangeLight: '#FFF7ED',
    tealLight: '#F0FDFA',
    purpleLight: '#F3E8FF',
    purple: '#9333EA',
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="min-h-screen w-full font-sans relative" style={{ backgroundColor: colors.bg }}>

      {/* MOBILE OVERLAY */}
      {isSidebarOpen && <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" onClick={closeSidebar}></div>}

      {/* SIDEBAR */}
      <div className={`fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 shadow-xl flex flex-col z-50 transition-all duration-300 ${isSidebarOpen ? 'left-0' : '-left-64'}`} style={{ transform: isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform 300ms ease-in-out' }}>
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-1 rounded-lg shadow-sm" style={{ backgroundColor: colors.primary }}>
              <img src={mapiaLogo} alt="Mappia Logo" className="w-6 h-6 object-contain" />
            </div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Admin Portal</span>
          </div>
          <button onClick={closeSidebar} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"><X size={20} /></button>
        </div>

        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          <SidebarLink icon={<Store size={20} />} label="Restaurants" isActive={activeTab === 'restaurants'} onClick={() => { setActiveTab('restaurants'); closeSidebar(); }} badge={restaurants.filter(r => r.status === 'Pending').length} colors={colors} colorTheme="orange" />
          <SidebarLink icon={<Users size={20} />} label="Users & Riders" isActive={activeTab === 'users'} onClick={() => { setActiveTab('users'); closeSidebar(); }} colors={colors} colorTheme="teal" />
          <SidebarLink icon={<ShoppingBag size={20} />} label="Orders Overview" isActive={activeTab === 'orders'} onClick={() => { setActiveTab('orders'); closeSidebar(); }} badge={orders.filter(o => o.status === 'Pending').length} colors={colors} colorTheme="purple" />
          <SidebarLink icon={<BarChart3 size={20} />} label="Reports & Analytics" isActive={activeTab === 'analytics'} onClick={() => { setActiveTab('analytics'); closeSidebar(); }} colors={colors} colorTheme="gray" />
        </nav>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* HEADER */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={toggleSidebar} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"><Menu size={24} /></button>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Management</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 bg-green-50 px-1.5 py-0.5 rounded-full border border-green-100 ml-20">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-[10px] font-bold text-green-700">System Live</span>
            </div>
            <div className="h-9 w-9 rounded-full bg-orange-100 border border-orange-200 flex items-center justify-center text-orange-600 font-bold text-sm shadow-sm">AD</div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="p-4 lg:p-8 bg-[#F8F9FA] flex-1 overflow-x-hidden">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <StatCard label="Total Revenue" value={stats.totalRevenue} iconColor="#10B981" bgColor="#ECFDF5" />
            <StatCard label="Active Orders" value={stats.activeOrders} iconColor={colors.primary} bgColor="#FFF7ED" />
            <div onClick={() => navigate("/admin/pending-approvals")} className="cursor-pointer p-4 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100">
              <h3 className="font-semibold text-orange-700">Pending Account Approvals</h3>
              <p className="text-sm text-orange-600 mt-1">{pendingCount} user(s) waiting for approval</p>
            </div>
          </div>

          {/* Search */}
          <div className="flex flex-col sm:flex-row gap-2 mb-6">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type="text" placeholder={`Search ${activeTab}...`} className="w-full sm:w-[500px] pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm" style={{ paddingLeft: '45px' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <button className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 font-medium shadow-sm transition-colors active:scale-95"><Filter size={18} /> <span className="hidden sm:inline">Filter</span></button>
          </div>

          {/* Approved Users Table */}
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck size={18} className="text-green-600" />
            <p className="text-sm font-semibold text-green-700">Showing approved users only</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="p-4 pl-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date Joined</th>
                    <th className="p-4 pr-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {getFilteredData().map((user, index) => (
                    <tr key={user.id} className="transition-colors hover:bg-blue-50/30" style={{ backgroundColor: index % 2 === 0 ? 'white' : '#FAFAFA' }}>
                      <td className="p-4 pl-6 font-semibold text-gray-900">{user.name}</td>
                      <td className="p-4 text-sm text-gray-600">{user.email}</td>
                      <td className="p-4 text-sm text-gray-600 capitalize">{user.role}</td>
                      <td className="p-4 text-sm text-gray-500">{user.date}</td>
                      <td className="p-4 pr-6 text-right">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">Active</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {getFilteredData().length === 0 && (
                <div className="text-center py-16">
                  <p className="text-gray-500 font-medium">No approved users found.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- SUB-COMPONENTS ---
function SidebarLink({ icon, label, isActive, onClick, badge, colors, colorTheme }) {
  let activeBg = 'transparent';
  let activeText = colors.textMain;

  if (isActive) {
    if (colorTheme === 'orange') { activeBg = colors.orangeLight; activeText = colors.primary; }
    else if (colorTheme === 'teal') { activeBg = colors.tealLight; activeText = colors.secondary; }
    else if (colorTheme === 'purple') { activeBg = colors.purpleLight; activeText = colors.purple; }
    else { activeBg = '#F3F4F6'; activeText = '#1F2937'; }
  }

  return (
    <button onClick={onClick} className={`w-full flex items-center justify-between p-3 rounded-xl transition-all font-bold text-sm ${isActive ? 'shadow-sm border border-gray-100' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`} style={{ backgroundColor: activeBg, color: isActive ? activeText : undefined }}>
      <div className="flex items-center gap-3">{React.cloneElement(icon, { color: isActive ? activeText : '#9CA3AF' })}{label}</div>
      {badge > 0 && <span className="text-[10px] px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: isActive ? 'white' : activeBg !== 'transparent' ? activeBg : '#F3F4F6', color: activeText }}>{badge}</span>}
    </button>
  );
}

function StatCard({ label, value, iconColor, bgColor }) {
  return (
    <div className="py-8 px-6 rounded-2xl shadow-sm border flex items-center justify-between hover:shadow-md transition-shadow" style={{ backgroundColor: bgColor, borderColor: bgColor }}>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: iconColor, opacity: 0.8 }}>{label}</p>
        <h3 className="text-2xl font-black text-gray-800">{value}</h3>
      </div>
      <div className="p-3 rounded-xl bg-white shadow-sm"><LayoutDashboard size={24} style={{ color: iconColor }} /></div>
    </div>
  );
}
