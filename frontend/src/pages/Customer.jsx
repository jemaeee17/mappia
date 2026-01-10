import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { ShoppingBag, Star, Clock, Plus, MapPin, Search, ChevronLeft, Minus, Receipt, Calendar, Users, X, ArrowRight, Flame, Tag, Award, Truck, Shield, Menu as MenuIcon } from 'lucide-react';

export default function CustomerDashboard({ userToken: propUserToken }) {
  // Helper function to get token from localStorage (for persistence across refreshes)
  const getToken = () => {
    // First try prop, then localStorage
    if (propUserToken) return propUserToken;
    const storedToken = localStorage.getItem("token");
    return storedToken || null;
  };

  const [userToken, setUserToken] = useState(getToken);

  // Update token when localStorage changes (e.g., after login or refresh)
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken && storedToken !== userToken) {
      console.log('Token updated from localStorage');
      setUserToken(storedToken);
    } else if (!storedToken && userToken) {
      // Token was removed from localStorage
      setUserToken(null);
    }
  }, []); // Run once on mount to sync with localStorage

  // Re-check token periodically to catch updates
  useEffect(() => {
    const interval = setInterval(() => {
      const storedToken = localStorage.getItem("token");
      if (storedToken !== userToken) {
        setUserToken(storedToken);
      }
    }, 2000); // Check every 2 seconds
    return () => clearInterval(interval);
  }, [userToken]);

  const [restaurants, setRestaurants] = useState([]);
  const [orders, setOrders] = useState([]);
  
  // Load cart from localStorage on mount
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('mappia_cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (err) {
      console.error('Error loading cart from localStorage:', err);
      return [];
    }
  });
  
  const [selectedRes, setSelectedRes] = useState(null);
  const [showCart, setShowCart] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('online'); // 'online' or 'cash'
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState('all');
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoadingRestaurants, setIsLoadingRestaurants] = useState(true);
  const [checkoutAddress, setCheckoutAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    phone: '',
    deliveryInstructions: ''
  });

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('mappia_cart', JSON.stringify(cart));
    } catch (err) {
      console.error('Error saving cart to localStorage:', err);
    }
  }, [cart]);

  // Debug: Track paymentMethod changes
  useEffect(() => {
    console.log('Payment method changed to:', paymentMethod);
  }, [paymentMethod]);

  // Debug: Track checkout form state
  useEffect(() => {
    console.log('Checkout form show state changed to:', showCheckoutForm);
  }, [showCheckoutForm]);

  // Prevent body scroll when cart is open
  useEffect(() => {
    if (showCart || showCheckoutForm) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showCart, showCheckoutForm]);
  const [location, setLocation] = useState({
    latitude: null,
    longitude: null,
    city: "",
  });

  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isExtraSmall = windowWidth < 480;
  const isSmall = windowWidth < 640;
  //const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1024;
  const isDesktop = windowWidth >= 1024;


  const [bookingData, setBookingData] = useState({
    date: '',
    time: '',
    guests: 2,
    name: ''
  });

  /* ---------------- FETCH DATA ---------------- */

  useEffect(() => {
    // Fetch restaurants (public endpoint - no auth needed)
    const fetchRestaurants = async () => {
      try {
        setIsLoadingRestaurants(true);
        console.log('Fetching restaurants from API...');
        // Fetch approved restaurants (public endpoint, no auth needed)
        const resRestaurants = await axios.get('http://localhost:5000/api/restaurants', {
          timeout: 10000 // 10 second timeout
        });
        console.log('Restaurants API response:', resRestaurants.data);
        console.log('Number of restaurants received:', resRestaurants.data?.length || 0);
        const restaurantsData = Array.isArray(resRestaurants.data) ? resRestaurants.data : [];
        setRestaurants(restaurantsData);
        console.log('Restaurants state updated with', restaurantsData.length, 'restaurants');
      } catch (err) {
        console.error('Error fetching restaurants:', err);
        console.error('Error details:', err.response?.data || err.message);
        console.error('Full error:', err);
        // Still set empty array to prevent UI errors
        setRestaurants([]);
      } finally {
        setIsLoadingRestaurants(false);
      }
    };

    // Fetch user orders (only if token exists)
    const fetchOrders = async () => {
      const token = localStorage.getItem("token") || userToken;
      if (!token) return;

      try {
        const resOrders = await axios.get('http://localhost:5000/api/orders/my-orders', {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000
        });
        setOrders(resOrders.data || []);
      } catch (orderErr) {
        console.log('Orders endpoint not available yet:', orderErr.message);
        setOrders([]);
      }
    };

    fetchRestaurants();
    fetchOrders();
  }, [userToken]); // Still include userToken in dependencies for orders

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ ...location, latitude, longitude });

          // Optional: Reverse geocoding to get city/region
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            );
            const data = await res.json();
            setLocation(prev => ({
              ...prev,
              city: data.address.city || data.address.town || data.address.village || ""
            }));
          } catch (err) {
            console.error('Error fetching city name:', err);
          }
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    } else {
      console.log('Geolocation not supported');
    }
  }, []);

  /* ---------------- CART ---------------- */

  const addToCart = (item, restaurantId) => {
    // Check if cart already has items from a different restaurant
    if (cart.length > 0 && cart[0].restaurantId !== restaurantId) {
      const currentRestaurantName = restaurants.find(r => r.id === cart[0].restaurantId)?.name || 'previous restaurant';
      const newRestaurantName = restaurants.find(r => r.id === restaurantId)?.name || 'new restaurant';
      
      if (!window.confirm(
        `You have items from ${currentRestaurantName} in your cart. ` +
        `Do you want to start a new order from ${newRestaurantName}? This will clear your current cart.`
      )) {
        return;
      }
      // Clear cart and add new item
      const newCart = [{ ...item, restaurantId, quantity: 1 }];
      setCart(newCart);
      try {
        localStorage.setItem('mappia_cart', JSON.stringify(newCart));
      } catch (err) {
        console.error('Error saving cart:', err);
      }
      return;
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.findIndex(cartItem => cartItem.id === item.id);
    
    let updatedCart;
    if (existingItemIndex >= 0) {
      // Increase quantity if item exists
      updatedCart = cart.map((cartItem, idx) => 
        idx === existingItemIndex 
          ? { ...cartItem, quantity: (cartItem.quantity || 1) + 1 }
          : cartItem
      );
    } else {
      // Add new item with quantity 1
      updatedCart = [...cart, { ...item, restaurantId, quantity: 1 }];
    }
    
    setCart(updatedCart);
    // Save to localStorage
    try {
      localStorage.setItem('mappia_cart', JSON.stringify(updatedCart));
    } catch (err) {
      console.error('Error saving cart:', err);
    }
  };

  const updateCartItemQuantity = (itemId, change) => {
    setCart(prev => {
      const updated = prev.map(item => {
        if (item.id === itemId) {
          const newQuantity = (item.quantity || 1) + change;
          if (newQuantity <= 0) return null; // Remove item if quantity is 0
          return { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(item => item !== null); // Remove null items
      // Save to localStorage
      try {
        localStorage.setItem('mappia_cart', JSON.stringify(updated));
      } catch (err) {
        console.error('Error saving cart:', err);
      }
      return updated;
    });
  };

  const removeFromCart = (itemId) => {
    setCart(prev => {
      const updated = prev.filter(item => item.id !== itemId);
      // Save to localStorage
      try {
        localStorage.setItem('mappia_cart', JSON.stringify(updated));
      } catch (err) {
        console.error('Error saving cart:', err);
      }
      return updated;
    });
  };

  const placeOrder = async () => {
    if (cart.length === 0) return;
    
    // Get fresh token from localStorage in case it was updated
    const token = localStorage.getItem("token") || userToken;
    
    if (!token) {
      alert('Please login to place an order');
      return;
    }

    // Build full address string
    const fullAddress = paymentMethod === 'cash' && checkoutAddress.street 
      ? `${checkoutAddress.street}, ${checkoutAddress.city}, ${checkoutAddress.state} ${checkoutAddress.zipCode}`.trim()
      : location.city || 'Address not provided';

    try {
      const orderData = {
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity || 1,
          image: item.image || '',
          description: item.description || '',
          restaurantId: item.restaurantId
        })),
        address: fullAddress,
        notes: `Payment Method: ${paymentMethod === 'online' ? 'Online Payment' : 'Cash on Delivery'}${checkoutAddress.phone ? ` | Phone: ${checkoutAddress.phone}` : ''}${checkoutAddress.deliveryInstructions ? ` | Instructions: ${checkoutAddress.deliveryInstructions}` : ''}`
      };

      console.log('Placing order:', orderData);

      const res = await axios.post(
        'http://localhost:5000/api/orders',
        orderData,
        { 
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000
        }
      );

      console.log('Order placed successfully:', res.data);
      setOrders(prev => [res.data, ...prev]);
      setCart([]); // Clear cart and localStorage
      localStorage.removeItem('mappia_cart');
      setShowCart(false);
      setShowCheckoutForm(false);
      // Reset checkout form
      setCheckoutAddress({
        street: '',
        city: '',
        state: '',
        zipCode: '',
        phone: '',
        deliveryInstructions: ''
      });
      alert(`Order placed successfully! Payment: ${paymentMethod === 'online' ? 'Online Payment' : 'Cash on Delivery'}. You can track it in your orders section.`);
    } catch (err) {
      console.error('Place order error:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Failed to place order';
      alert(`Failed to place order: ${errorMessage}`);
    }
  };

  const handleCheckoutClick = () => {
    if (paymentMethod === 'cash') {
      // If cash is selected, open checkout form
      setShowCheckoutForm(true);
      setShowCart(false);
    } else {
      // For online payment, directly place order
      placeOrder();
    }
  };

  /* ---------------- BOOKING ---------------- */

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRes) return;

    try {
      await axios.post(
        `/api/restaurants/${selectedRes._id}/book`,
        bookingData,
        { headers: { Authorization: `Bearer ${userToken}` } }
      );

      setBookingData({ date: '', time: '', guests: 2, name: '' });
      alert('Booking successful!');
    } catch (err) {
      console.error('Booking error:', err);
    }
  };

   /* ---------------- FILTERS ---------------- */

  const getPriceTier = (res) => {
    if (!res.menu || !res.menu.length) return 'medium';
    const avg =
      res.menu.reduce((sum, i) => sum + (i.price || 0), 0) / res.menu.length;

    if (avg < 10) return 'low';
    if (avg < 20) return 'medium';
    return 'high';
  };

  const filteredRestaurants = (restaurants || [])
    .filter(res => {
      if (priceFilter === 'all') return true;
      return getPriceTier(res) === priceFilter;
    })
    .filter(res => {
      if (!searchQuery) return true;
      return res.name.toLowerCase().includes(searchQuery.toLowerCase());
    });

    /* ---------------- UI HELPERS ---------------- */

  const toggleOrderDetails = (id) => {
    setExpandedOrderId(prev => (prev === id ? null : id));
  };

  //const cartTotal = cart.reduce((sum, i) => sum + (i.price || 0), 0);

  useEffect(() => {
    let resizeTimer;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => setWindowWidth(window.innerWidth), 150);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(resizeTimer);
    };
  }, []);

  const getScreenSize = useCallback(() => {
    if (windowWidth < 300) return 'xxs';
    if (windowWidth < 480) return 'xs';
    if (windowWidth < 640) return 'sm';
    if (windowWidth < 768) return 'md';
    if (windowWidth < 1024) return 'lg';
    if (windowWidth < 1280) return 'xl';
    return '2xl';
  }, [windowWidth]);

  const screenSize = getScreenSize();
  const isMobile = ['xxs', 'xs', 'sm'].includes(screenSize);

  // Orders for current user
  const myOrders = orders.filter(o => o.customerId === userToken); // Adjust according to your API
  const activeOrders = myOrders.filter(o => o.status !== 'Delivered');



  // --- HANDLER: Hamburger Menu ---
  const handleHamburgerClick = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    // You can add mobile menu functionality here
    console.log('Mobile menu toggled:', !isMobileMenuOpen);
  };

  // --- HANDLER: Add to Cart ---
  const handleAddToCart = (item, restaurantId) => {
    addToCart(item, restaurantId);
    // Optional: Show a toast notification
    console.log(`${item.name} added to cart`);
  };

  // handlePlaceOrder removed - using placeOrder directly now

  // Color themes
  const theme = {
    primary: '#FF6B35',
    secondary: '#00A8A8',
    accent: '#FFD166',
    background: '#F8F5FF',
    success: '#06D6A0',
    warning: '#FF9E6D',
    text: '#2D3047',
    lightText: '#6C757D',
    cardBg: '#FFFFFF',
    gradient: 'linear-gradient(135deg, #FF6B35 0%, #FF9E6D 100%)'
  };

  // Responsive text sizes
  const responsiveText = {
    xxs: {
      heading: 'text-xs',
      subheading: 'text-xs',
      body: 'text-xs',
      large: 'text-sm',
      xlarge: 'text-base'
    },
    xs: {
      heading: 'text-sm',
      subheading: 'text-xs',
      body: 'text-xs',
      large: 'text-base',
      xlarge: 'text-lg'
    },
    sm: {
      heading: 'text-base',
      subheading: 'text-sm',
      body: 'text-sm',
      large: 'text-lg',
      xlarge: 'text-xl'
    },
    md: {
      heading: 'text-lg',
      subheading: 'text-base',
      body: 'text-base',
      large: 'text-xl',
      xlarge: 'text-2xl'
    },
    lg: {
      heading: 'text-xl',
      subheading: 'text-lg',
      body: 'text-base',
      large: 'text-2xl',
      xlarge: 'text-3xl'
    },
    xl: {
      heading: 'text-2xl',
      subheading: 'text-xl',
      body: 'text-lg',
      large: 'text-3xl',
      xlarge: 'text-4xl'
    }
  };

  // Responsive padding/margin
  const responsiveSpacing = {
    xxs: {
      padding: 'p-1',
      margin: 'm-0.5',
      gap: 'gap-1',
      container: 'px-2'
    },
    xs: {
      padding: 'p-2',
      margin: 'm-1',
      gap: 'gap-1',
      container: 'px-2'
    },
    sm: {
      padding: 'p-3',
      margin: 'm-2',
      gap: 'gap-2',
      container: 'px-3'
    },
    md: {
      padding: 'p-4',
      margin: 'm-3',
      gap: 'gap-3',
      container: 'px-4'
    },
    lg: {
      padding: 'p-6',
      margin: 'm-4',
      gap: 'gap-4',
      container: 'px-6'
    }
  };

  const currentText = responsiveText[screenSize] || responsiveText.lg;
  const currentSpacing = responsiveSpacing[screenSize] || responsiveSpacing.lg;

  // Calculate cart total (with quantities)
  const cartTotal = cart.reduce((sum, item) => {
    const quantity = item.quantity || 1;
    return sum + (parseFloat(item.price) * quantity);
  }, 0);
  const deliveryFee = 2.00;
  const serviceFee = 1.50;
  const finalTotal = cartTotal + deliveryFee + serviceFee;

  // --- VIEW 1: RESTAURANT LIST ---
  if (!selectedRes) {
    return (
      <div className={`min-h-screen bg-gray-50 ${showCart ? 'overflow-hidden' : ''}`}>
        
        {/* Header / Search - RESPONSIVE */}
        <div className="sticky top-0 z-50 backdrop-blur-md border-b border-white/30 shadow-lg"
             style={{ 
               background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.warning} 100%)`
             }}>
          <div className={`${currentSpacing.container} ${isExtraSmall ? 'py-2' : isMobile ? 'py-3' : 'py-4'} mx-auto`}>
            {/* Top Bar with Mobile Menu - FIXED LAYOUT */}
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                {/* User Location - MOVED TO LEFT */}
                <div>
                  <p className={`${currentText.subheading} text-white/90 font-bold uppercase tracking-wider mb-1`}>Delivering to</p>
                  <div className="flex items-center gap-2 text-white font-extrabold">
                    <div className={`${isExtraSmall ? 'p-0.5' : isMobile ? 'p-1' : 'p-2'} rounded-full bg-white/20`}>
                      <MapPin size={isExtraSmall ? 14 : isMobile ? 16 : 20} className="fill-white" />
                    </div>
                    <span className={`${isExtraSmall ? 'text-sm' : isMobile ? 'text-base' : 'text-xl'} truncate max-w-[120px] ${isTablet ? 'max-w-[180px]' : ''}`}>
                      {location.city || "Fetching location..."}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* User Profile, Cart Icon, and Mobile Menu Button - MOVED TO RIGHT */}
              <div className="flex items-center gap-2">
                {isMobile && (
                  <button 
                    onClick={handleHamburgerClick}
                    className="p-2 rounded-full text-white hover:bg-white/20 transition"
                    aria-label="Toggle mobile menu"
                  >
                    <MenuIcon size={isExtraSmall ? 16 : 20} />
                  </button>
                )}
                
                {/* Cart Icon - Always visible */}
                <button
                  onClick={() => setShowCart(true)}
                  className="relative p-2 rounded-full text-white hover:bg-white/20 transition"
                  aria-label="View cart"
                >
                  <ShoppingBag size={isExtraSmall ? 18 : isMobile ? 20 : 24} />
                  {cart.length > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 border-2 border-white flex items-center justify-center">
                      <span className="text-[10px] font-bold text-white">{cart.length}</span>
                    </span>
                  )}
                </button>
                
                {/* User Profile */}
                <div className="relative">
                  <div className={`${isExtraSmall ? 'h-8 w-8' : isMobile ? 'h-10 w-10' : 'h-12 w-12'} rounded-full overflow-hidden border-2 border-white shadow-lg p-0.5 bg-white`}>
                    <img src="https://i.pravatar.cc/150?img=12" alt="User" className="h-full w-full object-cover rounded-full"/>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Menu Dropdown - FIXED: NOT TRANSPARENT */}
            {isMobileMenuOpen && isMobile && (
              <div className="absolute left-0 right-0 top-full bg-white shadow-lg rounded-b-xl border-t border-gray-200 animate-in slide-in-from-top duration-200 z-50">
                <div className="p-3">
                  <div className="space-y-1">
                    <button className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-100 transition text-gray-700 font-medium">
                      <div className="flex items-center gap-2">
                        <ShoppingBag size={16} />
                        <span>My Orders</span>
                      </div>
                    </button>
                    <button className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-100 transition text-gray-700 font-medium">
                      <div className="flex items-center gap-2">
                        <Star size={16} />
                        <span>Favorites</span>
                      </div>
                    </button>
                    <button className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-100 transition text-gray-700 font-medium">
                      <div className="flex items-center gap-2">
                        <Receipt size={16} />
                        <span>Order History</span>
                      </div>
                    </button>
                    <button className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-100 transition text-gray-700 font-medium">
                      <div className="flex items-center gap-2">
                        <Award size={16} />
                        <span>Rewards</span>
                      </div>
                    </button>
                    <div className="border-t border-gray-200 pt-2 mt-1">
                      <button className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-100 transition text-gray-700 font-medium">
                        <div className="flex items-center gap-2">
                          <Shield size={16} />
                          <span>Help & Support</span>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Search Bar - RESPONSIVE with icon in left center */}
            <div className="relative group mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-white" 
                      size={isExtraSmall ? 14 : isMobile ? 18 : 24} />
              <input 
                type="text" 
                placeholder={isExtraSmall ? "Search..." : isMobile ? "Search restaurants..." : "Search for restaurants, cuisines, or dishes..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-10 border-0 rounded-xl transition-all duration-300 shadow-lg focus:ring-2 focus:ring-white/40 focus:bg-white placeholder-gray-500"
                style={{ 
                  height: isExtraSmall ? '36px' : isMobile ? '44px' : '56px',
                  fontSize: isExtraSmall ? '12px' : isMobile ? '14px' : '16px'
                }}
                aria-label="Search restaurants"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label="Clear search"
                >
                  <X size={isExtraSmall ? 12 : isMobile ? 16 : 20} />
                </button>
              )}
            </div>

            {/* Budget Filter - RESPONSIVE with consistent colors */}
            <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-hide">
              {[
                { id: 'all', label: 'All', icon: '🔥', color: theme.primary, mobileLabel: 'All' },
                { id: 'low', label: 'Budget', icon: '💸', color: theme.success, mobileLabel: 'Budget' },
                { id: 'medium', label: 'Popular', icon: '⭐', color: theme.accent, mobileLabel: 'Popular' },
                { id: 'high', label: 'Premium', icon: '✨', color: theme.warning, mobileLabel: 'Premium' }
              ].map(filter => (
                <button
                  key={filter.id}
                  onClick={() => setPriceFilter(filter.id)}
                  className={`${isExtraSmall ? 'px-2 py-1.5 text-xs' : isMobile ? 'px-3 py-2 text-sm' : 'px-4 py-2.5 text-sm'} rounded-lg font-bold whitespace-nowrap transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center gap-1.5 min-w-[60px] justify-center`}
                  style={{
                    backgroundColor: priceFilter === filter.id ? filter.color : 'rgba(255,255,255,0.95)',
                    color: priceFilter === filter.id ? 'white' : theme.text,
                    border: priceFilter === filter.id ? 'none' : '1px solid rgba(255,255,255,0.3)'
                  }}
                  aria-label={`Filter by ${filter.label}`}
                >
                  <span className="text-base">{filter.icon}</span>
                  <span className={isExtraSmall ? 'hidden' : isMobile && screenSize === 'xs' ? 'hidden sm:inline' : ''}>
                    {isExtraSmall ? filter.mobileLabel : (isMobile && screenSize === 'xs' ? filter.mobileLabel : filter.label)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className={`${isExtraSmall ? 'mt-2 px-2' : isMobile ? 'mt-4 px-3' : isTablet ? 'mt-6 px-4' : 'mt-8 px-6'}`}>
          <div className={`mx-auto ${isDesktop ? 'max-w-7xl' : 'max-w-full'}`}>
            {/* Stats Bar - RESPONSIVE - FIXED: Restaurant count not cut off */}
            <div className={`grid ${isExtraSmall ? 'grid-cols-3 gap-1' : isMobile ? 'grid-cols-3 gap-2' : 'grid-cols-3 gap-4'} ${isExtraSmall ? 'mb-4' : isMobile ? 'mb-6' : 'mb-8'}`}>
              <div className="bg-white rounded-xl p-2 shadow-sm border border-orange-100 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className={`${currentText.subheading} text-gray-500 font-medium truncate`}>Active Orders</p>
                    <p className={`${isExtraSmall ? 'text-sm' : isMobile ? 'text-base' : 'text-xl'} font-bold truncate`} style={{ color: theme.primary }}>{activeOrders.length}</p>
                  </div>
                  <div className={`${isExtraSmall ? 'p-1' : 'p-1.5'} rounded-lg bg-orange-50 flex-shrink-0 ml-1`}>
                    <Truck size={isExtraSmall ? 14 : isMobile ? 16 : 20} style={{ color: theme.primary }} />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-2 shadow-sm border border-teal-100 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className={`${currentText.subheading} text-gray-500 font-medium truncate`}>Total Spent</p>
                    <p className={`${isExtraSmall ? 'text-sm' : isMobile ? 'text-base' : 'text-xl'} font-bold truncate`} style={{ color: theme.secondary }}>$128</p>
                  </div>
                  <div className={`${isExtraSmall ? 'p-1' : 'p-1.5'} rounded-lg bg-teal-50 flex-shrink-0 ml-1`}>
                    <Receipt size={isExtraSmall ? 14 : isMobile ? 16 : 20} style={{ color: theme.secondary }} />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-2 shadow-sm border border-yellow-100 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className={`${currentText.subheading} text-gray-500 font-medium truncate`}>Restaurants</p>
                    <p className={`${isExtraSmall ? 'text-sm' : isMobile ? 'text-base' : 'text-xl'} font-bold truncate`} style={{ color: theme.accent }}>{restaurants.length}</p>
                  </div>
                  <div className={`${isExtraSmall ? 'p-1' : 'p-1.5'} rounded-lg bg-yellow-50 flex-shrink-0 ml-1`}>
                    <Award size={isExtraSmall ? 14 : isMobile ? 16 : 20} style={{ color: theme.accent }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Active Orders Section - RESPONSIVE */}
            {activeOrders.length > 0 && (
              <div className={isExtraSmall ? 'mb-6' : isMobile ? 'mb-8' : 'mb-10'}>
                {/* Active Orders Header */}
                <div className={`sticky ${isExtraSmall ? 'top-[130px]' : isMobile ? 'top-[160px]' : 'top-[220px]'} z-40 bg-white ${isExtraSmall ? 'py-2' : isMobile ? 'py-3' : 'py-4'} border-b border-gray-200 shadow-sm mb-3`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`${isExtraSmall ? 'p-1.5' : 'p-2'} rounded-full shadow-sm bg-green-50`}>
                        <Clock style={{ color: theme.success }} size={isExtraSmall ? 14 : isMobile ? 16 : 20}/> 
                      </div>
                      <div>
                        <h3 className={`${isExtraSmall ? 'text-sm' : isMobile ? 'text-base' : 'text-lg'} font-bold`} style={{ color: theme.text }}>Active Orders</h3>
                        <p className={`${currentText.subheading}`} style={{ color: theme.lightText }}>Track your deliveries</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className={`${currentText.subheading} font-medium block`} style={{ color: theme.lightText }}>Total Active</span>
                        <span className={`${isExtraSmall ? 'text-sm' : isMobile ? 'text-base' : 'text-lg'} font-bold block`} style={{ color: theme.primary }}>{activeOrders.length}</span>
                      </div>
                      {!isMobile && (
                        <>
                          <div className="h-8 w-px bg-gray-200"></div>
                          <span className={`${currentText.subheading} font-bold px-2 py-1 rounded-full shadow-sm`} 
                                style={{ 
                                  background: `${theme.primary}10`, 
                                  color: theme.primary,
                                  border: `1px solid ${theme.primary}20`
                                }}>
                            🚚 {activeOrders.length} on the way
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Orders List */}
                <div className="space-y-3">
                  {activeOrders.map(o => (
                    <div key={o.id} className="bg-white rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-all duration-300">
                      
                      {/* Top Section - RESPONSIVE */}
                      <div className="p-3">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-1 mb-2">
                              <span className={`${currentText.subheading} font-bold tracking-wide px-2 py-0.5 rounded-lg shadow-sm`}
                                    style={{ 
                                      background: `${theme.secondary}10`, 
                                      color: theme.secondary,
                                      border: `1px solid ${theme.secondary}20`
                                    }}>
                                ORDER #{o.id}
                              </span>
                              
                              <span className={`${currentText.subheading} font-bold px-1.5 py-0.5 rounded-full capitalize shadow-sm`}
                                    style={{ 
                                      background: o.status === 'On The Way' ? `${theme.success}15` : 
                                      o.status === 'Preparing' ? `${theme.warning}15` : 
                                      `${theme.accent}15`,
                                      color: o.status === 'On The Way' ? theme.success : 
                                      o.status === 'Preparing' ? theme.warning : theme.accent,
                                      border: `1px solid ${o.status === 'On The Way' ? `${theme.success}30` : 
                                       o.status === 'Preparing' ? `${theme.warning}30` : 
                                       `${theme.accent}30`}`
                                    }}>
                                {o.status}
                              </span>
                            </div>
                            
                            <div className="space-y-1">
                              <h4 className={`${isExtraSmall ? 'text-sm' : isMobile ? 'text-base' : 'text-lg'} font-bold`} style={{ color: theme.text }}>
                                {o.status === 'On The Way' ? 'Rider is on the way!' : `📦 ${o.status}`}
                              </h4>
                              <div className="flex flex-col sm:flex-row sm:items-center gap-1 text-xs" style={{ color: theme.lightText }}>
                                <div className="flex items-center gap-0.5">
                                  <MapPin size={10}/>
                                  <span className="truncate">
                                    {o.address || location.city || "Fetching location..."}
                                  </span>
                                </div>
                                <span className="hidden sm:inline">•</span>
                                <div className="flex items-center gap-0.5">
                                  <ShoppingBag size={10}/>
                                  <span>{o.items?.length || 0} items</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Price Section */}
                          <div className="text-right">
                            <div className="space-y-0.5">
                              <div className={`${isExtraSmall ? 'text-sm' : isMobile ? 'text-base' : 'text-lg'} font-bold px-2 py-1 rounded-lg shadow-sm`}
                                   style={{ 
                                     background: `${theme.secondary}10`, 
                                     border: `1px solid ${theme.secondary}20`,
                                     color: theme.secondary
                                   }}>
                                ${o.total}
                              </div>
                              <div className={`${currentText.subheading}`} style={{ color: theme.lightText }}>
                                Total Amount
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Progress Bar - RESPONSIVE */}
                      <div className="px-3 pb-3 border-t border-gray-100 pt-3">
                        <div className="relative px-1">
                          {/* Background Track */}
                          <div className="absolute top-1/2 left-3 right-3 h-1 transform -translate-y-1/2 rounded-full bg-gray-100"></div>
                          
                          {/* Progress Line */}
                          <div className="absolute top-1/2 left-3 h-1 transform -translate-y-1/2 rounded-full transition-all duration-700 ease-out"
                               style={{ 
                                 width: o.status === 'Pending' ? '0%' :
                                 o.status === 'Preparing' ? '33%' :
                                 o.status === 'Ready' || o.status === 'Picked Up' ? '66%' :
                                 o.status === 'On The Way' ? '66%' :
                                 '100%',
                                 background: o.status === 'On The Way' ? 
                                 `linear-gradient(90deg, ${theme.success}, ${theme.success}90)` :
                                 o.status === 'Preparing' ? `linear-gradient(90deg, ${theme.warning}, ${theme.warning}90)` : 
                                 `linear-gradient(90deg, ${theme.primary}, ${theme.primary}90)`,
                               }}>
                            <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-2 h-2 rounded-full border border-white shadow"
                                 style={{ 
                                   background: o.status === 'On The Way' ? theme.success : 
                                   o.status === 'Preparing' ? theme.warning : theme.primary
                                 }}></div>
                          </div>
                          
                          {/* Status Circles */}
                          <div className="relative flex justify-between items-center">
                            {['Ordered', 'Preparing', 'On the way', 'Delivered'].map((step, index) => {
                              const isCompleted = index === 0 || 
                              (index === 1 && ['Preparing', 'Ready', 'Picked Up', 'On The Way', 'Delivered'].includes(o.status)) ||
                              (index === 2 && ['Ready', 'Picked Up', 'On The Way', 'Delivered'].includes(o.status)) ||
                              (index === 3 && o.status === 'Delivered');
                              
                              const isCurrent = (index === 0 && o.status === 'Pending') ||
                              (index === 1 && o.status === 'Preparing') ||
                              (index === 2 && ['Ready', 'Picked Up', 'On The Way'].includes(o.status)) ||
                              (index === 3 && o.status === 'Delivered');
                              
                              const isFuture = !isCompleted && !isCurrent;
                              
                              return (
                                <div key={step} className="flex flex-col items-center relative z-10">
                                  {/* Circle */}
                                  <div className={`${isExtraSmall ? 'h-4 w-4' : isMobile ? 'h-5 w-5' : 'h-6 w-6'} rounded-full flex items-center justify-center transition-all duration-300 ${isCurrent ? 'scale-110' : ''}`}
                                       style={{ 
                                         background: isCompleted ? 
                                         (isCurrent ? 
                                           `radial-gradient(circle at 30% 30%, ${theme.primary}, ${theme.primary}90)` : 
                                           `radial-gradient(circle at 30% 30%, ${theme.secondary}, ${theme.secondary}90)`) : 
                                         'white',
                                         border: `1.5px solid ${isCompleted ? 
                                         (isCurrent ? theme.primary : theme.secondary) : 
                                         '#E5E7EB'}`,
                                         boxShadow: isCurrent ? 
                                           `0 0 0 3px ${theme.primary}15` :
                                           'none',
                                         opacity: isFuture ? 0.6 : 1
                                       }}>
                                    
                                    {/* Checkmark for completed steps */}
                                    {isCompleted && !isCurrent && (
                                      <svg width="6" height="5" viewBox="0 0 8 6" fill="none">
                                        <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                      </svg>
                                    )}
                                    
                                    {/* Current step indicator */}
                                    {isCurrent && (
                                      <div className={`${isExtraSmall ? 'h-1 w-1' : 'h-1.5 w-1.5'} rounded-full bg-white`}></div>
                                    )}
                                  </div>
                                  
                                  {/* Step label */}
                                  <div className={`${isExtraSmall ? 'mt-0.5' : 'mt-1'} text-center`}>
                                    <span className={`${currentText.subheading} ${isCurrent ? 'font-bold' : ''}`}
                                          style={{ 
                                            color: isCurrent ? theme.primary : 
                                            isCompleted ? theme.secondary : theme.lightText,
                                            opacity: isFuture ? 0.7 : 1
                                          }}>
                                      {step}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        
                        {/* Status Summary - RESPONSIVE */}
                        <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <div className="h-1.5 w-1.5 rounded-full animate-pulse"
                                 style={{ 
                                   background: o.status === 'On The Way' ? theme.success : 
                                   o.status === 'Preparing' ? theme.warning : theme.primary
                                 }}></div>
                            <div>
                              <span className="text-xs font-medium" style={{ color: theme.text }}>
                                Status: <span className="font-bold" style={{ 
                                  color: o.status === 'On The Way' ? theme.success : 
                                  o.status === 'Preparing' ? theme.warning : theme.primary
                                }}>{o.status}</span>
                              </span>
                              <p className="text-[10px] mt-0.5" style={{ color: theme.lightText }}>
                                {o.status === 'On The Way' ? 'Arrival: 10-15 min' : 
                                 o.status === 'Preparing' ? 'Prep: 15-20 min' : 
                                 o.status === 'Delivered' ? 'Order delivered' : 
                                 'Being processed'}
                              </p>
                            </div>
                          </div>
                          
                          {/* Time Estimate */}
                          <div className="text-right">
                            <div className="text-[10px]" style={{ color: theme.lightText }}>Est. Time</div>
                            <div className="text-xs font-bold" style={{ color: theme.primary }}>
                              {o.status === 'On The Way' ? '10-15 min' : 
                               o.status === 'Preparing' ? '15-20 min' : 
                               'Processing'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Toggle Button */}
                      <div className="px-3 pb-3">
                        <button 
                          onClick={() => toggleOrderDetails(o.id)}
                          className="w-full py-2 flex items-center justify-center gap-1.5 text-xs font-bold rounded-lg transition-all duration-300 hover:scale-[1.02] group/btn"
                          style={{ 
                            background: expandedOrderId === o.id ? `${theme.secondary}10` : 'white',
                            border: `1px solid ${theme.secondary}20`,
                            color: theme.secondary
                          }}
                          aria-label={expandedOrderId === o.id ? "Hide order details" : "View order breakdown"}
                        >
                          <div className="flex items-center gap-1">
                            <div className={`p-0.5 rounded transition-transform ${expandedOrderId === o.id ? 'rotate-180' : ''}`}>
                              <ChevronLeft size={12} className="transform -rotate-90" />
                            </div>
                            {expandedOrderId === o.id ? (
                              <span>Hide Details</span>
                            ) : (
                              <span>View Breakdown</span>
                            )}
                          </div>
                        </button>
                      </div>

                      {/* Expandable Breakdown */}
                      {expandedOrderId === o.id && (
                        <div className="mx-3 mb-3 rounded-lg p-2 animate-in slide-in-from-top duration-200"
                             style={{ 
                               background: 'white',
                               border: `1px solid ${theme.secondary}20`,
                             }}>
                          <div className="flex items-center justify-between mb-2">
                            <h5 className={`${currentText.subheading} font-bold uppercase tracking-wider`} style={{ color: theme.text }}>Order Summary</h5>
                            <span className={`${currentText.subheading} font-bold px-1.5 py-0.5 rounded`}
                                  style={{ 
                                    background: `${theme.secondary}10`,
                                    color: theme.secondary
                                  }}>
                              {o.items?.length || 0} items
                            </span>
                          </div>
                          
                          <div className="space-y-1.5">
                            {o.items && o.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between items-center py-1 hover:bg-gray-50/50 px-1 rounded transition-colors">
                                <div className="flex items-center gap-1.5">
                                  <div className="h-5 w-5 rounded flex items-center justify-center"
                                       style={{ 
                                         background: `${theme.primary}10`,
                                         color: theme.primary
                                       }}>
                                    <span className="text-[10px] font-bold">1</span>
                                  </div>
                                  <div className="max-w-[100px]">
                                    <span className={`${currentText.body} font-medium truncate block`} style={{ color: theme.text }}>{item.name}</span>
                                    <div className={currentText.subheading} style={{ color: theme.lightText }}>Regular</div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <span className={`${currentText.body} font-bold`} style={{ color: theme.primary }}>${item.price}</span>
                                  <div className={currentText.subheading} style={{ color: theme.lightText }}>each</div>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          <div className="border-t border-gray-200 mt-2 pt-2">
                            <div className="flex justify-between items-center">
                              <div>
                                <span className={`${currentText.body} font-bold`} style={{ color: theme.text }}>Order Total</span>
                                <div className={currentText.subheading} style={{ color: theme.lightText }}>Including taxes</div>
                              </div>
                              <div className="text-right">
                                <span className={`${isExtraSmall ? 'text-sm' : 'text-base'} font-bold`} style={{ color: theme.secondary }}>${o.total}</span>
                                <div className={currentText.subheading} style={{ color: theme.lightText }}>Credit Card</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Loading State */}
            {isLoadingRestaurants ? (
              <div className={`text-center ${isExtraSmall ? 'py-8' : isMobile ? 'py-12' : 'py-20'}`}>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
                <p className="text-gray-500">Loading restaurants...</p>
              </div>
            ) : filteredRestaurants.length > 0 ? (
            <div className={`grid ${isExtraSmall ? 'grid-cols-1 gap-2' : isMobile ? 'grid-cols-1 gap-3' : isTablet ? 'grid-cols-2 gap-3' : 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'} ${isExtraSmall ? 'mb-6' : isMobile ? 'mb-8' : 'mb-12'}`}>
              {filteredRestaurants.map(res => {
                const tier = getPriceTier(res);
                const dollarSigns = tier === 'low' ? '$' : tier === 'medium' ? '$$' : '$$$';
                const priceColor = tier === 'low' ? theme.success : tier === 'medium' ? theme.accent : theme.primary;
                
                return (
                  <div 
                    key={res.id} 
                    onClick={() => setSelectedRes(res)} 
                    className={`group bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 hover:border-orange-200 flex flex-col ${
                      isExtraSmall ? 'h-56' : isMobile ? 'h-64' : isTablet ? 'h-72' : 'h-80'
                    }`}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedRes(res)}
                  >
                    <div className="relative h-2/3 overflow-hidden">
                      <img 
                        src={res.image} 
                        alt={res.name} 
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                      
                      {/* Favorite Button */}
                      <button 
                        className="absolute top-2 right-2 p-1 rounded-full bg-white/90 hover:bg-white transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          console.log('Added to favorites:', res.name);
                        }}
                        aria-label="Add to favorites"
                      >
                        <Star size={12} className="text-gray-400 hover:text-yellow-500" />
                      </button>
                      
                      {/* Restaurant Tags - Adjusted ribbon positioning */}
                      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1.5">
                        <span className={`${currentText.subheading} font-bold px-2 py-0.5 rounded backdrop-blur-md text-white`}
                              style={{ background: 'rgba(0,0,0,0.6)' }}>
                          {res.cuisine}
                        </span>
                        <span className={`${currentText.subheading} font-bold px-2 py-0.5 rounded backdrop-blur-md text-white`}
                              style={{ 
                                background: priceColor + '80',
                                color: 'white'
                              }}>
                          {dollarSigns}
                        </span>
                      </div>

                      {/* Popular Badge - Yellow ribbon moved left by 3px with top padding */}
                      {res.isPopular && (
                        <div className="absolute top-2 left-2 transform -translate-x-0.5 pt-0.5">
                          <div className="flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                               style={{ 
                                 background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                                 color: '#8B4513',
                                 boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                               }}>
                            <Flame size={8} /> 
                            <span>Popular</span>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-2 flex-1 flex flex-col items-center justify-center text-center">
                      {/* Restaurant Name */}
                      <h3 className={`${isExtraSmall ? 'text-xs' : isMobile ? 'text-sm' : 'text-base'} font-bold text-gray-800 group-hover:text-orange-600 transition-colors line-clamp-1 mb-1`}>
                        {res.name}
                      </h3>
                      
                      <div className="w-full">
                        {/* Rating and Time */}
                        <div className="flex justify-center items-center gap-3 mb-1">
                          <div className="flex flex-col items-center">
                            <div className="flex items-center gap-0.5">
                              <Star size={isExtraSmall ? 10 : 12} className="fill-yellow-500 text-yellow-500"/> 
                              <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} font-bold`} style={{ color: theme.accent }}>
                                {res.rating}
                              </span>
                            </div>
                            <span className="text-[10px]" style={{ color: theme.lightText }}>Rating</span>
                          </div>
                          
                          <div className="h-4 w-px bg-gray-200"></div>
                          
                          <div className="flex flex-col items-center">
                            <div className="flex items-center gap-0.5">
                              <Clock size={isExtraSmall ? 10 : 12} style={{ color: theme.secondary }}/> 
                              <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} font-bold`} style={{ color: theme.secondary }}>
                                {res.time}
                              </span>
                            </div>
                            <span className="text-[10px]" style={{ color: theme.lightText }}>Minutes</span>
                          </div>
                        </div>
                        
                        {/* Delivery Info */}
                        <div className="flex justify-center items-center gap-0.5 text-[10px] font-medium" 
                             style={{ color: theme.secondary }}>
                          <Shield size={8} /> 
                          <span>Free delivery</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            ) : (
              <div className={`text-center ${isExtraSmall ? 'py-8' : isMobile ? 'py-12' : 'py-20'}`}>
                <div className={`${isExtraSmall ? 'h-12 w-12' : isMobile ? 'h-16 w-16' : 'h-24 w-24'} rounded-full flex items-center justify-center mx-auto mb-3`}
                     style={{ background: `${theme.primary}10` }}>
                  <Search size={isExtraSmall ? 16 : isMobile ? 24 : 40} style={{ color: theme.primary }} />
                </div>
                <h3 className={`${isExtraSmall ? 'text-base' : isMobile ? 'text-lg' : 'text-2xl'} font-bold mb-1`} style={{ color: theme.text }}>No restaurants found</h3>
                <p className={`${isExtraSmall ? 'mb-3' : isMobile ? 'mb-4' : 'mb-6'} text-xs`} style={{ color: theme.lightText }}>Try changing your budget filter or search term.</p>
                <button 
                  onClick={() => { setSearchQuery(''); setPriceFilter('all'); }}
                  className={`${isExtraSmall ? 'px-3 py-1.5 text-xs' : isMobile ? 'px-4 py-2 text-sm' : 'px-6 py-3'} rounded-full font-bold transition-all hover:scale-105 shadow-lg`}
                  style={{ 
                    background: theme.gradient,
                    color: 'white'
                  }}
                >
                  Show All Restaurants
                </button>
              </div>
            )}
          </div>

          {/* Floating Cart Button - RESPONSIVE - Always show for easy access */}
          {cart.length > 0 && (
            <div className={`fixed ${isExtraSmall ? 'bottom-3 right-3' : isMobile ? 'bottom-4 right-4' : 'bottom-6 right-6'} z-50 transition-all duration-300`}>
              <button 
                onClick={() => setShowCart(true)} 
                className={`relative ${isExtraSmall ? 'p-2' : isMobile ? 'p-3' : 'p-4'} rounded-xl shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center ${isExtraSmall ? 'gap-1' : isMobile ? 'gap-2 pr-3' : 'gap-4 pr-6'} group`}
                style={{ 
                  background: theme.gradient,
                  color: 'white'
                }}
                aria-label="View cart"
              >
                <div className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 border border-white flex items-center justify-center">
                  <span className="text-[10px] font-bold text-white">{cart.length}</span>
                </div>
                
                <div className={`${isExtraSmall ? 'p-1' : 'p-2'} rounded-lg bg-white/20`}>
                  <ShoppingBag size={isExtraSmall ? 14 : isMobile ? 18 : 24} /> 
                </div>
                {!isMobile && (
                  <div className="text-left">
                    <p className="text-xs font-medium opacity-90">Your Cart</p>
                    <p className="font-bold text-sm leading-none">
                      ${cartTotal.toFixed(2)}
                    </p>
                  </div>
                )}
              </button>
            </div>
          )}
          
          {/* Cart Drawer - RESPONSIVE */}
          {showCart && (
            <div 
              className="fixed inset-0 flex justify-end"
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 9999,
                pointerEvents: 'auto'
              }}
            >
              <div 
                className="absolute inset-0 transition-opacity" 
                onClick={() => setShowCart(false)}
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 1,
                  backgroundColor: 'rgba(0, 0, 0, 0.85)',
                  backdropFilter: 'blur(8px)',
                  WebkitBackdropFilter: 'blur(8px)'
                }}
              ></div>
              <div 
                className={`relative ${isExtraSmall ? 'w-full' : 'max-w-md'} h-full shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col`}
                style={{ 
                  pointerEvents: 'auto',
                  position: 'relative',
                  zIndex: 2,
                  backgroundColor: 'white'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                
                <div 
                  className="p-4 flex justify-between items-center relative overflow-hidden flex-shrink-0"
                     style={{ 
                       background: theme.gradient,
                    color: 'white',
                    zIndex: 10,
                    position: 'relative'
                  }}
                >
                  <div className="relative z-10">
                    <h2 className={`${isExtraSmall ? 'text-lg' : 'text-xl'} font-bold flex items-center gap-2`}>
                      <ShoppingBag size={isExtraSmall ? 16 : 20} className="fill-white/20"/> Your Cart
                    </h2>
                    <p className={`${isExtraSmall ? 'text-xs' : 'text-sm'} opacity-90 mt-0.5`}>{cart.length} items added</p>
                  </div>
                  <button onClick={() => setShowCart(false)} className="p-1 hover:bg-white/20 rounded-full transition relative z-10" aria-label="Close cart">
                    <X size={isExtraSmall ? 16 : 20} />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-3 space-y-2" style={{ backgroundColor: 'white' }}>
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center space-y-2">
                      <div className="p-3 rounded-full"
                           style={{ background: `${theme.primary}10` }}>
                          <ShoppingBag size={isExtraSmall ? 24 : 32} style={{ color: theme.primary }} strokeWidth={1.5} />
                      </div>
                      <p className={`${isExtraSmall ? 'text-base' : 'text-lg'} font-medium`} style={{ color: theme.text }}>Your cart is empty</p>
                      <p className={`${isExtraSmall ? 'text-xs' : 'text-sm'}`} style={{ color: theme.lightText }}>Add delicious items from restaurants</p>
                    </div>
                  ) : (
                    cart.map((item, idx) => {
                      const quantity = item.quantity || 1;
                      const itemTotal = parseFloat(item.price) * quantity;
                      
                      return (
                        <div key={`${item.id}-${idx}`} className="bg-white p-2 rounded-xl shadow-sm border border-gray-100 hover:border-orange-200 transition-all">
                        <div className="flex items-center gap-2">
                            <div className={`${isExtraSmall ? 'h-10 w-10' : 'h-12 w-12'} rounded-lg flex items-center justify-center text-xl border shadow-sm bg-orange-50 border-orange-100 overflow-hidden`}>
                              {item.image?.startsWith('http') ? (
                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                              ) : (
                                <span>{item.image || '🍽️'}</span>
                              )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`${isExtraSmall ? 'text-xs' : 'text-sm'} font-bold text-gray-800 truncate`}>{item.name}</p>
                            <p className={`${isExtraSmall ? 'text-[10px]' : 'text-xs'} mt-0.5`} style={{ color: theme.primary, fontWeight: 'bold' }}>
                                ${parseFloat(item.price).toFixed(2)} each
                              </p>
                              <p className={`${isExtraSmall ? 'text-[10px]' : 'text-xs'} text-gray-500`}>
                                Total: ${itemTotal.toFixed(2)}
                            </p>
                          </div>
                            <div className="flex flex-col items-end gap-1">
                              <div className="flex items-center gap-1">
                                <button 
                                  className="p-1 rounded-full hover:bg-red-50 transition text-gray-500"
                                  onClick={() => updateCartItemQuantity(item.id, -1)}
                                  aria-label="Decrease quantity"
                                >
                              <Minus size={isExtraSmall ? 12 : 14} />
                            </button>
                                <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} font-bold px-2 py-0.5 rounded-lg bg-orange-50 text-orange-600 min-w-[24px] text-center`}>
                                  {quantity}
                            </span>
                                <button 
                                  className="p-1 rounded-full hover:bg-green-50 transition text-gray-500"
                                  onClick={() => updateCartItemQuantity(item.id, 1)}
                                  aria-label="Increase quantity"
                                >
                              <Plus size={isExtraSmall ? 12 : 14} />
                            </button>
                          </div>
                              <button
                                className="text-xs text-red-500 hover:text-red-700 font-medium"
                                onClick={() => removeFromCart(item.id)}
                                aria-label="Remove item"
                              >
                                Remove
                              </button>
                        </div>
                      </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div 
                  className="p-3 border-t border-gray-100 flex-shrink-0" 
                  style={{ 
                    pointerEvents: 'auto', 
                    position: 'relative', 
                    zIndex: 100,
                    backgroundColor: 'white'
                  }}
                >
                  <div className="space-y-1.5 mb-3">
                    <div className="flex justify-between">
                      <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} text-gray-500`}>Subtotal</span>
                      <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} font-bold text-gray-800`}>
                        ${cartTotal.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} text-gray-500`}>Delivery Fee</span>
                      <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} text-green-600`}>${deliveryFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} text-gray-500`}>Service Fee</span>
                      <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} text-gray-500`}>${serviceFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold pt-2 border-t border-dashed border-gray-200 text-gray-800">
                      <span className={isExtraSmall ? 'text-base' : 'text-lg'}>Total</span>
                      <span className={`${isExtraSmall ? 'text-base' : 'text-lg'} text-orange-600`}>
                        ${finalTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  
                  {/* Payment Method Selection */}
                  <div className="mb-3" style={{ pointerEvents: 'auto', position: 'relative', zIndex: 101 }}>
                    <label className={`${isExtraSmall ? 'text-xs' : 'text-sm'} font-bold text-gray-700 mb-2 block`}>
                      Payment Method
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                  <button 
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log('Online payment clicked (VIEW 1), current paymentMethod:', paymentMethod);
                          setPaymentMethod(prev => {
                            console.log('Updating paymentMethod from', prev, 'to online');
                            return 'online';
                          });
                        }}
                        style={{ 
                          pointerEvents: 'auto',
                          position: 'relative',
                          zIndex: 102,
                          padding: '12px',
                          borderRadius: '8px',
                          borderWidth: '2px',
                          borderStyle: 'solid',
                          borderColor: paymentMethod === 'online' ? '#f97316' : '#e5e7eb',
                          backgroundColor: paymentMethod === 'online' ? '#fff7ed' : '#ffffff',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                      >
                        <span style={{ fontSize: '24px', pointerEvents: 'none' }}>💳</span>
                        <span style={{ fontSize: isExtraSmall ? '12px' : '14px', fontWeight: 'bold', pointerEvents: 'none' }}>Online</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log('Cash on delivery clicked (VIEW 1), current paymentMethod:', paymentMethod);
                          setPaymentMethod('cash');
                          // Open checkout form immediately - it will overlay the cart
                          console.log('Opening checkout form from VIEW 1');
                          setShowCheckoutForm(true);
                          // Close cart after form opens to avoid conflicts
                          setTimeout(() => {
                            setShowCart(false);
                          }, 100);
                        }}
                        style={{ 
                          pointerEvents: 'auto',
                          position: 'relative',
                          zIndex: 102,
                          padding: '12px',
                          borderRadius: '8px',
                          borderWidth: '2px',
                          borderStyle: 'solid',
                          borderColor: paymentMethod === 'cash' ? '#f97316' : '#e5e7eb',
                          backgroundColor: paymentMethod === 'cash' ? '#fff7ed' : '#ffffff',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                      >
                        <span style={{ fontSize: '24px', pointerEvents: 'none' }}>💰</span>
                        <span style={{ fontSize: isExtraSmall ? '12px' : '14px', fontWeight: 'bold', pointerEvents: 'none' }}>Cash on Delivery</span>
                      </button>
                    </div>
                  </div>
                  
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleCheckoutClick();
                    }}
                    className={`w-full ${isExtraSmall ? 'py-2.5' : 'py-3'} rounded-xl font-bold shadow-lg active:scale-[0.98] transition-all flex justify-between items-center ${isExtraSmall ? 'px-3 text-sm' : 'px-4 text-base'} disabled:opacity-50 disabled:cursor-not-allowed pointer-events-auto cursor-pointer`}
                    disabled={cart.length === 0 || !getToken()}
                    style={{ 
                      background: theme.gradient,
                      color: 'white',
                      pointerEvents: 'auto',
                      opacity: (cart.length === 0 || !getToken()) ? 0.5 : 1,
                      boxShadow: paymentMethod === 'cash' ? '0 4px 14px 0 rgba(255, 140, 0, 0.4)' : '0 2px 8px rgba(0,0,0,0.1)',
                      transform: paymentMethod === 'cash' ? 'scale(1.02)' : 'scale(1)'
                    }}
                  >
                    <span>{getToken() ? (paymentMethod === 'cash' ? 'Proceed to Checkout' : 'Checkout Now') : 'Login to Checkout'}</span>
                    <ArrowRight size={isExtraSmall ? 14 : 16} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

      {/* CHECKOUT FORM MODAL - RESPONSIVE (VIEW 1) */}
      {showCheckoutForm && (
        <div 
          className="fixed inset-0 flex items-center justify-center p-4"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 99999,
            pointerEvents: 'auto'
          }}
        >
          <div 
            className="absolute inset-0 bg-black/70 backdrop-blur-sm" 
            onClick={() => setShowCheckoutForm(false)}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 1
            }}
          ></div>
          <div 
            className={`bg-white ${isMobile ? 'rounded-2xl' : 'rounded-3xl'} w-full ${isMobile ? 'max-w-md' : 'max-w-lg'} relative overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 border-2 border-white/50 flex flex-col`}
            style={{
              position: 'relative',
              zIndex: 2,
              backgroundColor: 'white',
              maxHeight: '90vh',
              height: '90vh'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* Fixed Header */}
            <div className="relative overflow-hidden flex-shrink-0"
                 style={{ 
                   background: theme.gradient,
                   color: 'white'
                 }}>
              <div className={`${isMobile ? 'p-4' : 'p-6'} text-center relative z-10`}>
                <button 
                  onClick={() => setShowCheckoutForm(false)}
                  className={`absolute ${isMobile ? 'right-2 top-2' : 'right-4 top-4'} text-white/70 hover:text-white bg-white/10 rounded-full p-1 transition`}
                  aria-label="Close checkout form"
                >
                  <X size={isMobile ? 16 : 20} />
                </button>
                <h2 className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold mb-1`}>Checkout Details</h2>
                <p className={`${currentText.body} opacity-90`}>Complete your order</p>
                      </div>
                  </div>

            {/* Scrollable Form Content */}
            <div className="flex-1 overflow-y-auto">
              <form onSubmit={(e) => {
                e.preventDefault();
                placeOrder();
              }} className={`${isMobile ? 'p-4' : 'p-6'} space-y-4`}>
              
              {/* Order Summary */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <h3 className={`${currentText.body} font-bold mb-3`} style={{ color: theme.text }}>Order Summary</h3>
                <div className="space-y-2">
                  {cart.map((item, idx) => {
                    const quantity = item.quantity || 1;
                    const itemTotal = parseFloat(item.price) * quantity;
                    return (
                      <div key={idx} className="flex justify-between items-center text-sm">
                        <span className="text-gray-700">
                          {item.name} x{quantity}
                        </span>
                        <span className="font-bold" style={{ color: theme.primary }}>
                          ${itemTotal.toFixed(2)}
                        </span>
                </div>
                    );
                  })}
                  <div className="border-t border-gray-300 pt-2 mt-2">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-bold text-gray-800">${cartTotal.toFixed(2)}</span>
              </div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Delivery Fee</span>
                      <span className="text-green-600">${deliveryFee.toFixed(2)}</span>
            </div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Service Fee</span>
                      <span className="text-gray-600">${serviceFee.toFixed(2)}</span>
        </div>
                    <div className="flex justify-between font-bold pt-2 border-t border-gray-300 text-lg">
                      <span style={{ color: theme.text }}>Total</span>
                      <span style={{ color: theme.primary }}>${finalTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method Display */}
              <div className="bg-orange-50 rounded-xl p-3 border border-orange-200">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-2xl">💰</span>
                  <span className={`${currentText.body} font-bold`} style={{ color: theme.primary }}>
                    Cash on Delivery
                  </span>
                </div>
              </div>

              {/* Address Form */}
              <div className="space-y-3">
                <h3 className={`${currentText.body} font-bold`} style={{ color: theme.text }}>Delivery Address</h3>
                
                <div className="space-y-1">
                  <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                         style={{ color: theme.lightText }}>
                    <MapPin size={12} /> Street Address *
                  </label>
                  <input 
                    type="text" 
                    required
                    value={checkoutAddress.street}
                    onChange={(e) => setCheckoutAddress({...checkoutAddress, street: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                    placeholder="123 Main Street"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                           style={{ color: theme.lightText }}>
                      City *
                    </label>
                    <input 
                      type="text" 
                      required
                      value={checkoutAddress.city}
                      onChange={(e) => setCheckoutAddress({...checkoutAddress, city: e.target.value})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                      placeholder="City"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                           style={{ color: theme.lightText }}>
                      State *
                    </label>
                    <input 
                      type="text" 
                      required
                      value={checkoutAddress.state}
                      onChange={(e) => setCheckoutAddress({...checkoutAddress, state: e.target.value})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                      placeholder="State"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                         style={{ color: theme.lightText }}>
                    Zip Code *
                  </label>
                  <input 
                    type="text" 
                    required
                    value={checkoutAddress.zipCode}
                    onChange={(e) => setCheckoutAddress({...checkoutAddress, zipCode: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                    placeholder="12345"
                  />
                </div>

                <div className="space-y-1">
                  <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                         style={{ color: theme.lightText }}>
                    Phone Number *
                  </label>
                  <input 
                    type="tel" 
                    required
                    value={checkoutAddress.phone}
                    onChange={(e) => setCheckoutAddress({...checkoutAddress, phone: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                    placeholder="(555) 123-4567"
                  />
                </div>

                <div className="space-y-1">
                  <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                         style={{ color: theme.lightText }}>
                    Delivery Instructions (Optional)
                  </label>
                  <textarea 
                    value={checkoutAddress.deliveryInstructions}
                    onChange={(e) => setCheckoutAddress({...checkoutAddress, deliveryInstructions: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm resize-none"
                    placeholder="Special instructions for delivery..."
                    rows="3"
                  />
                </div>
              </div>

              <div className="pt-3 space-y-2">
                <button 
                  type="submit"
                  className={`w-full ${isMobile ? 'py-2.5' : 'py-3'} rounded-lg font-bold shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]`}
                  style={{ 
                    background: theme.gradient,
                    color: 'white'
                  }}
                >
                  Place Order
                </button>
                <button 
                  type="button"
                  onClick={() => setShowCheckoutForm(false)}
                  className={`w-full ${isMobile ? 'py-2' : 'py-2.5'} rounded-lg font-medium border-2 transition-all`}
                  style={{ 
                    borderColor: theme.primary,
                    color: theme.primary,
                    background: 'white'
                  }}
                >
                  Cancel
                </button>
              </div>
              </form>
            </div>
          </div>
        </div>
      )}
      </div>
    );
  }

  // --- VIEW 2: MENU PAGE & BOOKING ---
  return (
    <div 
      className={`min-h-screen ${showCart ? 'overflow-hidden' : ''}`} 
      style={{ 
        background: theme.background
      }}
    >
      
      {/* Sticky Nav - RESPONSIVE */}
      <div className="sticky top-0 z-30 backdrop-blur-md border-b border-white/30 flex items-center justify-between shadow-lg"
           style={{ 
             background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.warning} 100%)`
           }}>
        <div className={`flex items-center ${isMobile ? 'gap-2' : 'gap-4'} ${currentSpacing.padding}`}>
          <button 
            onClick={() => setSelectedRes(null)} 
            className={`${isMobile ? 'p-1.5' : 'p-2'} rounded-full hover:bg-white/20 text-white transition`}
            aria-label="Go back"
          >
            <ChevronLeft size={isMobile ? 20 : 24} />
          </button>
          <h1 className={`${isMobile ? 'text-base' : 'text-lg'} font-bold text-white truncate max-w-[150px] ${isTablet ? 'max-w-[200px]' : isDesktop ? 'max-w-[300px]' : ''}`}>{selectedRes.name}</h1>
        </div>
        <button 
          onClick={() => setShowBookingModal(true)}
          className={`${isMobile ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'} bg-white/20 hover:bg-white/30 text-white rounded-xl font-bold shadow-sm transition-all flex items-center gap-1 mr-4`}
          aria-label="Book a table"
        >
          <Calendar size={isMobile ? 14 : 16} />
          <span className={isMobile ? 'hidden sm:inline' : ''}>Book</span>
        </button>
      </div>

      {/* Hero Header - RESPONSIVE */}
      <div className="relative pt-6 pb-4 bg-white">
        {/* Circular Logo Container */}
        <div className="flex flex-col items-center mb-4">
          <div className="relative">
            {/* Outer glow */}
            <div className="absolute inset-0 rounded-full animate-pulse"
                 style={{ 
                   background: theme.gradient,
                   filter: 'blur(12px)',
                   opacity: 0.4 
                 }}></div>
            
            {/* Circle container */}
            <div className={`relative ${isMobile ? 'h-32 w-32' : isTablet ? 'h-40 w-40' : 'h-48 w-48'} rounded-full border-4 border-white shadow-xl overflow-hidden bg-gradient-to-br from-orange-50 to-white`}>
              <img 
                src={selectedRes.image} 
                alt={selectedRes.name} 
                className="w-full h-full object-contain p-4"  
                loading="lazy"
              />
            </div>
            
            {/* Premium badge */}
            {getPriceTier(selectedRes) === 'high' && (
              <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-0.5 rounded-full text-xs font-bold shadow border-2 border-white">
                ✨
              </div>
            )}
          </div>
        </div>
        
        {/* Restaurant Info */}
        <div className={`${currentSpacing.container} mx-auto max-w-3xl`}>
          <div className="text-center mb-4">
            <h1 className={`${isMobile ? 'text-xl' : isTablet ? 'text-2xl' : 'text-3xl'} font-extrabold tracking-tight mb-1`} style={{ color: theme.text }}>
              {selectedRes.name}
            </h1>
            
            <div className="flex flex-wrap items-center justify-center gap-1 mt-2">
              <span className={`${currentText.subheading} px-2 py-1 rounded-full font-medium shadow-sm`}
                    style={{ 
                      background: `${theme.primary}15`,
                      color: theme.primary,
                      border: `1px solid ${theme.primary}30`
                    }}>
                {selectedRes.cuisine}
              </span>
              <span className={`${currentText.subheading} flex items-center gap-1 px-2 py-1 rounded-full font-medium shadow-sm`}
                    style={{ 
                      background: `${theme.accent}15`,
                      color: '#B76E00',
                      border: `1px solid ${theme.accent}30`
                    }}>
                  <Star size={12} className="fill-yellow-500 text-yellow-500"/> 
                  {selectedRes.rating}
              </span>
              <span className={`${currentText.subheading} flex items-center gap-1 px-2 py-1 rounded-full font-medium shadow-sm`}
                    style={{ 
                      background: `${theme.secondary}15`,
                      color: theme.secondary,
                      border: `1px solid ${theme.secondary}30`
                    }}>
                  <Clock size={12}/> 
                  {selectedRes.time} min
              </span>
            </div>
          </div>

          {/* Quick Stats - RESPONSIVE */}
          <div className={`grid grid-cols-3 gap-2 ${isMobile ? 'mb-6' : 'mb-8'}`}>
            <div className="text-center p-2 rounded-lg bg-gradient-to-br from-orange-50 to-white border border-orange-100">
              <p className={`${currentText.subheading} text-gray-500 font-medium mb-0.5`}>Price Range</p>
              <p className={`${currentText.body} font-bold`} style={{ color: theme.primary }}>
                {getPriceTier(selectedRes) === 'low' ? '$' : 
                 getPriceTier(selectedRes) === 'medium' ? '$$' : '$$$'}
              </p>
            </div>
            <div className="text-center p-2 rounded-lg bg-gradient-to-br from-teal-50 to-white border border-teal-100">
              <p className={`${currentText.subheading} text-gray-500 font-medium mb-0.5`}>Delivery</p>
              <p className={`${currentText.body} font-bold`} style={{ color: theme.secondary }}>
                ${(selectedRes.menu?.reduce((a,b) => a + (b.price || 0), 0) / (selectedRes.menu?.length || 1)).toFixed(0) || '0'} avg
              </p>
            </div>
            <div className="text-center p-2 rounded-lg bg-gradient-to-br from-yellow-50 to-white border border-yellow-100">
              <p className={`${currentText.subheading} text-gray-500 font-medium mb-0.5`}>Min. Order</p>
              <p className={`${currentText.body} font-bold`} style={{ color: '#B76E00' }}>$10</p>
            </div>
          </div>
        </div>
      </div>

      <div className={`${currentSpacing.container} mx-auto max-w-3xl relative z-10`}>
        {/* Action Cards - RESPONSIVE */}
        <div className={`grid grid-cols-2 gap-2 ${isMobile ? 'mb-4 -mt-4' : 'mb-6 -mt-6'}`}>
          <div className="bg-gradient-to-br from-orange-50 to-white p-3 rounded-xl shadow-sm border border-orange-100">
            <div className="flex items-center gap-2">
              <div className={`${isMobile ? 'p-1' : 'p-2'} rounded-lg`} style={{ background: `${theme.primary}15` }}>
                <Truck size={isMobile ? 16 : 20} style={{ color: theme.primary }} />
              </div>
              <div>
                <p className={`${currentText.subheading} text-gray-500`}>Delivery Time</p>
                <p className={`${currentText.body} font-bold`} style={{ color: theme.text }}>25-35 min</p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-teal-50 to-white p-3 rounded-xl shadow-sm border border-teal-100">
            <div className="flex items-center gap-2">
              <div className={`${isMobile ? 'p-1' : 'p-2'} rounded-lg`} style={{ background: `${theme.secondary}15` }}>
                <Shield size={isMobile ? 16 : 20} style={{ color: theme.secondary }} />
              </div>
              <div>
                <p className={`${currentText.subheading} text-gray-500`}>Safety</p>
                <p className={`${currentText.body} font-bold`} style={{ color: theme.text }}>Contactless</p>
              </div>
            </div>
          </div>
        </div>

        <div className={`flex items-center gap-2 mb-4 px-1`}>
            <div className={`${isMobile ? 'p-1' : 'p-2'} rounded-lg`} style={{ background: `${theme.primary}15` }}>
                <Flame size={isMobile ? 16 : 20} style={{ color: theme.primary }}/>
            </div>
            <div>
              <span className={`${currentText.subheading} font-bold text-gray-800 uppercase tracking-wider`}>Popular Items</span>
              <p className={currentText.subheading} style={{ color: theme.lightText }}>Customer favorites</p>
            </div>
        </div>

        {/* Menu Items - RESPONSIVE */}
        <div className={`space-y-3 ${isMobile ? 'pb-20' : 'pb-24'}`}>
          {selectedRes.menu && selectedRes.menu.length > 0 ? (
            selectedRes.menu.map(item => (
            <div key={item.id} className="bg-gradient-to-r from-white to-gray-50 p-3 rounded-xl shadow-sm border border-gray-100 hover:border-orange-200 transition-all group hover:shadow">
              <div className={`flex ${isMobile ? 'flex-col' : 'justify-between items-center'} ${isMobile ? 'gap-2' : ''}`}>
                <div className={`flex ${isMobile ? 'gap-3' : 'gap-4'} items-center`}>
                  <div className={`${isMobile ? 'h-12 w-12' : 'h-16 w-16'} rounded-lg flex items-center justify-center text-xl shadow border`}
                       style={{ 
                         background: `${theme.primary}10`,
                         borderColor: `${theme.primary}30`
                       }}>
                    {item.image}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`${isMobile ? 'text-sm' : 'text-base'} font-bold text-gray-800 group-hover:text-orange-600 transition-colors truncate`}>{item.name}</h4>
                    <p className={`${currentText.subheading} text-gray-400 line-clamp-1 mb-0.5`}>Delicious {item.name.toLowerCase()} prepared fresh.</p>
                    <div className="flex items-center gap-2">
                      <p className={`${currentText.body} font-bold`} style={{ color: theme.primary }}>${item.price}</p>
                      {item.isPopular && (
                        <span className={`${currentText.subheading} font-bold px-1.5 py-0.5 rounded-full`}
                              style={{ 
                                background: `${theme.accent}15`,
                                color: theme.accent
                              }}>
                          🔥 Popular
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    addToCart(item, selectedRes.id); 
                  }} 
                  className={`${isMobile ? 'w-full mt-2 py-1.5' : 'px-3 py-1.5'} rounded-full flex items-center justify-center gap-1 transition-all shadow-sm hover:scale-105 active:scale-95 font-bold ${isMobile ? 'text-xs' : 'text-sm'} border`}
                  style={{ 
                    background: `${theme.primary}10`,
                    borderColor: `${theme.primary}30`,
                    color: theme.primary
                  }}
                  aria-label={`Add ${item.name} to cart`}
                >
                  <Plus size={isMobile ? 12 : 14}/>
                  Add
                </button>
              </div>
            </div>
          )))
          : (
            <div className="text-center py-12">
              <p className="text-gray-500">No menu items available yet.</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Mini Cart Preview / View Order Bar - RESPONSIVE */}
      {cart.length > 0 && (
        <div 
          className="fixed bottom-0 left-0 right-0 p-3 bg-white border-t border-gray-200 z-[100] shadow-lg pointer-events-auto"
          style={{ pointerEvents: 'auto' }}
        >
           <div className="max-w-3xl mx-auto pointer-events-auto">
             <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowCart(true);
                }} 
                className={`w-full ${isMobile ? 'py-2.5' : 'py-3'} rounded-lg font-bold flex justify-between items-center ${isMobile ? 'px-4' : 'px-6'} shadow transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer pointer-events-auto`}
                style={{ 
                  background: theme.gradient,
                  color: 'white',
                  pointerEvents: 'auto',
                  position: 'relative',
                  zIndex: 101
                }}
                aria-label="View cart and checkout"
                type="button"
             >
               <div className="flex items-center gap-2 pointer-events-none">
                 <div className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-bold border border-white/30">{cart.length} items</div>
                 <span className={isMobile ? 'text-sm' : 'text-base'}>View Cart & Checkout</span>
               </div>
               <div className="flex items-center gap-1 pointer-events-none">
                 <span className={isMobile ? 'text-sm' : 'text-base'}>${cartTotal.toFixed(2)}</span>
                 <ArrowRight size={isMobile ? 16 : 20} />
               </div>
             </button>
           </div>
        </div>
      )}

      {/* Cart Drawer - RESPONSIVE */}
      {showCart && (
        <div 
          className="fixed inset-0 z-[9999] flex justify-end"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9999,
            pointerEvents: 'auto'
          }}
        >
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity" 
            onClick={() => setShowCart(false)}
            style={{ 
              position: 'absolute',
              inset: 0,
              zIndex: 1
            }}
          ></div>
          <div 
            className={`relative bg-white ${isExtraSmall ? 'w-full' : 'max-w-md'} h-full shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col overflow-hidden`}
            style={{ 
              zIndex: 2,
              position: 'relative',
              backgroundColor: 'white',
              pointerEvents: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            
            <div className="p-4 flex justify-between items-center relative overflow-hidden"
                 style={{ 
                   background: theme.gradient,
                   color: 'white',
                   position: 'relative',
                   zIndex: 10
                 }}>
              <div className="relative z-10">
                <h2 className={`${isExtraSmall ? 'text-lg' : 'text-xl'} font-bold flex items-center gap-2`}>
                  <ShoppingBag size={isExtraSmall ? 16 : 20} className="fill-white/20"/> Your Cart
                </h2>
                <p className={`${isExtraSmall ? 'text-xs' : 'text-sm'} opacity-90 mt-0.5`}>{cart.length} items added</p>
              </div>
              <button onClick={() => setShowCart(false)} className="p-1 hover:bg-white/20 rounded-full transition relative z-10" aria-label="Close cart">
                <X size={isExtraSmall ? 16 : 20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center space-y-2">
                  <div className="p-3 rounded-full"
                       style={{ background: `${theme.primary}10` }}>
                      <ShoppingBag size={isExtraSmall ? 24 : 32} style={{ color: theme.primary }} strokeWidth={1.5} />
                  </div>
                  <p className={`${isExtraSmall ? 'text-base' : 'text-lg'} font-medium`} style={{ color: theme.text }}>Your cart is empty</p>
                  <p className={`${isExtraSmall ? 'text-xs' : 'text-sm'}`} style={{ color: theme.lightText }}>Add delicious items from restaurants</p>
                </div>
              ) : (
                cart.map((item, idx) => {
                  const quantity = item.quantity || 1;
                  const itemTotal = parseFloat(item.price) * quantity;
                  
                  return (
                    <div key={`${item.id}-${idx}`} className="bg-white p-2 rounded-xl shadow-sm border border-gray-100 hover:border-orange-200 transition-all">
                      <div className="flex items-center gap-2">
                        <div className={`${isExtraSmall ? 'h-10 w-10' : 'h-12 w-12'} rounded-lg flex items-center justify-center text-xl border shadow-sm bg-orange-50 border-orange-100 overflow-hidden`}>
                          {item.image?.startsWith('http') ? (
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <span>{item.image || '🍽️'}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`${isExtraSmall ? 'text-xs' : 'text-sm'} font-bold text-gray-800 truncate`}>{item.name}</p>
                          <p className={`${isExtraSmall ? 'text-[10px]' : 'text-xs'} mt-0.5`} style={{ color: theme.primary, fontWeight: 'bold' }}>
                            ${parseFloat(item.price).toFixed(2)} each
                          </p>
                          <p className={`${isExtraSmall ? 'text-[10px]' : 'text-xs'} text-gray-500`}>
                            Total: ${itemTotal.toFixed(2)}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-1">
                            <button 
                              className="p-1 rounded-full hover:bg-red-50 transition text-gray-500"
                              onClick={() => updateCartItemQuantity(item.id, -1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={isExtraSmall ? 12 : 14} />
                            </button>
                            <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} font-bold px-2 py-0.5 rounded-lg bg-orange-50 text-orange-600 min-w-[24px] text-center`}>
                              {quantity}
                            </span>
                            <button 
                              className="p-1 rounded-full hover:bg-green-50 transition text-gray-500"
                              onClick={() => updateCartItemQuantity(item.id, 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={isExtraSmall ? 12 : 14} />
                            </button>
                          </div>
                          <button
                            className="text-xs text-red-500 hover:text-red-700 font-medium"
                            onClick={() => removeFromCart(item.id)}
                            aria-label="Remove item"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-3 bg-white border-t border-gray-100" style={{ pointerEvents: 'auto', position: 'relative', zIndex: 100 }}>
              <div className="space-y-1.5 mb-3">
                <div className="flex justify-between">
                  <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} text-gray-500`}>Subtotal</span>
                  <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} font-bold text-gray-800`}>
                    ${cartTotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} text-gray-500`}>Delivery Fee</span>
                  <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} text-green-600`}>${deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} text-gray-500`}>Service Fee</span>
                  <span className={`${isExtraSmall ? 'text-xs' : 'text-sm'} text-gray-500`}>${serviceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold pt-2 border-t border-dashed border-gray-200 text-gray-800">
                  <span className={isExtraSmall ? 'text-base' : 'text-lg'}>Total</span>
                  <span className={`${isExtraSmall ? 'text-base' : 'text-lg'} text-orange-600`}>
                    ${finalTotal.toFixed(2)}
                  </span>
                </div>
              </div>
              
              {/* Payment Method Selection */}
              <div className="mb-3" style={{ pointerEvents: 'auto', position: 'relative', zIndex: 101 }}>
                <label className={`${isExtraSmall ? 'text-xs' : 'text-sm'} font-bold text-gray-700 mb-2 block`}>
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('Online payment clicked, current paymentMethod:', paymentMethod);
                      setPaymentMethod(prev => {
                        console.log('Updating paymentMethod from', prev, 'to online');
                        return 'online';
                      });
                    }}
                    style={{ 
                      pointerEvents: 'auto',
                      position: 'relative',
                      zIndex: 102,
                      padding: '12px',
                      borderRadius: '8px',
                      borderWidth: '2px',
                      borderStyle: 'solid',
                      borderColor: paymentMethod === 'online' ? '#f97316' : '#e5e7eb',
                      backgroundColor: paymentMethod === 'online' ? '#fff7ed' : '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <span style={{ fontSize: '24px', pointerEvents: 'none' }}>💳</span>
                    <span style={{ fontSize: isExtraSmall ? '12px' : '14px', fontWeight: 'bold', pointerEvents: 'none' }}>Online</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('Cash on delivery clicked, current paymentMethod:', paymentMethod);
                      // First set payment method
                      setPaymentMethod('cash');
                      // Then open checkout form and close cart
                      console.log('Opening checkout form');
                      setShowCheckoutForm(true);
                      // Close cart after a brief delay to allow checkout form to render
                      setTimeout(() => {
                        setShowCart(false);
                      }, 200);
                    }}
                    style={{ 
                      pointerEvents: 'auto',
                      position: 'relative',
                      zIndex: 102,
                      padding: '12px',
                      borderRadius: '8px',
                      borderWidth: '2px',
                      borderStyle: 'solid',
                      borderColor: paymentMethod === 'cash' ? '#f97316' : '#e5e7eb',
                      backgroundColor: paymentMethod === 'cash' ? '#fff7ed' : '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <span style={{ fontSize: '24px', pointerEvents: 'none' }}>💰</span>
                    <span style={{ fontSize: isExtraSmall ? '12px' : '14px', fontWeight: 'bold', pointerEvents: 'none' }}>Cash on Delivery</span>
                  </button>
                </div>
              </div>
              
              <button 
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleCheckoutClick();
                }}
                className={`w-full ${isExtraSmall ? 'py-2.5' : 'py-3'} rounded-xl font-bold shadow-lg active:scale-[0.98] transition-all flex justify-between items-center ${isExtraSmall ? 'px-3 text-sm' : 'px-4 text-base'} disabled:opacity-50 disabled:cursor-not-allowed pointer-events-auto cursor-pointer`}
                disabled={cart.length === 0 || !userToken}
                style={{ 
                  background: theme.gradient,
                  color: 'white',
                  pointerEvents: 'auto',
                  opacity: (cart.length === 0 || !getToken()) ? 0.5 : 1,
                  boxShadow: paymentMethod === 'cash' ? '0 4px 14px 0 rgba(255, 140, 0, 0.4)' : '0 2px 8px rgba(0,0,0,0.1)',
                  transform: paymentMethod === 'cash' ? 'scale(1.02)' : 'scale(1)'
                }}
              >
                <span>{getToken() ? (paymentMethod === 'cash' ? 'Proceed to Checkout' : 'Checkout Now') : 'Login to Checkout'}</span>
                <ArrowRight size={isExtraSmall ? 14 : 16} />
              </button>
            </div>
           </div>
        </div>
      )}

      {/* BOOKING MODAL - RESPONSIVE */}
      {showBookingModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowBookingModal(false)}></div>
          <div className={`bg-white ${isMobile ? 'rounded-2xl' : 'rounded-3xl'} w-full ${isMobile ? 'max-w-xs' : 'max-w-sm'} relative z-10 overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 border-2 border-white/50`}>
            
            <div className="relative overflow-hidden"
                 style={{ 
                   background: theme.gradient,
                   color: 'white'
                 }}>
              <div className={`${isMobile ? 'p-4' : 'p-6'} text-center relative z-10`}>
                <button 
                  onClick={() => setShowBookingModal(false)}
                  className={`absolute ${isMobile ? 'right-2 top-2' : 'right-4 top-4'} text-white/70 hover:text-white bg-white/10 rounded-full p-1 transition`}
                  aria-label="Close booking modal"
                >
                  <X size={isMobile ? 16 : 20} />
                </button>
                <h2 className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold mb-1`}>Table Reservation</h2>
                <p className={`${currentText.body} opacity-90`}>at {selectedRes.name}</p>
              </div>
            </div>

            <form onSubmit={handleBookingSubmit} className={`${isMobile ? 'p-4' : 'p-6'} space-y-3`}>
              <div className="space-y-1">
                <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                       style={{ color: theme.lightText }}>
                  <Calendar size={12} /> Date
                </label>
                <div className="relative group">
                  <input 
                    type="date" 
                    required
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                    onChange={(e) => setBookingData({...bookingData, date: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                       style={{ color: theme.lightText }}>
                  <Clock size={12} /> Time
                </label>
                <div className="relative group">
                  <input 
                    type="time" 
                    required
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                    onChange={(e) => setBookingData({...bookingData, time: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                       style={{ color: theme.lightText }}>
                  <Users size={12} /> Guests
                </label>
                <div className="relative group">
                  <input 
                    type="number" 
                    min="1" 
                    max="20"
                    defaultValue="2"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                    onChange={(e) => setBookingData({...bookingData, guests: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-3">
                <button type="submit" 
                        className={`w-full ${isMobile ? 'py-2.5' : 'py-3'} rounded-lg font-bold shadow transition-all hover:scale-[1.02] active:scale-[0.98]`}
                        style={{ 
                          background: theme.gradient,
                          color: 'white'
                        }}>
                  Confirm Booking
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* CHECKOUT FORM MODAL - RESPONSIVE */}
      {showCheckoutForm && (
        <div 
          className="fixed inset-0 flex items-center justify-center p-4"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 99999,
            pointerEvents: 'auto'
          }}
        >
          <div 
            className="absolute inset-0 bg-black/70 backdrop-blur-sm" 
            onClick={() => setShowCheckoutForm(false)}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 1
            }}
          ></div>
          <div 
            className={`bg-white ${isMobile ? 'rounded-2xl' : 'rounded-3xl'} w-full ${isMobile ? 'max-w-md' : 'max-w-lg'} relative overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 border-2 border-white/50 flex flex-col`}
            style={{
              position: 'relative',
              zIndex: 2,
              backgroundColor: 'white',
              maxHeight: '90vh',
              height: '90vh'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* Fixed Header */}
            <div className="relative overflow-hidden flex-shrink-0"
                 style={{ 
                   background: theme.gradient,
                   color: 'white'
                 }}>
              <div className={`${isMobile ? 'p-4' : 'p-6'} text-center relative z-10`}>
                <button 
                  onClick={() => setShowCheckoutForm(false)}
                  className={`absolute ${isMobile ? 'right-2 top-2' : 'right-4 top-4'} text-white/70 hover:text-white bg-white/10 rounded-full p-1 transition`}
                  aria-label="Close checkout form"
                >
                  <X size={isMobile ? 16 : 20} />
                </button>
                <h2 className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold mb-1`}>Checkout Details</h2>
                <p className={`${currentText.body} opacity-90`}>Complete your order</p>
              </div>
            </div>

            {/* Scrollable Form Content */}
            <div className="flex-1 overflow-y-auto">
              <form onSubmit={(e) => {
                e.preventDefault();
                placeOrder();
              }} className={`${isMobile ? 'p-4' : 'p-6'} space-y-4`}>
              
              {/* Order Summary */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <h3 className={`${currentText.body} font-bold mb-3`} style={{ color: theme.text }}>Order Summary</h3>
                <div className="space-y-2">
                  {cart.map((item, idx) => {
                    const quantity = item.quantity || 1;
                    const itemTotal = parseFloat(item.price) * quantity;
                    return (
                      <div key={idx} className="flex justify-between items-center text-sm">
                        <span className="text-gray-700">
                          {item.name} x{quantity}
                        </span>
                        <span className="font-bold" style={{ color: theme.primary }}>
                          ${itemTotal.toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                  <div className="border-t border-gray-300 pt-2 mt-2">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-bold text-gray-800">${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Delivery Fee</span>
                      <span className="text-green-600">${deliveryFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Service Fee</span>
                      <span className="text-gray-600">${serviceFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold pt-2 border-t border-gray-300 text-lg">
                      <span style={{ color: theme.text }}>Total</span>
                      <span style={{ color: theme.primary }}>${finalTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method Display */}
              <div className="bg-orange-50 rounded-xl p-3 border border-orange-200">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-2xl">💰</span>
                  <span className={`${currentText.body} font-bold`} style={{ color: theme.primary }}>
                    Cash on Delivery
                  </span>
                </div>
              </div>

              {/* Address Form */}
              <div className="space-y-3">
                <h3 className={`${currentText.body} font-bold`} style={{ color: theme.text }}>Delivery Address</h3>
                
                <div className="space-y-1">
                  <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                         style={{ color: theme.lightText }}>
                    <MapPin size={12} /> Street Address *
                  </label>
                  <input 
                    type="text" 
                    required
                    value={checkoutAddress.street}
                    onChange={(e) => setCheckoutAddress({...checkoutAddress, street: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                    placeholder="123 Main Street"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                           style={{ color: theme.lightText }}>
                      City *
                    </label>
                    <input 
                      type="text" 
                      required
                      value={checkoutAddress.city}
                      onChange={(e) => setCheckoutAddress({...checkoutAddress, city: e.target.value})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                      placeholder="City"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                           style={{ color: theme.lightText }}>
                      State *
                    </label>
                    <input 
                      type="text" 
                      required
                      value={checkoutAddress.state}
                      onChange={(e) => setCheckoutAddress({...checkoutAddress, state: e.target.value})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                      placeholder="State"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                         style={{ color: theme.lightText }}>
                    Zip Code *
                  </label>
                  <input 
                    type="text" 
                    required
                    value={checkoutAddress.zipCode}
                    onChange={(e) => setCheckoutAddress({...checkoutAddress, zipCode: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                    placeholder="12345"
                  />
                </div>

                <div className="space-y-1">
                  <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                         style={{ color: theme.lightText }}>
                    Phone Number *
                  </label>
                  <input 
                    type="tel" 
                    required
                    value={checkoutAddress.phone}
                    onChange={(e) => setCheckoutAddress({...checkoutAddress, phone: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm"
                    placeholder="(555) 123-4567"
                  />
                </div>

                <div className="space-y-1">
                  <label className={`${currentText.subheading} font-bold uppercase flex items-center gap-1`}
                         style={{ color: theme.lightText }}>
                    Delivery Instructions (Optional)
                  </label>
                  <textarea 
                    value={checkoutAddress.deliveryInstructions}
                    onChange={(e) => setCheckoutAddress({...checkoutAddress, deliveryInstructions: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all text-sm resize-none"
                    placeholder="Special instructions for delivery..."
                    rows="3"
                  />
                </div>
              </div>

              <div className="pt-3 space-y-2">
                <button 
                  type="submit"
                  className={`w-full ${isMobile ? 'py-2.5' : 'py-3'} rounded-lg font-bold shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]`}
                  style={{ 
                    background: theme.gradient,
                    color: 'white'
                  }}
                >
                  Place Order
                </button>
                <button 
                  type="button"
                  onClick={() => setShowCheckoutForm(false)}
                  className={`w-full ${isMobile ? 'py-2' : 'py-2.5'} rounded-lg font-medium border-2 transition-all`}
                  style={{ 
                    borderColor: theme.primary,
                    color: theme.primary,
                    background: 'white'
                  }}
                >
                  Cancel
                </button>
              </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );

}
