import { useState, useEffect, useRef } from "react";
import "./App.css";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

function App() {
  const [activeImage, setActiveImage] = useState(null);
  const [language, setLanguage] = useState("zh"); // 'zh' or 'en'
  const [isPlaying, setIsPlaying] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [theme, setTheme] = useState("nadeshiko"); // 当前主题
  const [darkMode, setDarkMode] = useState(false); // 暗黑模式
  const [timeTogether, setTimeTogether] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const audioRef = useRef(null);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);

  // Love Map
  const [locations, setLocations] = useState([
    { id: 1, lat: 31.2304, lng: 121.4737, title: "相遇之地 (Shanghai)", description: "我们在外滩第一次见面，风很大，但心很暖。" },
    { id: 2, lat: 39.9042, lng: 116.4074, title: "第一次旅行 (Beijing)", description: "一起爬长城，吃烤鸭，留下了无数美好的回忆。" }
  ]);
  const [mapCenter, setMapCenter] = useState([31.2304, 121.4737]);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [locationForm, setLocationForm] = useState({ lat: "", lng: "", title: "", description: "" });
  const [toolbarOpen, setToolbarOpen] = useState(false);


  // 日本传统色主题配色
  const themes = {
    nadeshiko: {
      name: { zh: "抚子色", en: "Nadeshiko" },
      primary: "rgb(236, 164, 184)",
      secondary: "rgb(243, 150, 150)",
      accent: "rgb(241, 185, 196)",
      gradient: "linear-gradient(135deg, rgb(236, 164, 184) 0%, rgb(243, 190, 190) 100%)",
      bgGradient: "linear-gradient(180deg, rgba(236, 164, 184, 0.15) 0%, rgba(255, 255, 255, 0) 100%)",
    },
    ginsyu: {
      name: { zh: "银朱色", en: "Ginsyu" },
      primary: "rgb(16, 86, 70)",
      secondary: "rgb(0, 120, 90)",
      accent: "rgb(40, 140, 110)",
      gradient: "linear-gradient(135deg, rgb(16, 86, 70) 0%, rgb(40, 140, 110) 100%)",
      bgGradient: "linear-gradient(180deg, rgba(16, 86, 70, 0.08) 0%, rgba(255, 255, 255, 0) 100%)",
    },
    kohbai: {
      name: { zh: "红梅色", en: "Kohbai" },
      primary: "rgb(162, 85, 99)",
      secondary: "rgb(180, 100, 115)",
      accent: "rgb(200, 120, 135)",
      gradient: "linear-gradient(135deg, rgb(162, 85, 99) 0%, rgb(200, 120, 135) 100%)",
      bgGradient: "linear-gradient(180deg, rgba(162, 85, 99, 0.1) 0%, rgba(255, 255, 255, 0) 100%)",
    },
    tokiwa: {
      name: { zh: "常磐色", en: "Tokiwa" },
      primary: "rgb(0, 87, 60)",
      secondary: "rgb(20, 110, 80)",
      accent: "rgb(40, 130, 100)",
      gradient: "linear-gradient(135deg, rgb(0, 87, 60) 0%, rgb(40, 130, 100) 100%)",
      bgGradient: "linear-gradient(180deg, rgba(0, 87, 60, 0.08) 0%, rgba(255, 255, 255, 0) 100%)",
    },
    toki: {
      name: { zh: "朱鹭色", en: "Toki" },
      primary: "rgb(241, 185, 196)",
      secondary: "rgb(250, 200, 210)",
      accent: "rgb(255, 220, 230)",
      gradient: "linear-gradient(135deg, rgb(241, 185, 196) 0%, rgb(255, 220, 230) 100%)",
      bgGradient: "linear-gradient(180deg, rgba(241, 185, 196, 0.15) 0%, rgba(255, 255, 255, 0) 100%)",
    },
    kokiake: {
      name: { zh: "深绯色", en: "Kokiake" },
      primary: "rgb(140, 63, 63)",
      secondary: "rgb(160, 80, 80)",
      accent: "rgb(180, 100, 100)",
      gradient: "linear-gradient(135deg, rgb(140, 63, 63) 0%, rgb(180, 100, 100) 100%)",
      bgGradient: "linear-gradient(180deg, rgba(140, 63, 63, 0.1) 0%, rgba(255, 255, 255, 0) 100%)",
    },
    usubeni: {
      name: { zh: "薄红色", en: "Usubeni" },
      primary: "rgb(243, 150, 150)",
      secondary: "rgb(250, 170, 170)",
      accent: "rgb(255, 190, 190)",
      gradient: "linear-gradient(135deg, rgb(243, 150, 150) 0%, rgb(255, 190, 190) 100%)",
      bgGradient: "linear-gradient(180deg, rgba(243, 150, 150, 0.15) 0%, rgba(255, 255, 255, 0) 100%)",
    },
  };

  // 开始日期（可以自定义）
  const startDate = new Date("2023-03-15");

  // 计算在一起的时间
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const difference = now - startDate;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);

        setTimeTogether({ days, hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 从本地存储加载留言
  useEffect(() => {
    const savedMessages = localStorage.getItem("loveMessages");
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    }
  }, []);

  // 加载保存的主题和暗黑模式设置
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const savedDarkMode = localStorage.getItem("darkMode");
    if (savedTheme) setTheme(savedTheme);
    if (savedDarkMode) setDarkMode(savedDarkMode === "true");
  }, []);

  // 应用主题CSS变量
  useEffect(() => {
    const currentTheme = themes[theme];
    const root = document.documentElement;

    if (darkMode) {
      // 暗黑模式配色
      root.style.setProperty("--primary-color", "#2d2d2d");
      root.style.setProperty("--secondary-color", currentTheme.primary);
      root.style.setProperty("--accent-color", currentTheme.accent);
      root.style.setProperty("--bg-color", "#1a1a1a");
      root.style.setProperty("--bg-gradient-mid", "#222222"); // 暗黑模式背景中间色
      root.style.setProperty("--bg-gradient-end", "#000000"); // 暗黑模式背景结束色
      root.style.setProperty("--text-color", "#e0e0e0");
      root.style.setProperty("--card-bg", "rgba(45, 45, 45, 0.8)");
      root.style.setProperty("--gradient", `linear-gradient(135deg, #2d2d2d 0%, #3d3d3d 100%)`);
    } else {
      // 亮色模式 - 使用选中的主题
      root.style.setProperty("--primary-color", currentTheme.primary);
      root.style.setProperty("--secondary-color", currentTheme.secondary);
      root.style.setProperty("--accent-color", currentTheme.accent);
      root.style.setProperty("--bg-color", "#fefefe");
      root.style.setProperty("--bg-gradient-mid", currentTheme.secondary); // 亮色模式背景中间色
      root.style.setProperty("--bg-gradient-end", currentTheme.primary);   // 亮色模式背景结束色
      root.style.setProperty("--text-color", "#333");
      root.style.setProperty("--card-bg", "rgba(255, 255, 255, 0.6)");
      root.style.setProperty("--gradient", currentTheme.gradient);
    }

    // 保存到本地存储
    localStorage.setItem("theme", theme);
    localStorage.setItem("darkMode", darkMode.toString());
  }, [theme, darkMode, themes]);

  // 鼠标移动效果 - 动态背景
  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;
      document.body.style.setProperty("--mouse-x", x);
      document.body.style.setProperty("--mouse-y", y);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // 保存留言到本地存储
  const saveMessage = () => {
    if (newMessage.trim()) {
      const updatedMessages = [
        ...messages,
        {
          text: newMessage,
          date: new Date().toLocaleString(
            language === "zh" ? "zh-CN" : "en-US"
          ),
        },
      ];
      setMessages(updatedMessages);
      localStorage.setItem("loveMessages", JSON.stringify(updatedMessages));
      setNewMessage("");
    }
  };

  // 音乐播放列表
  const playlist = [
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  ];

  // 音乐播放控制
  const toggleMusic = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      // Attempt to play with user interaction
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          console.log("Music started playing");
        })
        .catch(err => {
          console.error("Audio play failed:", err);
          alert(language === "zh" ? "请先点击页面任意位置以启用音乐" : "Please click anywhere on the page to enable music");
        });
    }
  };

  const nextSong = () => {
    const nextIndex = (currentSongIndex + 1) % playlist.length;
    setCurrentSongIndex(nextIndex);
    if (isPlaying && audioRef.current) {
      audioRef.current.src = playlist[nextIndex];
      audioRef.current.play()
        .then(() => console.log("Next song playing"))
        .catch(err => console.error("Next song play failed:", err));
    }
  };

  // 处理音乐播放状态
  useEffect(() => {
    if (audioRef.current && playlist[currentSongIndex]) {
      audioRef.current.src = playlist[currentSongIndex];
      audioRef.current.volume = 0.5; // Set volume to 50%
      
      if (isPlaying) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => console.log("Audio playing:", playlist[currentSongIndex]))
            .catch(err => {
              console.error("Audio play failed:", err);
              setIsPlaying(false);
            });
        }
      }
    }
  }, [currentSongIndex]);


  // 分享功能
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: translations[language].title,
        text: translations[language].shareText,
        url: window.location.href,
      });
    } else {
      // 复制链接到剪贴板
      navigator.clipboard.writeText(window.location.href);
      alert(translations[language].linkCopied);
    }
  };

  // 多语言翻译
  const translations = {
    zh: {
      title: "我们的爱情故事",
      subtitle: "每一刻都值得被珍藏",
      you: "高凤霞",
      me: "邬广武",
      timeline: "我们的时间轴",
      memories: "珍贵回忆",
      scrollingPhotos: "回忆相册",
      counter: "在一起的点点滴滴",
      days: "天",
      hours: "小时",
      minutes: "分钟",
      seconds: "秒",
      forever: "永远爱你",
      messageBoard: "爱的留言板",
      placeholder: "写下你的爱意...",
      send: "发送",
      quote: "愿我们的爱情故事，永远甜蜜如初",
      shareText: "分享我们的爱情故事",
      linkCopied: "链接已复制到剪贴板！",
      share: "分享",
      heartRain: "爱心雨",
      events: [
        {
          date: "2023年3月",
          title: "初次相遇",
          description: "在那个春暖花开的季节，我们的故事开始了...",
          emoji: "🌸",
        },
        {
          date: "2023年4月",
          title: "第一次约会",
          description: "星光下的漫步，让我们的心越靠越近",
          emoji: "✨",
        },
        {
          date: "2023年6月",
          title: "第一次旅行",
          description: "我们一起看了日出，许下美好的愿望",
          emoji: "🌅",
        },
        {
          date: "2023年8月",
          title: "在一起",
          description: "枫叶见证了我们的承诺",
          emoji: "🍁",
        },
        {
          date: "2023年12月",
          title: "温暖的冬天",
          description: "第一个一起过的圣诞节",
          emoji: "🎄",
        },
        {
          date: "2024年2月",
          title: "情人节惊喜",
          description: "玫瑰和巧克力，甜蜜的回忆",
          emoji: "🌹",
        },
        {
          date: "2024年",
          title: "共同成长",
          description: "每一天都因为有你而变得美好",
          emoji: "💑",
        },
      ],
      memoryItems: [
        { id: 1, emoji: "❤️", title: "第一次牵手" },
        { id: 2, emoji: "🎂", title: "生日惊喜" },
        { id: 3, emoji: "🌅", title: "海边日出" },
        { id: 4, emoji: "🎄", title: "圣诞节" },
        { id: 5, emoji: "🌙", title: "月下漫步" },
        { id: 6, emoji: "🎭", title: "看演出" },
      ],
    },
    en: {
      title: "Our Love Story",
      subtitle: "Every moment is worth cherishing",
      you: "Gao Fengxia",
      me: "Wu Guangwu",
      timeline: "Our Timeline",
      memories: "Precious Memories",
      scrollingPhotos: "Photo Album",
      counter: "Every Moment Together",
      days: "Days",
      hours: "Hours",
      minutes: "Mins",
      seconds: "Secs",
      forever: "Love Forever",
      messageBoard: "Message Board",
      placeholder: "Write your love message...",
      send: "Send",
      quote: "May our love story be forever sweet",
      shareText: "Share our love story",
      linkCopied: "Link copied to clipboard!",
      share: "Share",
      heartRain: "Heart Rain",
      events: [
        {
          date: "March 2023",
          title: "First Meeting",
          description: "In that spring season, our story began...",
          emoji: "🌸",
        },
        {
          date: "April 2023",
          title: "First Date",
          description: "Walking under the stars brought us closer",
          emoji: "✨",
        },
        {
          date: "June 2023",
          title: "First Trip",
          description: "We watched the sunrise and made wishes",
          emoji: "🌅",
        },
        {
          date: "August 2023",
          title: "Together",
          description: "Maple leaves witnessed our promise",
          emoji: "🍁",
        },
        {
          date: "December 2023",
          title: "Warm Winter",
          description: "Our first Christmas together",
          emoji: "🎄",
        },
        {
          date: "February 2024",
          title: "Valentine's Surprise",
          description: "Roses and chocolates, sweet memories",
          emoji: "🌹",
        },
        {
          date: "2024",
          title: "Growing Together",
          description: "Every day is beautiful because of you",
          emoji: "💑",
        },
      ],
      memoryItems: [
        { id: 1, emoji: "❤️", title: "First Hand-holding" },
        { id: 2, emoji: "🎂", title: "Birthday Surprise" },
        { id: 3, emoji: "🌅", title: "Seaside Sunrise" },
        { id: 4, emoji: "🎄", title: "Christmas" },
        { id: 5, emoji: "🌙", title: "Moonlight Walk" },
        { id: 6, emoji: "🎭", title: "Show Night" },
      ],
    },
  };

  const t = translations[language];
  const timeline = t.events;
  const memories = t.memoryItems;

  // 横向滚动的照片数据
  const scrollingPhotos = [
    "photos/mmexport1764262181599.jpg",
    "photos/mmexport1764262183217.jpg",
    "photos/mmexport1764262186492.jpg",
    "photos/mmexport1764262189151.jpg",
    "photos/mmexport1764262190790.jpg",
    "photos/mmexport1764262193395.jpg",
    "photos/mmexport1764262197193.jpg",
    "photos/mmexport1764262211245.jpg",
    "photos/mmexport1764262216725.jpg",
    "photos/mmexport1764262260475.jpg",
  ].map(path => `${import.meta.env.BASE_URL}${path}`);

  // Coupons - 转盘抽奖
  const [activeCoupon, setActiveCoupon] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  
  const coupons = [
    { text: { zh: "按摩券 💆", en: "Massage 💆" }, color: "#ff9a9e", gradient: "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)" },
    { text: { zh: "大餐券 🍽️", en: "Dinner Date 🍽️" }, color: "#fad0c4", gradient: "linear-gradient(135deg, #fad0c4 0%, #ffd1ff 100%)" },
    { text: { zh: "电影券 🎬", en: "Movie Night 🎬" }, color: "#a8edea", gradient: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)" },
    { text: { zh: "家务免除券 🧹", en: "Housework Pass 🧹" }, color: "#fed6e3", gradient: "linear-gradient(135deg, #fed6e3 0%, #ffecd2 100%)" },
    { text: { zh: "亲亲券 💋", en: "Unlimited Kisses 💋" }, color: "#ffecd2", gradient: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)" },
    { text: { zh: "周末游券 🏖️", en: "Weekend Getaway 🏖️" }, color: "#fcb69f", gradient: "linear-gradient(135deg, #fcb69f 0%, #ff9a9e 100%)" },
    { text: { zh: "购物券 🛍️", en: "Shopping Spree 🛍️" }, color: "#fbc2eb", gradient: "linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)" },
    { text: { zh: "睡懒觉券 😴", en: "Sleep In 😴" }, color: "#a6c1ee", gradient: "linear-gradient(135deg, #a6c1ee 0%, #fbc2eb 100%)" },
    { text: { zh: "拥抱券 🤗", en: "Unlimited Hugs 🤗" }, color: "#f093fb", gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)" },
    { text: { zh: "游戏券 🎮", en: "Game Night 🎮" }, color: "#4facfe", gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)" },
    { text: { zh: "甜点券 🍰", en: "Dessert Date 🍰" }, color: "#fa709a", gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)" },
    { text: { zh: "温泉券 ♨️", en: "Hot Spring ♨️" }, color: "#fee140", gradient: "linear-gradient(135deg, #fee140 0%, #ffa500 100%)" },
  ];

  const spinWheel = () => {
    if (isSpinning) return;
    
    setIsSpinning(true);
    setShowConfetti(false);
    setActiveCoupon(null);
    
    const randomIndex = Math.floor(Math.random() * coupons.length);
    const degreesPerItem = 360 / coupons.length;
    const randomSpins = 5 + Math.random() * 3; // 5-8 full rotations
    
    // Pointer is at top (0° = 12 o'clock position)
    // Segments are arranged clockwise starting from top
    // Segment 0 starts at 0°, segment 1 at degreesPerItem°, etc.
    // Each segment's center is at: index * degreesPerItem + degreesPerItem/2
    
    // To align segment center with pointer:
    // We rotate the wheel so the segment center ends up at 0° (top)
    // Since wheel rotates clockwise (positive angles), we need:
    // wheelRotation - segmentCenterAngle = 0 (mod 360)
    // wheelRotation = segmentCenterAngle + n*360
    
    const segmentCenterAngle = randomIndex * degreesPerItem + degreesPerItem / 2;
    const targetRotation = Math.ceil(randomSpins) * 360 + segmentCenterAngle;
    
    setRotation(targetRotation);
    
    setTimeout(() => {
      setActiveCoupon(coupons[randomIndex]);
      setIsSpinning(false);
      setShowConfetti(true);
      
      // Hide confetti after 3 seconds
      setTimeout(() => setShowConfetti(false), 3000);
    }, 4000); // 4 second spin animation
  };

  // Time Capsule
  const [capsuleOpen, setCapsuleOpen] = useState(false);
  const [activeLetter, setActiveLetter] = useState(null);
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [newLetter, setNewLetter] = useState({ to: "", from: "", content: "" });
  const unlockDate = new Date("2024-05-20"); 
  const today = new Date();
  const isLocked = today < unlockDate;

  const [letters, setLetters] = useState([
    {
      id: 1,
      from: "邬广武",
      to: "高凤霞",
      content: "亲爱的风霞，\n\n当你看到这封信的时候，我们已经一起走过了许多美好的时光。记得第一次见到你时，你的笑容就深深印在了我的脑海里。\n\n感谢你一直以来的陪伴和包容。未来的日子还很长，我想和你一起去更多的地方，看更多的风景，吃更多的美食。\n\n愿我们的爱情永远如初见般美好。\n\n永远爱你的，\n广武",
    },
    {
      id: 2,
      from: "高凤霞",
      to: "邬广武",
      content: "亲爱的广武，\n\n很高兴能和你在一起。谢谢你给我的每一个惊喜，谢谢你在我身边时的安心感。\n\n我们的一点一滴我都珍藏在心里。希望我们可以一直手牵手走下去，不管是平淡还是精彩，只要有你在就好。\n\n爱你的，\n风霞",
    }
  ]);

  const handleAddLetter = () => {
    if (newLetter.to && newLetter.from && newLetter.content) {
      setLetters([...letters, { ...newLetter, id: Date.now() }]);
      setShowWriteModal(false);
      setNewLetter({ to: "", from: "", content: "" });
    }
  };

  // Love Map Functions
  const openAddLocation = () => {
    setEditingLocation(null);
    setLocationForm({ lat: "", lng: "", title: "", description: "" });
    setShowLocationModal(true);
  };

  const openEditLocation = (loc) => {
    setEditingLocation(loc);
    setLocationForm({ ...loc });
    setShowLocationModal(true);
  };

  const saveLocation = () => {
    if (locationForm.lat && locationForm.lng && locationForm.title) {
      if (editingLocation) {
        setLocations(locations.map(l => l.id === editingLocation.id ? { ...locationForm, id: l.id } : l));
      } else {
        setLocations([...locations, { ...locationForm, id: Date.now() }]);
      }
      setShowLocationModal(false);
    }
  };

  // Click Effect
  useEffect(() => {
    const handleClick = (e) => {
      // Don't spawn heart if clicking buttons or inputs
      if (e.target.closest('button') || e.target.closest('input') || e.target.closest('select')) return;

      const heart = document.createElement("div");
      heart.className = "click-heart";
      heart.innerHTML = "❤️";
      heart.style.left = `${e.clientX}px`;
      heart.style.top = `${e.clientY}px`;
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 1000);
    };
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  // Heart Rain
  const triggerHeartRain = () => {
    const duration = 3000; // 3 seconds rain
    const interval = setInterval(() => {
      const heart = document.createElement("div");
      heart.className = "rain-heart";
      heart.innerHTML = ["❤️", "💖", "💕", "💗", "💓"][Math.floor(Math.random() * 5)];
      heart.style.left = `${Math.random() * 100}vw`;
      heart.style.animationDuration = `${Math.random() * 2 + 3}s`; // 3-5s fall
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 5000);
    }, 100);

    setTimeout(() => clearInterval(interval), duration);
  };

  return (
    <div className="app">
      {/* 满屏爱心背景 */}
      <div className="hearts-background">
        {[...Array(15)].map((_, i) => (
          <div key={i} className="bg-heart">💕</div>
        ))}
      </div>

      {/* 背景音乐 - 浪漫温馨英文慢歌 */}
      <audio ref={audioRef} loop onEnded={nextSong} />

      {/* 顶部工具栏 - 可折叠菜单 */}
      <div className="toolbar-container">
        <button 
          className="toolbar-toggle" 
          onClick={() => setToolbarOpen(!toolbarOpen)}
          title={language === "zh" ? "设置菜单" : "Settings Menu"}
        >
          <span className="icon">⚙️</span>
          <span className="toggle-text">{language === "zh" ? "菜单" : "Menu"}</span>
        </button>
        
        {toolbarOpen && (
          <div className="toolbar-dropdown">
            {/* 主题选择器 */}
            <div className="toolbar-item theme-selector">
              <label className="toolbar-label">
                <span className="icon">🎨</span>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  className="theme-select"
                >
                  {Object.keys(themes).map((themeKey) => (
                    <option key={themeKey} value={themeKey}>
                      {themes[themeKey].name[language]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* 暗黑模式切换 */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="toolbar-item toolbar-btn"
              title={darkMode ? (language === "zh" ? "亮色模式" : "Light Mode") : (language === "zh" ? "暗黑模式" : "Dark Mode")}
            >
              <span className="icon">{darkMode ? "☀️" : "🌙"}</span>
              <span className="btn-text">
                {darkMode
                  ? language === "zh" ? "亮色" : "Light"
                  : language === "zh" ? "暗黑" : "Dark"}
              </span>
            </button>

            {/* 语言切换 */}
            <button
              onClick={() => setLanguage(language === "zh" ? "en" : "zh")}
              className="toolbar-item toolbar-btn"
            >
              <span className="icon">🌐</span>
              <span className="btn-text">{language === "zh" ? "EN" : "中文"}</span>
            </button>

            {/* 音乐控制 */}
            <button onClick={toggleMusic} className="toolbar-item toolbar-btn">
              <span className="icon">{isPlaying ? "🔊" : "🔇"}</span>
              <span className="btn-text">
                {isPlaying
                  ? language === "zh" ? "静音" : "Mute"
                  : language === "zh" ? "音乐" : "Music"}
              </span>
            </button>
            
            <button onClick={nextSong} className="toolbar-item toolbar-btn" title="Next Song">
              <span className="icon">⏭️</span>
              <span className="btn-text">{language === "zh" ? "下一曲" : "Next"}</span>
            </button>

            {/* 爱心雨 */}
            <button onClick={triggerHeartRain} className="toolbar-item toolbar-btn">
              <span className="icon">🌧️</span>
              <span className="btn-text">{t.heartRain}</span>
            </button>

            {/* 分享功能 */}
            <button onClick={handleShare} className="toolbar-item toolbar-btn">
              <span className="icon">📤</span>
              <span className="btn-text">{t.share}</span>
            </button>
          </div>
        )}
      </div>

      {/* 头部欢迎区域 */}
      <header className="hero">
        <div className="hearts">
          <div className="giant-heart">💖</div>
          <span className="heart">💕</span>
          <span className="heart">💗</span>
          <span className="heart">💖</span>
        </div>
        <h1 className="hero-title">{t.title}</h1>
        <p className="hero-subtitle">{t.subtitle}</p>
        <div className="couple-names">
          <span className="name">{t.you}</span>
          <span className="heart-icon">💝</span>
          <span className="name">{t.me}</span>
        </div>
      </header>

      {/* 时间轴部分 */}
      <section className="timeline-section">
        <h2 className="section-title">
          <span className="title-icon">⏰</span>
          {t.timeline}
        </h2>
        <div className="timeline">
          {timeline.map((event, index) => (
            <div
              key={index}
              className={`timeline-item ${index % 2 === 0 ? "left" : "right"}`}
            >
              <div className="timeline-content">
                <div className="timeline-emoji">{event.emoji}</div>
                <div className="timeline-date">{event.date}</div>
                <h3 className="timeline-title">{event.title}</h3>
                <p className="timeline-description">{event.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 横向滚动照片 */}
      <section className="scrolling-section">
        <h2 className="section-title">
          <span className="title-icon">🎞️</span>
          {t.scrollingPhotos}
        </h2>
        <div className="scrolling-container">
          <div className="scrolling-track">
            {[...scrollingPhotos, ...scrollingPhotos].map((photo, index) => (
              <div
                key={index}
                className="scrolling-photo"
              >
                <img src={photo} alt="Memory" className="scrolling-image" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 回忆画廊 */}
      <section className="gallery-section">
        <h2 className="section-title">
          <span className="title-icon">📸</span>
          {t.memories}
        </h2>
        <div className="gallery">
          {memories.map((memory) => (
            <div
              key={memory.id}
              className="gallery-item"
              onClick={() => setActiveImage(memory)}
            >
              <div className="gallery-emoji">{memory.emoji}</div>
              <div className="gallery-title">{memory.title}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 爱的计数器 */}
      <section className="counter-section">
        <h2 className="section-title">
          <span className="title-icon">💞</span>
          {t.counter}
        </h2>
        <div className="love-counter">
          <div className="counter-box full-width">
            <div className="time-grid">
              <div className="time-item">
                <div className="time-value">{timeTogether.days}</div>
                <div className="time-label">{t.days}</div>
              </div>
              <div className="time-item">
                <div className="time-value">{timeTogether.hours}</div>
                <div className="time-label">{t.hours}</div>
              </div>
              <div className="time-item">
                <div className="time-value">{timeTogether.minutes}</div>
                <div className="time-label">{t.minutes}</div>
              </div>
              <div className="time-item">
                <div className="time-value">{timeTogether.seconds}</div>
                <div className="time-label">{t.seconds}</div>
              </div>
            </div>
            <div className="counter-footer">
              <span className="heart-beat">❤️</span> {t.forever} <span className="heart-beat">❤️</span>
            </div>
          </div>
        </div>
      </section>

      {/* 留言板 */}
      <section className="message-section">
        <h2 className="section-title">
          <span className="title-icon">💌</span>
          {t.messageBoard}
        </h2>
        <div className="message-board">
          <div className="message-input-area">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && saveMessage()}
              placeholder={t.placeholder}
              className="message-input"
            />
            <button onClick={saveMessage} className="message-btn">
              {t.send} 💌
            </button>
          </div>
          <div className="messages-list">
            {messages.map((msg, index) => (
              <div key={index} className="message-item">
                <div className="message-text">{msg.text}</div>
                <div className="message-date">{msg.date}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 恋爱兑换券 - 大转盘 */}
      <section className="coupons-section">
        <h2 className="section-title">
          <span className="title-icon">🎡</span>
          {language === "zh" ? "爱的大转盘" : "Love Wheel"}
        </h2>
        <div className="wheel-container">
          {/* Confetti Animation */}
          {showConfetti && (
            <div className="confetti-container">
              {[...Array(50)].map((_, i) => (
                <div
                  key={i}
                  className="confetti"
                  style={{
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 0.5}s`,
                    backgroundColor: ['#ff9a9e', '#fad0c4', '#a8edea', '#fed6e3', '#ffecd2'][Math.floor(Math.random() * 5)]
                  }}
                />
              ))}
            </div>
          )}
          
          <div className="wheel-wrapper">
            {/* 指针 */}
            <div className="wheel-pointer">▼</div>
            
            {/* 转盘 */}
            <div 
              className={`wheel ${isSpinning ? 'spinning' : ''}`}
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              {coupons.map((coupon, index) => {
                const degreesPerItem = 360 / coupons.length;
                const rotation = index * degreesPerItem;
                return (
                  <div
                    key={index}
                    className="wheel-item"
                    style={{
                      transform: `rotate(${rotation}deg)`,
                      background: coupon.gradient,
                    }}
                  >
                    <div className="wheel-item-text">
                      {coupon.text[language]}
                    </div>
                  </div>
                );
              })}
              {/* 中心圆 */}
              <div className="wheel-center">
                <div className="wheel-center-text">💝</div>
              </div>
            </div>
          </div>
          
          {/* 抽奖按钮 */}
          <button 
            onClick={spinWheel} 
            className={`spin-btn ${isSpinning ? 'disabled' : ''}`}
            disabled={isSpinning}
          >
            {isSpinning 
              ? (language === "zh" ? "转动中..." : "Spinning...") 
              : (language === "zh" ? "🎯 开始抽奖" : "🎯 Spin!")}
          </button>
          
          {/* 中奖结果 */}
          {activeCoupon && !isSpinning && (
            <div className="coupon-result" style={{ borderColor: activeCoupon.color }}>
              <div className="result-title">{language === "zh" ? "🎉 恭喜获得" : "🎉 You Won"}</div>
              <div className="result-coupon" style={{ background: activeCoupon.gradient }}>
                {activeCoupon.text[language]}
              </div>
              <div className="result-subtitle">{language === "zh" ? "💖 永久有效 · 随时兑现" : "💖 Valid Forever · Redeem Anytime"}</div>
              <div className="result-message">
                {language === "zh" 
                  ? "这是专属于你的甜蜜特权！快去找TA兑现吧~ 💕" 
                  : "This is your sweet privilege! Go redeem it now~ 💕"}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 时光信箱 */}
      <section className="capsule-section">
        <h2 className="section-title">
          <span className="title-icon">📮</span>
          {language === "zh" ? "时光信箱" : "Time Capsule"}
        </h2>
        
        {isLocked ? (
           <div className="capsule-box locked">
             <div className="capsule-icon">🔒</div>
             <div className="capsule-content">
               <p>{language === "zh" ? "2024.05.20 开启" : "Unlocks on 2024.05.20"}</p>
             </div>
           </div>
        ) : (
          <div className="letters-container">
            <div className="letter-card add-letter-card" onClick={() => setShowWriteModal(true)}>
              <div className="add-letter-icon">✍️</div>
              <div>{language === "zh" ? "写信" : "Write Letter"}</div>
            </div>
            {letters.map((letter) => (
              <div key={letter.id} className="letter-card" onClick={() => setActiveLetter(letter)}>
                <div className="letter-icon">💌</div>
                <div className="letter-info">
                  <div className="letter-to">To: {letter.to}</div>
                  <div className="letter-from">From: {letter.from}</div>
                </div>
                <div className="letter-preview">
                  {letter.content.substring(0, 20)}...
                </div>
                <div className="letter-hint">{language === "zh" ? "点击阅读" : "Click to read"}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 写信弹窗 */}
      {showWriteModal && (
        <div className="modal" onClick={() => setShowWriteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{language === "zh" ? "写一封信" : "Write a Letter"}</h3>
            <div className="write-letter-form">
              <input 
                placeholder="To (e.g. Honey)" 
                value={newLetter.to}
                onChange={e => setNewLetter({...newLetter, to: e.target.value})}
              />
              <input 
                placeholder="From (e.g. Me)" 
                value={newLetter.from}
                onChange={e => setNewLetter({...newLetter, from: e.target.value})}
              />
              <textarea 
                placeholder="Write your heart out..." 
                value={newLetter.content}
                onChange={e => setNewLetter({...newLetter, content: e.target.value})}
              />
              <button className="submit-btn" onClick={handleAddLetter}>
                {language === "zh" ? "投递" : "Send"}
              </button>
            </div>
            <button className="modal-close" onClick={() => setShowWriteModal(false)}>✕</button>
          </div>
        </div>
      )}

      {/* 爱的足迹地图 */}
      <section className="map-section">
        <h2 className="section-title">
          <span className="title-icon">🗺️</span>
          {language === "zh" ? "爱的足迹" : "Love Map"}
        </h2>
        <div className="map-wrapper">
          <div className="map-sidebar">
            <h3>{language === "zh" ? "地点列表" : "Locations"}</h3>
            <ul className="location-list">
              {locations.map(loc => (
                <li key={loc.id} onClick={() => setMapCenter([loc.lat, loc.lng])} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <span>{loc.title}</span>
                  <button onClick={(e) => { e.stopPropagation(); openEditLocation(loc); }} style={{background: 'none', border: 'none', cursor: 'pointer'}}>✏️</button>
                </li>
              ))}
            </ul>
            <div className="add-location">
              <button onClick={openAddLocation} style={{width: '100%', padding: '10px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer'}}>
                {language === "zh" ? "+ 添加地点" : "+ Add Location"}
              </button>
            </div>
          </div>
          <div className="map-container">
            <MapContainer center={mapCenter} zoom={13} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }} key={mapCenter.toString()}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {/* Polyline temporarily disabled due to compatibility issues with react-leaflet v5 */}
              {/* <Polyline pathOptions={{ color: '#ff4d6d', dashArray: '10, 10', weight: 3 }} positions={locations.map(l => [l.lat, l.lng])} /> */}
              {locations.map(loc => (
                <Marker key={loc.id} position={[loc.lat, loc.lng]}>
                  <Popup>
                    <div style={{textAlign: 'center'}}>
                      <strong>{loc.title}</strong>
                      <p style={{margin: '5px 0'}}>{loc.description}</p>
                      <button onClick={() => openEditLocation(loc)} style={{fontSize: '0.8rem', padding: '2px 5px', cursor: 'pointer'}}>Edit</button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      </section>

      {/* 地点编辑弹窗 */}
      {showLocationModal && (
        <div className="modal" onClick={() => setShowLocationModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{editingLocation ? (language === "zh" ? "编辑地点" : "Edit Location") : (language === "zh" ? "添加地点" : "Add Location")}</h3>
            <div className="write-letter-form">
              <input 
                placeholder="Title (e.g. First Date)" 
                value={locationForm.title}
                onChange={e => setLocationForm({...locationForm, title: e.target.value})}
              />
              <input 
                placeholder="Latitude (e.g. 31.23)" 
                value={locationForm.lat}
                onChange={e => setLocationForm({...locationForm, lat: e.target.value})}
              />
              <input 
                placeholder="Longitude (e.g. 121.47)" 
                value={locationForm.lng}
                onChange={e => setLocationForm({...locationForm, lng: e.target.value})}
              />
              <textarea 
                placeholder="What did we do here? (Description)" 
                value={locationForm.description}
                onChange={e => setLocationForm({...locationForm, description: e.target.value})}
                style={{height: '100px'}}
              />
              <button className="submit-btn" onClick={saveLocation}>
                {language === "zh" ? "保存" : "Save"}
              </button>
            </div>
            <button className="modal-close" onClick={() => setShowLocationModal(false)}>✕</button>
          </div>
        </div>
      )}

      {/* 底部寄语 */}
      <footer className="footer">
        <p className="footer-quote">"{t.quote}"</p>
        <div className="footer-hearts">
          <span>💕</span>
          <span>💗</span>
          <span>💖</span>
          <span>💝</span>
        </div>
      </footer>

      {/* 图片弹窗 */}
      {activeImage && (
        <div className="modal" onClick={() => setActiveImage(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            {activeImage.image && <img src={activeImage.image} alt={activeImage.title} className="modal-image" />}
            <div className="modal-emoji">{activeImage.emoji}</div>
            <h3>{activeImage.title}</h3>
            <button
              className="modal-close"
              onClick={() => setActiveImage(null)}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* 信件弹窗 */}
      {activeLetter && (
        <div className="modal" onClick={() => setActiveLetter(null)}>
          <div className="modal-content letter-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-emoji">💌</div>
            <h3>To: {activeLetter.to}</h3>
            <div className="letter-full-content">
              {activeLetter.content.split('\n').map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
            <button
              className="modal-close"
              onClick={() => setActiveLetter(null)}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
