import React, { useState, useEffect } from 'react';
import { useMappia } from '../context/MockContext'; // Ensure this path is correct or remove if unused
import mapiaLogo from '../assets/mapia_logo.png';
import { 
  Users, Store, ShieldCheck, Search, Filter, MoreHorizontal, 
  CheckCircle, XCircle, LayoutDashboard, Menu, X, ShoppingBag, BarChart3
} from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('restaurants'); 
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // --- MOCK DATA ---
  const [restaurants, setRestaurants] = useState([
    { id: 1, name: "Burger King", owner: "John Doe", email: "bk@gmail.com", status: "Active", date: "2024-03-10", initial: "BK" },
    { id: 2, name: "Jollibee", owner: "Tony Tan", email: "jollibee@yahoo.com", status: "Pending", date: "2024-03-12", initial: "JB" },
    { id: 3, name: "McDonalds", owner: "Ray Kroc", email: "mcdo@gmail.com", status: "Banned", date: "2024-02-15", initial: "MC" },
    { id: 4, name: "Chowking", owner: "Robert K.", email: "chowking@gmail.com", status: "Pending", date: "2024-03-14", initial: "CK" },
    { id: 5, name: "KFC", owner: "Sanders", email: "kfc@gmail.com", status: "Active", date: "2024-01-10", initial: "KF" },
    { id: 6, name: "Mang Inasal", owner: "Edgar Sia", email: "inasal@gmail.com", status: "Active", date: "2024-02-20", initial: "MI" },
  ]);

  const [users, setUsers] = useState([
    { id: 1, name: "Alice Smith", role: "Customer", email: "alice@gmail.com", status: "Active", date: "2024-01-20", initial: "AS" },
    { id: 2, name: "Bob Johnson", role: "Rider", email: "bob@rider.com", status: "Active", date: "2024-02-10", initial: "BJ" },
    { id: 3, name: "Charlie Brown", role: "Customer", email: "charlie@gmail.com", status: "Banned", date: "2024-03-05", initial: "CB" },
  ]);

  // NEW: Mock Data for Orders
  const [orders, setOrders] = useState([
    { id: 101, customer: "Alice Smith", restaurant: "Jollibee", total: "₱450.00", status: "Completed", date: "2024-03-20" },
    { id: 102, customer: "John Doe", restaurant: "KFC", total: "₱890.00", status: "Pending", date: "2024-03-21" },
    { id: 103, customer: "Charlie Brown", restaurant: "Burger King", total: "₱210.00", status: "Cancelled", date: "2024-03-21" },
  ]);

  // --- ACTIONS ---
  const handleStatusChange = (id, type, newStatus) => {
    if (type === 'restaurant') setRestaurants(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
    else if (type === 'user') setUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u));
    else if (type === 'order') setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
  };

  const getFilteredData = () => {
    let data = [];
    if (activeTab === 'restaurants') data = restaurants;
    else if (activeTab === 'users') data = users;
    else if (activeTab === 'orders') data = orders;

    return data.filter(item => {
      const searchLower = searchTerm.toLowerCase();
      if (activeTab === 'orders') {
        return item.customer.toLowerCase().includes(searchLower) || item.restaurant.toLowerCase().includes(searchLower);
      }
      return item.name.toLowerCase().includes(searchLower) || item.email.toLowerCase().includes(searchLower);
    });
  };

  // --- CALCULATE STATS ---
  const stats = {
    totalRevenue: "₱124,500", // Mock Total Revenue
    activeOrders: orders.filter(o => o.status === 'Pending').length,
    issues: restaurants.filter(r => r.status === 'Banned').length + users.filter(u => u.status === 'Banned').length
  };

  // Mappia Theme Hex Codes
  const colors = {
    primary: '#FF6B35', // Orange
    secondary: '#00A8A8', // Teal
    bg: '#F8F9FA',
    textMain: '#2D3047',
    orangeLight: '#FFF7ED',
    tealLight: '#F0FDFA',
    purpleLight: '#F3E8FF',
    purple: '#9333EA'
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="min-h-screen w-full font-sans relative" style={{ backgroundColor: colors.bg }}>
      
      {/* --- MOBILE OVERLAY --- */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" onClick={closeSidebar}></div>
      )}

      {/* --- SIDEBAR --- */}
      <div 
        className={`fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 shadow-xl flex flex-col z-50 transition-all duration-300 ${isSidebarOpen ? 'left-0' : '-left-64'}`}
        style={{ transform: isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform 300ms ease-in-out' }}
      >
        <div className="h-16 min-h-[4rem] flex items-center justify-between px-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-1 rounded-lg shadow-sm" style={{ backgroundColor: colors.primary }}>
              <img src={mapiaLogo} alt="Mappia Logo" className="w-6 h-6 object-contain" />
            </div>
            <div><span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Admin Portal</span></div>
          </div>
          <button onClick={closeSidebar} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"><X size={20} /></button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          {/* Restaurants Link */}
          <SidebarLink 
            icon={<Store size={20} />} 
            label="Restaurants" 
            isActive={activeTab === 'restaurants'} 
            onClick={() => { setActiveTab('restaurants'); closeSidebar(); }}
            badge={restaurants.filter(r => r.status === 'Pending').length}
            colors={colors}
            colorTheme="orange"
          />
          {/* Users Link */}
          <SidebarLink 
            icon={<Users size={20} />} 
            label="Users & Riders" 
            isActive={activeTab === 'users'} 
            onClick={() => { setActiveTab('users'); closeSidebar(); }}
            colors={colors}
            colorTheme="teal"
          />
          {/* NEW: Orders Link */}
          <SidebarLink 
            icon={<ShoppingBag size={20} />} 
            label="Orders Overview" 
            isActive={activeTab === 'orders'} 
            onClick={() => { setActiveTab('orders'); closeSidebar(); }}
            badge={orders.filter(o => o.status === 'Pending').length}
            colors={colors}
            colorTheme="purple"
          />
          {/* NEW: Analytics Link (Placeholder) */}
          <SidebarLink 
            icon={<BarChart3 size={20} />} 
            label="Reports & Analytics" 
            isActive={activeTab === 'analytics'} 
            onClick={() => { setActiveTab('analytics'); closeSidebar(); }}
            colors={colors}
            colorTheme="gray"
          />
        </nav>
      </div>

      {/* --- MAIN CONTENT --- */}
      <div className="flex-1 flex flex-col min-h-screen">
        
        {/* --- HEADER --- */}
        <header className="h-16 min-h-[4rem] bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={toggleSidebar} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600">
              <Menu size={24} />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
              {/* FIX: JavaScript capitalization ensures the first letter is always uppercase */}
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Management
            </h1>
          </div>

          <div className="flex items-center gap-3">
             <div className="hidden sm:flex items-center gap-1.5 bg-green-50 px-1.5 py-0.5 rounded-full border border-green-100" style={{ marginLeft: '80px' }}>
               <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
               <span className="text-[10px] font-bold text-green-700">System Live</span>
             </div>
            <div className="h-9 w-9 rounded-full bg-orange-100 border border-orange-200 flex items-center justify-center text-orange-600 font-bold text-sm shadow-sm">AD</div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="p-4 lg:p-8 bg-[#F8F9FA] flex-1 overflow-x-hidden">
          
          {/* Stats Cards - Updated with Taller Design & Workflow Data */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <StatCard 
              label="Total Revenue" 
              value={stats.totalRevenue} 
              iconColor="#10B981" 
              bgColor="#ECFDF5" 
            />
            <StatCard 
              label="Active Orders" 
              value={stats.activeOrders} 
              iconColor={colors.primary} 
              bgColor="#FFF7ED" 
            />
             <StatCard 
              label="System Alerts" 
              value={stats.issues} 
              iconColor="#EF4444" 
              bgColor="#FEF2F2" 
            />
          </div>

          {/* Search Toolbar - Updated Width */}
          <div className="flex flex-col sm:flex-row gap-2 mb-6">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder={`Search ${activeTab}...`} 
                className="w-full sm:w-[500px] pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm"
                style={{ paddingLeft: '45px' }} 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 font-medium shadow-sm transition-colors active:scale-95">
              <Filter size={18} /> <span className="hidden sm:inline">Filter</span>
            </button>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 sticky top-0 z-10 border-b border-gray-200 shadow-sm">
                  <tr>
                    <th className="p-4 pl-6 text-xs font-bold text-gray-500 uppercase tracking-wider w-1/5">
                      {activeTab === 'orders' ? 'Order ID / Customer' : 'Name / ID'}
                    </th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-1/5">
                      {activeTab === 'restaurants' ? 'Owner & Email' : activeTab === 'orders' ? 'Restaurant' : 'Role & Email'}
                    </th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-1/5">
                      {activeTab === 'orders' ? 'Total Amount' : 'Date Joined'}
                    </th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-1/5">Status</th>
                    <th className="p-4 pr-6 text-xs font-bold text-gray-500 uppercase tracking-wider w-1/5 text-right">Actions</th>
                  </tr>
                </thead>
                
                <tbody className="divide-y divide-gray-100">
                  {getFilteredData().map((item, index) => {
                    let statusBorder = item.status === 'Active' || item.status === 'Completed' ? '#22C55E' : 
                                       item.status === 'Pending' ? '#EAB308' : '#EF4444';

                    return (
                      <tr key={item.id} className="group transition-colors hover:bg-blue-50/30" style={{ backgroundColor: index % 2 === 0 ? 'white' : '#FAFAFA' }}>
                        
                        {/* Name / ID Column */}
                        <td className="p-4 pl-6 border-l-4" style={{ borderLeftColor: statusBorder }}>
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full flex items-center justify-center text-sm font-black shadow-sm text-white" 
                                 style={{ backgroundColor: activeTab === 'restaurants' ? colors.primary : activeTab === 'orders' ? colors.purple : colors.secondary }}>
                              {item.initial || (activeTab === 'orders' ? 'ORD' : 'USR')}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                                {activeTab === 'orders' ? `Order #${item.id}` : item.name}
                              </p>
                              {activeTab === 'orders' && <p className="text-xs text-gray-400 font-mono">{item.customer}</p>}
                              {activeTab !== 'orders' && <p className="text-xs text-gray-400 font-mono">ID: #{item.id}</p>}
                            </div>
                          </div>
                        </td>

                        {/* Middle Info Column */}
                        <td className="p-4">
                           <p className="text-sm font-medium text-gray-700">
                             {activeTab === 'restaurants' ? item.owner : activeTab === 'orders' ? item.restaurant : item.role}
                           </p>
                           {activeTab !== 'orders' && <p className="text-xs text-gray-500">{item.email}</p>}
                        </td>

                        {/* Date / Total Column */}
                        <td className="p-4 text-sm text-gray-500">
                          {activeTab === 'orders' ? <span className="font-bold text-gray-900">{item.total}</span> : item.date}
                        </td>

                        {/* Status Column */}
                        <td className="p-4"><StatusBadge status={item.status} /></td>

                        {/* Actions Column */}
                        <td className="p-4 pr-6 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                             {/* Simple generic action button for now */}
                             <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"><MoreHorizontal size={18} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {getFilteredData().length === 0 && (
                <div className="text-center py-16 flex flex-col items-center">
                  <div className="bg-gray-50 p-4 rounded-full mb-3"><Search className="text-gray-300 w-8 h-8" /></div>
                  <p className="text-gray-500 font-medium">No results found.</p>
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
  let activeText = colors.textMain; // Default gray-ish
  
  if (isActive) {
    if (colorTheme === 'orange') { activeBg = colors.orangeLight; activeText = colors.primary; }
    else if (colorTheme === 'teal') { activeBg = colors.tealLight; activeText = colors.secondary; }
    else if (colorTheme === 'purple') { activeBg = colors.purpleLight; activeText = colors.purple; }
    else { activeBg = '#F3F4F6'; activeText = '#1F2937'; }
  }

  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center justify-between p-3 rounded-xl transition-all font-bold text-sm ${isActive ? 'shadow-sm border border-gray-100' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
      style={{ backgroundColor: activeBg, color: isActive ? activeText : undefined }}
    >
      <div className="flex items-center gap-3">
        {React.cloneElement(icon, { color: isActive ? activeText : '#9CA3AF' })}
        {label}
      </div>
      {badge > 0 && (
        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: isActive ? 'white' : activeBg !== 'transparent' ? activeBg : '#F3F4F6', color: activeText }}>
          {badge}
        </span>
      )}
    </button>
  );
}

function StatCard({ label, value, iconColor, bgColor }) {
  return (
    <div 
      className="py-8 px-6 rounded-2xl shadow-sm border flex items-center justify-between hover:shadow-md transition-shadow"
      style={{ backgroundColor: bgColor, borderColor: bgColor }}
    >
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: iconColor, opacity: 0.8 }}>{label}</p>
        <h3 className="text-2xl font-black text-gray-800">{value}</h3>
      </div>
      <div className="p-3 rounded-xl bg-white shadow-sm">
        <LayoutDashboard size={24} style={{ color: iconColor }} />
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  let styles = { bg: '#F3F4F6', text: '#374151', dot: '#9CA3AF' };
  if (status === 'Active' || status === 'Completed') styles = { bg: '#DCFCE7', text: '#166534', dot: '#22C55E' };
  if (status === 'Pending') styles = { bg: '#FEF9C3', text: '#854D0E', dot: '#EAB308' };
  if (status === 'Banned' || status === 'Cancelled') styles = { bg: '#FEE2E2', text: '#991B1B', dot: '#EF4444' };

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: styles.bg, color: styles.text }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: styles.dot }}></span>
      {status}
    </span>
  );
}