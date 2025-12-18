import React, { useState, useEffect } from 'react';
import { useMappia } from '../context/MockContext';
import { 
  DollarSign, ClipboardList, ChefHat, CheckCircle, Clock, 
  User, Utensils, AlertCircle, MapPin, ArrowRight, Activity,
  Plus, Edit, Trash2, Bell, TrendingUp, Package, BarChart,
  XCircle, Check, Filter, Search, Eye, ShoppingCart, Coffee,
  Pizza, Menu as MenuIcon, Heart, Loader2, Home, Settings, ChartBar
} from 'lucide-react';

export default function RestaurantDashboard() {
  const { orders = [], updateOrderStatus, menuItems = [], addMenuItem, updateMenuItem, deleteMenuItem } = useMappia();
  const myRestaurantId = 1; // Static ID for demo
  
  // State for different sections
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', price: '', description: '', category: 'Main Course', image: '', available: true });
  const [editingItem, setEditingItem] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filter logic - with safe defaults
  const myOrders = orders?.filter(o => o.restaurantId === myRestaurantId) || [];
  const myMenuItems = menuItems?.filter(m => m.restaurantId === myRestaurantId) || [];
  
  // Analytics - with safe defaults
  const revenue = myOrders.reduce((acc, o) => acc + (o.total || 0), 0);
  const activeCount = myOrders.filter(o => o.status !== 'Delivered' && o.status !== 'Ready').length;
  const completedCount = myOrders.filter(o => o.status === 'Delivered').length;
  const readyCount = myOrders.filter(o => o.status === 'Ready').length;
  
  // Counts for kanban columns
  const newOrdersCount = myOrders.filter(o => o.status === 'Pending').length;
  const preparingCount = myOrders.filter(o => o.status === 'Preparing').length;
  
  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);
  
  // Real-time notifications
  useEffect(() => {
    if (isLoading) return;
    
    // Simulate real-time notifications
    const interval = setInterval(() => {
      const pendingOrders = myOrders.filter(o => o.status === 'Pending');
      if (pendingOrders.length > 0 && notifications.length < pendingOrders.length) {
        const newNotification = {
          id: Date.now(),
          message: `New order received: Order #${pendingOrders[0].id}`,
          type: 'new_order',
          time: 'Just now'
        };
        setNotifications(prev => [newNotification, ...prev]);
      }
    }, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, [myOrders, notifications.length, isLoading]);

  // Status progression handler
  const handleStatus = (id, currentStatus) => {
    if (currentStatus === 'Pending') updateOrderStatus(id, 'Preparing');
    if (currentStatus === 'Preparing') updateOrderStatus(id, 'Ready'); 
    if (currentStatus === 'Ready') updateOrderStatus(id, 'Delivered');
  };

  const rejectOrder = (id) => {
    updateOrderStatus(id, 'Cancelled');
  };

  // Menu item handlers
  const handleAddItem = () => {
    if (newItem.name && newItem.price) {
      addMenuItem({
        ...newItem,
        restaurantId: myRestaurantId,
        price: parseFloat(newItem.price)
      });
      setNewItem({ name: '', price: '', description: '', category: 'Main Course', image: '', available: true });
      setShowAddItemModal(false);
    }
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
    setNewItem(item);
    setShowAddItemModal(true);
  };

  const handleUpdateItem = () => {
    if (editingItem && newItem.name && newItem.price) {
      updateMenuItem(editingItem.id, {
        ...newItem,
        price: parseFloat(newItem.price)
      });
      setEditingItem(null);
      setNewItem({ name: '', price: '', description: '', category: 'Main Course', image: '', available: true });
      setShowAddItemModal(false);
    }
  };

  const handleDeleteItem = (id) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      deleteMenuItem(id);
    }
  };

  // Popular items analytics
  const popularItems = myMenuItems.slice(0, 5).map(item => ({
    ...item,
    orders: Math.floor(Math.random() * 50) + 10 // Mock data
  })).sort((a, b) => b.orders - a.orders);

  // Mappia Theme Colors
  const theme = {
    orange: '#FF6B35',
    teal: '#008080',
    bg: '#F8F9FA'
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
          <p className="text-gray-600 font-medium">Loading restaurant dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-sans bg-[#F8F9FA] pb-20 md:pb-0">
      
      {/* --- MODALS --- */}
      {showAddItemModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">
                {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
              </h3>
              <button onClick={() => { setShowAddItemModal(false); setEditingItem(null); }} className="p-2 hover:bg-gray-100 rounded-lg">
                <XCircle size={20} className="text-gray-400" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
                <input
                  type="text"
                  value={newItem.name}
                  onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholder="e.g., Classic Burger"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                <input
                  type="number"
                  value={newItem.price}
                  onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholder="9.99"
                  step="0.01"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newItem.description}
                  onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  rows="3"
                  placeholder="Describe the item..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={newItem.category}
                  onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="Main Course">Main Course</option>
                  <option value="Appetizers">Appetizers</option>
                  <option value="Desserts">Desserts</option>
                  <option value="Beverages">Beverages</option>
                  <option value="Sides">Sides</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                <input
                  type="text"
                  value={newItem.image}
                  onChange={(e) => setNewItem({...newItem, image: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={newItem.available}
                  onChange={(e) => setNewItem({...newItem, available: e.target.checked})}
                  className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                />
                <label className="ml-2 text-sm text-gray-700">Available for ordering</label>
              </div>
            </div>
            
            <div className="mt-8 flex gap-3">
              <button
                onClick={editingItem ? handleUpdateItem : handleAddItem}
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-lg transition-colors"
              >
                {editingItem ? 'Update Item' : 'Add Item'}
              </button>
              <button
                onClick={() => { setShowAddItemModal(false); setEditingItem(null); }}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* --- VIBRANT BACKGROUND HEADER --- */}
      <div 
        className="absolute top-0 left-0 w-full h-64 md:h-80 rounded-b-[40px] shadow-lg z-0"
        style={{ 
          background: `linear-gradient(135deg, ${theme.orange} 0%, #FF9E6D 100%)` 
        }}
      ></div>
      
      {/* --- MAIN CONTENT CONTAINER --- */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 pb-12">
        
        {/* HEADER WITH NAVIGATION - MOBILE FRIENDLY */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 md:mb-10 gap-4 md:gap-6">
            <div className="flex items-center gap-3 md:gap-4 text-white w-full md:w-auto justify-between">
              <div className="flex items-center gap-3 md:gap-4">
                <div className="bg-white/20 p-2 md:p-3 rounded-2xl backdrop-blur-md border border-white/40 shadow-inner">
                  <ChefHat className="w-8 h-8 md:w-10 md:h-10 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tight drop-shadow-sm">Mappia <span className="font-light opacity-90">Partner</span></h1>
                  <div className="flex flex-wrap items-center gap-2 text-orange-100 font-medium mt-1">
                    <span className="bg-white/20 px-2 py-0.5 rounded text-xs border border-white/20">Open Now</span>
                    <span className="flex items-center gap-1 text-sm"><MapPin size={12} className="md:size-14"/> Taguig Branch</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6 w-full md:w-auto hidden md:flex mt-4 md:mt-0">
              {/* Notification Bell */}
              <div className="relative">
                <button className="p-2 bg-white/20 rounded-full backdrop-blur-md border border-white/30">
                  <Bell size={20} className="text-white" />
                </button>
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </div>
              
              {/* Restaurant Info */}
              <div className="flex items-center gap-3 bg-white/10 p-2 pl-4 md:pl-5 rounded-full backdrop-blur-md border border-white/30 shadow-lg w-full md:w-auto">
                <div className="text-right">
                  <p className="text-sm font-bold text-white leading-tight">Burger King</p>
                  <p className="text-[10px] text-orange-100 font-mono tracking-wider">ID: #8832</p>
                </div>
                <div className="h-10 w-10 md:h-12 md:w-12 bg-white rounded-full flex items-center justify-center border-4 border-orange-300/50 shadow-md">
                  <span className="text-[#FF6B35] font-black text-lg md:text-xl">BK</span>
                </div>
              </div>
            </div>
          </div>

        {/* DESKTOP NAVIGATION ONLY - Mobile uses bottom nav */}
        <div className="hidden md:flex flex-wrap gap-2 bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 mb-8">
          {['dashboard', 'menu', 'analytics', 'settings'].map((tab) => (
            <button
              key={tab}
              onClick={() => {setActiveTab(tab); setIsMobileMenuOpen(false);}}
              className={`px-6 py-3 rounded-xl font-bold text-sm capitalize transition-all whitespace-nowrap ${
                activeTab === tab 
                  ? 'bg-white text-orange-600 shadow-lg' 
                  : 'text-white hover:bg-white/20'
              }`}
            >
              {tab === 'dashboard' && 'Dashboard'}
              {tab === 'menu' && 'Menu Management'}
              {tab === 'analytics' && 'Analytics'}
              {tab === 'settings' && 'Settings'}
            </button>
          ))}
        </div>

        {/* DASHBOARD TAB - RESPONSIVE GRID */}
        {activeTab === 'dashboard' && (
          <>
            {/* 1. KPI STATS - RESPONSIVE GRID */}
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6 mb-8 md:mb-12">
              {/* Revenue */}
              <div className="bg-white rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-xl border-l-4 md:border-l-8 border-[#FF6B35] flex items-center justify-between hover:-translate-y-1 transition-transform duration-300">
                <div>
                  <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 md:mb-2">Revenue</p>
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-gray-800 flex items-baseline gap-1">
                    <span className="text-sm md:text-base text-gray-400 font-normal align-top">$</span>
                    {revenue.toFixed(2)}
                  </h2>
                </div>
                <div className="h-12 w-12 md:h-16 md:w-16 rounded-xl md:rounded-2xl bg-[#FFF0EB] text-[#FF6B35] flex items-center justify-center shadow-inner">
                  <DollarSign className="w-6 h-6 md:w-8 md:h-8" />
                </div>
              </div>

              {/* Active Orders */}
              <div className="bg-white rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-xl border-l-4 md:border-l-8 border-[#008080] flex items-center justify-between hover:-translate-y-1 transition-transform duration-300">
                <div>
                  <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 md:mb-2">Active</p>
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-gray-800">{activeCount}</h2>
                </div>
                <div className="h-12 w-12 md:h-16 md:w-16 rounded-xl md:rounded-2xl bg-[#E6F2F2] text-[#008080] flex items-center justify-center shadow-inner">
                  <Activity className="w-6 h-6 md:w-8 md:h-8" />
                </div>
              </div>

              {/* Ready for Pickup */}
              <div className="bg-white rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-xl border-l-4 md:border-l-8 border-yellow-500 flex items-center justify-between hover:-translate-y-1 transition-transform duration-300">
                <div>
                  <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 md:mb-2">Ready</p>
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-gray-800">{readyCount}</h2>
                </div>
                <div className="h-12 w-12 md:h-16 md:w-16 rounded-xl md:rounded-2xl bg-yellow-50 text-yellow-600 flex items-center justify-center shadow-inner">
                  <Package className="w-6 h-6 md:w-8 md:h-8" />
                </div>
              </div>

              {/* Completed */}
              <div className="bg-white rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-xl border-l-4 md:border-l-8 border-indigo-500 flex items-center justify-between hover:-translate-y-1 transition-transform duration-300">
                <div>
                  <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 md:mb-2">Completed</p>
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-gray-800">{completedCount}</h2>
                </div>
                <div className="h-12 w-12 md:h-16 md:w-16 rounded-xl md:rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-inner">
                  <CheckCircle className="w-6 h-6 md:w-8 md:h-8" />
                </div>
              </div>
            </div>

            {/* 2. KANBAN BOARD - RESPONSIVE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8 h-full items-start mb-8 md:mb-12">
              
              {/* COLUMN: NEW ORDERS */}
              <KanbanColumn 
                title="New Orders" 
                count={newOrdersCount}
                icon={<AlertCircle size={18} className="md:size-20" />}
                headerColor="bg-yellow-100 text-yellow-800 border-yellow-200"
                badgeColor={newOrdersCount === 0 ? "bg-yellow-200 text-yellow-900" : "bg-orange-500 text-white"} // Black text for 0
                columnBg="bg-yellow-100" // Increased tint
              >
                {myOrders.filter(o => o.status === 'Pending').map(order => (
                  <OrderCard 
                    key={order.id} 
                    order={order} 
                    actionLabel="Accept"
                    secondaryActionLabel="Reject"
                    onAction={() => handleStatus(order.id, 'Pending')}
                    onSecondaryAction={() => rejectOrder(order.id)}
                    color="#FF6B35"
                    btnClass="bg-orange-500 hover:bg-orange-600 text-white shadow-orange-200 text-xs md:text-sm"
                    secondaryBtnClass="bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs md:text-sm"
                    cardBg="bg-white"
                  />
                ))}
                {newOrdersCount === 0 && <EmptyState text="No new orders" />}
              </KanbanColumn>

              {/* COLUMN: PREPARING */}
              <KanbanColumn 
                title="Preparing" 
                count={preparingCount}
                icon={<Utensils size={18} className="md:size-20" />}
                headerColor="bg-orange-100 text-orange-800 border-orange-200"
                badgeColor={preparingCount === 0 ? "bg-orange-200 text-orange-900" : "bg-orange-500 text-white"} // Black text for 0
                columnBg="bg-orange-100" // Increased tint
              >
                {myOrders.filter(o => o.status === 'Preparing').map(order => (
                  <OrderCard 
                    key={order.id} 
                    order={order} 
                    actionLabel="Mark Ready"
                    onAction={() => handleStatus(order.id, 'Preparing')}
                    color="#FF6B35"
                    btnClass="bg-orange-500 hover:bg-orange-600 text-white shadow-orange-200 text-xs md:text-sm"
                    cardBg="bg-white"
                  />
                ))}
                {preparingCount === 0 && <EmptyState text="Kitchen clear" />}
              </KanbanColumn>

              {/* COLUMN: READY */}
              <KanbanColumn 
                title="Ready" 
                count={readyCount}
                icon={<CheckCircle size={18} className="md:size-20" />}
                headerColor="bg-green-100 text-green-800 border-green-200"
                badgeColor={readyCount === 0 ? "bg-green-200 text-green-900" : "bg-green-600 text-white"} // Black text for 0
                columnBg="bg-green-100" // Increased tint
              >
                {myOrders.filter(o => o.status === 'Ready').map(order => (
                  <OrderCard 
                    key={order.id} 
                    order={order} 
                    isReady={true}
                    actionLabel="Delivered"
                    onAction={() => handleStatus(order.id, 'Ready')}
                    color="#16A34A"
                    btnClass="bg-green-600 hover:bg-green-700 text-white shadow-green-200 text-xs md:text-sm"
                    cardBg="bg-white"
                  />
                ))}
                {readyCount === 0 && <EmptyState text="No orders waiting" />}
              </KanbanColumn>

              {/* COLUMN: COMPLETED/CANCELLED */}
              <KanbanColumn 
                title="History" 
                count={myOrders.filter(o => o.status === 'Delivered' || o.status === 'Cancelled').length}
                icon={<ClipboardList size={18} className="md:size-20" />}
                headerColor="bg-gray-100 text-gray-800 border-gray-200"
                badgeColor="bg-gray-200 text-gray-900" // Always black text for history badge
                columnBg="bg-gray-100" // Increased tint
              >
                {myOrders.filter(o => o.status === 'Delivered' || o.status === 'Cancelled').slice(0, 3).map(order => (
                  <OrderCard 
                    key={order.id} 
                    order={order} 
                    isCompleted={true}
                    color={order.status === 'Delivered' ? '#16A34A' : '#EF4444'}
                    cardBg="bg-white"
                  />
                ))}
                {myOrders.filter(o => o.status === 'Delivered' || o.status === 'Cancelled').length === 0 && <EmptyState text="No history" />}
              </KanbanColumn>
            </div>
          </>
        )}

        {/* MENU MANAGEMENT TAB - RESPONSIVE */}
        {activeTab === 'menu' && (
          <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl p-4 md:p-6 mb-8 md:mb-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 md:mb-8">
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-gray-800">Menu Management</h2>
                <p className="text-gray-500 text-sm md:text-base">Manage your restaurant's menu items</p>
              </div>
              <button 
                onClick={() => setShowAddItemModal(true)}
                className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 md:py-3 px-4 md:px-6 rounded-lg flex items-center gap-2 transition-colors w-full md:w-auto justify-center"
              >
                <Plus size={18} className="md:size-20" /> Add New Item
              </button>
            </div>

            {/* Categories Filter */}
            <div className="flex flex-wrap gap-2 mb-6 overflow-x-auto pb-2">
              {['All', 'Main Course', 'Appetizers', 'Desserts', 'Beverages', 'Sides'].map(category => (
                <button
                  key={category}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
                    newItem.category === category 
                      ? 'bg-orange-100 text-orange-600 border border-orange-200' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  onClick={() => setNewItem({...newItem, category: category === 'All' ? 'Main Course' : category})}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Menu Items Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {myMenuItems.map(item => (
                <div key={item.id} className="bg-white border border-gray-200 rounded-xl md:rounded-2xl p-4 md:p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3 md:mb-4">
                    <div className="max-w-[70%]">
                      <h3 className="font-bold text-base md:text-lg text-gray-800 truncate">{item.name}</h3>
                      <p className="text-xs md:text-sm text-gray-500">{item.category}</p>
                    </div>
                    <span className="font-black text-lg md:text-xl text-gray-800">${item.price.toFixed(2)}</span>
                  </div>
                  
                  <p className="text-gray-600 text-xs md:text-sm mb-3 md:mb-4 line-clamp-2">{item.description}</p>
                  
                  <div className="flex items-center justify-between mb-3 md:mb-4">
                    <span className={`px-2 md:px-3 py-1 rounded-full text-xs font-bold ${
                      item.available 
                        ? 'bg-green-100 text-green-800 border border-green-200' 
                        : 'bg-red-100 text-red-800 border border-red-200'
                    }`}>
                      {item.available ? 'Available' : 'Unavailable'}
                    </span>
                    {item.image && (
                      <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditItem(item)}
                      className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-600 font-medium py-2 px-3 md:px-4 rounded-lg flex items-center justify-center gap-1 md:gap-2 text-sm"
                    >
                      <Edit size={14} className="md:size-16" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 font-medium py-2 px-3 md:px-4 rounded-lg flex items-center justify-center gap-1 md:gap-2 text-sm"
                    >
                      <Trash2 size={14} className="md:size-16" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ANALYTICS TAB - RESPONSIVE */}
        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 lg:gap-8 mb-8 md:mb-12">
            {/* Revenue Chart */}
            <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl p-4 md:p-6">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <div>
                  <h3 className="text-lg md:text-xl font-bold text-gray-800">Revenue Trends</h3>
                  <p className="text-gray-500 text-sm md:text-base">Last 7 days</p>
                </div>
                <TrendingUp className="text-green-500 w-5 h-5 md:w-6 md:h-6" />
              </div>
              <div className="h-48 md:h-64 flex items-end gap-1 md:gap-2">
                {[65, 80, 45, 90, 70, 85, 95].map((value, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center">
                    <div 
                      className="w-full bg-gradient-to-t from-orange-400 to-orange-300 rounded-t-lg"
                      style={{ height: `${value}%` }}
                    ></div>
                    <span className="text-xs text-gray-500 mt-1 md:mt-2">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][idx]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Popular Items */}
            <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl p-4 md:p-6">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <div>
                  <h3 className="text-lg md:text-xl font-bold text-gray-800">Most Popular Items</h3>
                  <p className="text-gray-500 text-sm md:text-base">Top 5 ordered items</p>
                </div>
                <BarChart className="text-blue-500 w-5 h-5 md:w-6 md:h-6" />
              </div>
              <div className="space-y-3 md:space-y-4">
                {popularItems.map((item, idx) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-2 md:gap-3">
                      <div className="w-8 h-8 md:w-10 md:h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                        {idx === 0 && <Utensils className="w-4 h-4 md:w-5 md:h-5 text-orange-600" />}
                        {idx === 1 && <Pizza className="w-4 h-4 md:w-5 md:h-5 text-orange-600" />}
                        {idx === 2 && <Coffee className="w-4 h-4 md:w-5 md:h-5 text-orange-600" />}
                        {idx > 2 && <Heart className="w-4 h-4 md:w-5 md:h-5 text-orange-600" />}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 text-sm md:text-base">{item.name}</p>
                        <p className="text-xs text-gray-500">{item.orders} orders</p>
                      </div>
                    </div>
                    <span className="font-bold text-gray-800 text-sm md:text-base">${item.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Stats */}
            <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl p-4 md:p-6">
              <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-4 md:mb-6">Order Statistics</h3>
              <div className="space-y-3 md:space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm md:text-base">Total Orders Today</span>
                  <span className="font-bold text-gray-800 text-sm md:text-base">{myOrders.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm md:text-base">Average Order Value</span>
                  <span className="font-bold text-gray-800 text-sm md:text-base">${(revenue / myOrders.length || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm md:text-base">Preparation Time (Avg)</span>
                  <span className="font-bold text-gray-800 text-sm md:text-base">18 mins</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm md:text-base">Cancellation Rate</span>
                  <span className="font-bold text-gray-800 text-sm md:text-base">2.4%</span>
                </div>
              </div>
            </div>

            {/* Category Distribution */}
            <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl p-4 md:p-6">
              <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-4 md:mb-6">Sales by Category</h3>
              <div className="space-y-3 md:space-y-4">
                {['Main Course', 'Beverages', 'Desserts', 'Appetizers'].map((category, idx) => (
                  <div key={category} className="flex items-center">
                    <div className="w-20 md:w-32">
                      <span className="text-sm text-gray-600">{category}</span>
                    </div>
                    <div className="flex-1 bg-gray-200 rounded-full h-2 md:h-3 overflow-hidden">
                      <div 
                        className="h-full bg-orange-500 rounded-full"
                        style={{ width: `${[65, 20, 10, 5][idx]}%` }}
                      ></div>
                    </div>
                    <span className="w-8 md:w-10 text-right font-bold text-gray-800 text-sm md:text-base ml-2">{[65, 20, 10, 5][idx]}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* --- BOTTOM NAVIGATION BAR - MOBILE ONLY - HORIZONTAL WITH ORANGE --- */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 shadow-lg">
        <div className="flex justify-between items-center h-16">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: <Home size={22} /> },
            { id: 'menu', label: 'Menu', icon: <Utensils size={22} /> },
            { id: 'analytics', label: 'Analytics', icon: <ChartBar size={22} /> },
            { id: 'settings', label: 'Settings', icon: <Settings size={22} /> }
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex flex-col items-center justify-center flex-1 h-full relative"
              >
                {/* Orange top border for active tab */}
                {isActive && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-orange-500"></div>
                )}
                
                {/* Icon - Force orange color */}
                <div className={isActive ? 'text-orange-600' : 'text-gray-500'}>
                  {isActive ? (
                    React.cloneElement(tab.icon, { className: 'text-orange-600' })
                  ) : (
                    React.cloneElement(tab.icon, { className: 'text-gray-500' })
                  )}
                </div>
                
                {/* Text - Force orange color */}
                <span className={`text-xs mt-1 ${isActive ? 'text-orange-600 font-bold' : 'text-gray-500 font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function KanbanColumn({ title, count, icon, headerColor, badgeColor, columnBg, children }) {
  return (
    <div className={`flex flex-col h-full rounded-xl md:rounded-[2rem] p-2 md:p-3 border border-gray-200 shadow-lg ${columnBg}`}>
      <div className={`flex items-center justify-between p-3 md:p-4 rounded-xl md:rounded-2xl mb-3 md:mb-4 border ${headerColor} shadow-sm`}>
        <div className="flex items-center gap-2 font-bold md:font-black uppercase tracking-wide text-xs md:text-sm text-gray-800">
          {icon}
          <span className="truncate text-gray-800">{title}</span>
        </div>
        <span className={`px-2 md:px-3 py-1 rounded-lg text-xs font-bold shadow-md ${badgeColor.includes('text-white') ? 'text-white' : 'text-gray-900'}`}>
          {count}
        </span>
      </div>
      
      <div className="flex-1 flex flex-col gap-3 md:gap-4 overflow-y-auto min-h-[200px] md:min-h-[300px] max-h-[400px] md:max-h-[600px] px-1 pb-2">
        {children}
      </div>
    </div>
  );
}

function OrderCard({ order, actionLabel, secondaryActionLabel, onAction, onSecondaryAction, isReady, isCompleted, color, btnClass, secondaryBtnClass, cardBg }) {
  return (
    <div className={`p-3 md:p-5 rounded-xl md:rounded-2xl shadow-sm border border-gray-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group relative overflow-hidden ${cardBg}`}
         style={{ borderLeft: `4px solid ${color}` }}>
      
      <div className="flex justify-between items-start mb-3 md:mb-4">
        <div className="max-w-[60%]">
          <div className="flex items-center gap-1 md:gap-2 mb-1">
            <span className="bg-gray-100 text-gray-800 text-[9px] md:text-[10px] font-bold px-1.5 md:px-2 py-0.5 rounded border border-gray-300">
              #{order.id}
            </span>
            <span className="text-xs font-medium text-gray-700 flex items-center gap-1">
              <Clock size={10} className="md:size-10 text-gray-700" /> 12:45 PM
            </span>
          </div>
          <h4 className="font-bold text-gray-800 text-sm md:text-lg flex items-center gap-2">
            <User size={14} className="md:size-18 text-gray-700" /> 
            <span className="truncate text-gray-800">{order.customer}</span>
          </h4>
        </div>
        <span className="font-black text-lg md:text-xl text-gray-800">
          ${order.total}
        </span>
      </div>

      <div className="bg-gray-50 rounded-lg md:rounded-xl p-2 md:p-3 mb-3 md:mb-5 border border-gray-300 group-hover:border-gray-400 transition-colors">
        <ul className="text-xs md:text-sm text-gray-800 space-y-1 md:space-y-2">
          {order.items?.slice(0, 2).map((item, idx) => (
            <li key={idx} className="flex items-center justify-between">
              <div className="flex items-center gap-1 md:gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }}></div>
                <span className="font-medium text-gray-800 truncate">{item.name}</span>
              </div>
              <span className="text-xs text-gray-700 font-bold bg-white px-1.5 rounded border border-gray-400">x1</span>
            </li>
          ))}
        </ul>
        {order.items?.length > 2 && (
          <div className="mt-1 md:mt-2 pt-1 md:pt-2 border-t border-gray-400 text-center">
            <p className="text-xs font-bold text-gray-600">+ {order.items.length - 2} more</p>
          </div>
        )}
      </div>

      {!isCompleted && (
        <div className="flex flex-col md:flex-row gap-2">
          {onAction && (
            <button 
              onClick={onAction}
              className={`flex-1 py-2 md:py-3 rounded-lg md:rounded-xl font-bold text-xs md:text-sm shadow-md flex items-center justify-center gap-1 md:gap-2 transition-all active:scale-[0.98] ${btnClass}`}
            >
              {actionLabel} <ArrowRight size={12} className="md:size-16" strokeWidth={3} />
            </button>
          )}
          {onSecondaryAction && (
            <button 
              onClick={onSecondaryAction}
              className={`flex-1 py-2 md:py-3 rounded-lg md:rounded-xl font-bold text-xs md:text-sm shadow-md flex items-center justify-center gap-1 md:gap-2 transition-all active:scale-[0.98] ${secondaryBtnClass}`}
            >
              {secondaryActionLabel} <XCircle size={12} className="md:size-16" strokeWidth={3} />
            </button>
          )}
        </div>
      )}
      
      {isReady && !isCompleted && (
        <div className="w-full py-2 md:py-3 bg-green-100 text-green-900 font-bold text-xs md:text-sm rounded-lg md:rounded-xl border border-green-300 flex items-center justify-center gap-1 md:gap-2 animate-pulse">
          <CheckCircle size={14} className="md:size-18 text-green-900" /> Ready
        </div>
      )}
      
      {isCompleted && (
        <div className={`w-full py-2 md:py-3 rounded-lg md:rounded-xl border flex items-center justify-center gap-1 md:gap-2 text-xs md:text-sm ${
          order.status === 'Delivered' 
            ? 'bg-green-100 text-green-900 border-green-300' 
            : 'bg-red-100 text-red-900 border-red-300'
        }`}>
          {order.status === 'Delivered' ? <CheckCircle size={14} className="md:size-18 text-green-900" /> : <XCircle size={14} className="md:size-18 text-red-900" />}
          {order.status === 'Delivered' ? 'Delivered' : 'Cancelled'}
        </div>
      )}
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 md:py-16 text-gray-500 border-2 border-dashed border-gray-400 rounded-xl md:rounded-3xl bg-white/70">
      <ClipboardList size={30} className="md:size-40 mb-2 md:mb-3 opacity-60" />
      <p className="text-xs font-bold uppercase tracking-widest text-center px-2 text-gray-600">{text}</p>
    </div>
  );
}