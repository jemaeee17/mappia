import React, { useState, useEffect } from 'react';
import { 
  Bike, MapPin, Navigation, CheckCircle, Clock, 
  DollarSign, Bell, ChevronRight, Map, Package, User, 
  ShoppingBag, ArrowRight, Home, Star,
  TrendingUp, Filter, Search, Compass, Truck, 
  ShieldCheck, MessageSquare, BarChart3, Users, Settings, AlertCircle, XCircle
} from 'lucide-react';

export default function RiderDashboard() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('current');
  const [loading, setLoading] = useState(true);
  const [riderInfo, setRiderInfo] = useState(null);
  const [location, setLocation] = useState({ latitude: null, longitude: null, city: '' });
  
  // Order confirmation and details states
  const [showAcceptConfirm, setShowAcceptConfirm] = useState(false);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  
  // Get rider ID from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const myRiderId = user?.id;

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

  // Fetch rider info and location from backend
  useEffect(() => {
    const fetchRiderInfo = async () => {
      try {
        const token = localStorage.getItem("token");
        if (user && user.id) {
          // Fetch rider info to get current location from database
          const res = await fetch(`http://localhost:5000/api/rider/me`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          if (res.ok) {
            const userData = await res.json();
            setRiderInfo(userData);
            if (userData.latitude && userData.longitude) {
              setLocation({
                latitude: parseFloat(userData.latitude),
                longitude: parseFloat(userData.longitude),
                city: userData.city || ''
              });
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch rider info:", err);
      }
    };
    fetchRiderInfo();
  }, [user]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        const res = await fetch("http://localhost:5000/api/orders/rider", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (res.ok) {
          const data = await res.json();
          console.log('Rider orders fetched:', data);
          console.log('Number of orders:', data?.length || 0);
          setOrders(data || []);
        } else {
          const errorText = await res.text();
          console.error('Failed to fetch rider orders - Status:', res.status);
          console.error('Error response:', errorText);
          setOrders([]);
        }
      } catch (err) {
        console.error("Failed to fetch rider orders:", err);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
    
    // Refresh orders every 5 seconds to catch new assignments
    const interval = setInterval(fetchOrders, 5000);
    
    return () => clearInterval(interval);
  }, []);

useEffect(() => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setLocation(prev => ({ ...prev, latitude, longitude }));

        // Optional: Reverse geocode city name
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          setLocation(prev => ({ ...prev, city: data.address.city || data.address.town || data.address.village || '' }));
          
          // Save location to backend
          if (myRiderId) {
            await fetch(`http://localhost:5000/api/rider/${myRiderId}/update-location`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('token')}`,
              },
              body: JSON.stringify({
                latitude,
                longitude,
                city: data.address.city || data.address.town || data.address.village || ''
              }),
            });
          }
        } catch (err) {
          console.error('Error fetching city name:', err);
        }
      },
      (error) => console.error('Error getting location:', error)
    );
  } else {
    console.log('Geolocation not supported');
  }
}, []);

  // --- DATA LOGIC ---
  // Available orders: orders assigned to this rider with status 'Ready'
  const availableOrders = orders.filter(o => 
    o.status === 'Ready' && o.riderId === user?.id
  );
  // Active orders: orders assigned to this rider that are in progress
  const myActiveOrders = orders.filter(o => 
    o.riderId === user?.id && ['Picked Up', 'On The Way'].includes(o.status)
  );
  // History: completed orders assigned to this rider
  const myHistory = orders.filter(o => 
    o.riderId === user?.id && o.status === 'Delivered'
  );
  const earnings = myHistory.length * 45.00;
  const todaysEarnings = myHistory.slice(0, 3).length * 45.00;

  // Handle accept order click - show confirmation
  const handleAcceptOrderClick = (order) => {
    setSelectedOrder(order);
    setShowAcceptConfirm(true);
  };

  // Confirm accepting the order
  const confirmAcceptOrder = async () => {
    if (!selectedOrder) return;
    
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/orders/${selectedOrder.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'Picked Up' })
      });

      if (res.ok) {
        // Close confirmation modal and open order details
        setShowAcceptConfirm(false);
        
        // Fetch updated order with full details
        const orderRes = await fetch(`http://localhost:5000/api/orders/${selectedOrder.id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        if (orderRes.ok) {
          const updatedOrder = await orderRes.json();
          setSelectedOrder(updatedOrder);
          setShowOrderDetails(true);
          setActiveTab('current');
          
          // Refresh orders list
          const refreshRes = await fetch("http://localhost:5000/api/orders/rider", {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          if (refreshRes.ok) {
            const data = await refreshRes.json();
            setOrders(data || []);
          }
        }
      } else {
        const errorText = await res.text();
        alert(`Failed to accept order: ${errorText}`);
      }
    } catch (err) {
      console.error('Error accepting order:', err);
      alert(`Error: ${err.message || 'Failed to accept order'}`);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No token found");
        return;
      }

      const res = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        // Refresh orders from server to get updated data
        const refreshRes = await fetch("http://localhost:5000/api/orders/rider", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (refreshRes.ok) {
          const data = await refreshRes.json();
          setOrders(data || []);
        } else {
          console.error("Failed to refresh orders:", await refreshRes.text());
        }
      } else {
        const errorText = await res.text();
        console.error("Failed to update order status:", res.status, errorText);
        alert(`Failed to update order status: ${errorText}`);
      }
    } catch (err) {
      console.error("Failed to update order status:", err);
      alert(`Error: ${err.message || 'Failed to update order status'}`);
    }
  };

  const handleProgressStatus = (id, currentStatus) => {
    if (currentStatus === 'Picked Up') updateOrderStatus(id, 'On The Way');
    if (currentStatus === 'On The Way') updateOrderStatus(id, 'Delivered');
  };

  const handleRejectOrder = async (id) => {
    // When rejecting, remove rider assignment by setting riderId to null
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ status: 'Ready', riderId: null })
      });

      if (res.ok) {
        // Refresh orders
        const fetchOrders = async () => {
          try {
            const res = await fetch("http://localhost:5000/api/orders/rider", {
              headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`
              }
            });
            if (res.ok) {
              const data = await res.json();
              setOrders(data || []);
            }
          } catch (err) {
            console.error("Failed to refresh orders:", err);
          }
        };
        fetchOrders();
      }
    } catch (err) {
      console.error("Failed to reject order:", err);
    }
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
                      onView={() => {
                        setSelectedOrder(order);
                        setShowOrderDetails(true);
                      }}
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
                        onAccept={() => handleAcceptOrderClick(order)}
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
                        <p className="font-bold" style={{ color: colors.textMain }}>{order.restaurant?.name || order.restaurant || 'Unknown Restaurant'}</p>
                        <p className="text-xs" style={{ color: colors.textMuted }}>Delivered • {new Date(order.updatedAt || order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>
                    <span className="font-black text-lg" style={{ color: colors.success }}>₱{typeof order.total === 'number' ? order.total.toFixed(2) : parseFloat(order.total || 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: EARNINGS & ACTIONS */}
          <div className="space-y-6">
            {/* Location Card */}
            <div className="rounded-3xl p-6 shadow-xl border-2" style={{ backgroundColor: colors.cardBg, borderColor: colors.info }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl" style={{ backgroundColor: '#EFF6FF', color: colors.info }}>
                  <MapPin size={24} />
                </div>
                <div>
                  <h3 className="font-black text-lg" style={{ color: colors.textMain }}>My Location</h3>
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.textMuted }}>Current Position</p>
                </div>
              </div>
              
              {location.latitude && location.longitude ? (
                <div className="space-y-3">
                  <div className="p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
                    <p className="text-xs font-bold uppercase mb-1" style={{ color: colors.textMuted }}>Coordinates</p>
                    <p className="font-mono text-sm font-bold" style={{ color: colors.textMain }}>
                      {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                    </p>
                  </div>
                  {location.city && (
                    <div className="p-3 rounded-lg" style={{ backgroundColor: '#F8FAFC' }}>
                      <p className="text-xs font-bold uppercase mb-1" style={{ color: colors.textMuted }}>City</p>
                      <p className="text-sm font-bold" style={{ color: colors.textMain }}>{location.city}</p>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs" style={{ color: colors.success }}>
                    <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: colors.success }}></div>
                    <span className="font-bold">Location Active</span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm font-medium mb-2" style={{ color: colors.textMuted }}>Location not set</p>
                  <p className="text-xs" style={{ color: colors.textMuted }}>Waiting for GPS...</p>
                </div>
              )}
            </div>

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

      {/* Accept Order Confirmation Modal */}
      {showAcceptConfirm && selectedOrder && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" style={{ zIndex: 10000 }}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-gray-200"
                 style={{ background: `linear-gradient(135deg, ${colors.info} 0%, #2563EB 100%)`, color: 'white', borderRadius: '0.75rem 0.75rem 0 0' }}>
              <div>
                <h3 className="text-xl font-bold">Accept Order?</h3>
                <p className="text-sm opacity-90 mt-1">Confirm to accept this delivery</p>
              </div>
              <button 
                onClick={() => {
                  setShowAcceptConfirm(false);
                  setSelectedOrder(null);
                }} 
                className="p-2 hover:bg-white/20 rounded-lg transition"
              >
                <XCircle size={24} className="text-white" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="text-sm font-bold text-gray-500 uppercase mb-2">Order Details</p>
                <p className="text-base font-bold text-gray-800 mb-2">
                  Order #{selectedOrder.id?.slice(0, 8).toUpperCase() || '---'}
                </p>
                <p className="text-sm text-gray-600">Restaurant: {selectedOrder.restaurant?.name || 'Unknown'}</p>
                <p className="text-sm text-gray-600">Customer: {selectedOrder.customer?.name || 'Unknown'}</p>
                <p className="text-sm text-gray-600">Total: ₱{typeof selectedOrder.total === 'number' ? selectedOrder.total.toFixed(2) : parseFloat(selectedOrder.total || 0).toFixed(2)}</p>
              </div>

              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <p className="text-xs text-blue-700 font-medium">
                  <CheckCircle size={16} className="inline mr-1" />
                  After accepting, the order status will be updated to "Picked Up"
                </p>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 bg-gray-50 flex gap-3" style={{ borderRadius: '0 0 0.75rem 0.75rem' }}>
              <button
                onClick={() => {
                  setShowAcceptConfirm(false);
                  setSelectedOrder(null);
                }}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmAcceptOrder}
                className="flex-1 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                style={{ backgroundColor: colors.info }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#2563EB'}
                onMouseLeave={(e) => e.target.style.backgroundColor = colors.info}
              >
                Accept Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Page/Modal */}
      {showOrderDetails && selectedOrder && (
        <OrderDetailsModal 
          order={selectedOrder}
          onClose={() => {
            setShowOrderDetails(false);
            setSelectedOrder(null);
          }}
          onStatusUpdate={async (newStatus) => {
            await updateOrderStatus(selectedOrder.id, newStatus);
            // Refresh order details
            const token = localStorage.getItem("token");
            const orderRes = await fetch(`http://localhost:5000/api/orders/${selectedOrder.id}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (orderRes.ok) {
              const updatedOrder = await orderRes.json();
              setSelectedOrder(updatedOrder);
              // Refresh orders list
              const refreshRes = await fetch("http://localhost:5000/api/orders/rider", {
                headers: { Authorization: `Bearer ${token}` }
              });
              if (refreshRes.ok) {
                const data = await refreshRes.json();
                setOrders(data || []);
              }
              // Show success message if delivered
              if (newStatus === 'Delivered') {
                setShowSuccessMessage(true);
                setTimeout(() => setShowSuccessMessage(false), 3000);
              }
            }
          }}
          colors={colors}
        />
      )}

      {/* Success Message Toast */}
      {showSuccessMessage && (
        <div className="fixed top-4 right-4 z-[10001] animate-in slide-in-from-top duration-300">
          <div className="bg-white rounded-xl shadow-2xl border-2 border-green-500 p-4 flex items-center gap-4 min-w-[300px] max-w-md">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle size={24} className="text-green-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-gray-800 mb-1">Order Delivered!</h4>
              <p className="text-sm text-gray-600">
                Restaurant has been notified
              </p>
            </div>
            <button
              onClick={() => setShowSuccessMessage(false)}
              className="flex-shrink-0 p-1 hover:bg-gray-100 rounded-full transition"
            >
              <XCircle size={20} className="text-gray-400" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Order Details Modal Component
function OrderDetailsModal({ order, onClose, onStatusUpdate, colors }) {
  const [showMap, setShowMap] = useState(false);
  const [mapCoordinates, setMapCoordinates] = useState({ lat: null, lon: null });
  const [isGeocoding, setIsGeocoding] = useState(false);
  const customerAddress = order.address || 'Address not provided';
  
  // Get customer coordinates from order or customer profile
  const customerLat = order.customer?.latitude ? parseFloat(order.customer.latitude) : null;
  const customerLon = order.customer?.longitude ? parseFloat(order.customer.longitude) : null;

  // Auto-show map when status is "On The Way"
  useEffect(() => {
    if (order.status === 'On The Way') {
      setShowMap(true);
    }
  }, [order.status]);

  // Geocode address if coordinates not available
  useEffect(() => {
    if (showMap && order.status === 'On The Way') {
      // First, try to use customer's stored coordinates
      if (customerLat && customerLon && !isNaN(customerLat) && !isNaN(customerLon)) {
        console.log('Using customer coordinates:', customerLat, customerLon);
        setMapCoordinates({ lat: customerLat, lon: customerLon });
        setIsGeocoding(false);
      } 
      // If no coordinates, try geocoding the address
      else if (customerAddress && customerAddress !== 'Address not provided') {
        console.log('Geocoding address:', customerAddress);
        setIsGeocoding(true);
        
        // Try multiple geocoding strategies
        const geocodeStrategies = [
          // Strategy 1: Full address with Philippines
          `${customerAddress}, Philippines`,
          // Strategy 2: City and province only
          customerAddress.split(',').slice(-2).join(',').trim() + ', Philippines',
          // Strategy 3: City name only
          customerAddress.split(',').slice(-2, -1).join(',').trim() + ', Philippines',
          // Strategy 4: Just the city name
          customerAddress.match(/Bago City|Bago/i)?.[0] || 'Bago City, Negros Occidental, Philippines',
        ].filter(Boolean);

        let strategyIndex = 0;
        
        const tryGeocode = (query) => {
          return fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1&addressdetails=1&countrycodes=ph`, {
            headers: {
              'User-Agent': 'Mappia-Delivery-App/1.0'
            }
          })
            .then(res => {
              if (!res.ok) {
                throw new Error(`Geocoding failed: ${res.status}`);
              }
              return res.json();
            });
        };

        const attemptGeocoding = async () => {
          try {
            for (let i = 0; i < geocodeStrategies.length; i++) {
              const query = geocodeStrategies[i];
              console.log(`Trying geocoding strategy ${i + 1}:`, query);
              
              // Add delay between requests to respect rate limiting
              if (i > 0) {
                await new Promise(resolve => setTimeout(resolve, 1000));
              }
              
              const data = await tryGeocode(query);
              console.log(`Geocoding response (strategy ${i + 1}):`, data);
              
              if (data && data.length > 0 && data[0].lat && data[0].lon) {
                const lat = parseFloat(data[0].lat);
                const lon = parseFloat(data[0].lon);
                if (!isNaN(lat) && !isNaN(lon)) {
                  setMapCoordinates({ lat, lon });
                  console.log('Geocoded coordinates:', lat, lon);
                  setIsGeocoding(false);
                  return; // Success, exit
                }
              }
            }
            
            // If all strategies failed, try a fallback: use restaurant location or city center
            console.warn('All geocoding strategies failed, using fallback');
            if (order.restaurant?.latitude && order.restaurant?.longitude) {
              const restLat = parseFloat(order.restaurant.latitude);
              const restLon = parseFloat(order.restaurant.longitude);
              if (!isNaN(restLat) && !isNaN(restLon)) {
                console.log('Using restaurant location as fallback');
                setMapCoordinates({ lat: restLat, lon: restLon });
              }
            } else {
              // Last resort: Use a known location in Bago City, Negros Occidental
              console.log('Using Bago City center as last resort');
              setMapCoordinates({ lat: 10.5112, lon: 122.8547 }); // Approximate center of Bago City
            }
            setIsGeocoding(false);
          } catch (err) {
            console.error('Geocoding error:', err);
            // Fallback to restaurant location or city center
            if (order.restaurant?.latitude && order.restaurant?.longitude) {
              const restLat = parseFloat(order.restaurant.latitude);
              const restLon = parseFloat(order.restaurant.longitude);
              if (!isNaN(restLat) && !isNaN(restLon)) {
                setMapCoordinates({ lat: restLat, lon: restLon });
              }
            } else {
              setMapCoordinates({ lat: 10.5112, lon: 122.8547 }); // Bago City center
            }
            setIsGeocoding(false);
          }
        };

        // Start geocoding with a delay
        setTimeout(attemptGeocoding, 1000);
      } 
      // If still no coordinates, try using restaurant location as fallback
      else if (order.restaurant?.latitude && order.restaurant?.longitude) {
        console.log('Using restaurant coordinates as fallback');
        const restLat = parseFloat(order.restaurant.latitude);
        const restLon = parseFloat(order.restaurant.longitude);
        if (!isNaN(restLat) && !isNaN(restLon)) {
          setMapCoordinates({ lat: restLat, lon: restLon });
        }
        setIsGeocoding(false);
      } else {
        console.warn('No coordinates available for map');
        setIsGeocoding(false);
      }
    }
  }, [showMap, order.status, customerLat, customerLon, customerAddress, order.restaurant]);

  const handleStatusClick = (newStatus) => {
    if (window.confirm(`Update order status to "${newStatus}"?`)) {
      onStatusUpdate(newStatus);
      // Map will auto-show via useEffect when status changes to "On The Way"
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 overflow-y-auto" style={{ zIndex: 10001 }}>
      <div className="min-h-screen flex items-center justify-center p-4 py-8">
        <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl my-8">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-200 flex-shrink-0"
               style={{ background: `linear-gradient(135deg, ${colors.brandOrange} 0%, #E85D04 100%)`, color: 'white', borderRadius: '0.75rem 0.75rem 0 0' }}>
            <div>
              <h2 className="text-2xl font-bold">Order Details</h2>
              <p className="text-sm opacity-90 mt-1">Order #{order.id?.slice(0, 8).toUpperCase() || '---'}</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition"
            >
              <XCircle size={24} className="text-white" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6 max-h-[calc(100vh-200px)]">
            {/* Order Status Badge */}
            <div className="mb-6">
              <div className={`inline-block px-4 py-2 rounded-lg font-bold text-sm ${
                order.status === 'Picked Up' ? 'bg-purple-100 text-purple-700' :
                order.status === 'On The Way' ? 'bg-orange-100 text-orange-700' :
                order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                'bg-blue-100 text-blue-700'
              }`}>
                Status: {order.status}
              </div>
            </div>

            {/* Restaurant Info */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600">
                  R
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500">Pickup Location</p>
                  <p className="font-bold text-gray-800">{order.restaurant?.name || 'Unknown Restaurant'}</p>
                </div>
              </div>
              {order.restaurant?.latitude && order.restaurant?.longitude && (
                <p className="text-xs text-gray-500 ml-15">
                  📍 {order.restaurant.latitude}, {order.restaurant.longitude}
                </p>
              )}
            </div>

            {/* Customer Info */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4 border border-gray-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center font-bold text-orange-600">
                  C
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500">Delivery Location</p>
                  <p className="font-bold text-gray-800">{order.customer?.name || 'Unknown Customer'}</p>
                  <p className="text-sm text-gray-600 mt-1">{customerAddress}</p>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-lg p-4 mb-4 border-2 border-gray-200">
              <p className="text-sm font-bold text-gray-500 uppercase mb-3">Order Items</p>
              {order.items && Array.isArray(order.items) && order.items.length > 0 ? (
                <div className="space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                        <span className="text-sm font-medium text-gray-800">{item.name || item}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-500">x{item.quantity || 1}</span>
                        <span className="text-sm font-bold text-gray-800">
                          ₱{typeof item.price === 'number' ? (item.price * (item.quantity || 1)).toFixed(2) : '0.00'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No items found</p>
              )}
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-lg p-4 mb-6 border-2 border-gray-200">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-bold">₱{typeof order.subtotal === 'number' ? order.subtotal.toFixed(2) : '0.00'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery Fee</span>
                  <span className="font-bold text-green-600">₱{typeof order.deliveryFee === 'number' ? order.deliveryFee.toFixed(2) : '2.00'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Service Fee</span>
                  <span className="font-bold">₱{typeof order.serviceFee === 'number' ? order.serviceFee.toFixed(2) : '1.50'}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-gray-300">
                  <span>Total</span>
                  <span className="text-orange-600">₱{typeof order.total === 'number' ? order.total.toFixed(2) : '0.00'}</span>
                </div>
              </div>
            </div>

            {/* Map Section - Show when status is "On The Way" */}
            {order.status === 'On The Way' && showMap && (
              <div className="bg-white rounded-lg p-4 mb-6 border-2 border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-bold text-gray-700 uppercase">Customer Location Map</p>
                  <button
                    onClick={() => setShowMap(false)}
                    className="text-xs text-gray-500 hover:text-gray-700"
                  >
                    Hide Map
                  </button>
                </div>
                <div className="rounded-lg overflow-hidden border border-gray-300" style={{ height: '300px' }}>
                  {isGeocoding ? (
                    <div className="flex items-center justify-center h-full bg-gray-100">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
                        <p className="text-sm text-gray-600">Loading map...</p>
                        <p className="text-xs text-gray-500 mt-2">Geocoding address...</p>
                      </div>
                    </div>
                  ) : mapCoordinates.lat && mapCoordinates.lon ? (
                    <iframe
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      style={{ border: 0 }}
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${mapCoordinates.lon - 0.01},${mapCoordinates.lat - 0.01},${mapCoordinates.lon + 0.01},${mapCoordinates.lat + 0.01}&layer=mapnik&marker=${mapCoordinates.lat},${mapCoordinates.lon}`}
                      allowFullScreen
                      title="Customer Location Map"
                    ></iframe>
                  ) : (
                    <div className="flex items-center justify-center h-full bg-gray-100">
                      <div className="text-center p-4 max-w-sm">
                        <MapPin size={48} className="mx-auto mb-3 text-gray-400" />
                        <p className="text-sm text-gray-700 font-bold mb-2">Map Unavailable</p>
                        <p className="text-xs text-gray-600 mb-3">Address: {customerAddress}</p>
                        <div className="text-xs text-gray-500 space-y-1 mb-4">
                          <p>• Customer coordinates not available</p>
                          <p>• Could not geocode address</p>
                          {customerAddress === 'Address not provided' && (
                            <p className="text-orange-600 font-bold">⚠️ No address provided by customer</p>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            // Reset and retry geocoding with improved strategies
                            setMapCoordinates({ lat: null, lon: null });
                            setIsGeocoding(true);
                            
                            if (customerAddress && customerAddress !== 'Address not provided') {
                              const geocodeStrategies = [
                                `${customerAddress}, Philippines`,
                                customerAddress.split(',').slice(-2).join(',').trim() + ', Philippines',
                                customerAddress.split(',').slice(-2, -1).join(',').trim() + ', Philippines',
                                customerAddress.match(/Bago City|Bago/i)?.[0] || 'Bago City, Negros Occidental, Philippines',
                              ].filter(Boolean);

                              const tryGeocode = async (query) => {
                                const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1&addressdetails=1&countrycodes=ph`, {
                                  headers: { 'User-Agent': 'Mappia-Delivery-App/1.0' }
                                });
                                return res.json();
                              };

                              const attemptGeocoding = async () => {
                                try {
                                  for (let i = 0; i < geocodeStrategies.length; i++) {
                                    const query = geocodeStrategies[i];
                                    console.log(`Retry geocoding strategy ${i + 1}:`, query);
                                    
                                    if (i > 0) await new Promise(resolve => setTimeout(resolve, 1000));
                                    
                                    const data = await tryGeocode(query);
                                    if (data && data.length > 0 && data[0].lat && data[0].lon) {
                                      const lat = parseFloat(data[0].lat);
                                      const lon = parseFloat(data[0].lon);
                                      if (!isNaN(lat) && !isNaN(lon)) {
                                        setMapCoordinates({ lat, lon });
                                        setIsGeocoding(false);
                                        return;
                                      }
                                    }
                                  }
                                  
                                  // Fallback to restaurant or city center
                                  if (order.restaurant?.latitude && order.restaurant?.longitude) {
                                    const restLat = parseFloat(order.restaurant.latitude);
                                    const restLon = parseFloat(order.restaurant.longitude);
                                    if (!isNaN(restLat) && !isNaN(restLon)) {
                                      setMapCoordinates({ lat: restLat, lon: restLon });
                                    }
                                  } else {
                                    setMapCoordinates({ lat: 10.5112, lon: 122.8547 }); // Bago City center
                                  }
                                  setIsGeocoding(false);
                                } catch (err) {
                                  console.error('Retry geocoding error:', err);
                                  setIsGeocoding(false);
                                }
                              };

                              attemptGeocoding();
                            } else {
                              setIsGeocoding(false);
                            }
                          }}
                          className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-lg transition-colors"
                        >
                          Retry Geocoding
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Status Update Buttons */}
            <div className="space-y-3">
              {order.status === 'Picked Up' && (
                <button
                  onClick={() => handleStatusClick('On The Way')}
                  className="w-full py-4 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 hover:opacity-90 transition-all"
                  style={{ backgroundColor: colors.brandOrange }}
                >
                  <Truck size={20} /> Start Delivery
                </button>
              )}
              {order.status === 'On The Way' && (
                <>
                  <button
                    onClick={() => setShowMap(!showMap)}
                    className="w-full py-3 rounded-xl font-bold border-2 flex items-center justify-center gap-2 transition-all mb-3"
                    style={{ 
                      borderColor: colors.info, 
                      color: colors.info,
                      backgroundColor: '#EFF6FF'
                    }}
                  >
                    <Map size={20} /> {showMap ? 'Hide' : 'Show'} Customer Location
                  </button>
                  <button
                    onClick={() => handleStatusClick('Delivered')}
                    className="w-full py-4 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 hover:opacity-90 transition-all"
                    style={{ backgroundColor: colors.success }}
                  >
                    <CheckCircle size={20} /> Mark as Delivered
                  </button>
                </>
              )}
              {order.status === 'Delivered' && (
                <div className="bg-green-50 rounded-lg p-4 border-2 border-green-200 text-center">
                  <CheckCircle size={32} className="mx-auto mb-2 text-green-600" />
                  <p className="font-bold text-green-700">Order Completed!</p>
                  <p className="text-sm text-green-600 mt-1">Restaurant has been notified</p>
                </div>
              )}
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

function HexActiveCard({ order, onView, colors }) {
  // Dynamic header color based on status
  let headerColor = colors.info;
  if (order.status === 'Picked Up') headerColor = '#8B5CF6'; // Purple
  if (order.status === 'On The Way') headerColor = colors.brandOrange;

  const restaurantName = order.restaurant?.name || order.restaurant || 'Unknown Restaurant';
  const orderTotal = typeof order.total === 'number' ? order.total.toFixed(2) : parseFloat(order.total || 0).toFixed(2);

  return (
    <div 
      className="rounded-[2rem] shadow-xl overflow-hidden cursor-pointer hover:shadow-2xl transition-all"
      style={{ backgroundColor: colors.cardBg }}
      onClick={onView}
    >
      {/* Bold Header */}
      <div className="p-6 text-white" style={{ backgroundColor: headerColor }}>
        <div className="flex justify-between items-start">
          <div>
            <span className="inline-block px-3 py-1 rounded-lg text-xs font-bold uppercase mb-2" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
              {order.status}
            </span>
            <h3 className="text-xl font-black">{restaurantName}</h3>
            <p className="opacity-90 text-sm mt-1">Order #{order.id?.slice(0, 8).toUpperCase() || '---'}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black">₱{orderTotal}</p>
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
              <p className="font-bold" style={{ color: colors.textMain }}>{restaurantName}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0" style={{ backgroundColor: '#FFEDD5', color: colors.brandOrange }}>2</div>
            <div>
              <p className="text-xs font-bold uppercase" style={{ color: colors.textMuted }}>Dropoff</p>
              <p className="font-bold" style={{ color: colors.textMain }}>{order.customer?.name || 'Customer'}</p>
              <p className="text-xs text-gray-500 mt-1">{order.address || 'Address not provided'}</p>
            </div>
          </div>
        </div>

        <button 
          className="w-full py-4 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 hover:opacity-90 transition-all"
          style={{ backgroundColor: headerColor }}
        >
          View Details <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

function HexAvailableCard({ order, onAccept, colors }) {
  const restaurantName = order.restaurant?.name || order.restaurant || 'Unknown Restaurant';
  const restaurantInitial = restaurantName.charAt(0).toUpperCase();
  const orderTotal = typeof order.total === 'number' ? order.total.toFixed(2) : parseFloat(order.total || 0).toFixed(2);
  const itemsList = order.items && Array.isArray(order.items) 
    ? order.items.map(i => i.name || i).slice(0, 3).join(', ') + (order.items.length > 3 ? '...' : '')
    : 'Meal Combo...';

  return (
    <div 
      className="p-5 rounded-[1.5rem] shadow-sm border-2 transition-all hover:shadow-lg"
      style={{ backgroundColor: colors.cardBg, borderColor: 'transparent' }}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl flex items-center justify-center font-black text-lg border" 
               style={{ backgroundColor: '#EFF6FF', color: colors.info, borderColor: '#DBEAFE' }}>
            {restaurantInitial}
          </div>
          <div>
            <h3 className="font-bold leading-tight" style={{ color: colors.textMain }}>{restaurantName}</h3>
            <p className="text-xs font-bold mt-0.5" style={{ color: colors.textMuted }}>Ready for pickup</p>
          </div>
        </div>
        <span className="text-lg font-black" style={{ color: colors.textMain }}>₱{orderTotal}</span>
      </div>

      <div className="p-3 rounded-lg mb-4 border" style={{ backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' }}>
        <p className="text-xs font-bold" style={{ color: colors.textMuted }}>
          <span className="uppercase text-[10px] mr-1 opacity-70">Items:</span>
          {itemsList}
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