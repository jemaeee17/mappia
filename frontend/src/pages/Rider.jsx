import React, { useState, useEffect } from 'react';
import { useMappia } from '../context/MockContext';
import { 
  Bike, MapPin, Navigation, CheckCircle, Clock, 
  DollarSign, Bell, ChevronRight, Map, Package, User, 
  ShoppingBag, ArrowRight, Home, Star,
  TrendingUp, Filter, Search, Compass, Truck, 
  ShieldCheck, MessageSquare, BarChart3, Users, Settings
} from 'lucide-react';

export default function RiderDashboard() {
  const { orders, updateOrderStatus } = useMappia();
  const [activeTab, setActiveTab] = useState('current');
  const [loading, setLoading] = useState(true);
  const myRiderId = 101; 

  // --- COLORS CONFIG (EXPLICIT HEX) ---
  const colors = {
    brandOrange: '#FF6B35', // Main Brand Color
    brandDark: '#1E293B',   // Dark Slate
    success: '#10B981',     // Green
    info: '#3B82F6',        // Blue
    warning: '#F59E0B',     // Yellow/Amber
    danger: '#EF4444',      // Red
    bgMain: '#F1F5F9',      // Light Gray Background
    cardBg: '#FFFFFF',      // White Card
    textMain: '#0F172A',    // Almost Black
    textMuted: '#64748B',   // Gray Text
  };

  // --- DATA LOGIC ---
  const availableOrders = orders.filter(o => o.status === 'Ready');
  const myActiveOrders = orders.filter(o => 
    ['Assigned', 'Picked Up', 'On the Way'].includes(o.status)
  );
  const myHistory = orders.filter(o => o.status === 'Delivered');
  const earnings = myHistory.length * 45.00;
  const todaysEarnings = myHistory.slice(0, 3).length * 45.00;

  useEffect(() => {
    setTimeout(() => setLoading(false), 500);
  }, []);

  const handleAcceptOrder = (id) => {
    updateOrderStatus(id, 'Assigned');
    setActiveTab('current');
  };

  const handleProgressStatus = (id, currentStatus) => {
    if (currentStatus === 'Assigned') updateOrderStatus(id, 'Picked Up');
    if (currentStatus === 'Picked Up') updateOrderStatus(id, 'On the Way');
    if (currentStatus === 'On the Way') updateOrderStatus(id, 'Delivered');
  };

  const handleRejectOrder = (id) => {
    updateOrderStatus(id, 'Ready');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ backgroundColor: colors.brandOrange }}>
        <Bike className="w-16 h-16 text-white animate-bounce" />
        <p className="text-white font-bold text-xl mt-4">Starting Engine...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-sans pb-20" style={{ backgroundColor: colors.bgMain }}>
      
      {/* 1. SOLID HEADER WITH HEX COLOR */}
      <div 
        className="pt-8 pb-24 px-6 rounded-b-[40px] shadow-lg relative"
        style={{ background: `linear-gradient(135deg, ${colors.brandOrange} 0%, #E85D04 100%)` }}
      >
        <div className="max-w-6xl mx-auto flex justify-between items-center text-white">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl border border-white/30" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
              <Bike className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight">Mappia Rider</h1>
              <div className="flex items-center gap-2 text-white/90 text-sm font-medium">
                <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse border border-green-200"></span>
                Online & Ready
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 px-4 py-2 rounded-full border border-white/20" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold uppercase opacity-80">ID</p>
              <p className="font-mono font-bold text-white leading-none">#{myRiderId}</p>
            </div>
            <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center font-bold shadow-sm" style={{ color: colors.brandOrange }}>
              <User size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN CONTENT AREA */}
      <div className="max-w-6xl mx-auto px-6 -mt-12">
        
        {/* STATS ROW */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <HexStatCard 
            label="Today's Pay" 
            value={`₱${todaysEarnings.toFixed(0)}`} 
            icon={<DollarSign size={20} />} 
            borderColor={colors.success}
            iconColor={colors.success}
          />
          <HexStatCard 
            label="Total Trips" 
            value={myHistory.length} 
            icon={<Navigation size={20} />} 
            borderColor={colors.info}
            iconColor={colors.info}
          />
          <HexStatCard 
            label="Available" 
            value={availableOrders.length} 
            icon={<Package size={20} />} 
            borderColor={colors.brandDark}
            iconColor="#FFFFFF"
            bgColor={colors.info} // Blue Background Card
            textColor="#FFFFFF"
          />
          <HexStatCard 
            label="Rating" 
            value="4.8 ★" 
            icon={<Star size={20} />} 
            borderColor={colors.warning}
            iconColor={colors.warning}
          />
        </div>

        {/* LAYOUT GRID */}
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* LEFT: TABS & LISTS */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* TABS */}
            <div className="flex p-1.5 rounded-xl shadow-sm border border-gray-200 overflow-x-auto" style={{ backgroundColor: colors.cardBg }}>
              {[
                { id: 'current', label: 'Active Job', icon: <Truck size={18}/>, color: colors.brandOrange },
                { id: 'available', label: 'New Orders', icon: <Search size={18}/>, color: colors.info },
                { id: 'history', label: 'History', icon: <Clock size={18}/>, color: colors.success },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex-1 py-3 px-4 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all"
                  style={{
                    backgroundColor: activeTab === tab.id ? tab.color : 'transparent',
                    color: activeTab === tab.id ? '#FFFFFF' : colors.textMuted,
                  }}
                >
                  {tab.icon} {tab.label}
                  {tab.id === 'available' && availableOrders.length > 0 && (
                    <span className="text-white text-xs px-2 py-0.5 rounded-full ml-1" style={{ backgroundColor: colors.danger }}>
                      {availableOrders.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* TAB: CURRENT */}
            {activeTab === 'current' && (
              <div className="animate-in fade-in duration-300">
                <SectionHeader title="Current Mission" subtitle="Manage your active delivery" colors={colors} />
                
                {myActiveOrders.length > 0 ? (
                  myActiveOrders.map(order => (
                    <HexActiveCard 
                      key={order.id} 
                      order={order} 
                      onProgress={() => handleProgressStatus(order.id, order.status)}
                      onReject={() => handleRejectOrder(order.id)}
                      colors={colors}
                    />
                  ))
                ) : (
                  <HexEmptyState 
                    icon={<Compass size={48} style={{ color: colors.brandOrange }} />}
                    title="No Active Job"
                    subtitle="You are currently idle. Check New Orders to start."
                    btnText="Find Orders"
                    onClick={() => setActiveTab('available')}
                    borderColor={colors.brandOrange}
                    colors={colors}
                  />
                )}
              </div>
            )}

            {/* TAB: AVAILABLE */}
            {activeTab === 'available' && (
              <div className="animate-in fade-in duration-300 space-y-4">
                <SectionHeader title="New Opportunities" subtitle="Accept jobs near you" colors={colors} />
                
                {availableOrders.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {availableOrders.map(order => (
                      <HexAvailableCard 
                        key={order.id} 
                        order={order} 
                        onAccept={() => handleAcceptOrder(order.id)}
                        colors={colors}
                      />
                    ))}
                  </div>
                ) : (
                  <HexEmptyState 
                    icon={<Package size={48} style={{ color: colors.info }} />}
                    title="Scanning Area..."
                    subtitle="No orders available right now. Please wait."
                    borderColor={colors.info}
                    colors={colors}
                  />
                )}
              </div>
            )}

            {/* TAB: HISTORY */}
            {activeTab === 'history' && (
              <div className="animate-in fade-in duration-300 space-y-4">
                <SectionHeader title="Completed Trips" subtitle="Your work history today" colors={colors} />
                {myHistory.map(order => (
                  <div 
                    key={order.id} 
                    className="p-5 rounded-2xl shadow-sm flex justify-between items-center hover:shadow-md transition-all"
                    style={{ backgroundColor: colors.cardBg, borderLeft: `5px solid ${colors.success}` }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#DCFCE7', color: colors.success }}>
                        <CheckCircle size={20} />
                      </div>
                      <div>
                        <p className="font-bold" style={{ color: colors.textMain }}>{order.restaurant}</p>
                        <p className="text-xs" style={{ color: colors.textMuted }}>Delivered • 2:30 PM</p>
                      </div>
                    </div>
                    <span className="font-black text-lg" style={{ color: colors.success }}>+₱45.00</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: EARNINGS & ACTIONS */}
          <div className="space-y-6">
            {/* Earnings Card - Solid Gradient */}
            <div className="rounded-3xl p-6 text-white shadow-xl" style={{ background: `linear-gradient(135deg, ${colors.brandDark} 0%, #334155 100%)` }}>
              <p className="text-xs font-bold uppercase tracking-wider mb-1 opacity-70">Wallet Balance</p>
              <h2 className="text-4xl font-black mb-6">₱{earnings.toFixed(2)}</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                  <span className="text-sm font-medium">Daily Goal</span>
                  <span className="font-bold" style={{ color: '#4ADE80' }}>75%</span>
                </div>
                <div className="w-full rounded-full h-2" style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}>
                  <div className="h-2 rounded-full w-3/4" style={{ backgroundColor: '#4ADE80' }}></div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="p-5 rounded-3xl shadow-sm border border-gray-200" style={{ backgroundColor: colors.cardBg }}>
              <h3 className="font-bold mb-4" style={{ color: colors.textMain }}>Quick Menu</h3>
              <div className="grid grid-cols-2 gap-3">
                <HexActionBtn label="Support" icon={<MessageSquare size={18}/>} color={colors.info} bg="#EFF6FF" />
                <HexActionBtn label="Settings" icon={<Settings size={18}/>} color={colors.textMuted} bg="#F1F5F9" />
                <HexActionBtn label="Safety" icon={<ShieldCheck size={18}/>} color={colors.danger} bg="#FEF2F2" />
                <HexActionBtn label="Community" icon={<Users size={18}/>} color={colors.brandOrange} bg="#FFF7ED" />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

// --- SUB COMPONENTS WITH EXPLICIT HEX ---

function HexStatCard({ label, value, icon, borderColor, iconColor, bgColor = '#FFFFFF', textColor = '#0F172A' }) {
  return (
    <div 
      className="p-5 rounded-2xl shadow-sm transition-transform hover:-translate-y-1"
      style={{ 
        backgroundColor: bgColor, 
        borderBottom: `4px solid ${borderColor}`
      }}
    >
      <div className="flex justify-between items-start mb-2">
        <div 
          className="p-2 rounded-lg"
          style={{ backgroundColor: bgColor === '#FFFFFF' ? '#F1F5F9' : 'rgba(255,255,255,0.2)', color: bgColor === '#FFFFFF' ? iconColor : '#FFFFFF' }}
        >
          {icon}
        </div>
      </div>
      <p className="text-2xl font-black" style={{ color: textColor }}>{value}</p>
      <p className="text-xs font-bold uppercase tracking-wider mt-1 opacity-70" style={{ color: textColor }}>{label}</p>
    </div>
  );
}

function HexActiveCard({ order, onProgress, onReject, colors }) {
  // Dynamic header color based on status
  let headerColor = colors.info;
  if (order.status === 'Picked Up') headerColor = '#8B5CF6'; // Purple
  if (order.status === 'On the Way') headerColor = colors.brandOrange;

  return (
    <div className="rounded-[2rem] shadow-xl overflow-hidden" style={{ backgroundColor: colors.cardBg }}>
      {/* Bold Header */}
      <div className="p-6 text-white" style={{ backgroundColor: headerColor }}>
        <div className="flex justify-between items-start">
          <div>
            <span className="inline-block px-3 py-1 rounded-lg text-xs font-bold uppercase mb-2" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
              {order.status}
            </span>
            <h3 className="text-xl font-black">{order.restaurant}</h3>
            <p className="opacity-90 text-sm mt-1">Order #{order.id}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black">₱45</p>
            <p className="text-xs uppercase font-bold opacity-80">Earning</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Timeline */}
        <div className="space-y-6 mb-8 pl-2">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0" style={{ backgroundColor: '#DBEAFE', color: colors.info }}>1</div>
            <div>
              <p className="text-xs font-bold uppercase" style={{ color: colors.textMuted }}>Pickup</p>
              <p className="font-bold" style={{ color: colors.textMain }}>Restaurant Location</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0" style={{ backgroundColor: '#FFEDD5', color: colors.brandOrange }}>2</div>
            <div>
              <p className="text-xs font-bold uppercase" style={{ color: colors.textMuted }}>Dropoff</p>
              <p className="font-bold" style={{ color: colors.textMain }}>Customer Address</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={onProgress}
            className="flex-1 py-4 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 hover:opacity-90 transition-all"
            style={{ backgroundColor: headerColor }}
          >
            Update Status <ChevronRight size={18} />
          </button>
          <button 
            onClick={onReject}
            className="px-4 py-4 rounded-xl font-bold"
            style={{ backgroundColor: '#F1F5F9', color: colors.textMuted }}
          >
            <AlertCircle size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

function HexAvailableCard({ order, onAccept, colors }) {
  return (
    <div 
      className="p-5 rounded-[1.5rem] shadow-sm border-2 transition-all hover:shadow-lg"
      style={{ backgroundColor: colors.cardBg, borderColor: 'transparent' }}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl flex items-center justify-center font-black text-lg border" 
               style={{ backgroundColor: '#EFF6FF', color: colors.info, borderColor: '#DBEAFE' }}>
            {order.initial || "R"}
          </div>
          <div>
            <h3 className="font-bold leading-tight" style={{ color: colors.textMain }}>{order.restaurant}</h3>
            <p className="text-xs font-bold mt-0.5" style={{ color: colors.textMuted }}>2.5km • Ready</p>
          </div>
        </div>
        <span className="text-lg font-black" style={{ color: colors.textMain }}>₱45</span>
      </div>

      <div className="p-3 rounded-lg mb-4 border" style={{ backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' }}>
        <p className="text-xs font-bold" style={{ color: colors.textMuted }}>
          <span className="uppercase text-[10px] mr-1 opacity-70">Items:</span>
          {order.items ? order.items.map(i => i.name).join(', ') : "Meal Combo..."}
        </p>
      </div>

      <button 
        onClick={onAccept}
        className="w-full py-3 rounded-xl font-bold shadow-lg transition-all hover:opacity-90"
        style={{ backgroundColor: colors.brandDark, color: '#FFFFFF' }}
      >
        Accept Order
      </button>
    </div>
  );
}

function HexEmptyState({ icon, title, subtitle, btnText, onClick, borderColor, colors }) {
  return (
    <div 
      className="flex flex-col items-center justify-center py-10 px-6 text-center rounded-[2rem] border-2 border-dashed"
      style={{ backgroundColor: colors.cardBg, borderColor: borderColor }}
    >
      <div className="mb-4 p-4 rounded-full" style={{ backgroundColor: '#F8FAFC' }}>{icon}</div>
      <h3 className="text-lg font-black mb-1" style={{ color: colors.textMain }}>{title}</h3>
      <p className="text-sm font-medium max-w-xs mb-6" style={{ color: colors.textMuted }}>{subtitle}</p>
      {btnText && (
        <button 
          onClick={onClick} 
          className="px-6 py-2 font-bold rounded-full text-sm shadow-md hover:scale-105 transition-transform"
          style={{ backgroundColor: colors.brandDark, color: '#FFFFFF' }}
        >
          {btnText}
        </button>
      )}
    </div>
  );
}

function HexActionBtn({ label, icon, color, bg }) {
  return (
    <button 
      className="p-4 rounded-2xl flex flex-col items-center justify-center gap-2 hover:scale-105 transition-transform"
      style={{ backgroundColor: bg, color: color }}
    >
      {icon}
      <span className="text-xs font-bold">{label}</span>
    </button>
  );
}

function SectionHeader({ title, subtitle, colors }) {
  return (
    <div className="mb-4">
      <h2 className="text-xl font-black" style={{ color: colors.textMain }}>{title}</h2>
      <p className="text-sm font-medium" style={{ color: colors.textMuted }}>{subtitle}</p>
    </div>
  );
}