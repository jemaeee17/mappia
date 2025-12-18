import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useMappia } from '../context/MockContext';
import { User, Store, Bike, Loader2, Mail, Lock } from 'lucide-react';
import mapiaLogo from "@/assets/mapia_logo.png"; 

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useMappia();

  // --- STATE ---
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('customer');
  const [loading, setLoading] = useState(false);

  // --- LOGIC: HANDLE URL PARAMS (Landing Page Links & Header Navigation) ---
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const roleParam = searchParams.get('role');
    const tabParam = searchParams.get('tab');

    // Handle role-based signup from landing page
    if (roleParam === 'merchant') {
      setIsLogin(false); // Force Sign Up
      setRole('restaurant');
    } else if (roleParam === 'rider') {
      setIsLogin(false); // Force Sign Up
      setRole('rider');
    }
    
    // Handle tab preselection from header navigation
    if (tabParam === 'signup') {
      setIsLogin(false);
    } else if (tabParam === 'signin') {
      setIsLogin(true);
    }
  }, [location]);

  // Handle tab change and update URL
  const handleTabChange = (loginTab) => {
    setIsLogin(loginTab);
    const tab = loginTab ? 'signin' : 'signup';
    navigate(`/auth?tab=${tab}`, { replace: true });
  };

  // --- LOGIC: AUTH HANDLER ---
  const handleAuth = (e) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      login(role);
      setLoading(false);
      
      // Redirects based on Role
      if (role === 'customer') navigate('/restaurants');
      else if (role === 'restaurant') navigate('/restaurant-dashboard');
      else if (role === 'rider') navigate('/rider-dashboard');
      else if (role === 'admin') navigate('/admin-dashboard'); // Logic exists, but hidden from UI
      else navigate('/');
    }, 1000);
  };

  // --- PRESERVED DESIGN LAYOUT ---
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-background">
      
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: 'url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80")',
        }} 
      >
        <div 
          className="absolute inset-0 backdrop-blur-[2px]"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.9)' }}
        />
      </div>

      {/* Container */}
      <div 
        className="relative z-10 px-2 flex-shrink-0"
        style={{ width: '670px', maxWidth: '95vw' }} 
      > 
        
        {/* Card */}
        <div 
          className="backdrop-blur-md rounded-3xl shadow-card overflow-hidden border border-border min-h-[600px] flex flex-col justify-center"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.70)' }}
        >
          
          {/* Header */}
          <div className="pt-6 pb-4 text-center px-4">
            <div
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 cursor-pointer hover:opacity-80 transition mb-4"
            >
              <img src={mapiaLogo} alt="Mappia" className="h-10 w-10 object-contain" />
              <span className="text-2xl font-extrabold text-black tracking-tight">
                Mappia
              </span>
            </div>
            
            <h2 className="text-2xl font-bold text-foreground">
              {isLogin ? 'Welcome Back!' : 'Get Started'}
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              {isLogin ? 'Login to continue.' : 'Create your account.'}
            </p>
          </div>

          {/* Tabs */}
          <div className="px-24 mt-4">
            <div className="px-6">
              <div className="flex bg-muted p-1 rounded-xl">
                <button
                  onClick={() => handleTabChange(true)}
                  className={`flex-1 py-3 text-xs font-bold rounded-lg transition ${
                    isLogin 
                      ? 'bg-primary/20 text-primary shadow-sm' 
                      : 'text-muted-foreground'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleTabChange(false)}
                  className={`flex-1 py-3 text-xs font-bold rounded-lg transition ${
                    !isLogin 
                      ? 'bg-primary/20 text-primary shadow-sm' 
                      : 'text-muted-foreground'
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </div>
          </div>

          {/* Form Area */}
          <div className="px-24 pt-8 pb-14">
            <form onSubmit={handleAuth} className="space-y-5">
              
              {/* Role Selection (Only on Sign Up) */}
              {!isLogin && (
                <div className="px-6 mb-2 mt-0">
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'user', icon: User, label: 'User' },
                      { id: 'restaurant', icon: Store, label: 'Store' },
                      { id: 'rider', icon: Bike, label: 'Rider' }
                    ].map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setRole(item.id)}
                        className={`cursor-pointer rounded-xl border p-3 flex flex-col items-center gap-1 transition ${
                          role === item.id
                            ? 'border-primary bg-accent text-primary'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        <item.icon size={18} />
                        <span className="text-[10px] font-bold uppercase tracking-wider">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Inputs */}
              <div className="space-y-2 px-6">
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 text-muted-foreground" size={20} />
                  <input
                    type="email"
                    placeholder="Email Address"
                    className="w-full h-12 pr-4 bg-muted rounded-xl text-sm focus:ring-2 focus:ring-primary/20"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 text-muted-foreground" size={20} />
                  <input
                    type="password"
                    placeholder="Password"
                    className="w-full h-12 pr-4 bg-muted rounded-xl text-sm focus:ring-2 focus:ring-primary/20"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="px-6 mt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold text-sm flex justify-center gap-2"
                >
                  {loading ? <Loader2 className="animate-spin" /> : 'Continue'}
                </button>
              </div>

              {/* Footer */}
              <div className="text-center mt-8 pb-4">
                <a
                  href="#"
                  className="text-xs text-muted-foreground hover:underline"
                >
                  {isLogin ? 'Forgot password?' : 'By joining, you agree to our Terms.'}
                </a>
              </div>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}