import React, { createContext, useContext, useState, useEffect } from 'react';

// Create the context
const MappiaContext = createContext();

// Custom hook for using the context
export const useMappia = () => useContext(MappiaContext);

export const MappiaProvider = ({ children }) => {
  // --- 1. USER STATE ---
  const [user, setUser] = useState(null); 

  const login = (role) => {
    // Simple mock login
    setUser({ 
      name: role === 'rider' ? "Juan Rider" : "John Doe", 
      role 
    });
  };

  const logout = () => {
    setUser(null);
    setCart([]);
  };

  // --- 2. RESTAURANT DATA (Updated Selection with Official Logos) ---
  const [restaurants] = useState([
    {
      id: 1,
      name: "Jollibee",
      rating: 4.9,
      time: "15-25 min",
      cuisine: "Fast Food",
      // CHANGED: Official Logo
      image: "https://mappia.site/wp-content/uploads/2024/10/jolibee-2.png",
      menu: [
        { id: 101, name: "Chickenjoy Bucket", price: 12.50, image: "🍗" },
        { id: 102, name: "Jolly Spaghetti", price: 4.50, image: "🍝" },
        { id: 103, name: "Yumburger", price: 2.99, image: "🍔" },
        { id: 104, name: "Peach Mango Pie", price: 1.99, image: "🥧" },
      ]
    },
    {
      id: 2,
      name: "Kuy's Grill", // Shortened slightly to match logo context
      rating: 4.7,
      time: "25-35 min",
      cuisine: "Filipino BBQ",
      // CHANGED: Official Logo
      image: "https://mappia.site/wp-content/uploads/2024/10/kuys-768x768.jpg",
      menu: [
        { id: 201, name: "Pork BBQ Sticks (3pcs)", price: 5.50, image: "🍡" },
        { id: 202, name: "Grilled Liempo", price: 8.99, image: "🥓" },
        { id: 203, name: "Sizzling Sisig", price: 9.50, image: "🍳" },
        { id: 204, name: "Ensaladang Talong", price: 4.50, image: "🍆" },
      ]
    },
    {
      id: 3,
      name: "Black Pinoy",
      rating: 4.5,
      time: "30-40 min",
      cuisine: "Modern Filipino",
      // CHANGED: Official Logo
      image: "https://mappia.site/wp-content/uploads/2024/10/blackpinoy.png",
      menu: [
        { id: 301, name: "Black Adobo", price: 10.99, image: "🥘" },
        { id: 302, name: "Sinigang na Hipon", price: 11.50, image: "🦐" },
        { id: 303, name: "Crispy Pata", price: 18.00, image: "🍖" },
        { id: 304, name: "Halo-Halo Special", price: 6.50, image: "🍧" },
      ]
    },
    {
      id: 4,
      name: "Sarap Inasal",
      rating: 4.8,
      time: "20-30 min",
      cuisine: "Grilled Chicken",
      // CHANGED: Official Logo
      image: "https://mappia.site/wp-content/uploads/2024/10/417413074_1553609672108570_2671874982592210518_n.jpg",
      menu: [
        { id: 401, name: "Paa (Leg) w/ Rice", price: 6.99, image: "🍗" },
        { id: 402, name: "Pecho (Breast) w/ Rice", price: 7.50, image: "🍛" },
        { id: 403, name: "Chicken Skin", price: 3.99, image: "🍟" },
        { id: 404, name: "Extra Garlic Rice", price: 1.50, image: "🍚" },
      ]
    },
    {
      id: 5,
      name: "Pinas Supermarket",
      rating: 4.6,
      time: "35-45 min",
      cuisine: "Grocery",
      // CHANGED: Official Logo
      image: "https://mappia.site/wp-content/uploads/2024/10/pinas1.png",
      menu: [
        { id: 501, name: "Jasmine Rice (5kg)", price: 15.00, image: "🌾" },
        { id: 502, name: "Tray of Eggs (12pcs)", price: 4.20, image: "🥚" },
        { id: 503, name: "Canned Corned Beef", price: 3.50, image: "🥫" },
        { id: 504, name: "Cooking Oil (1L)", price: 2.80, image: "🍾" },
      ]
    }
  ]);

  // --- 3. CART STATE ---
  const [cart, setCart] = useState([]);

  const addToCart = (item, restaurantId) => {
    // Logic: If adding from a different restaurant, ask to clear cart
    if (cart.length > 0 && cart[0].restaurantId !== restaurantId) {
      if(!window.confirm("Start new basket? This will clear items from the previous restaurant.")) return;
      setCart([{ ...item, restaurantId }]);
    } else {
      setCart([...cart, { ...item, restaurantId }]);
    }
  };

  // --- 4. ORDER STATE ---
  // Initial Mock Order to test Rider/Dashboard views immediately
  const [orders, setOrders] = useState([
    { 
      id: 'ORD-1001', 
      customer: 'John Doe', 
      restaurantId: 1, // Jollibee
      items: [{name: 'Chickenjoy Bucket', price: 12.50}], 
      status: 'On The Way', 
      total: 12.50, 
      address: "123 Acacia Ave, Taguig" 
    }
  ]);

  const placeOrder = () => {
    if (cart.length === 0) return;
    
    const newOrderId = `ORD-${Math.floor(Math.random() * 10000)}`;
    
    const newOrder = {
      id: newOrderId,
      customer: user?.name || "Guest",
      restaurantId: cart[0].restaurantId,
      items: cart, // Store the whole cart as items
      status: 'Pending', 
      total: cart.reduce((acc, item) => acc + item.price, 0),
      address: "123 Main St, Taguig"
    };

    setOrders(prev => [...prev, newOrder]);
    setCart([]); // Clear cart
    alert("Order Placed Successfully!");
    
    // Automatically advance status for demo purposes
    simulateOrderProgress(newOrderId);
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };

  // Helper: Advances order status automatically so you can see the progress bar move
  const simulateOrderProgress = (orderId) => {
    const statuses = ["Preparing", "Ready", "Picked Up", "On The Way", "Delivered"];
    let step = 0;

    const interval = setInterval(() => {
      setOrders(prevOrders => 
        prevOrders.map(o => 
          o.id === orderId && o.status !== 'Delivered' ? { ...o, status: statuses[step] } : o
        )
      );
      step++;
      if (step >= statuses.length) clearInterval(interval);
    }, 4000); // Change status every 4 seconds
  };

  return (
    <MappiaContext.Provider value={{ 
      user, 
      login, 
      logout, 
      restaurants, 
      cart, 
      addToCart, 
      placeOrder, 
      orders, 
      updateOrderStatus 
    }}>
      {children}
    </MappiaContext.Provider>
  );
};