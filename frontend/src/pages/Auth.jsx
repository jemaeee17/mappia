import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Store, Bike, Loader2, Mail, Lock } from 'lucide-react';
import mapiaLogo from "@/assets/mapia_logo.png";

export default function Auth({ login }) { // <-- login comes from App.tsx
  const navigate = useNavigate();
  const location = useLocation();

  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('customer');
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Handle URL query params (tab selection and role)
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const roleParam = searchParams.get('role');
    const tabParam = searchParams.get('tab');

    if (roleParam === 'merchant') {
      setIsLogin(false);
      setRole('restaurant');
    } else if (roleParam === 'rider') {
      setIsLogin(false);
      setRole('rider');
    }

    if (tabParam === 'signup') setIsLogin(false);
    else if (tabParam === 'signin') setIsLogin(true);
  }, [location]);

  const handleTabChange = (loginTab) => {
    setIsLogin(loginTab);
    if (loginTab) setName('');
    const tab = loginTab ? 'signin' : 'signup';
    navigate(`/auth?tab=${tab}`, { replace: true });
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = isLogin
        ? 'http://localhost:5000/api/auth/login'
        : 'http://localhost:5000/api/auth/signup';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isLogin ? {} : { name }),
          email,
          password,
          role
        })
      });

      const data = await res.json();

      console.log("LOGIN RESPONSE:", data);

      if (!res.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      if (
        (data.user.role === 'restaurant' || data.user.role === 'rider') &&
        data.user.approvalStatus !== 'approved'
      ) {
        setError('Your account is pending admin approval');
        return;
      }

      // Store user in App state + localStorage
      login(data.user);

      if (data.user.role === "admin" && data.token) {
        localStorage.setItem("adminToken", data.token);
      } else if (data.token) {
        localStorage.setItem("token", data.token);
      }

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            console.log("User location:", position.coords.latitude, position.coords.longitude);
            // You can also save this in state or send to backend
          },
          (error) => {
            console.error("Error getting location:", error);
          }
        );
      } else {
        console.log("Geolocation is not supported by this browser.");
      }

      // Redirect based on role
      switch(data.user.role) {
        case 'admin':
          navigate('/admin-dashboard');
          break;
        case 'customer':
          navigate('/restaurants');
          break;
        case 'restaurant':
          navigate('/restaurant-dashboard');
          break;
        case 'rider':
          navigate('/rider-dashboard');
          break;
        default:
          navigate('/');
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-background">
      {/* Background */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80")' }}
      >
        <div className="absolute inset-0 backdrop-blur-[2px]" style={{ backgroundColor: 'rgba(0, 0, 0, 0.9)' }}/>
      </div>

      {/* Card */}
      <div className="relative z-10 px-2 flex-shrink-0" style={{ width: '670px', maxWidth: '95vw' }}>
        <div className="backdrop-blur-md rounded-3xl shadow-card overflow-hidden border border-border min-h-[600px] flex flex-col justify-center" style={{ backgroundColor: 'rgba(255, 255, 255, 0.70)' }}>
          
          {/* Header */}
          <div className="pt-6 pb-4 text-center px-4">
            <div onClick={() => navigate('/')} className="inline-flex items-center gap-2 cursor-pointer hover:opacity-80 transition mb-4">
              <img src={mapiaLogo} alt="Mappia" className="h-10 w-10 object-contain" />
              <span className="text-2xl font-extrabold text-black tracking-tight">Mappia</span>
            </div>
            <h2 className="text-2xl font-bold text-foreground">{isLogin ? 'Welcome Back!' : 'Get Started'}</h2>
            <p className="text-sm text-muted-foreground mt-2">{isLogin ? 'Login to continue.' : 'Create your account.'}</p>
          </div>

          {/* Tabs */}
          <div className="px-24 mt-4">
            <div className="px-6">
              <div className="flex bg-muted p-1 rounded-xl">
                <button onClick={() => handleTabChange(true)} className={`flex-1 py-3 text-xs font-bold rounded-lg transition ${isLogin ? 'bg-primary/20 text-primary shadow-sm' : 'text-muted-foreground'}`}>Sign In</button>
                <button onClick={() => handleTabChange(false)} className={`flex-1 py-3 text-xs font-bold rounded-lg transition ${!isLogin ? 'bg-primary/20 text-primary shadow-sm' : 'text-muted-foreground'}`}>Sign Up</button>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="px-24 pt-8 pb-14">
            <form onSubmit={handleAuth} className="space-y-5">
              {!isLogin && (
                <div className="px-6 mb-2 mt-0">
                  <div className="grid grid-cols-3 gap-3">
                    {[{id:'customer',icon:User,label:'User'},{id:'restaurant',icon:Store,label:'Store'},{id:'rider',icon:Bike,label:'Rider'}].map(item => (
                      <div key={item.id} onClick={() => setRole(item.id)} className={`cursor-pointer rounded-xl border p-3 flex flex-col items-center gap-1 transition ${role===item.id ? 'border-primary bg-accent text-primary' : 'bg-muted text-muted-foreground'}`}>
                        <item.icon size={18} />
                        <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2 px-6">
                {!isLogin && (
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 text-muted-foreground" size={20} />
                    <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required className="w-full h-12 pr-4 bg-muted rounded-xl text-sm focus:ring-2 focus:ring-primary/20" style={{ paddingLeft: '40px' }} />
                  </div>
                )}

                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 text-muted-foreground" size={20} />
                  <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full h-12 pr-4 bg-muted rounded-xl text-sm focus:ring-2 focus:ring-primary/20" style={{ paddingLeft: '40px' }} />
                </div>

                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 text-muted-foreground" size={20} />
                  <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full h-12 pr-4 bg-muted rounded-xl text-sm focus:ring-2 focus:ring-primary/20" style={{ paddingLeft: '40px' }} />
                </div>
              </div>

              {error && <p className="text-xs text-red-600 text-center px-6">{error}</p>}

              <div className="px-6 mt-2">
                <button type="submit" disabled={loading} className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold text-sm flex justify-center gap-2">
                  {loading ? <Loader2 className="animate-spin" /> : 'Continue'}
                </button>
              </div>

              <div className="text-center mt-8 pb-4">
                <a href="#" className="text-xs text-muted-foreground hover:underline">{isLogin ? 'Forgot password?' : 'By joining, you agree to our Terms.'}</a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
