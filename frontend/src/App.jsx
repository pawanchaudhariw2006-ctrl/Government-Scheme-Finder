import { useState, useRef, useEffect } from "react";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, User, Loader, ChevronDown, ChevronUp, ExternalLink,
  Mic, MicOff, Globe, CheckCircle, XCircle,
  ArrowRight, RotateCcw, Bookmark
} from "lucide-react";

const API_URL = "http://localhost:8000/api";
const AUTH_URL = "http://localhost:8000/auth";

// ─── TRANSLATIONS ─────────────────────────────────────────────────────────────
const T = {
  en: {
    appTitle: "Government Scheme Finder",
    appSubtitle: "Discover schemes you are eligible for — powered by AI",
    enterProfile: "Enter Your Profile",
    fullName: "Full Name", age: "Age", gender: "Gender", state: "State",
    income: "Annual Income (Rs)", occupation: "Occupation", caste: "Caste Category",
    landArea: "Land Area (acres)", hasBankAccount: "Has Bank Account",
    hasAadhaar: "Has Aadhaar Card", findSchemes: "Find My Government Schemes",
    loading: "AI Agents Working...", loadingSubtitle: "Finding best schemes for your profile",
    found: "Found", schemesFor: "Schemes for",
    aiSummary: "AI Summary of Your Benefits",
    aiExplanation: "AI Eligibility Explanation (Top Scheme)",
    benefits: "BENEFITS", eligibility: "ELIGIBILITY", documents: "DOCUMENTS REQUIRED",
    applyNow: "Apply Now", showDetails: "Show details", showLess: "Show less",
    searchAgain: "Search Again", match: "match",
    voiceInput: "Voice Input", speaking: "Listening...",
    fillRequired: "Please fill all required fields!",
    male: "Male", female: "Female", other: "Other",
    general: "General", obc: "OBC", sc: "SC", st: "ST", ews: "EWS",
    farmer: "Farmer", student: "Student", business: "Business",
    salaried: "Salaried", dailyWage: "Daily Wage Worker", artisan: "Artisan",
    streetVendor: "Street Vendor", unemployed: "Unemployed",
    homemaker: "Homemaker", selfEmployed: "Self Employed",
    footer: "Personal Agent for Government Scheme Discovery | Built with React + FastAPI + Mistral AI",
    agentStep1: "Eligibility Agent searching...",
    agentStep2: "Detail Agent fetching info...",
    agentStep3: "Mistral AI explaining eligibility...",
    voiceHint: "Speak: name, age, income, occupation, state",
    namePlaceholder: "Enter your name", agePlaceholder: "Enter your age",
    incomePlaceholder: "e.g. 120000", selectOccupation: "Select occupation",
    voiceParsed: "Voice Detected", liveTranscript: "Hearing you...", stopVoice: "Stop",
    clearBtn: "Clear & Start Again",
    hero1: "Find Your", hero2: "Government Benefits",
    heroSub: "AI-powered scheme discovery in seconds",
  },
  hi: {
    appTitle: "सरकारी योजना खोजक",
    appSubtitle: "AI की मदद से अपनी योजनाएं खोजें",
    enterProfile: "अपनी जानकारी भरें",
    fullName: "पूरा नाम", age: "उम्र", gender: "लिंग", state: "राज्य",
    income: "वार्षिक आय (रुपये)", occupation: "पेशा", caste: "जाति वर्ग",
    landArea: "भूमि क्षेत्र (एकड़)", hasBankAccount: "बैंक खाता है",
    hasAadhaar: "आधार कार्ड है", findSchemes: "मेरी योजनाएं खोजें",
    loading: "AI काम कर रहा है...", loadingSubtitle: "आपके लिए योजनाएं ढूंढ रहे हैं",
    found: "मिलीं", schemesFor: "योजनाएं",
    aiSummary: "AI द्वारा आपके लाभों का सारांश",
    aiExplanation: "AI पात्रता स्पष्टीकरण",
    benefits: "लाभ", eligibility: "पात्रता", documents: "आवश्यक दस्तावेज",
    applyNow: "अभी आवेदन करें", showDetails: "विवरण देखें", showLess: "कम देखें",
    searchAgain: "फिर से खोजें", match: "मिलान",
    voiceInput: "आवाज़ से भरें", speaking: "सुन रहे हैं...",
    fillRequired: "कृपया सभी आवश्यक फ़ील्ड भरें!",
    male: "पुरुष", female: "महिला", other: "अन्य",
    general: "सामान्य", obc: "OBC", sc: "SC", st: "ST", ews: "EWS",
    farmer: "किसान", student: "छात्र", business: "व्यापारी", salaried: "नौकरीपेशा",
    dailyWage: "दिहाड़ी मजदूर", artisan: "कारीगर", streetVendor: "फेरीवाला",
    unemployed: "बेरोजगार", homemaker: "गृहिणी", selfEmployed: "स्व-रोजगार",
    footer: "व्यक्तिगत सरकारी योजना खोजक | React + FastAPI + Mistral AI",
    agentStep1: "पात्रता एजेंट खोज रहा है...", agentStep2: "विवरण ला रहा है...",
    agentStep3: "Mistral AI समझा रहा है...",
    voiceHint: "बोलें: नाम, उम्र, आय, पेशा, राज्य",
    namePlaceholder: "अपना नाम दर्ज करें", agePlaceholder: "अपनी उम्र दर्ज करें",
    incomePlaceholder: "जैसे 120000", selectOccupation: "पेशा चुनें",
    voiceParsed: "आवाज़ से पहचाना", liveTranscript: "सुन रहे हैं...", stopVoice: "रोकें",
    clearBtn: "फिर से शुरू करें",
    hero1: "अपनी", hero2: "सरकारी योजनाएं खोजें",
    heroSub: "AI से सेकंडों में योजना खोज",
  },
  mr: {
    appTitle: "सरकारी योजना शोधक",
    appSubtitle: "AI च्या मदतीने योजना शोधा",
    enterProfile: "तुमची माहिती भरा",
    fullName: "पूर्ण नाव", age: "वय", gender: "लिंग", state: "राज्य",
    income: "वार्षिक उत्पन्न (रुपये)", occupation: "व्यवसाय", caste: "जात प्रवर्ग",
    landArea: "जमीन क्षेत्र (एकर)", hasBankAccount: "बँक खाते आहे",
    hasAadhaar: "आधार कार्ड आहे", findSchemes: "माझ्या योजना शोधा",
    loading: "AI काम करत आहे...", loadingSubtitle: "तुमच्यासाठी योजना शोधत आहोत",
    found: "सापडल्या", schemesFor: "साठी",
    aiSummary: "AI द्वारे फायद्यांचा सारांश",
    aiExplanation: "AI पात्रता स्पष्टीकरण",
    benefits: "फायदे", eligibility: "पात्रता", documents: "आवश्यक कागदपत्रे",
    applyNow: "आता अर्ज करा", showDetails: "तपशील पाहा", showLess: "कमी पाहा",
    searchAgain: "पुन्हा शोधा", match: "जुळणी",
    voiceInput: "आवाजाने भरा", speaking: "ऐकत आहोत...",
    fillRequired: "कृपया सर्व आवश्यक फील्ड भरा!",
    male: "पुरुष", female: "महिला", other: "इतर",
    general: "सामान्य", obc: "OBC", sc: "SC", st: "ST", ews: "EWS",
    farmer: "शेतकरी", student: "विद्यार्थी", business: "व्यापारी", salaried: "नोकरदार",
    dailyWage: "रोजंदारी कामगार", artisan: "कारागीर", streetVendor: "फेरीवाला",
    unemployed: "बेरोजगार", homemaker: "गृहिणी", selfEmployed: "स्वयंरोजगार",
    footer: "वैयक्तिक सरकारी योजना शोधक | React + FastAPI + Mistral AI",
    agentStep1: "पात्रता एजंट शोधत आहे...", agentStep2: "माहिती आणत आहे...",
    agentStep3: "Mistral AI सांगत आहे...",
    voiceHint: "बोला: नाव, वय, उत्पन्न, व्यवसाय, राज्य",
    namePlaceholder: "तुमचे नाव टाका", agePlaceholder: "तुमचे वय टाका",
    incomePlaceholder: "उदा. 120000", selectOccupation: "व्यवसाय निवडा",
    voiceParsed: "आवाजाने ओळखले", liveTranscript: "ऐकत आहोत...", stopVoice: "थांबा",
    clearBtn: "पुन्हा सुरू करा",
    hero1: "तुमच्या", hero2: "सरकारी योजना शोधा",
    heroSub: "AI ने सेकंदात योजना शोध",
  }
};

const STATES = ["Maharashtra","Delhi","Uttar Pradesh","Bihar","Rajasthan","Madhya Pradesh","Gujarat","Karnataka","Tamil Nadu","West Bengal","Andhra Pradesh","Telangana","Kerala","Punjab","Haryana"];
const OCCKeys = ["farmer","student","business","salaried","dailyWage","artisan","streetVendor","unemployed","homemaker","selfEmployed"];
const OCCVals = ["farmer","student","business","salaried","daily wage worker","artisan","street vendor","unemployed","homemaker","self employed"];

// ─── VOICE PARSER ─────────────────────────────────────────────────────────────
function parseVoiceInput(text) {
  const raw = text.trim();
  const lower = raw.toLowerCase();
  const updates = {};
  const detected = [];

  const wordNums = {
    "zero":"0","one":"1","two":"2","three":"3","four":"4","five":"5","six":"6","seven":"7","eight":"8","nine":"9","ten":"10",
    "eleven":"11","twelve":"12","thirteen":"13","fourteen":"14","fifteen":"15","sixteen":"16","seventeen":"17","eighteen":"18","nineteen":"19","twenty":"20",
    "twenty one":"21","twenty two":"22","twenty three":"23","twenty four":"24","twenty five":"25","twenty six":"26","twenty seven":"27","twenty eight":"28",
    "twenty nine":"29","thirty":"30","thirty five":"35","forty":"40","forty five":"45","fifty":"50","sixty":"60","seventy":"70","eighty":"80","ninety":"90",
    "ek":"1","do":"2","teen":"3","char":"4","paanch":"5","das":"10","bees":"20","tees":"30","chalis":"40","pachas":"50",
    "ek lakh":"100000","do lakh":"200000","das hazar":"10000","pachas hazar":"50000","ek hazar":"1000",
  };

  let norm = lower;
  Object.entries(wordNums).sort((a,b)=>b[0].length-a[0].length).forEach(([w,n])=>{
    norm = norm.replace(new RegExp(`\\b${w}\\b`,"g"), ` ${n} `);
  });
  const cleanNorm = norm.replace(/(\d),(\d)/g,"$1$2");

  // Name
  const namePs=[
    /(?:my name is|i am|i'm|name is|call me)\s+([a-zA-Z]{2,20}(?:\s+[a-zA-Z]{2,20})?)/i,
    /(?:mera naam|naam|मेरा नाम|नाम)\s+([a-zA-Z\u0900-\u097F]{2,20})/i,
    /(?:माझे नाव|mazhe naav)\s+([a-zA-Z\u0900-\u097F]{2,20})/i
  ];
  for(const p of namePs){
    const m=raw.match(p);
    if(m&&m[1]&&m[1].length>1){
      updates.name=m[1].trim();
      detected.push(`Name: ${updates.name}`);
      break;
    }
  }

  // Age
  const agePs=[
    /,?\s*age\s+(?:is\s+)?(\d{1,3})/i,
    /(?:aged?)\s+(\d{1,3})/i,
    /(?:i am|i'm|am)\s+(\d{1,3})\s*(?:years?|yr)?/i,
    /(\d{1,3})\s*(?:years?\s*old|yr\s*old)/i,
    /(?:my\s+age\s+is|age\s+is)\s+(\d{1,3})/i,
    /(?:umar|उम्र)\s*(?:hai|है)?\s*(\d{1,3})/i,
    /(\d{1,3})\s*(?:saal|sal|साल|वर्ष)/i,
    /(?:माझे वय|वय)\s*(?:ahe|आहे)?\s*(\d{1,3})/i,
    /[,\s]+(\d{2})\s*(?:years?|yr|saal|sal)?/i
  ];
  for(const p of agePs){
    const m=norm.match(p);
    if(m){
      const age=parseInt(m[1]);
      if(age>=5&&age<=110){
        updates.age=age.toString();
        detected.push(`Age: ${updates.age}`);
        break;
      }
    }
  }

  // Income - Lakh
  for(const p of[/(\d+(?:\.\d+)?)\s*(?:lakh|lac|लाख)/i]){
    const m=cleanNorm.match(p);
    if(m){
      updates.income=Math.round(parseFloat(m[1])*100000).toString();
      detected.push(`Income: ₹${updates.income}`);
      break;
    }
  }
  // Income - Thousand
  if(!updates.income){
    for(const p of[/(\d+(?:\.\d+)?)\s*(?:thousand|k\b|hazar|हजार)/i]){
      const m=cleanNorm.match(p);
      if(m){
        updates.income=Math.round(parseFloat(m[1])*1000).toString();
        detected.push(`Income: ₹${updates.income}`);
        break;
      }
    }
  }
  // Income - Keyword
  if(!updates.income){
    for(const p of[
      /(?:income|salary)\s+(\d{4,7})/i,
      /(\d{4,7})\s+(?:income|salary)/i,
      /(?:income|salary|aay|कमाई|आय|उत्पन्न)\s*(?:is|hai|=|:)?\s*(\d{3,7})/i,
      /(?:rupees?|rs|रुपये)\s*(\d{3,7})/i,
      /(\d{3,7})\s*(?:rupees?|rs|रुपये)/i
    ]){
      const m=cleanNorm.match(p);
      if(m){
        const val=(m[1]||m[2]||"").replace(/,/g,"");
        if(val&&parseInt(val)>=100){
          updates.income=val;
          detected.push(`Income: ₹${updates.income}`);
          break;
        }
      }
    }
  }
  // Income - Standalone Number
  if(!updates.income){
    const b=cleanNorm.match(/\b(\d{5,7})\b/);
    if(b){
      updates.income=b[1];
      detected.push(`Income: ₹${updates.income}`);
    }
  }
  if(!updates.income){
    const allN=[...cleanNorm.matchAll(/\b(\d{4,6})\b/g)];
    for(const m of allN){
      if(updates.age&&m[1]===updates.age)continue;
      if(parseInt(m[1])>=1000){
        updates.income=m[1];
        detected.push(`Income: ₹${updates.income}`);
        break;
      }
    }
  }

  // Occupation
  const occMap=[
    [["farmer","kisan","shetkari","शेतकरी","किसान","kheti","agriculture"],"farmer"],
    [["student","chhatra","vidyarthi","विद्यार्थी","छात्र","college"],"student"],
    [["business","vyapar","dukan","व्यापार","trader"],"business"],
    [["salaried","job","naukri","nokri","नौकरी","service"],"salaried"],
    [["daily wage","mazdoor","मजदूर","कामगार","rojandari"],"daily wage worker"],
    [["artisan","karigar","कारीगर"],"artisan"],
    [["vendor","feriwala","फेरीवाला"],"street vendor"],
    [["unemployed","berozgar","बेरोजगार"],"unemployed"],
    [["homemaker","grihini","गृहिणी","housewife"],"homemaker"],
    [["self employed","khud ka","freelance"],"self employed"]
  ];
  for(const[kws,val]of occMap){
    if(kws.some(k=>lower.includes(k))){
      updates.occupation=val;
      detected.push(`Occupation: ${val}`);
      break;
    }
  }

  // State
  const stateMap={
    "maharashtra":"Maharashtra","महाराष्ट्र":"Maharashtra",
    "delhi":"Delhi","दिल्ली":"Delhi",
    "uttar pradesh":"Uttar Pradesh","bihar":"Bihar",
    "rajasthan":"Rajasthan","gujarat":"Gujarat",
    "karnataka":"Karnataka","tamil nadu":"Tamil Nadu",
    "west bengal":"West Bengal","telangana":"Telangana",
    "kerala":"Kerala","punjab":"Punjab","haryana":"Haryana",
    "madhya pradesh":"Madhya Pradesh","mumbai":"Maharashtra",
    "pune":"Maharashtra","bangalore":"Karnataka","hyderabad":"Telangana"
  };
  for(const[k,v]of Object.entries(stateMap)){
    if(lower.includes(k)){
      updates.state=v;
      detected.push(`State: ${v}`);
      break;
    }
  }

  // Caste
  if(/\bobc\b/.test(lower)){updates.caste="OBC";detected.push("Caste: OBC");}
  else if(/\bsc\b/.test(lower)||lower.includes("scheduled caste")){updates.caste="SC";detected.push("Caste: SC");}
  else if(/\bst\b/.test(lower)||lower.includes("tribal")){updates.caste="ST";detected.push("Caste: ST");}
  else if(lower.includes("general")||lower.includes("सामान्य")){updates.caste="General";detected.push("Caste: General");}
  else if(lower.includes("ews")){updates.caste="EWS";detected.push("Caste: EWS");}

  // Gender
  if(lower.includes("female")||lower.includes("woman")||lower.includes("महिला")||lower.includes("ladki")){updates.gender="female";detected.push("Gender: Female");}
  else if(lower.includes("male")||lower.includes("man")||lower.includes("पुरुष")||lower.includes("ladka")){updates.gender="male";detected.push("Gender: Male");}

  // Land
  const landPs=[
    /(\d+(?:\.\d+)?)\s*(?:acres?)/i,
    /(?:land|farm)\s*(?:is|of)?\s*(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:ekad|एकड़|एकर)/i,
    /(?:jamin|sheti|जमीन|शेती)\s*(?:hai|ahe)?\s*(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:bigha|bighe)/i
  ];
  for(const p of landPs){
    const m=norm.match(p);
    if(m){
      const val=m[1]||m[2];
      if(val&&parseFloat(val)>0){
        updates.land_area=val;
        detected.push(`Land: ${val} acres`);
        break;
      }
    }
  }

  return{updates,detected};
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [activeView, setActiveView] = useState(() => {
    const savedView = localStorage.getItem("activeView");
    if (savedView) return savedView;
    return currentUser ? "dashboard" : "landing";
  });

  useEffect(() => {
    localStorage.setItem("activeView", activeView);
  }, [activeView]);

  const [lang, setLang] = useState("en");

  const [step, setStep] = useState(() => localStorage.getItem("searchStep") || "form");
  useEffect(() => {
    localStorage.setItem("searchStep", step);
  }, [step]);

  // Record a session when user logs in
  useEffect(() => {
    if (currentUser && !currentUser.session_recorded) {
      const recordSession = async () => {
        try {
          const identifier = currentUser.email || currentUser.phone;
          if (!identifier) return;

          const userAgent = navigator.userAgent;
          const isMobile = /mobile|android|iphone/i.test(userAgent);
          const browser = userAgent.includes("Chrome") ? "Chrome" : userAgent.includes("Firefox") ? "Firefox" : "Safari";
          const os = userAgent.includes("Windows") ? "Windows" : userAgent.includes("Mac") ? "macOS" : "Linux";
          const device = `${browser} • ${os}${isMobile ? " (Mobile)" : ""}`;

          await axios.post(`${AUTH_URL}/sessions/record`, {
            identifier,
            device,
            ip_address: null,
          });

          // Mark that we've recorded this session to avoid duplicate calls
          const updated = { ...currentUser, session_recorded: true };
          setCurrentUser(updated);
          localStorage.setItem("user", JSON.stringify(updated));
        } catch (err) {
          console.error("Couldn't record session:", err);
        }
      };
      recordSession();
    }
  }, [currentUser?.email, currentUser?.phone]);

  const defaultProfile = {
    name: "",
    age: "",
    gender: "male",
    state: "Maharashtra",
    income: "",
    occupation: "",
    caste: "General",
    land_area: "0",
    has_bank_account: true,
    has_aadhaar: true,
  };

  const [profile, setProfile] = useState(() => {
    const savedProfile = localStorage.getItem("userProfile");
    if (savedProfile) return JSON.parse(savedProfile);
    return {
      name: currentUser?.name || currentUser?.fullName || "",
      age: currentUser?.age ? String(currentUser.age) : "",
      gender: currentUser?.gender || "male",
      state: currentUser?.state || "Maharashtra",
      income: currentUser?.income ? String(currentUser.income) : "",
      occupation: currentUser?.occupation || "",
      caste: currentUser?.caste || "General",
      land_area: currentUser?.land_area ? String(currentUser.land_area) : "0",
      has_bank_account: currentUser?.has_bank_account ?? true,
      has_aadhaar: currentUser?.has_aadhaar ?? true,
    };
  });

  useEffect(() => {
    localStorage.setItem("userProfile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    if (currentUser) {
      setProfile(prev => ({
        ...prev,
        name: prev.name || currentUser.name || currentUser.fullName || "",
        age: prev.age || (currentUser.age ? String(currentUser.age) : ""),
        gender: prev.gender || currentUser.gender || "male",
        state: prev.state || currentUser.state || "Maharashtra",
        income: prev.income || (currentUser.income ? String(currentUser.income) : ""),
        occupation: prev.occupation || currentUser.occupation || "",
        caste: prev.caste || currentUser.caste || "General",
        land_area: prev.land_area !== "0" ? prev.land_area : (currentUser.land_area ? String(currentUser.land_area) : "0"),
      }));
    }
  }, [currentUser]);

  const [results, setResults] = useState(() => {
    const saved = localStorage.getItem("searchResults");
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (results) localStorage.setItem("searchResults", JSON.stringify(results));
    else localStorage.removeItem("searchResults");
  }, [results]);

  const [error, setError] = useState(null);
  const [expandedScheme, setExpandedScheme] = useState(null);
  const [savingSchemeName, setSavingSchemeName] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceLog, setVoiceLog] = useState([]);
  const [liveText, setLiveText] = useState("");
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const finalTranscriptRef = useRef("");
  const t = T[lang];

  // Voice handler
  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Please use Google Chrome!"); return; }
    const r = new SR();
    r.lang = lang === "hi" ? "hi-IN" : lang === "mr" ? "mr-IN" : "en-IN";
    r.continuous = true;
    r.interimResults = true;
    finalTranscriptRef.current = "";

    r.onstart = () => {
      setIsListening(true);
      setVoiceLog([]);
      setLiveText("");
      finalTranscriptRef.current = "";
    };

    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) {
          finalTranscriptRef.current += e.results[i][0].transcript + " ";
        } else {
          interim = e.results[i][0].transcript;
        }
      }
      setLiveText(finalTranscriptRef.current + interim);
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => r.stop(), 2500);
    };

    r.onend = () => {
      setIsListening(false);
      setLiveText("");
      const fullText = finalTranscriptRef.current.trim();
      if (fullText) {
        const { updates, detected } = parseVoiceInput(fullText);
        if (Object.keys(updates).length > 0) {
          setProfile(prev => ({ ...prev, ...updates }));
          setVoiceLog(detected);
        } else {
          setVoiceLog(["❌ Could not detect. Try again."]);
        }
      }
    };

    r.onerror = (e) => {
      setIsListening(false);
      if (e.error === "network") setVoiceLog(["❌ Check internet & mic permission"]);
      else if (e.error === "not-allowed") setVoiceLog(["❌ Allow mic in Chrome settings"]);
      else setVoiceLog([`❌ Error: ${e.error}`]);
    };

    recognitionRef.current = r;
    r.start();
  };

  const stopVoice = () => {
    clearTimeout(silenceTimerRef.current);
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  // Save / unsave a scheme to the logged-in user's Saved Schemes
  const isSchemeSaved = (schemeName) =>
    (currentUser?.saved_schemes || []).some((s) => s.name === schemeName);

  const toggleSaveScheme = async (scheme) => {
    const identifier = currentUser?.email || currentUser?.phone;
    if (!identifier) return; // not logged in — nothing to save against

    setSavingSchemeName(scheme.name);
    try {
      const alreadySaved = isSchemeSaved(scheme.name);
      const res = alreadySaved
        ? await axios.post(`${AUTH_URL}/saved-schemes/remove`, {
            identifier,
            scheme_name: scheme.name,
          })
        : await axios.post(`${AUTH_URL}/saved-schemes`, {
            identifier,
            scheme,
          });
      setCurrentUser(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
    } catch (err) {
      console.error("Couldn't save scheme:", err);
    } finally {
      setSavingSchemeName(null);
    }
  };

  // Record that the user clicked "Apply Now" on a scheme, so it shows up
  // in their Profile > Applications tab. Fire-and-forget — doesn't block
  // the external application link from opening.
  const isSchemeApplied = (schemeName) =>
    (currentUser?.applications || []).some((a) => a.name === schemeName);

  const trackApplication = async (scheme) => {
    const identifier = currentUser?.email || currentUser?.phone;
    if (!identifier || isSchemeApplied(scheme.name)) return;

    try {
      const res = await axios.post(`${AUTH_URL}/applications`, {
        identifier,
        scheme,
      });
      setCurrentUser(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
    } catch (err) {
      console.error("Couldn't record application:", err);
    }
  };

  // Submit
  const handleSubmit = async () => {
    if (!profile.name || !profile.age || !profile.income || !profile.occupation) {
      setError(t.fillRequired);
      return;
    }
    setError(null);
    setStep("loading");
    try {
      const res = await axios.post(
        `${API_URL}/find-schemes`, 
        {
          ...profile,
          age: parseInt(profile.age),
          income: parseInt(profile.income),
          land_area: parseFloat(profile.land_area) || 0
        },
        { timeout: 60000 } // Set timeout to 1 minute (60000 ms)
      );
      setResults(res.data);
      setStep("results");
    } catch (err) {
      if (err.code === "ECONNABORTED") {
        setError("Request timed out after 1 minute. Please check if your FastAPI server is running.");
      } else {
        setError(err.response?.data?.detail || "Could not fetch schemes from backend.");
      }
      setStep("form");
    }
  };

  const clearForm = () => {
    setProfile(defaultProfile);
    setVoiceLog([]);
    setLiveText("");
    setError(null);
  };

  const getCategoryGradient = (cat) => ({
    Agriculture: "from-emerald-500 to-green-600",
    Health: "from-emerald-600 to-teal-700",
    Education: "from-green-500 to-emerald-600",
    Housing: "from-emerald-400 to-green-500",
    Business: "from-teal-600 to-emerald-700",
    Women: "from-emerald-500 to-teal-600",
    Employment: "from-green-600 to-emerald-800",
    Insurance: "from-teal-500 to-emerald-600",
    Pension: "from-emerald-700 to-teal-800",
    Food: "from-green-500 to-emerald-500",
    Banking: "from-emerald-600 to-green-700"
  }[cat] || "from-emerald-500 to-green-600");

  if (activeView === "landing") {
    return <LandingPage onGetStarted={() => setActiveView("auth")} lang={lang} onChangeLanguage={setLang} />;
  }

  if (activeView === "auth") {
    return (
      <AuthPage
        onSuccess={(user) => {
          setCurrentUser(user);
          localStorage.setItem("user", JSON.stringify(user));
          setActiveView("dashboard");
        }}
        onBack={() => setActiveView("landing")}
      />
    );
  }

  if (activeView === "dashboard") {
    return (
      <Dashboard
        user={currentUser}
        onSchemeFinder={() => setActiveView("finder")}
        onEditProfile={() => setActiveView("auth")}
        onLogout={() => {
          localStorage.clear();
          setCurrentUser(null);
          setActiveView("landing");
        }}
        onUpdateUser={(updatedUser) => {
          setCurrentUser(updatedUser);
          localStorage.setItem("user", JSON.stringify(updatedUser));
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f3faf6] text-slate-800 overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        *{font-family:'Inter',sans-serif;}
        .input-field{background:#ffffff;border:1px solid #d1d5db;color:#1e293b;transition:all 0.3s;}
        .input-field:focus{outline:none;border-color:#047857;background:#ffffff;box-shadow:0 0 0 3px rgba(4,120,87,0.15);}
        .input-field option{background:#ffffff;color:#1e293b;}
        .btn-primary{background:#047857;transition:all 0.3s;}
        .btn-primary:hover{background:#065f46;transform:translateY(-2px);box-shadow:0 10px 20px rgba(4,120,87,0.25);}
        .scheme-card{background:#ffffff;border:1px solid #e2e8f0;transition:all 0.4s;}
        .scheme-card:hover{border-color:#a7f3d0;transform:translateY(-4px);box-shadow:0 12px 30px rgba(4,120,87,0.08);}
        input::placeholder{color:#9ca3af;}
        ::-webkit-scrollbar{width:5px;}
        ::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:#047857;border-radius:3px;}
      `}</style>

      {/* Main Container */}
      <div className="relative z-10">

        {/* Header */}
        <motion.header
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="bg-white/90 backdrop-blur-md sticky top-0 z-50 px-6 py-4 border-b border-emerald-100 shadow-sm">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveView("dashboard")}
                className="text-emerald-700 font-semibold text-sm hover:underline cursor-pointer mr-2">
                ← Back to Dashboard
              </button>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="w-10 h-10 rounded-xl bg-[#047857] flex items-center justify-center text-lg shadow-md text-white">
                🇮🇳
              </motion.div>
              <div>
                <h1 className="text-base font-bold text-[#047857]">{t.appTitle}</h1>
                <p className="text-xs text-emerald-600">{t.appSubtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-emerald-50 rounded-xl p-1 border border-emerald-100">
              <Globe className="w-3.5 h-3.5 text-[#047857] ml-1" />
              {[["en", "EN"], ["hi", "हि"], ["mr", "म"]].map(([code, label]) => (
                <motion.button key={code} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setLang(code)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${lang === code ? "bg-[#047857] text-white shadow-sm" : "text-emerald-700 hover:text-emerald-900"}`}>
                  {label}
                </motion.button>
              ))}
            </div>
          </div>
        </motion.header>

        <AnimatePresence mode="wait">

          {/* FORM */}
          {step === "form" && (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.5 }}>
              <div className="max-w-5xl mx-auto px-4 pt-10 pb-10 text-center">

                {/* Hero Header */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}>
                  <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
                    className="text-4xl md:text-5xl font-black mb-3 leading-tight tracking-tight text-slate-900">
                    {t.hero1} <span className="text-[#047857]">{t.hero2}</span>
                  </motion.h2>
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
                    className="text-slate-600 text-base mb-8">{t.heroSub}</motion.p>
                </motion.div>

                {/* Form Card */}
                <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }}
                  className="bg-white border border-emerald-100 shadow-xl rounded-3xl p-8 text-left">

                  {/* Header */}
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center">
                        <User className="w-5 h-5 text-[#047857]" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-lg">{t.enterProfile}</h3>
                        <p className="text-xs text-slate-500">Fill your details or use voice input</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={isListening ? stopVoice : startVoice}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${isListening ? "bg-rose-50 text-rose-600 border-rose-200 animate-pulse" : "bg-emerald-50 text-[#047857] border-emerald-200 hover:bg-emerald-100"}`}>
                        {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                        {isListening ? t.stopVoice : t.voiceInput}
                      </motion.button>
                      <p className="text-xs text-slate-400">{t.voiceHint}</p>
                    </div>
                  </div>

                  {/* Live transcript */}
                  <AnimatePresence>
                    {isListening && liveText && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                        className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                        <p className="text-xs text-[#047857] font-medium mb-1.5">🎤 {t.liveTranscript}</p>
                        <p className="text-sm text-slate-700 italic">"{liveText}"</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Voice tags */}
                  <AnimatePresence>
                    {voiceLog.length > 0 && (
                      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="mb-5 rounded-2xl border border-emerald-300 bg-emerald-50 p-4">
                        <p className="text-xs text-emerald-800 font-semibold mb-2">✅ {t.voiceParsed}:</p>
                        <div className="flex flex-wrap gap-2">
                          {voiceLog.map((item, i) => (
                            <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.05 }}
                              className="bg-white text-emerald-800 text-xs px-3 py-1 rounded-full border border-emerald-200 shadow-sm">
                              {item}
                            </motion.span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Error */}
                  <AnimatePresence>
                    {error && (
                      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                        className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-center gap-2 text-rose-600 text-sm">
                        <XCircle className="w-4 h-4 flex-shrink-0" />{error}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">{t.fullName} *</label>
                      <input type="text" placeholder={t.namePlaceholder} value={profile.name}
                        onChange={e => setProfile({ ...profile, name: e.target.value })}
                        className="input-field w-full rounded-xl px-4 py-3 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">{t.age} *</label>
                      <input type="number" placeholder={t.agePlaceholder} value={profile.age}
                        onChange={e => setProfile({ ...profile, age: e.target.value })}
                        className="input-field w-full rounded-xl px-4 py-3 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">{t.gender} *</label>
                      <select value={profile.gender} onChange={e => setProfile({ ...profile, gender: e.target.value })} className="input-field w-full rounded-xl px-4 py-3 text-sm">
                        <option value="male">{t.male}</option>
                        <option value="female">{t.female}</option>
                        <option value="other">{t.other}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">{t.state} *</label>
                      <select value={profile.state} onChange={e => setProfile({ ...profile, state: e.target.value })} className="input-field w-full rounded-xl px-4 py-3 text-sm">
                        {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">{t.income} *</label>
                      <input type="number" placeholder={t.incomePlaceholder} value={profile.income}
                        onChange={e => setProfile({ ...profile, income: e.target.value })}
                        className="input-field w-full rounded-xl px-4 py-3 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">{t.occupation} *</label>
                      <select value={profile.occupation} onChange={e => setProfile({ ...profile, occupation: e.target.value })} className="input-field w-full rounded-xl px-4 py-3 text-sm">
                        <option value="">{t.selectOccupation}</option>
                        {OCCKeys.map((k, i) => <option key={k} value={OCCVals[i]}>{t[k]}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">{t.caste} *</label>
                      <select value={profile.caste} onChange={e => setProfile({ ...profile, caste: e.target.value })} className="input-field w-full rounded-xl px-4 py-3 text-sm">
                        {["General", "OBC", "SC", "ST", "EWS"].map(c => <option key={c} value={c}>{t[c.toLowerCase()] || c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">{t.landArea}</label>
                      <input type="number" placeholder="0" value={profile.land_area}
                        onChange={e => setProfile({ ...profile, land_area: e.target.value })}
                        className="input-field w-full rounded-xl px-4 py-3 text-sm" />
                    </div>
                  </div>

                  {/* Checkboxes */}
                  <div className="flex gap-6 mb-8">
                    {[[t.hasBankAccount, "has_bank_account"], [t.hasAadhaar, "has_aadhaar"]].map(([label, key]) => (
                      <label key={key} className="flex items-center gap-2.5 cursor-pointer group">
                        <motion.div whileTap={{ scale: 0.9 }}
                          onClick={() => setProfile({ ...profile, [key]: !profile[key] })}
                          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${profile[key] ? "bg-[#047857] border-[#047857]" : "border-slate-300 group-hover:border-[#047857]"}`}>
                          {profile[key] && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                        </motion.div>
                        <span className="text-sm text-slate-700 group-hover:text-slate-900 transition-colors font-medium">{label}</span>
                      </label>
                    ))}
                  </div>

                  {/* Buttons */}
                  <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} onClick={handleSubmit}
                    className="btn-primary w-full py-4 rounded-2xl font-bold text-white text-base flex items-center justify-center gap-2 mb-3 shadow-lg cursor-pointer">
                    <Search className="w-5 h-5" />{t.findSchemes}<ArrowRight className="w-5 h-5" />
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} onClick={clearForm}
                    className="w-full py-3 rounded-2xl font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 flex items-center justify-center gap-2 text-sm border border-slate-200 cursor-pointer">
                    <RotateCcw className="w-4 h-4" /> {t.clearBtn}
                  </motion.button>
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* LOADING */}
          {step === "loading" && (
            <motion.div key="loading" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="max-w-lg mx-auto px-4 pt-24 pb-16 text-center">
              <div className="bg-white border border-emerald-100 shadow-xl rounded-3xl p-12">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center">
                  <Loader className="w-10 h-10 text-[#047857]" />
                </motion.div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">{t.loading}</h2>
                <p className="text-slate-500 mb-8">{t.loadingSubtitle}</p>
                <div className="space-y-3 mb-8">
                  {[t.agentStep1, t.agentStep2, t.agentStep3].map((s, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.3 }}
                      className="flex items-center gap-3 bg-emerald-50/60 rounded-xl px-4 py-3 border border-emerald-100">
                      <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.3 }}
                        className="w-2 h-2 rounded-full bg-[#047857] flex-shrink-0" />
                      <span className="text-sm font-medium text-slate-700">{s}</span>
                    </motion.div>
                  ))}
                </div>

                {/* CANCEL / STOP BUTTON */}
                <button 
                  onClick={() => setStep("form")}
                  className="w-full py-3 rounded-xl font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors text-sm cursor-pointer">
                  Cancel Search
                </button>
              </div>
            </motion.div>
          )}

          {/* RESULTS */}
          {step === "results" && results && (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="max-w-5xl mx-auto px-4 pt-8 pb-16">

              {/* Result Header */}
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl p-8 mb-6 bg-[#047857] text-white shadow-xl">
                <div className="flex items-center gap-4">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5 }}
                    className="w-16 h-16 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-9 h-9 text-white" />
                  </motion.div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">{t.found} {results.total_schemes} {t.schemesFor} {results.user_name}!</h2>
                    <p className="text-emerald-100 text-sm mt-1">Based on your profile — here are your best matches</p>
                  </div>
                </div>
              </motion.div>

              {/* AI Summary */}
              {results.ai_summary && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                  className="bg-white rounded-2xl p-6 mb-5 border border-emerald-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                      <span className="text-base">✨</span>
                    </div>
                    <h3 className="font-semibold text-emerald-900">{t.aiSummary}</h3>
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed">{results.ai_summary}</p>
                </motion.div>
              )}

              {/* Scheme Cards */}
              {results.schemes.map((scheme, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="scheme-card rounded-2xl mb-4 overflow-hidden shadow-sm">
                  <div className={`h-1.5 bg-gradient-to-r ${getCategoryGradient(scheme.category)}`} />
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex-1">
                        <p className="text-lg font-bold text-slate-900 mb-2">#{i + 1} {scheme.name}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs px-3 py-1 rounded-full bg-gradient-to-r ${getCategoryGradient(scheme.category)} text-white font-medium`}>{scheme.category}</span>
                          <span className="text-xs text-slate-500 font-medium">📍 {scheme.state}</span>
                          <span className="text-xs text-slate-400">{scheme.ministry}</span>
                        </div>
                      </div>
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1 + 0.3, type: "spring" }}
                        className="text-right flex-shrink-0 flex flex-col items-end gap-2">
                        <div>
                          <div className="text-3xl font-black text-[#047857]">{Math.round(scheme.match_score * 100)}%</div>
                          <div className="text-xs text-slate-400 font-medium">{t.match}</div>
                        </div>
                        <button
                          onClick={() => toggleSaveScheme(scheme)}
                          disabled={savingSchemeName === scheme.name}
                          title={isSchemeSaved(scheme.name) ? "Remove from Saved Schemes" : "Save this scheme"}
                          className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-60 ${
                            isSchemeSaved(scheme.name)
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                              : "bg-white border-slate-200 text-slate-500 hover:border-emerald-300 hover:text-emerald-700"
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isSchemeSaved(scheme.name) ? "fill-emerald-600" : ""}`} />
                          {isSchemeSaved(scheme.name) ? "Saved" : "Save"}
                        </button>
                      </motion.div>
                    </div>
                    <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 mb-4">
                      <p className="text-xs font-semibold text-emerald-800 mb-1.5">💰 {t.benefits}</p>
                      <p className="text-sm text-slate-700">{scheme.benefits}</p>
                    </div>
                    <button onClick={() => setExpandedScheme(expandedScheme === i ? null : i)}
                      className="flex items-center gap-1.5 text-[#047857] text-xs hover:text-emerald-900 transition-colors font-semibold cursor-pointer">
                      {expandedScheme === i ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      {expandedScheme === i ? t.showLess : t.showDetails}
                    </button>
                  </div>
                  <AnimatePresence>
                    {expandedScheme === i && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        className="border-t border-slate-100 px-6 pb-6 pt-4 space-y-4 overflow-hidden bg-slate-50/50">
                        <div className="rounded-xl bg-blue-50 border border-blue-100 p-4">
                          <p className="text-xs font-semibold text-blue-800 mb-1.5">✅ {t.eligibility}</p>
                          <p className="text-sm text-slate-700">{scheme.eligibility}</p>
                        </div>
                        <div className="rounded-xl bg-amber-50 border border-amber-100 p-4">
                          <p className="text-xs font-semibold text-amber-800 mb-1.5">📄 {t.documents}</p>
                          <p className="text-sm text-slate-700">{scheme.documents}</p>
                        </div>
                        <motion.a whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}
                          href={scheme.application_url} target="_blank" rel="noreferrer"
                          onClick={() => trackApplication(scheme)}
                          className="inline-flex items-center gap-2 bg-[#047857] hover:bg-[#065f46] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md">
                          <ExternalLink className="w-4 h-4" />{t.applyNow}
                        </motion.a>
                        {isSchemeApplied(scheme.name) && (
                          <span className="ml-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full">
                            <CheckCircle className="w-3.5 h-3.5" /> Application recorded
                          </span>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}

              {/* AI Explanation */}
              {results.ai_explanation && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                  className="bg-white rounded-2xl p-6 mb-5 border border-emerald-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center"><span className="text-base">💡</span></div>
                    <h3 className="font-semibold text-[#047857]">{t.aiExplanation}</h3>
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">{results.ai_explanation}</p>
                </motion.div>
              )}

              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                onClick={() => { setStep("form"); setResults(null); setVoiceLog([]); setLiveText(""); }}
                className="w-full bg-white hover:bg-slate-50 py-4 rounded-2xl font-medium text-slate-700 flex items-center justify-center gap-2 border border-slate-200 shadow-sm cursor-pointer">
                ← {t.searchAgain}
              </motion.button>
            </motion.div>
          )}

        </AnimatePresence>

        <footer className="text-center py-8 text-slate-500 text-xs border-t border-emerald-100">{t.footer}</footer>
      </div>
    </div>
  );
}   