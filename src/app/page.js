'use client';

import { useState, useEffect } from 'react';

// 添加暗黑主题样式
const DarkThemeStyles = () => (
  <style>{`
    /* 暗黑主题样式 */
    .dark-theme {
      --primary-color: #dc2626;
      --background-color: #000000;
      --text-color: #cccccc;
      --card-background: #1f2937;
      --border-color: #374151;
      --hover-background: #374151;
    }
    
    .dark-theme body {
      background-color: var(--background-color);
      color: var(--text-color);
    }
    
    .dark-theme .bg-white,
    .dark-theme .bg-gray-50 {
      background-color: var(--card-background);
    }
    
    .dark-theme .text-black {
      color: var(--text-color);
    }
    
    .dark-theme .border-gray-200,
    .dark-theme .border-gray-300 {
      border-color: var(--border-color);
    }
    
    .dark-theme .bg-primary {
      background-color: var(--primary-color);
    }
    
    .dark-theme .text-primary {
      color: var(--primary-color);
    }
    
    .dark-theme .hover\:bg-gray-100:hover,
    .dark-theme .hover\:bg-gray-50:hover {
      background-color: var(--hover-background);
    }
    
    .dark-theme .focus\:ring-primary {
      --tw-ring-color: var(--primary-color);
    }
    
    .dark-theme .focus\:border-primary {
      border-color: var(--primary-color);
    }
    
    .dark-theme .text-gray-600 {
      color: #9ca3af;
    }
    
    .dark-theme .text-gray-700 {
      color: #d1d5db;
    }
    
    .dark-theme .floating-btn {
      box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
    }
    
    .dark-theme .floating-btn:hover {
      box-shadow: 0 6px 16px rgba(220, 38, 38, 0.4);
    }
    
    .dark-theme .input-field {
      background-color: var(--card-background);
      color: var(--text-color);
      border-color: var(--border-color);
    }
  `}</style>
);
import { useRouter } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';
import { postApi } from '../utils/api';

// 格式化时间的工具函数
const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) return `${diffInSeconds}秒前`;
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}分钟前`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}小时前`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}天前`;
  
  return date.toLocaleDateString();
};

export default function Home() {
  // 渲染暗黑主题样式
  DarkThemeStyles();
  const router = useRouter();
  const { user, loading: authLoading, error: authError, signIn, signUp, signOut, hasPermission } = useAuth();
  
  // 页面状态
  const [currentPage, setCurrentPage] = useState('login'); // 'login', 'register', 'forum'
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [showDevMessage, setShowDevMessage] = useState(false);
  const [flowerFoxFavorability, setFlowerFoxFavorability] = useState(0);
  const [pineappleCatFavorability, setPineappleCatFavorability] = useState(0);
  const [interactionMessage, setInteractionMessage] = useState('');
  const [showFeedModal, setShowFeedModal] = useState(false);
  const [catBrushCount, setCatBrushCount] = useState(0);
  const [brushResetTime, setBrushResetTime] = useState(Date.now());
  const [hasFedHoneyCake, setHasFedHoneyCake] = useState(false);
  const [hasObservedAfterHoneyCake, setHasObservedAfterHoneyCake] = useState(false);
  const [mysteryClickCount, setMysteryClickCount] = useState(0);
  const [showMysteryOptions, setShowMysteryOptions] = useState(false);
  const [showGroomingOptions, setShowGroomingOptions] = useState(false);
  const [showOutfitOptions, setShowOutfitOptions] = useState(false);
  const [showPomodoroModal, setShowPomodoroModal] = useState(false);
  const [pomodoroTime, setPomodoroTime] = useState(25 * 60);
  const [pomodoroActive, setPomodoroActive] = useState(false);
  const [pomodoroInterval, setPomodoroInterval] = useState(null);
  
  // 切换暗黑主题
  const toggleDarkTheme = () => {
    setIsDarkTheme(!isDarkTheme);
    if (!isDarkTheme) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  };
  
  // 应用主题状态
  useEffect(() => {
    if (isDarkTheme) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, [isDarkTheme]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('latest');
  const [showCreatePostModal, setShowCreatePostModal] = useState(false);
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest', 'mostLiked'
  
  // 表单状态
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ email: '', username: '', password: '', confirmPassword: '' });
  const [postForm, setPostForm] = useState({
    title: '',
    content: '',
    tags: [],
    section: '',
    is_points_locked: false,
    points_required: 0
  });
  const [currentTagInput, setCurrentTagInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // 分类列表
  const categories = [
    { id: 'latest', name: '最新' },
    { id: 'following', name: '关注' },
    { id: '文', name: '文' },
    { id: '图', name: '图' },
    { id: '交流', name: '交流' },
    { id: '其他', name: '其他' }
  ];
  
  // 加载帖子数据
  const loadPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await postApi.list({
        category: activeCategory !== 'latest' && activeCategory !== 'following' ? activeCategory : undefined,
        search: searchQuery
      });
      
      // 处理排序
      let sortedPosts = response || [];
      if (sortOrder === 'mostLiked') {
        sortedPosts.sort((a, b) => (b.like_count || b.likes?.length || 0) - (a.like_count || a.likes?.length || 0));
      } else {
        // 默认按最新排序
        sortedPosts.sort((a, b) => new Date(b.created_at || b.timestamp) - new Date(a.created_at || a.timestamp));
      }
      
      setPosts(sortedPosts);
    } catch (err) {
      console.error('Failed to load posts:', err);
      setError('加载帖子失败，请稍后重试');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };
  
  // 处理排序变化
  const handleSortChange = (e) => {
    setSortOrder(e.target.value);
    loadPosts();
  };
  
  // 检查猫梳毛次数是否需要重置（24小时）
  useEffect(() => {
    const now = Date.now();
    const timeDiff = now - brushResetTime;
    if (timeDiff >= 24 * 60 * 60 * 1000) {
      setCatBrushCount(0);
      setBrushResetTime(now);
    }
  }, [brushResetTime]);
  
  // 番茄钟倒计时
  useEffect(() => {
    if (pomodoroActive && pomodoroTime > 0) {
      const interval = setInterval(() => {
        setPomodoroTime(prev => prev - 1);
      }, 1000);
      setPomodoroInterval(interval);
      
      return () => clearInterval(interval);
    } else if (pomodoroTime <= 0 && pomodoroActive) {
      stopPomodoro();
    }
  }, [pomodoroActive, pomodoroTime]);
  
  // 动物交互处理
  const handlePetInteraction = (action) => {
    switch (action) {
      case 'play':
        const playMessages = [
          '你不能指望一只头顶大菠萝的苏丹猫纡尊降贵。奈布狐愿意陪你玩……等等，怎么这也要苏丹猫同意？',
          '苏丹猫心情很不错，愿意让你陪它玩寻回游戏。当然，是你和奈布狐捡球。',
          '现在最好别过去，苏丹猫和奈布狐似乎都没空。',
          '苏丹猫在睡觉，它占用了奈布狐的尾巴。最好不要叫醒它。话说回来，今天进奉餐碟了吗？'
        ];
        const randomPlayIndex = Math.floor(Math.random() * playMessages.length);
        setInteractionMessage(playMessages[randomPlayIndex]);
        break;
        
      case 'observe':
        // 检查是否刚喂过蜂蜜蛋饼且第一次观察
        if (hasFedHoneyCake && !hasObservedAfterHoneyCake) {
          setInteractionMessage('你发现点心被它们分食了。');
          setHasObservedAfterHoneyCake(true);
        } else {
          const observeMessages = [
            '苏丹猫和奈布狐在一起玩。',
            '苏丹猫和奈布狐在一起……玩？',
            '苏丹猫枕着奈布狐的尾巴睡着了，只有这时候你才能远远地看到猫翻肚皮。',
            '奈布狐想和苏丹猫一起玩！奈布狐被拒绝了。'
          ];
          const randomObserveIndex = Math.floor(Math.random() * observeMessages.length);
          setInteractionMessage(observeMessages[randomObserveIndex]);
        }
        break;
        
      case 'mystery':
        setMysteryClickCount(prev => {
          const newCount = prev + 1;
          
          if (newCount === 1) {
            setInteractionMessage('苏丹猫咬了你一口，你最好不要再试图……');
          } else if (newCount >= 2 && newCount <= 6) {
            setInteractionMessage('苏丹猫咬了你一口');
          } else if (newCount === 7) {
            setInteractionMessage('苏丹猫从尾巴毛里叼出一张苏丹的猜忌，请想办法在七天内消除猜忌');
            setShowMysteryOptions(true);
          }
          
          return newCount;
        });
        break;
    }
  };
  
  // 处理喂食选择
  const handleFeedSelection = (food) => {
    let message = '';
    let foxDelta = 0;
    let catDelta = 0;
    
    switch (food) {
      case 'pomegranate':
        message = '适当投喂对它们无害。苏丹猫似乎很喜欢，所以奈布狐也很喜欢。';
        foxDelta = 2;
        catDelta = 2;
        break;
      case 'can':
        message = '猫不屑地打了个哈欠。你想不明白，怎么会有猫不吃罐头。体贴的奈布狐很给面子地舔了一口，悄悄走到猫身边去了。';
        break;
      case 'honeyCake':
        message = '猫拒绝了你的投喂。奈布狐叼走了点心。';
        foxDelta = 1;
        catDelta = 1;
        setHasFedHoneyCake(true);
        setHasObservedAfterHoneyCake(false);
        break;
      case 'crocodileRice':
        message = '非常丰盛…且诱人的佳肴。苏丹猫好奇地打量着，最终品尝了这道菜。它似乎很喜欢。即使是对一只半挂猫来讲，这些也太多了。奈布狐吃掉了剩下的鳄鱼饭，苏丹猫咬了奈布狐一口，不过很轻，请不要担心。';
        foxDelta = 3;
        catDelta = 3;
        break;
    }
    
    setInteractionMessage(message);
    setFlowerFoxFavorability(prev => Math.max(0, prev + foxDelta));
    setPineappleCatFavorability(prev => Math.max(0, prev + catDelta));
    setShowFeedModal(false);
  };
  
  // 处理梳毛选择
  const handleGroomingSelection = (target) => {
    setShowGroomingOptions(false);
    
    if (target === 'cat') {
      setCatBrushCount(prev => {
        let message = '';
        let delta = 0;
        
        if (prev === 0) {
          message = '要轻一些。\n猫矜持地蹲在金王座猫窝上，允许你为它梳理背毛。（苏丹猫好感＋2）';
          delta = 2;
        } else if (prev >= 1 && prev <= 4) {
          message = '还想再梳？\n你的手法让猫很满意，它允许了。（苏丹猫好感＋1）';
          delta = 1;
        } else if (prev === 5) {
          message = '差不多得了。\n猫不耐烦地拍了你一下，尾巴甩来甩去。';
        } else {
          message = '你敢违逆酥丹？\n猫挠了你一下，最好不要再尝试——不管是抚摸它还是梳毛。（苏丹猫好感－10）';
          delta = -10;
        }
        
        setInteractionMessage(message);
        setPineappleCatFavorability(prev => Math.max(0, prev + delta));
        return prev + 1;
      });
    } else if (target === 'fox') {
      const storedBrushCount = parseInt(localStorage.getItem('foxBrushCount') || '0');
      
      if (storedBrushCount === 0) {
        setInteractionMessage('奈布狐要自己准备物品。\n好吧，奈布狐叼来了精油、沐浴液、梳子套装……光是看着你就觉得有些累了。\n奈布狐对你的服务很满意，鼻头轻轻地贴了贴你的手背。猫也很满意。它已经枕在奈布狐蓬松的大尾巴上了。\n（奈布狐好感度＋10，苏丹猫好感＋1）');
        setFlowerFoxFavorability(prev => prev + 10);
        setPineappleCatFavorability(prev => prev + 1);
        localStorage.setItem('foxBrushCount', '1');
      } else {
        setInteractionMessage('……你还想再来一次？\n算了吧，为了它的健康着想（也为了你着想，你实在没有力气再来一次这样繁琐的流程了。）');
      }
    }
  };
  
  // 处理换装选择
  const handleOutfitSelection = (outfit) => {
    if (outfit === 'ghost') {
      setInteractionMessage('苏丹猫觉得不够吓人，不过它还是打算恶作剧。奈布狐喜欢各种各样的新服装，这件它也喜欢。');
    }
    setShowOutfitOptions(false);
  };
  
  // 处理神秘选项
  const handleMysteryOption = (option) => {
    const messages = {
      update: '你选择了更新，希望这能消除猜忌...',
      feed: '你决定连续喂食五天，这是个不错的计划...',
      ellipsis: '你选择了沉默，看看会发生什么...'
    };
    setInteractionMessage(messages[option]);
    setShowMysteryOptions(false);
  };
  
  // 番茄钟控制
  const startPomodoro = () => {
    setPomodoroActive(true);
  };
  
  const stopPomodoro = () => {
    setPomodoroActive(false);
    setPomodoroTime(25 * 60);
    if (pomodoroInterval) {
      clearInterval(pomodoroInterval);
    }
    setShowPomodoroModal(false);
  };
  
  // 监听认证状态变化和分类变化
  useEffect(() => {
    if (user) {
      setCurrentPage('forum');
      loadPosts();
    }
  }, [user]);
  
  useEffect(() => {
    if (currentPage === 'forum' && user) {
      loadPosts();
    }
  }, [activeCategory, searchQuery, currentPage, user]);
  
  // 处理登录
  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      // 添加表单验证
      if (!loginForm.email || !loginForm.password) {
        setError('请输入邮箱和密码');
        return;
      }
      
      const result = await signIn(loginForm.email, loginForm.password);
      
      // 正确处理真实认证响应
      if (result?.success) {
        setLoginForm({ email: '', password: '' });
        setCurrentPage('forum'); // 登录成功后切换到论坛页面
      } else {
        throw new Error(result?.error || '登录失败，请检查邮箱和密码');
      }
    } catch (err) {
      console.error('登录失败:', err);
      setError('登录失败: ' + (err?.message || '请检查您的用户名和密码是否正确'));
    }
  };

  // 处理注册
  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      // 添加完整的表单验证
      if (!registerForm.email || !registerForm.password || !registerForm.username) {
        setError('请填写所有必填字段');
        return;
      }
      
      if (!registerForm.confirmPassword) {
        setError('请确认密码');
        return;
      }
      
      if (registerForm.password !== registerForm.confirmPassword) {
        setError('两次输入的密码不一致');
        return;
      }
      
      if (registerForm.password.length < 6) {
        setError('密码长度至少为6位');
        return;
      }
      
      // 邮箱格式验证
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(registerForm.email)) {
        setError('请输入有效的邮箱地址');
        return;
      }
      
      // 调用注册函数并检查结果
      const result = await signUp(registerForm.email, registerForm.password, registerForm.username);
      
      if (result?.success) {
        setRegisterForm({ email: '', username: '', password: '', confirmPassword: '' });
        setCurrentPage('login');
        alert('注册成功，系统已发送验证邮件，请先验证邮箱再登录');
      } else {
        throw new Error(result?.error || '注册失败，请稍后再试');
      }
    } catch (err) {
      console.error('注册失败:', err);
      setError('注册失败: ' + (err?.message || '请稍后再试'));
    }
  };
  
  // 处理添加标签
  const handleTagInput = (e) => {
    if (e.key === 'Enter' && currentTagInput.trim()) {
      e.preventDefault();
      if (postForm.tags.length < 20 && !postForm.tags.includes(currentTagInput.trim())) {
        setPostForm(prev => ({
          ...prev,
          tags: [...prev.tags, currentTagInput.trim()]
        }));
        setCurrentTagInput('');
      }
    }
  };
  
  // 移除标签
  const removeTag = (tagToRemove) => {
    setPostForm(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };
  
  // 图片上传相关状态
  const [images, setImages] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  // 处理图片选择
  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length + images.length > 10) {
      alert('最多只能上传10张图片');
      return;
    }
    
    const newImages = [...images];
    const newPreviewUrls = [...previewUrls];
    
    selectedFiles.forEach(file => {
      // 检查文件大小
      if (file.size > 15 * 1024 * 1024) {
        alert('图片大小不能超过15MB');
        return;
      }
      
      newImages.push(file);
      // 创建预览URL
      const previewUrl = URL.createObjectURL(file);
      newPreviewUrls.push(previewUrl);
    });
    
    setImages(newImages);
    setPreviewUrls(newPreviewUrls);
  };

  // 删除预览图片
  const removeImage = (index) => {
    const newImages = [...images];
    const newPreviewUrls = [...previewUrls];
    newImages.splice(index, 1);
    URL.revokeObjectURL(newPreviewUrls[index]);
    newPreviewUrls.splice(index, 1);
    setImages(newImages);
    setPreviewUrls(newPreviewUrls);
  };

  // 提交帖子
  const handleSubmitPost = async () => {
    if (!postForm.title.trim() || !postForm.content.trim() || !postForm.section) {
      setError('请填写标题、内容和选择分区');
      return;
    }
    
    try {
      setLoading(true);
      await postApi.create({
        title: postForm.title,
        content: postForm.content,
        tags: postForm.tags,
        section: postForm.section,
        is_points_locked: postForm.is_points_locked,
        points_required: postForm.is_points_locked ? Math.max(1, parseInt(postForm.points_required) || 1) : 0
      });
      
      // 重置表单
      setPostForm({
        title: '',
        content: '',
        tags: [],
        section: '',
        is_points_locked: false,
        points_required: 0
      });
      setCurrentTagInput('');
      setShowCreatePostModal(false);
      
      // 重新加载帖子
      await loadPosts();
    } catch (err) {
      console.error('Failed to create post:', err);
      setError('发布帖子失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };
  
  // 处理搜索
  const handleSearch = (e) => {
    e.preventDefault();
    // 搜索逻辑已在useEffect中通过监听searchQuery实现
  };
  
  // 登录页面渲染
  const renderLoginPage = () => {
    if (currentPage !== 'login') return null;
    
    return (
      <div id="login-page" className="w-full min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-blue-50 to-white">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <h1 className="text-[clamp(2rem,5vw,3rem)] font-bold mb-2 text-black">Nabhani&Sultan</h1>
            <p className="text-gray-600">产品啊我们为你们带来了不会被举报的论坛</p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-center">登录</h2>
            {error && <p className="text-red-500 mb-4">{error}</p>}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium mb-1">邮箱</label>
                <input
                  type="email"
                  id="login-email"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition input-field"
                  placeholder="请输入邮箱"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label htmlFor="login-password" className="block text-sm font-medium mb-1">密码</label>
                <input
                  type="password"
                  id="login-password"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition input-field"
                  placeholder="请输入密码"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  required
                />
              </div>
              <button 
                type="submit" 
                id="login-btn"
                className="w-full bg-primary text-white py-2 px-4 rounded-lg hover:bg-primary/90 transition font-medium"
                disabled={loading}
              >
                登录
              </button>
              <p className="text-center text-sm">
                还没有账号？<span id="go-register" onClick={() => setCurrentPage('register')} className="text-primary cursor-pointer hover:underline">注册</span>
              </p>
            </form>
          </div>
        </div>
      </div>
    );
  };
  
  // 注册页面渲染
  const renderRegisterPage = () => {
    if (currentPage !== 'register') return null;
    
    return (
      <div id="register-page" className="w-full min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-blue-50 to-white">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <h1 className="text-[clamp(2rem,5vw,3rem)] font-bold mb-2 text-black">Nabhani&Sultan</h1>
            <p className="text-gray-600">产品啊我们为你们带来了不会被举报的论坛</p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-center">注册</h2>
            <p className="text-red-500 font-bold text-sm mb-4">该平台保密性和安全性约为零，请勿设置与任何其他平台账户密码相关的用户名或密码，造成的风险与后果自负</p>
            {error && <p className="text-red-500 mb-4">{error}</p>}
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label htmlFor="register-email" className="block text-sm font-medium mb-1">邮箱</label>
                <input
                  type="email"
                  id="register-email"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition input-field"
                  placeholder="请输入邮箱"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label htmlFor="register-username" className="block text-sm font-medium mb-1">用户名（仅英文和数字）</label>
                <input
                  type="text"
                  id="register-username"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition input-field"
                  placeholder="请设置用户名"
                  value={registerForm.username}
                  onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
                  required
                />
              </div>
              <div>
                <label htmlFor="register-password" className="block text-sm font-medium mb-1">密码</label>
                <input
                  type="password"
                  id="register-password"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition input-field"
                  placeholder="请设置密码（至少6位）"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                  required
                />
              </div>
              <div>
                <label htmlFor="register-confirm-password" className="block text-sm font-medium mb-1">确认密码</label>
                <input
                  type="password"
                  id="register-confirm-password"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition input-field"
                  placeholder="请再次输入密码"
                  value={registerForm.confirmPassword}
                  onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                  required
                />
              </div>
              <button 
                type="submit" 
                id="register-btn"
                className="w-full bg-primary text-white py-2 px-4 rounded-lg hover:bg-primary/90 transition font-medium"
                disabled={loading}
              >
                注册
              </button>
              <p className="text-center text-sm">
                已有账号？<span id="go-login" onClick={() => setCurrentPage('login')} className="text-primary cursor-pointer hover:underline">登录</span>
              </p>
            </form>
          </div>
        </div>
      </div>
    );
  };
  
  // 渲染论坛主页
  const renderForumPage = () => {
    if (currentPage !== 'forum' || authLoading || !user) return null;
    
    return (
      <div className="min-h-screen bg-gray-50">
        {/* 顶部导航栏 */}
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center">
                <h1 className="text-xl font-semibold text-gray-900">花苏论坛</h1>
              </div>
              
              <div className="flex-1 max-w-md mx-8">
                <form onSubmit={handleSearch} className="relative">
                  <input
                    type="text"
                    placeholder="搜索帖子..."
                    className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-primary focus:border-primary"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button type="submit" className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                    <i className="fa fa-search"></i>
                  </button>
                </form>
              </div>
              
              <div className="flex items-center space-x-4">
              <button 
                onClick={toggleDarkTheme} 
                className="p-2 hover:bg-gray-100 rounded-full transition dark-theme:hover:bg-gray-700"
                title={isDarkTheme ? '切换到浅色主题' : '切换到深色主题'}
              >
                <i className={`fa ${isDarkTheme ? 'fa-sun-o' : 'fa-moon-o'}`}></i>
              </button>
                <div className="flex items-center">
                  <img 
                    src={`https://picsum.photos/seed/${user.id}/40`} 
                    alt={user.username} 
                    className="w-8 h-8 rounded-full mr-2"
                  />
                  <span className="text-sm font-medium text-gray-700">{user.username}</span>
                </div>
                <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100" onClick={() => signOut()}>
                  登出
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* 分类筛选 */}
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((category) => (
              <button
                key={category.id}
                className={`px-4 py-2 rounded-full ${activeCategory === category.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                onClick={() => {
                  setActiveCategory(category.id);
                  if (category.id === 'dev') {
                    setShowDevMessage(true);
                  } else {
                    setShowDevMessage(false);
                  }
                }}
              >
                {category.name}
              </button>
            ))}
          </div>
          
          {activeCategory === 'latest' && !showDevMessage && (
            <div id="sort-filter" className="flex justify-end mb-6">
              <select 
                id="sort-select" 
                value={sortOrder}
                onChange={handleSortChange}
                className="border border-gray-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              >
                <option value="newest">最新发布</option>
                <option value="mostLiked">点赞最多</option>
              </select>
            </div>
          )}
          
          {/* 动物交互界面 */}
          {showDevMessage && (
            <div id="dev-message" className="bg-gray-100 rounded-lg p-8 mb-6">
              <h2 className="text-xl font-bold text-center mb-6 text-primary">神秘的花狐狸和菠萝猫霸占了这里！（测试中，功能不完全）</h2>
              
              {/* 图案显示 */}
              <div className="text-center text-4xl mb-8">
                <p className="mb-2">ᯠ _ ̫ _ ᯄ ੭</p>
                <p>ฅ^◝ﻌ◜^ฅ</p>
              </div>
              
              {/* 好感度显示 */}
              <div className="bg-white rounded-lg p-4 mb-8 text-center">
                <div className="flex justify-center gap-8 mb-4">
                  <div>
                    <span className="text-lg font-bold">🦊 花狐狸好感度：</span>
                    <span id="flower-fox-favorability" className="text-primary font-bold">{flowerFoxFavorability}</span>
                  </div>
                  <div>
                    <span className="text-lg font-bold">🐱 菠萝猫好感度：</span>
                    <span id="pineapple-cat-favorability" className="text-primary font-bold">{pineappleCatFavorability}</span>
                  </div>
                </div>
                <div id="interaction-message" className="text-gray-600 min-h-[24px]">{interactionMessage}</div>
              </div>
              
              {/* 交互按钮 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <button id="feed-btn" className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary/90 transition" onClick={() => setShowFeedModal(true)}>喂食</button>
                  <button id="play-btn" className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary/90 transition" onClick={() => handlePetInteraction('play')}>玩耍</button>
                  <button id="groom-btn" className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary/90 transition" onClick={() => setShowGroomingOptions(true)}>梳毛</button>
                  <button id="pomodoro-btn" className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary/90 transition" onClick={() => setShowPomodoroModal(true)}>番茄钟</button>
                </div>
                <div className="space-y-4">
                  <button id="observe-btn" className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary/90 transition" onClick={() => handlePetInteraction('observe')}>观察</button>
                  <button id="mystery-btn" className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary/90 transition" onClick={() => handlePetInteraction('mystery')}>？？？</button>
                  <button id="change-outfit-btn" className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary/90 transition" onClick={() => setShowOutfitOptions(true)}>换装</button>
                  <button id="coming-soon-btn" className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary/90 transition opacity-70 cursor-not-allowed">敬请期待</button>
                </div>
              </div>
            </div>
          )}
          
          {/* 喂食选项弹窗 */}
          {showFeedModal && (
            <div id="feed-options-modal" className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl w-full max-w-md p-6">
                <h3 className="text-xl font-semibold mb-4 text-center">选择食物</h3>
                <div className="space-y-3">
                  <button id="feed-pomegranate-btn" className="w-full flex justify-between items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition" onClick={() => handleFeedSelection('pomegranate')}>
                    <span>石榴（去籽榨汁版） (3积分)</span>
                    <span className="text-sm text-gray-500">好感+2</span>
                  </button>
                  <button id="feed-can-btn" className="w-full flex justify-between items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition" onClick={() => handleFeedSelection('can')}>
                    <span>猫罐头 (5积分)</span>
                    <span className="text-sm text-gray-500">猫不喜欢</span>
                  </button>
                  <button id="feed-honey-cake-btn" className="w-full flex justify-between items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition" onClick={() => handleFeedSelection('honeyCake')}>
                    <span>蜂蜜蛋饼 (10积分)</span>
                    <span className="text-sm text-gray-500">好感+1</span>
                  </button>
                  <button id="feed-crocodile-rice-btn" className="w-full flex justify-between items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition" onClick={() => handleFeedSelection('crocodileRice')}>
                    <span>手抓鳄鱼饭 (600积分)</span>
                    <span className="text-sm text-gray-500">好感+3</span>
                  </button>
                </div>
                <button id="close-feed-modal-btn" className="w-full mt-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition" onClick={() => setShowFeedModal(false)}>取消</button>
              </div>
            </div>
          )}
          
          {/* 梳毛选项弹窗 */}
          {showGroomingOptions && (
            <div id="grooming-options-modal" className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl w-full max-w-md p-6">
                <h3 className="text-xl font-semibold mb-4 text-center">选择梳理对象</h3>
                <div className="space-y-3">
                  <button id="groom-cat-btn" className="w-full py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition" onClick={() => handleGroomingSelection('cat')}>
                    给苏丹猫梳毛
                  </button>
                  <button id="groom-fox-btn" className="w-full py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition" onClick={() => handleGroomingSelection('fox')}>
                    给奈布狐梳毛
                  </button>
                </div>
                <button id="close-grooming-modal-btn" className="w-full mt-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition" onClick={() => setShowGroomingOptions(false)}>取消</button>
              </div>
            </div>
          )}
          
          {/* 换装选项弹窗 */}
          {showOutfitOptions && (
            <div id="outfit-options-modal" className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl w-full max-w-md p-6">
                <h3 className="text-xl font-semibold mb-4 text-center">选择服装</h3>
                <div className="space-y-3">
                  <button id="outfit-ghost-btn" className="w-full py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition" onClick={() => handleOutfitSelection('ghost')}>
                    幽灵披布和鬼火南瓜头
                  </button>
                  <button id="outfit-none-btn" className="w-full py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition" disabled>
                    暂时没有更多了
                  </button>
                </div>
                <button id="close-outfit-modal-btn" className="w-full mt-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition" onClick={() => setShowOutfitOptions(false)}>关闭</button>
              </div>
            </div>
          )}
          
          {/* ？？？选项弹窗 */}
          {showMysteryOptions && (
            <div id="mystery-options-modal" className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl w-full max-w-md p-6">
                <h3 className="text-xl font-semibold mb-4 text-center">苏丹的猜忌</h3>
                <p className="mb-4">请想办法在七天内消除猜忌，你选择……</p>
                <div className="space-y-3">
                  <button id="mystery-update-btn" className="w-full py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition" onClick={() => handleMysteryOption('update')}>
                    更新
                  </button>
                  <button id="mystery-feed-btn" className="w-full py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition" onClick={() => handleMysteryOption('feed')}>
                    连续喂食「苏丹猫最喜欢的食物」五天
                  </button>
                  <button id="mystery-ellipsis-btn" className="w-full py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition" onClick={() => handleMysteryOption('ellipsis')}>
                    ……
                  </button>
                </div>
                <button id="close-mystery-modal-btn" className="w-full mt-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition" onClick={() => setShowMysteryOptions(false)}>关闭</button>
              </div>
            </div>
          )}
          
          {/* 番茄钟弹窗 */}
          {showPomodoroModal && (
            <div id="pomodoro-modal" className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl w-full max-w-md p-6">
                <h3 className="text-xl font-semibold mb-4 text-center">番茄钟</h3>
                <div className="text-center mb-6">
                  <div className="text-4xl font-bold">
                    {Math.floor(pomodoroTime / 60).toString().padStart(2, '0')}:{Math.floor(pomodoroTime % 60).toString().padStart(2, '0')}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    id="start-pomodoro-btn" 
                    className="py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition"
                    onClick={() => startPomodoro()}
                    disabled={pomodoroActive}
                  >
                    开始
                  </button>
                  <button 
                    id="stop-pomodoro-btn" 
                    className="py-3 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                    onClick={() => stopPomodoro()}
                  >
                    结束
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 帖子列表 */}
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
              <p className="mt-2 text-gray-600">加载中...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">
              <p>加载失败: {error}</p>
              <button 
                className="mt-2 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90"
                onClick={() => loadPosts()}
              >
                重试
              </button>
            </div>
          ) : posts.length > 0 ? (
            <div className="space-y-4">
              {posts.map((post) => (
                <article 
                  key={post.id} 
                  className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 mb-1">
                        {post.title}
                        {post.is_points_locked && (
                          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                            积分解锁 {post.points_required} 积分
                          </span>
                        )}
                      </h2>
                      <div className="flex items-center text-sm text-gray-500 mb-2">
                        <span>{post.author_name || '匿名用户'}</span>
                        <span className="mx-2">•</span>
                        <span>{formatTime(post.created_at || post.timestamp)}</span>
                        <span className="mx-2">•</span>
                        <span>{post.category || post.section}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500 flex items-center">
                        <i className="fa fa-heart-o mr-1"></i> {post.like_count || post.likes?.length || 0}
                      </span>
                      <span className="text-sm text-gray-500 flex items-center">
                        <i className="fa fa-comment-o mr-1"></i> {post.comment_count || post.comments?.length || 0}
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-700 mb-4 line-clamp-2">
                    {post.content}
                  </p>
                  <div className="flex justify-between items-center">
                    <div className="flex flex-wrap gap-1">
                      {post.tags && post.tags.map((tag, index) => (
                        <span key={index} className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <button className="text-primary hover:text-primary/80 text-sm">
                      查看详情
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-100">
              <p className="text-gray-500">暂无帖子</p>
            </div>
          )}
        </main>

        {/* 右下角发布按钮 */}
        <button 
          id="create-post-btn" 
          className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-lg flex items-center justify-center hover:bg-primary/90 transition"
          onClick={() => setShowCreatePostModal(true)}
        >
          <i className="fa fa-plus text-xl"></i>
        </button>

        <footer className="bg-white border-t border-gray-200 py-8 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-gray-500">花苏论坛 © {new Date().getFullYear()}</p>
          </div>
        </footer>
      </div>
    );
  };
  
  // 渲染发布帖子弹窗
  const renderCreatePostModal = () => (
    <div 
      id="create-post-modal" 
      className={`fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 ${showCreatePostModal ? '' : 'hidden'}`}
    >
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold">发布新帖</h3>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label htmlFor="post-title" className="block text-sm font-medium mb-1">标题</label>
            <input 
              type="text" 
              id="post-title" 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition" 
              placeholder="请输入帖子标题"
              value={postForm.title}
              onChange={(e) => setPostForm({...postForm, title: e.target.value})}
            />
          </div>
          <div>
            <label htmlFor="post-content" className="block text-sm font-medium mb-1">内容</label>
            <textarea 
              id="post-content" 
              rows="6" 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition" 
              placeholder="请输入帖子内容"
              value={postForm.content}
              onChange={(e) => setPostForm({...postForm, content: e.target.value})}
            ></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">图片（电脑端按住Ctrl键多选，手机端自动支持多选，最多10张，每张不超过15MB）</label>
            <input 
              type="file" 
              id="post-images" 
              multiple 
              accept="image/*" 
              className="hidden" 
              onChange={handleImageChange}
            />
            <label htmlFor="post-images" className="w-full py-3 bg-primary text-white text-center rounded-lg cursor-pointer hover:bg-primary/90 transition">
              <i className="fa fa-plus mr-2"></i>选择图片（支持多张）
            </label>
            <div id="preview-images" className="mt-2 flex flex-wrap gap-2">
              {previewUrls.map((url, index) => (
                <div key={index} className="relative w-24 h-24">
                  <img src={url} alt="Preview" className="w-full h-full object-cover rounded-md" />
                  <button
                    type="button"
                    className="absolute top-1 right-1 bg-black/50 text-white rounded-full w-6 h-6 flex items-center justify-center"
                    onClick={() => removeImage(index)}
                  >
                    <i className="fa fa-times"></i>
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="post-tags" className="block text-sm font-medium mb-1">标签（最多20个，回车键分割）</label>
            <input 
              type="text" 
              id="post-tags" 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition" 
              placeholder="输入标签后按回车添加"
              value={currentTagInput}
              onChange={(e) => setCurrentTagInput(e.target.value)}
              onKeyDown={handleTagInput}
            />
            <div id="tags-container" className="flex flex-wrap gap-2 mt-2">
              {postForm.tags.map((tag, index) => (
                <span key={index} className="text-xs px-2 py-1 bg-gray-50 border border-gray-200 rounded-full">
                  {tag}
                  <button 
                    className="ml-1 text-gray-400 hover:text-gray-600"
                    onClick={() => removeTag(tag)}
                  >
                    <i className="fa fa-times"></i>
                  </button>
                </span>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">分区（必选）</label>
            <div className="flex flex-wrap gap-2">
              {['文', '图', '交流', '其他'].map(section => (
                <label key={section} className="inline-flex items-center">
                  <input 
                    type="radio" 
                    name="post-section" 
                    value={section} 
                    className="form-radio text-primary focus:ring-primary"
                    checked={postForm.section === section}
                    onChange={() => setPostForm({...postForm, section})}
                  />
                  <span className="ml-1">【{section}】</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="inline-flex items-center">
              <input 
                type="checkbox" 
                className="form-checkbox text-primary focus:ring-primary"
                checked={postForm.is_points_locked}
                onChange={(e) => setPostForm({...postForm, is_points_locked: e.target.checked})}
              />
              <span className="ml-2 text-sm">设为积分解锁内容</span>
            </label>
            {postForm.is_points_locked && (
              <input 
                type="number" 
                className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition" 
                placeholder="所需积分"
                min="1"
                value={postForm.points_required}
                onChange={(e) => setPostForm({...postForm, points_required: e.target.value})}
              />
            )}
          </div>
        </div>
        <div className="p-6 border-t border-gray-200 flex justify-end space-x-4">
          <button 
            id="cancel-post" 
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
            onClick={() => setShowCreatePostModal(false)}
          >
            取消
          </button>
          <button 
            id="submit-post" 
            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition"
            onClick={handleSubmitPost}
          >
            发布
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {renderLoginPage()}
      {renderRegisterPage()}
      {renderForumPage()}
      {renderCreatePostModal()}
      
      <style jsx global>{`
        :root {
          --primary-color: #165DFF;
        }
        
        .text-primary {
          color: var(--primary-color);
        }
        
        .bg-primary {
          background-color: var(--primary-color);
        }
        
        .focus\:ring-primary {
          --tw-ring-color: var(--primary-color);
        }
        
        .focus\:border-primary {
          border-color: var(--primary-color);
        }
      `}</style>
    </div>
  );
}