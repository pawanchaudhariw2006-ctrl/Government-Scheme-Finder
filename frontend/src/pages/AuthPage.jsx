import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { GoogleLogin } from "@react-oauth/google";
import { Eye, EyeOff, ArrowLeft, User, Mail, Lock, Phone, MapPin, Search, ShieldCheck, Sparkles, Smartphone, KeyRound, RotateCcw } from "lucide-react";

const API_URL = "http://localhost:8000";

const STATES = ["Maharashtra","Delhi","Uttar Pradesh","Bihar","Rajasthan","Madhya Pradesh","Gujarat","Karnataka","Tamil Nadu","West Bengal","Andhra Pradesh","Telangana","Kerala","Punjab","Haryana"];

export default function AuthPage({ onSuccess, onBack }) {
  const [mode, setMode] = useState("signin"); // signin | signup
  const [authMethod, setAuthMethod] = useState("email"); // email | mobile
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", state: "Maharashtra"
  });

  // ---- OTP flow state ----
  const [otpStep, setOtpStep] = useState("enter-phone"); // enter-phone | enter-otp
  const [otpPhone, setOtpPhone] = useState("");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(0);
  const otpRefs = useRef([]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = async () => {
    setError("");
    if (!form.email || !form.password) { setError("Please fill all required fields!"); return; }
    if (mode === "signup" && !form.name) { setError("Please enter your name!"); return; }

    setLoading(true);
    try {
      const endpoint = mode === "signup" ? "/auth/signup" : "/auth/login";
      const payload = mode === "signup"
        ? { name: form.name, email: form.email, password: form.password, phone: form.phone, state: form.state }
        : { email: form.email, password: form.password };

      const res = await axios.post(`${API_URL}${endpoint}`, payload);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      onSuccess(res.data.user);
    } catch (err) {
      setError(err.response?.data?.detail || "Something went wrong!");
    }
    setLoading(false);
  };

  // ---- Mobile OTP handlers ----
  const handleSendOtp = async () => {
    setError("");
    if (!otpPhone || otpPhone.replace(/\D/g,"").length < 10) {
      setError("Please enter a valid 10-digit mobile number!");
      return;
    }
    setLoading(true);
    try {
      // Backend should generate + SMS an OTP tied to this phone number
      await axios.post(`${API_URL}/auth/send-otp`, { phone: otpPhone });
      setOtpStep("enter-otp");
      setResendTimer(30);
      setOtpDigits(["", "", "", "", "", ""]);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err) {
      setError(err.response?.data?.detail || "Couldn't send OTP. Please try again.");
    }
    setLoading(false);
  };

  const handleOtpDigitChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    setOtpDigits(prev => {
      const next = [...prev];
      next[i] = val;
      return next;
    });
    if (val && i < 5) otpRefs.current[i + 1]?.focus();
  };

  const handleOtpKeyDown = (i, e) => {
    if (e.key === "Backspace" && !otpDigits[i] && i > 0) {
      otpRefs.current[i - 1]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    setError("");
    const code = otpDigits.join("");
    if (code.length !== 6) { setError("Please enter the full 6-digit OTP!"); return; }

    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/verify-otp`, { phone: otpPhone, otp: code });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      onSuccess(res.data.user);
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid or expired OTP. Please try again.");
    }
    setLoading(false);
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    setError("");
    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/send-otp`, { phone: otpPhone });
      setResendTimer(30);
    } catch (err) {
      setError("Couldn't resend OTP. Please try again.");
    }
    setLoading(false);
  };

  const switchAuthMethod = (method) => {
    setAuthMethod(method);
    setError("");
    setOtpStep("enter-phone");
    setOtpDigits(["", "", "", "", "", ""]);
  };

  // ---- Social sign-in ----
  // Called by <GoogleLogin> once Google returns a real ID token (credentialResponse.credential).
  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/google`, {
        credential: credentialResponse.credential
      });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      onSuccess(res.data.user);
    } catch (err) {
      setError(err.response?.data?.detail || "Google sign-in failed. Please try again.");
    }
    setLoading(false);
  };

  const handleGoogleError = () => {
    setError("Google sign-in was cancelled or failed. Please try again.");
  };

  return (
    <div className="min-h-screen bg-[#FAFAF7] flex items-center justify-center lg:justify-start">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { font-family: 'Inter', sans-serif; }
        .input-auth { background: white; border: 1.5px solid #e5e7eb; transition: all 0.2s; color: #111; }
        .input-auth:focus { outline: none; border-color: #1a5c38; box-shadow: 0 0 0 3px rgba(26,92,56,0.1); }
        .green-btn { background: #1a5c38; transition: all 0.3s; }
        .green-btn:hover { background: #145230; transform: translateY(-1px); box-shadow: 0 8px 25px rgba(26,92,56,0.3); }
        .promo-blob { position: absolute; border-radius: 9999px; }
      `}</style>

      {/* Back Button */}
      <button onClick={onBack}
        className="fixed top-6 left-6 z-20 flex items-center gap-2 text-gray-500 hover:text-[#1a5c38] transition-colors text-sm font-medium bg-white/70 backdrop-blur px-3 py-1.5 rounded-full lg:bg-transparent lg:px-0 lg:py-0">
        <ArrowLeft className="w-4 h-4"/> Back
      </button>

      {/* LEFT PROMO PANEL — desktop only, green→teal gradient like the brand palette */}
      <div className="hidden lg:flex relative w-1/2 h-screen bg-gradient-to-br from-[#123f28] via-[#1a5c38] to-[#0e6157] overflow-hidden flex-col justify-between p-12">
        <div className="promo-blob w-72 h-72 bg-white/10 -top-10 -left-10"></div>
        <div className="promo-blob w-96 h-96 bg-white/5 bottom-0 -right-20"></div>

        {/* top brand mark */}
        <div className="relative z-10 flex items-center gap-2 text-white">
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center font-black">Y</div>
          <span className="font-black tracking-wide text-lg">Yojana<span className="text-emerald-200">.ai</span></span>
        </div>

        {/* middle: headline + feature list */}
        <div className="relative z-10">
          <h2 className="text-4xl xl:text-[2.75rem] font-black text-white leading-[1.15] mb-4">
            Your benefits,<br />tracked in one place.
          </h2>

          <ul className="space-y-3.5 mt-8">
            {[
              { icon: Search, text: "Track all your applications in real time" },
              { icon: Sparkles, text: "Get alerts for deadlines and new schemes" },
              { icon: ShieldCheck, text: "AI remembers your profile for instant matching" },
              { icon: MapPin, text: "Access in 12 Indian languages" },
            ].map(({ icon: Icon, text }, i) => (
              <motion.li
                key={text}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                className="flex items-center gap-3 text-emerald-50 text-sm"
              >
                <span className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                {text}
              </motion.li>
            ))}
          </ul>
        </div>

        {/* bottom: social proof strip */}
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex -space-x-2">
              {["RS", "PM", "AD", "GR"].map((initials) => (
                <div key={initials}
                  className="w-8 h-8 rounded-full bg-white/15 border-2 border-[#1a5c38] flex items-center justify-center text-[10px] font-bold text-white">
                  {initials}
                </div>
              ))}
            </div>
            <span className="text-white font-bold text-sm ml-1">+4.2M citizens</span>
          </div>
          <p className="text-emerald-100/80 text-xs">Join millions who have found their entitled benefits</p>
        </div>
      </div>

      {/* RIGHT / FORM SIDE */}
      <div className="w-full lg:w-1/2 flex items-center justify-center min-h-screen px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md">

        {/* Mobile-only logo (left panel covers this on desktop) */}
        <div className="text-center mb-8 lg:hidden">
          <div className="w-12 h-12 rounded-2xl bg-[#1a5c38] flex items-center justify-center text-white font-black text-xl mx-auto mb-3">Y</div>
          <h1 className="text-2xl font-black text-gray-900">Yojana<span className="text-[#1a5c38]">.ai</span></h1>
        </div>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-black text-gray-900 mb-1.5">
            {mode === "signin" ? "Sign in to Yojana.ai" : "Create your Yojana.ai account"}
          </h1>
          <p className="text-sm text-gray-500">
            {mode === "signin" ? "Don't have an account? " : "Already have an account? "}
            <button onClick={()=>{setMode(mode==="signin"?"signup":"signin");setError("");}}
              className="text-[#1a5c38] font-bold hover:underline">
              {mode === "signin" ? "Create one free" : "Sign in"}
            </button>
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6">

          {/* Google Sign-in — real Google Identity Services button */}
          <div className="w-full mb-4 flex justify-center [&>div]:w-full">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme="outline"
              size="large"
              shape="pill"
              width="100%"
              text={mode === "signup" ? "signup_with" : "signin_with"}
            />
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
              {mode === "signin" ? "or sign in with" : "or sign up with"}
            </span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Auth method tabs: Mobile OTP vs Password — segmented pill style */}
          <div className="flex bg-gray-100 rounded-2xl p-1 mb-6">
            <button onClick={() => switchAuthMethod("mobile")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${authMethod==="mobile" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}>
              Mobile OTP
            </button>
            <button onClick={() => switchAuthMethod("email")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${authMethod==="email" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}>
              Password
            </button>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} exit={{opacity:0}}
                className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-5 border border-red-100">
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ============ EMAIL & PASSWORD FLOW ============ */}
          {authMethod === "email" && (
            <>
              {mode === "signup" && (
                <div className="mb-5">
                  <h3 className="text-base font-bold text-gray-900">Basic Info</h3>
                  <p className="text-xs text-gray-400 mt-0.5">We'll verify your details before you continue.</p>
                </div>
              )}
              <div className="space-y-4">
                {/* Name — signup only */}
                <AnimatePresence>
                  {mode === "signup" && (
                    <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}}>
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">Full Name *</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400"/>
                        <input type="text" placeholder="As on Aadhaar card" value={form.name}
                          onChange={e=>update("name",e.target.value)}
                          className="input-auth w-full rounded-xl pl-10 pr-4 py-3 text-sm"/>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">Email Address *</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400"/>
                    <input type="email" placeholder="Enter your email" value={form.email}
                      onChange={e=>update("email",e.target.value)}
                      className="input-auth w-full rounded-xl pl-10 pr-4 py-3 text-sm"/>
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400"/>
                    <input type={showPass?"text":"password"} placeholder="Enter your password" value={form.password}
                      onChange={e=>update("password",e.target.value)}
                      className="input-auth w-full rounded-xl pl-10 pr-10 py-3 text-sm"/>
                    <button onClick={()=>setShowPass(!showPass)}
                      className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600">
                      {showPass?<EyeOff className="w-4 h-4"/>:<Eye className="w-4 h-4"/>}
                    </button>
                  </div>
                </div>

                {/* Phone + State — signup only */}
                <AnimatePresence>
                  {mode === "signup" && (
                    <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}}
                      className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5">Mobile Number</label>
                        <div className="relative">
                          <div className="absolute left-0 top-0 bottom-0 w-14 flex items-center justify-center border-r border-gray-200 text-sm text-gray-500 font-medium">+91</div>
                          <input type="tel" placeholder="98765 43210" value={form.phone}
                            onChange={e=>update("phone",e.target.value)}
                            className="input-auth w-full rounded-xl pl-16 pr-4 py-3 text-sm"/>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5">Your State</label>
                        <div className="relative">
                          <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400"/>
                          <select value={form.state} onChange={e=>update("state",e.target.value)}
                            className="input-auth w-full rounded-xl pl-10 pr-4 py-3 text-sm appearance-none">
                            {STATES.map(s=><option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Submit */}
              <motion.button
                whileHover={{scale:1.02}} whileTap={{scale:0.98}}
                onClick={handleSubmit} disabled={loading}
                className="green-btn w-full text-white font-bold py-3.5 rounded-2xl mt-6 text-sm flex items-center justify-center gap-2">
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                ) : (
                  mode === "signin" ? "Sign In →" : "Continue →"
                )}
              </motion.button>
            </>
          )}

          {/* ============ MOBILE OTP FLOW ============ */}
          {authMethod === "mobile" && (
            <>
              {mode === "signup" && otpStep === "enter-phone" && (
                <div className="mb-5">
                  <h3 className="text-base font-bold text-gray-900">Basic Info</h3>
                  <p className="text-xs text-gray-400 mt-0.5">We'll send an OTP to verify your mobile number.</p>
                </div>
              )}

              {otpStep === "enter-phone" && (
                <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-4">
                  {/* Name — signup only */}
                  <AnimatePresence>
                    {mode === "signup" && (
                      <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}}>
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5">Full Name *</label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400"/>
                          <input type="text" placeholder="As on Aadhaar card" value={form.name}
                            onChange={e=>update("name",e.target.value)}
                            className="input-auth w-full rounded-xl pl-10 pr-4 py-3 text-sm"/>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Mobile Number *</label>
                    <div className="relative flex">
                      <div className="flex items-center justify-center px-4 rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 text-sm text-gray-500 font-medium">+91</div>
                      <input type="tel" placeholder="98765 43210" maxLength={10} value={otpPhone}
                        onChange={e=>setOtpPhone(e.target.value.replace(/\D/g,"").slice(0,10))}
                        className="input-auth w-full rounded-l-none rounded-r-xl px-4 py-3 text-sm"/>
                    </div>
                  </div>

                  {/* Email — optional, signup only */}
                  <AnimatePresence>
                    {mode === "signup" && (
                      <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}}>
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5">Email Address <span className="font-normal text-gray-400">(Optional)</span></label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400"/>
                          <input type="email" placeholder="for application updates" value={form.email}
                            onChange={e=>update("email",e.target.value)}
                            className="input-auth w-full rounded-xl pl-10 pr-4 py-3 text-sm"/>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* State — signup only */}
                  <AnimatePresence>
                    {mode === "signup" && (
                      <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}}>
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5">Your State</label>
                        <div className="relative">
                          <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400"/>
                          <select value={form.state} onChange={e=>update("state",e.target.value)}
                            className="input-auth w-full rounded-xl pl-10 pr-4 py-3 text-sm appearance-none">
                            {STATES.map(s=><option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {mode === "signin" && (
                    <p className="text-xs text-gray-400 -mt-1">We'll send a 6-digit OTP to verify this number.</p>
                  )}

                  <motion.button
                    whileHover={{scale:1.02}} whileTap={{scale:0.98}}
                    onClick={handleSendOtp} disabled={loading}
                    className="green-btn w-full text-white font-bold py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 mt-2">
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                    ) : (
                      <>Send OTP <KeyRound className="w-4 h-4" /></>
                    )}
                  </motion.button>

                  <p className="text-center text-[11px] text-gray-400 pt-1">
                    By signing in, you agree to our <span className="text-gray-600 font-medium underline cursor-pointer">Terms</span> and <span className="text-gray-600 font-medium underline cursor-pointer">Privacy Policy</span>
                  </p>
                </motion.div>
              )}

              {otpStep === "enter-otp" && (
                <motion.div initial={{opacity:0, x: 15}} animate={{opacity:1, x: 0}} className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">
                      Enter the 6-digit code sent to <span className="font-bold text-gray-900">+91 {otpPhone}</span>
                    </p>
                    <button onClick={() => setOtpStep("enter-phone")} className="text-xs text-[#1a5c38] font-semibold hover:underline mt-1">
                      Change number
                    </button>
                  </div>

                  <div className="flex justify-between gap-2">
                    {otpDigits.map((digit, i) => (
                      <input
                        key={i}
                        ref={el => otpRefs.current[i] = el}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={e => handleOtpDigitChange(i, e.target.value)}
                        onKeyDown={e => handleOtpKeyDown(i, e)}
                        className="input-auth w-full aspect-square text-center text-lg font-bold rounded-xl"
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">
                      {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : "Didn't receive the code?"}
                    </span>
                    <button
                      onClick={handleResendOtp}
                      disabled={resendTimer > 0 || loading}
                      className="flex items-center gap-1 font-semibold text-[#1a5c38] disabled:text-gray-300">
                      <RotateCcw className="w-3 h-3" /> Resend
                    </button>
                  </div>

                  <motion.button
                    whileHover={{scale:1.02}} whileTap={{scale:0.98}}
                    onClick={handleVerifyOtp} disabled={loading}
                    className="green-btn w-full text-white font-bold py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2">
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                    ) : (
                      "Verify & Continue →"
                    )}
                  </motion.button>
                </motion.div>
              )}
            </>
          )}
        </div>

        {/* Skip option */}
        <p className="text-center text-xs text-gray-400 mt-5">
          <button onClick={()=>onSuccess(null)} className="hover:text-[#1a5c38] transition-colors">
            Skip for now — continue without account
          </button>
        </p>
      </motion.div>
      </div>
    </div>
  );
}
