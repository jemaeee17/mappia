import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import { 
  DollarSign, ClipboardList, ChefHat, CheckCircle, Clock, 
  User, Utensils, AlertCircle, MapPin, Plus, Edit, Trash2, 
  Bell, TrendingUp, Package, BarChart, XCircle, Home, Settings, ChartBar,
  ArrowRight, Pizza, Coffee, Heart
} from 'lucide-react';

export default function RestaurantDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user")); 
  const restaurantId = user?.id; 

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Main Course");

  const [restaurant, setRestaurant] = useState(null);
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [location, setLocation] = useState({ latitude: null, longitude: null, city: '' });

  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [newItem, setNewItem] = useState({
    name: '', price: 0, description: '', category: 'Main Course', image: '', available: true
  });

  // Rider selection modal states
  const [showRiderModal, setShowRiderModal] = useState(false);
  const [availableRiders, setAvailableRiders] = useState([]);
  const [isLoadingRiders, setIsLoadingRiders] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedRider, setSelectedRider] = useState(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [successRiderName, setSuccessRiderName] = useState('');

  const theme = { orange: '#FF6B35', teal: '#008080', bg: '#F8F9FA' };

  // Redirect if not authorized
  useEffect(() => {
    if (!token || !user || user.role !== "restaurant") {
      navigate("/auth");
    }
  }, [token, user, navigate]);

  // Fetch restaurant, orders, and menu
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setIsLoading(true);
        // Fetch restaurant info
        const resRestaurant = await fetch(`http://localhost:5000/api/restaurants/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (resRestaurant.ok) {
        const dataRestaurant = await resRestaurant.json();
        setRestaurant(dataRestaurant);
        } else {
          console.error('Error fetching restaurant:', await resRestaurant.text());
        }

        // Fetch restaurant orders
        try {
          const resOrders = await fetch(`http://localhost:5000/api/orders/restaurant`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (resOrders.ok) {
        const dataOrders = await resOrders.json();
        setOrders(dataOrders || []);
          } else {
            console.error('Error fetching orders:', await resOrders.text());
            setOrders([]);
          }
        } catch (err) {
          console.error('Error fetching orders:', err);
          setOrders([]);
        }

        // Fetch menu
        const resMenu = await fetch(`http://localhost:5000/api/menu`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (resMenu.ok) {
        const dataMenu = await resMenu.json();
        setMenuItems(dataMenu || []);
        } else {
          console.error('Error fetching menu:', await resMenu.text());
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, [restaurantId, token]);

  // Polling for order updates - refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/orders/restaurant`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const updatedOrders = await res.json();
          
          // Check for newly delivered orders (notifications)
          const previousDeliveredIds = orders.filter(o => o.status === 'Delivered').map(o => o.id);
          const newlyDelivered = updatedOrders.filter(o => 
            o.status === 'Delivered' && !previousDeliveredIds.includes(o.id)
          );
          
          if (newlyDelivered.length > 0) {
            newlyDelivered.forEach(order => {
              setNotifications(prev => [{
                id: `delivered-${order.id}-${Date.now()}`,
                message: `Order #${order.id.slice(0, 8)} has been delivered!`,
                type: 'delivered',
                time: 'Just now',
                orderId: order.id
              }, ...prev.slice(0, 9)]); // Keep only latest 10 notifications
            });
          }
          
          // Check for new pending orders
          const previousPendingIds = orders.filter(o => o.status === 'Pending').map(o => o.id);
          const newPending = updatedOrders.filter(o => 
            o.status === 'Pending' && !previousPendingIds.includes(o.id)
          );
          
          if (newPending.length > 0) {
            newPending.forEach(order => {
              setNotifications(prev => [{
                id: `pending-${order.id}-${Date.now()}`,
                message: `New order received: #${order.id.slice(0, 8)}`,
                type: 'new_order',
                time: 'Just now',
                orderId: order.id
              }, ...prev.slice(0, 9)]);
            });
          }
          
          setOrders(updatedOrders || []);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
      }
    }, 5000); // Poll every 5 seconds
    
    return () => clearInterval(interval);
  }, [orders, token]);

  // Geolocation
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      setLocation(prev => ({ ...prev, latitude, longitude }));

      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
        const data = await res.json();
        const city = data.address.city || data.address.town || data.address.village || '';
        setLocation(prev => ({ ...prev, city }));

        await fetch(`http://localhost:5000/api/restaurants/me/location`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ latitude, longitude, city }),
        });
      } catch (err) {
        console.error('Error updating location:', err);
      }
    }, (err) => console.error('Error getting location:', err));
  }, [restaurantId, token]);

  // Update order status
  const updateOrderStatus = async (id, status) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        // Refresh orders list after update
        const resOrders = await fetch(`http://localhost:5000/api/orders/restaurant`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (resOrders.ok) {
          const dataOrders = await resOrders.json();
          setOrders(dataOrders || []);
        }
      } else {
        const errorText = await res.text();
        console.error('Failed to update order status:', errorText);
      }
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  };

  // Fetch available riders
  const fetchAvailableRiders = async () => {
    try {
      setIsLoadingRiders(true);
      const token = localStorage.getItem("token");
      console.log('Fetching available riders...');
      const res = await fetch(`http://localhost:5000/api/orders/riders/available`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const riders = await res.json();
        console.log('Riders fetched:', riders);
        console.log('Number of riders:', riders?.length || 0);
        setAvailableRiders(riders || []);
      } else {
        const errorText = await res.text();
        console.error('Error fetching riders - Status:', res.status);
        console.error('Error response:', errorText);
        try {
          const errorJson = JSON.parse(errorText);
          alert(`Error: ${errorJson.error || 'Failed to fetch riders'}`);
        } catch {
          alert(`Error: ${errorText || 'Failed to fetch riders'}`);
        }
        setAvailableRiders([]);
      }
    } catch (err) {
      console.error('Error fetching available riders:', err);
      alert(`Error: ${err.message || 'Failed to fetch riders'}`);
      setAvailableRiders([]);
    } finally {
      setIsLoadingRiders(false);
    }
  };

  // Handle order status change
  const handleStatus = (id, currentStatus) => {
    if (currentStatus === 'Pending') {
      updateOrderStatus(id, 'Preparing');
    } else if (currentStatus === 'Preparing') {
      // Open rider selection modal when marking as Ready
      setSelectedOrderId(id);
      setShowRiderModal(true);
      fetchAvailableRiders();
    } else if (currentStatus === 'Ready') {
      updateOrderStatus(id, 'Delivered');
    }
  };

  // Handle rider click - show confirmation modal
  const handleRiderClick = (rider) => {
    setSelectedRider(rider);
    setShowConfirmModal(true);
  };

  // Handle confirmed rider assignment
  const confirmRiderAssignment = async () => {
    if (!selectedOrderId || !selectedRider) return;
    
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/orders/${selectedOrderId}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'Ready', riderId: selectedRider.id }),
      });
      
      if (res.ok) {
        // Close modals and show success message
        setShowConfirmModal(false);
        setShowRiderModal(false);
        setSuccessRiderName(selectedRider.name);
        setShowSuccessMessage(true);
        setSelectedOrderId(null);
        setSelectedRider(null);
        
        // Hide success message after 3 seconds
        setTimeout(() => {
          setShowSuccessMessage(false);
          setSuccessRiderName('');
        }, 3000);
        
        // Refresh orders list
        const resOrders = await fetch(`http://localhost:5000/api/orders/restaurant`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (resOrders.ok) {
          const dataOrders = await resOrders.json();
          setOrders(dataOrders || []);
        }
      } else {
        const errorText = await res.text();
        console.error('Failed to assign rider:', errorText);
        setShowConfirmModal(false);
        alert('Failed to assign rider. Please try again.');
      }
    } catch (err) {
      console.error('Error assigning rider:', err);
      setShowConfirmModal(false);
      alert('Error assigning rider. Please try again.');
    }
  };

  const rejectOrder = (id) => updateOrderStatus(id, 'Cancelled');

  // Menu CRUD
  const addMenuItem = async (item) => {
    try {
      const token = localStorage.getItem("token");

      // Validate required fields
      if (!item.name || item.name.trim() === '') {
        alert("Please enter a menu item name");
        return;
      }

      if (!item.price || item.price === 0 || item.price === '0' || item.price === '') {
        alert("Please enter a valid price (greater than 0)");
        return;
      }

      // Convert price to number and validate
      const priceNum = parseFloat(item.price);
      if (isNaN(priceNum) || priceNum <= 0) {
        alert("Please enter a valid price (must be a number greater than 0)");
        return;
      }

      // Convert price to number
      const menuItemData = {
        name: item.name.trim(),
        price: priceNum,
        description: item.description || '',
        category: item.category || 'Main Course',
        image: item.image || '',
        available: item.available !== undefined ? item.available : true,
      };

      console.log("Sending menu item data:", menuItemData);

      const response = await fetch("http://localhost:5000/api/menu", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(menuItemData),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          const errorText = await response.text();
          errorData = { error: errorText };
        }
        console.error("Server Error Response:", response.status, errorData);
        alert(`Failed to add menu item: ${errorData.error || errorData.message || `Server returned status ${response.status}`}`);
        return;
      }

      const data = await response.json();
      console.log("Food added successfully:", data);
      setMenuItems(prev => [...prev, data]); // update UI immediately
      setShowAddItemModal(false);
      setNewItem({ name: '', price: 0, description: '', category: 'Main Course', image: '', available: true });
    } catch (err) {
      console.error("Add menu item error:", err);
      alert(`Error adding menu item: ${err.message}`);
    }
  };

  const updateMenuItem = async (id, item) => {
    try {
      const token = localStorage.getItem("token");
      
      // Validate required fields
      if (!item.name || !item.price) {
        alert("Please fill in all required fields (Name and Price)");
        return;
      }

      // Convert price to number
      const menuItemData = {
        ...item,
        price: parseFloat(item.price) || 0,
      };

      const res = await fetch(`http://localhost:5000/api/menu/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(menuItemData),
      });

      if (!res.ok) {
        let errorData;
        try {
          errorData = await res.json();
        } catch {
          const errorText = await res.text();
          errorData = { error: errorText };
        }
        console.error("Update error:", errorData);
        alert(`Failed to update menu item: ${errorData.error || errorData.message || 'Unknown error'}`);
        return;
      }

      const updated = await res.json();
      setMenuItems(prev => prev.map(m => m.id === id ? updated : m));
      setShowAddItemModal(false);
      setEditingItem(null);
      setNewItem({ name: '', price: 0, description: '', category: 'Main Course', image: '', available: true });
    } catch (err) { 
      console.error(err);
      alert(`Error updating menu item: ${err.message}`);
    }
  };

  const deleteMenuItem = async (id) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/menu/${id}`, { 
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (!res.ok) {
        let errorData;
        try {
          errorData = await res.json();
        } catch {
          const errorText = await res.text();
          errorData = { error: errorText };
        }
        console.error("Delete error:", errorData);
        alert(`Failed to delete menu item: ${errorData.error || errorData.message || 'Unknown error'}`);
        return;
      }

      setMenuItems(prev => prev.filter(m => m.id !== id));
    } catch (err) { 
      console.error(err);
      alert(`Error deleting menu item: ${err.message}`);
    }
  };

  const handleAddItem = () => {
    addMenuItem(newItem);
  };

  const handleUpdateItem = () => {
    updateMenuItem(editingItem.id, newItem);
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
    setNewItem(item);
    setShowAddItemModal(true);
  };

  const handleDeleteItem = (id) => deleteMenuItem(id);

  // Derived data - orders are already filtered by restaurant on backend
  const myOrders = orders || [];
  const revenue = myOrders.reduce((acc, o) => acc + (o.total || 0), 0);
  const activeCount = myOrders.filter(o => o.status !== 'Delivered' && o.status !== 'Ready').length;
  const readyCount = myOrders.filter(o => o.status === 'Ready').length;
  const completedCount = myOrders.filter(o => o.status === 'Delivered').length;
  const newOrdersCount = myOrders.filter(o => o.status === 'Pending').length;
  const preparingCount = myOrders.filter(o => o.status === 'Preparing').length;

  const popularItems = menuItems.map(item => {
    const ordersCount = myOrders.reduce((acc, order) => {
      if (!order.items || !Array.isArray(order.items)) return acc;
      const orderItem = order.items.find(i => i.id === item.id);
      if (orderItem) {
        return acc + (orderItem.quantity || 1);
      }
      return acc;
    }, 0);
    return { ...item, orders: ordersCount };
  }).sort((a,b) => b.orders - a.orders).slice(0,5);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <p className="text-gray-600 font-medium">Loading restaurant dashboard...</p>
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
              <h3 className="text-xl font-bold text-black-800">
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
                  required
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
                  min="0"
                  required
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
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-black font-bold py-3 px-4 rounded-lg transition-colors"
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

      {/* Rider Selection Modal */}
      {showRiderModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" style={{ zIndex: 9999 }}>
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] shadow-2xl flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200 flex-shrink-0"
                 style={{ background: `linear-gradient(135deg, ${theme.orange} 0%, #FF9E6D 100%)`, color: 'white' }}>
              <div>
                <h3 className="text-xl font-bold">Select Rider for Order</h3>
                <p className="text-sm opacity-90 mt-1">Choose the nearest available rider</p>
              </div>
              <button 
                onClick={() => { 
                  setShowRiderModal(false); 
                  setSelectedOrderId(null);
                  setAvailableRiders([]);
                }} 
                className="p-2 hover:bg-white/20 rounded-lg transition"
              >
                <XCircle size={24} className="text-white" />
              </button>
            </div>

            {/* Content - Scrollable */}
            <div className="flex-1 overflow-y-auto p-6">
              {isLoadingRiders ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading available riders...</p>
                  </div>
                </div>
              ) : availableRiders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500 px-4">
                  <User size={48} className="mb-4 opacity-50" />
                  <p className="text-lg font-bold mb-2">No Riders Available</p>
                  <p className="text-sm text-center mb-2">
                    There are currently no approved riders in the system.
                  </p>
                  <p className="text-xs text-center text-gray-400 mt-2">
                    Riders need to be approved by an admin to appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {availableRiders.map((rider, index) => (
                    <div
                      key={rider.id}
                      onClick={() => handleRiderClick(rider)}
                      className="p-4 border-2 border-gray-200 rounded-xl hover:border-orange-500 hover:shadow-lg transition-all cursor-pointer bg-white"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 flex-1">
                          {/* Rider Number Badge */}
                          <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-black text-white ${
                            index === 0 ? 'bg-green-500' : index === 1 ? 'bg-yellow-500' : 'bg-gray-400'
                          }`}>
                            {index + 1}
                          </div>
                          
                          {/* Rider Info */}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="text-lg font-bold text-gray-800">{rider.name}</h4>
                              {index === 0 && rider.distance !== null && rider.distance !== undefined && (
                                <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">
                                  Nearest
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-1">{rider.email}</p>
                             <p className="text-xs text-gray-500 flex items-center gap-1">
                               <MapPin size={12} /> {rider.city || 'Location not specified'}
                               {!rider.hasLocation && (
                                 <span className="ml-2 bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-0.5 rounded-full">
                                   No GPS
                                 </span>
                               )}
                             </p>
                          </div>
                        </div>

                        {/* Distance */}
                        <div className="text-right ml-4">
                          {rider.distance !== null && rider.distance !== undefined ? (
                            <>
                              <p className="text-xl font-black text-orange-600">{rider.distance}</p>
                              <p className="text-xs text-gray-500">km away</p>
                            </>
                          ) : (
                            <>
                              <p className="text-sm font-bold text-gray-400">No location</p>
                              <p className="text-xs text-gray-400">set</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex-shrink-0 bg-gray-50">
              <button
                onClick={() => { 
                  setShowRiderModal(false); 
                  setSelectedOrderId(null);
                  setAvailableRiders([]);
                  setSelectedRider(null);
                }}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && selectedRider && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" style={{ zIndex: 10000 }}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200"
                 style={{ background: `linear-gradient(135deg, ${theme.orange} 0%, #FF9E6D 100%)`, color: 'white', borderRadius: '0.75rem 0.75rem 0 0' }}>
              <div>
                <h3 className="text-xl font-bold">Confirm Assignment</h3>
                <p className="text-sm opacity-90 mt-1">Assign order to rider?</p>
              </div>
              <button 
                onClick={() => {
                  setShowConfirmModal(false);
                  setSelectedRider(null);
                }} 
                className="p-2 hover:bg-white/20 rounded-lg transition"
              >
                <XCircle size={24} className="text-white" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="text-sm font-bold text-gray-500 uppercase mb-2">Order Details</p>
                <p className="text-base font-bold text-gray-800">Order #{selectedOrderId ? selectedOrderId.slice(0, 8).toUpperCase() : '---'}</p>
                {(() => {
                  const order = orders.find(o => o.id === selectedOrderId);
                  return order ? (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600">Customer: {order.customer?.name || 'Unknown'}</p>
                      <p className="text-sm text-gray-600">Total: ${typeof order.total === 'number' ? order.total.toFixed(2) : parseFloat(order.total || 0).toFixed(2)}</p>
                    </div>
                  ) : null;
                })()}
              </div>

              <div className="bg-orange-50 rounded-lg p-4 border-2 border-orange-200">
                <p className="text-sm font-bold text-gray-500 uppercase mb-2">Selected Rider</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center font-black text-white bg-orange-500">
                    {selectedRider.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-gray-800">{selectedRider.name}</h4>
                    <p className="text-sm text-gray-600">{selectedRider.email}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                      <MapPin size={12} /> {selectedRider.city || 'Unknown location'}
                      {selectedRider.distance !== null && selectedRider.distance !== undefined ? (
                        <> • {selectedRider.distance} km away</>
                      ) : (
                        <> • Location not set</>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <p className="text-xs text-blue-700 font-medium">
                  <CheckCircle size={16} className="inline mr-1" />
                  The order status will be updated to "Ready" and assigned to this rider.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 bg-gray-50 flex gap-3" style={{ borderRadius: '0 0 0.75rem 0.75rem' }}>
              <button
                onClick={() => {
                  setShowConfirmModal(false);
                  setSelectedRider(null);
                }}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmRiderAssignment}
                className="flex-1 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                style={{ backgroundColor: theme.orange }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#E85D04'}
                onMouseLeave={(e) => e.target.style.backgroundColor = theme.orange}
              >
                Confirm Assignment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Message Toast */}
      {showSuccessMessage && (
        <div 
          className="fixed top-4 right-4 z-[10001] animate-in slide-in-from-top duration-300"
          style={{ zIndex: 10001 }}
        >
          <div className="bg-white rounded-xl shadow-2xl border-2 border-green-500 p-4 flex items-center gap-4 min-w-[300px] max-w-md">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle size={24} className="text-green-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-gray-800 mb-1">Rider Assigned Successfully!</h4>
              <p className="text-sm text-gray-600">
                Order has been assigned to <span className="font-bold text-orange-600">{successRiderName}</span>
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
                    <span className="flex items-center gap-1 text-sm"><MapPin size={12} className="md:size-14"/> {location.city ? location.city + ' Branch' : 'Unknown Branch'}</span>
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
                  <p className="text-sm font-bold text-white leading-tight">
                    {restaurant?.name || 'Unknown Restaurant'}
                  </p>
                  <p className="text-[10px] text-orange-100 font-mono tracking-wider">
                    ID: #{restaurant?.id || '---'}
                  </p>
                </div>
                <div className="h-10 w-10 md:h-12 md:w-12 bg-white rounded-full flex items-center justify-center border-4 border-orange-300/50 shadow-md">
                  <span className="text-[#FF6B35] font-black text-lg md:text-xl">
                    {restaurant?.initials || restaurant?.name?.slice(0,2).toUpperCase() || 'NA'}
                  </span>
                </div>
              </div>
            </div>
          </div>

        {/* DESKTOP NAVIGATION ONLY - Mobile uses bottom nav */}
        <div className="hidden md:flex flex-wrap gap-2 bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 mb-8">
          {['dashboard', 'menu', 'analytics', 'settings'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-xl font-bold text-sm capitalize transition-all whitespace-nowrap ${
                activeTab === tab 
                  ? 'bg-white text-orange-600 shadow-lg' 
                  : 'text-black hover:bg-white/20'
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
                    btnClass="bg-orange-500 hover:bg-orange-600 text-black shadow-orange-200 text-xs md:text-sm"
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
                    btnClass="bg-orange-500 hover:bg-orange-600 text-black shadow-orange-200 text-xs md:text-sm"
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
                    btnClass="bg-green-600 hover:bg-green-700 text-black shadow-green-200 text-xs md:text-sm"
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
                className="bg-orange-500 hover:bg-orange-600 text-black font-bold py-2 md:py-3 px-4 md:px-6 rounded-lg flex items-center gap-2 transition-colors w-full md:w-auto justify-center"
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
              {menuItems.map(item => (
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
                  <span className="font-bold text-gray-800 text-sm md:text-base">
                    ${myOrders.length > 0 ? (revenue / myOrders.length).toFixed(2) : '0.00'}
                  </span>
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
            <span className="truncate text-gray-800">
              {order.customer?.name || order.customer || 'Unknown Customer'}
            </span>
          </h4>
        </div>
        <span className="font-black text-lg md:text-xl text-gray-800">
          ${typeof order.total === 'number' ? order.total.toFixed(2) : parseFloat(order.total || 0).toFixed(2)}
        </span>
      </div>

      <div className="bg-gray-50 rounded-lg md:rounded-xl p-2 md:p-3 mb-3 md:mb-5 border border-gray-300 group-hover:border-gray-400 transition-colors">
        <ul className="text-xs md:text-sm text-gray-800 space-y-1 md:space-y-2">
          {order.items && Array.isArray(order.items) && order.items.slice(0, 2).map((item, idx) => {
            const quantity = item.quantity || 1;
            return (
            <li key={idx} className="flex items-center justify-between">
              <div className="flex items-center gap-1 md:gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }}></div>
                <span className="font-medium text-gray-800 truncate">{item.name}</span>
              </div>
                <span className="text-xs text-gray-700 font-bold bg-white px-1.5 rounded border border-gray-400">
                  x{quantity}
                </span>
            </li>
            );
          })}
        </ul>
        {order.items && Array.isArray(order.items) && order.items.length > 2 && (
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