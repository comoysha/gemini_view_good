// ==UserScript==
// @name         Gemini 问题侧边栏 + 全宽显示
// @namespace    http://tampermonkey.net/
// @version      1.5
// @description  Gemini 版本：全宽显示 + 侧边栏 + 搜索 + 锚点跳转
// @author       夏越
// @match        https://gemini.google.com/*
// @match        https://gemini.google.com/_/bscframe
// @grant        GM_addStyle
// @grant        unsafeWindow
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';
    
    console.log('[Gemini Nav] 脚本开始加载...');
    console.log('[Gemini Nav] 当前URL:', window.location.href);

    // ========== CSS 样式 ==========
    const cssStyles = `
        /* 全宽显示 */
        .center-section {
            max-width: 100% !important;
        }
        .conversation-container {
            max-width: 100% !important;
        }
        user-query {
            max-width: 100% !important;
        }
        .user-query-bubble-with-background {
            max-width: 100% !important;
        }
        .chat-container, 
        .chat-history-scroll-container {
            max-width: 100% !important;
        }
        .max-w-3xl, .max-w-4xl, .max-w-5xl, .max-w-6xl {
            max-width: 100% !important;
        }
        [class*="max-w-"] {
            max-width: 100% !important;
        }

        /* 侧边栏 */
        #__gemini-question-nav {
            position: fixed;
            top: 0;
            right: -380px;
            bottom: 0;
            width: 380px;
            background: #ffffff;
            border-left: 1px solid #e5e7eb;
            padding: 16px;
            box-sizing: border-box;
            overflow-y: auto;
            z-index: 9999;
            color: #1f2937;
            transition: right 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            box-shadow: -4px 0 12px rgba(0, 0, 0, 0.08);
            font-family: 'Google Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        #__gemini-question-nav.visible {
            right: 0;
        }

        /* 悬浮按钮 */
        #__gemini-question-toggle {
            position: fixed;
            bottom: 144px;
            right: 24px;
            width: 56px;
            height: 56px;
            border-radius: 50%;
            background: linear-gradient(135deg, #4285f4 0%, #3367d6 100%);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(66, 133, 244, 0.3), 0 2px 4px rgba(0, 0, 0, 0.1);
            z-index: 10000;
            font-size: 24px;
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        #__gemini-question-toggle:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 16px rgba(66, 133, 244, 0.4), 0 3px 6px rgba(0, 0, 0, 0.15);
        }

        /* 搜索框容器 */
        #__gemini-question-search-container {
            display: flex;
            align-items: center;
            margin-bottom: 16px;
            gap: 8px;
        }
        
        /* 搜索框 */
        #__gemini-question-search {
            flex: 1;
            padding: 10px 14px;
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            color: #1f2937;
            border-radius: 8px;
            font-size: 14px;
            transition: all 0.2s ease;
            outline: none;
        }
        #__gemini-question-search:focus {
            background: #ffffff;
            border-color: #4285f4;
            box-shadow: 0 0 0 3px rgba(66, 133, 244, 0.1);
        }
        #__gemini-question-search::placeholder {
            color: #9ca3af;
        }

        /* 刷新按钮 */
        #__gemini-question-refresh-btn {
            cursor: pointer;
            padding: 8px;
            font-size: 20px;
            user-select: none;
            transition: transform 0.2s ease;
            color: #6b7280;
        }
        #__gemini-question-refresh-btn:hover {
            transform: rotate(90deg);
            color: #4285f4;
        }

        /* 问题列表 */
        #__gemini-question-list {
            display: flex;
            flex-direction: column;
            gap: 4px;
        }
        #__gemini-question-list a {
            display: block !important;
            padding: 12px 14px !important;
            margin: 0 !important;
            white-space: normal !important;
            color: #374151 !important;
            line-height: 1.5 !important;
            text-decoration: none !important;
            border-radius: 8px !important;
            transition: all 0.15s ease !important;
            background: transparent !important;
            font-size: 14px !important;
            border-left: 3px solid transparent !important;
        }
        #__gemini-question-list a:hover {
            background-color: #f3f4f6 !important;
            color: #1f2937 !important;
            border-left-color: #d1d5db !important;
        }
        #__gemini-question-list a.current {
            background-color: #e8f0fe !important;
            color: #4285f4 !important;
            border-left-color: #4285f4 !important;
            font-weight: 500 !important;
        }
        #__gemini-question-list a.current:hover {
            background-color: #d2e3fc !important;
        }

        /* 深色模式 */
        @media (prefers-color-scheme: dark) {
            #__gemini-question-nav {
                background: #1f1f1f;
                border-left: 1px solid #374151;
                color: #e5e7eb;
            }
            #__gemini-question-search {
                background: #2d2d2d;
                border: 1px solid #374151;
                color: #e5e7eb;
            }
            #__gemini-question-search:focus {
                background: #1f1f1f;
                border-color: #4285f4;
            }
            #__gemini-question-search::placeholder {
                color: #6b7280;
            }
            #__gemini-question-refresh-btn {
                color: #9ca3af;
            }
            #__gemini-question-refresh-btn:hover {
                color: #4285f4;
            }
            #__gemini-question-list a {
                color: #d1d5db !important;
            }
            #__gemini-question-list a:hover {
                background-color: #2d2d2d !important;
                color: #f3f4f6 !important;
                border-left-color: #4b5563 !important;
            }
            #__gemini-question-list a.current {
                background-color: #1e3a5f !important;
                color: #8ab4f8 !important;
                border-left-color: #4285f4 !important;
            }
            #__gemini-question-list a.current:hover {
                background-color: #2a4a73 !important;
            }
        }

        /* 滚动条 */
        #__gemini-question-nav::-webkit-scrollbar {
            width: 8px;
        }
        #__gemini-question-nav::-webkit-scrollbar-track {
            background: transparent;
        }
        #__gemini-question-nav::-webkit-scrollbar-thumb {
            background: #d1d5db;
            border-radius: 4px;
        }
        #__gemini-question-nav::-webkit-scrollbar-thumb:hover {
            background: #9ca3af;
        }
        @media (prefers-color-scheme: dark) {
            #__gemini-question-nav::-webkit-scrollbar-thumb {
                background: #4b5563;
            }
            #__gemini-question-nav::-webkit-scrollbar-thumb:hover {
                background: #6b7280;
            }
        }
    `;

    // 注入 CSS
    try {
        GM_addStyle(cssStyles);
        console.log('[Gemini Nav] CSS 样式注入成功');
    } catch (e) {
        console.error('[Gemini Nav] CSS 注入失败:', e);
        const style = document.createElement('style');
        style.textContent = cssStyles;
        document.head.appendChild(style);
        console.log('[Gemini Nav] 使用降级方案注入 CSS');
    }

    // ========== 配置 ==========
    const SELECTORS = {
        SCROLL_CONTAINER: '.chat-history-scroll-container',
        USER_MESSAGE: [
            '.user-query-container',
            'div[class*="user-query"]'
        ]
    };

    let nav, toggleBtn, listContainer, searchInput, refreshButton;
    let sidebarVisible = false;
    let lastMessageCount = 0;

    // ========== 初始化 DOM 元素 ==========
    function createElements() {
        console.log('[Gemini Nav] 开始创建 DOM 元素...');
        
        if (document.querySelector('#__gemini-question-nav')) {
            console.log('[Gemini Nav] 元素已存在,跳过创建');
            return false;
        }

        nav = document.createElement('div');
        nav.id = '__gemini-question-nav';
        
        const searchContainer = document.createElement('div');
        searchContainer.id = '__gemini-question-search-container';
        
        searchInput = document.createElement('input');
        searchInput.id = '__gemini-question-search';
        searchInput.type = 'text';
        searchInput.placeholder = '搜索问题...';
        
        refreshButton = document.createElement('span');
        refreshButton.id = '__gemini-question-refresh-btn';
        refreshButton.title = '刷新列表';
        refreshButton.textContent = '🔄';
        
        searchContainer.appendChild(searchInput);
        searchContainer.appendChild(refreshButton);
        
        listContainer = document.createElement('div');
        listContainer.id = '__gemini-question-list';
        
        nav.appendChild(searchContainer);
        nav.appendChild(listContainer);
        
        document.body.appendChild(nav);
        console.log('[Gemini Nav] 侧边栏已添加');

        toggleBtn = document.createElement('div');
        toggleBtn.id = '__gemini-question-toggle';
        toggleBtn.textContent = '💬';
        toggleBtn.title = '显示/隐藏历史问题';
        document.body.appendChild(toggleBtn);
        console.log('[Gemini Nav] 悬浮按钮已添加');

        toggleBtn.addEventListener('click', toggleSidebar);
        searchInput.addEventListener('input', filterList);
        refreshButton.addEventListener('click', () => {
            lastMessageCount = 0;
            rebuildList();
        });
        
        console.log('[Gemini Nav] 事件绑定完成');
        return true;
    }

    // ========== 切换侧边栏 ==========
    function toggleSidebar() {
        sidebarVisible = !sidebarVisible;
        nav.classList.toggle('visible', sidebarVisible);
        console.log('[Gemini Nav] 侧边栏状态:', sidebarVisible ? '显示' : '隐藏');
    }

    // ========== 获取滚动容器 ==========
    function getScrollContainer() {
        return document.querySelector(SELECTORS.SCROLL_CONTAINER) || document.documentElement;
    }

    // ========== 提取用户消息（去重版）==========
    function extractUserMessages() {
        for (const selector of SELECTORS.USER_MESSAGE) {
            const elements = document.querySelectorAll(selector);
            if (elements.length > 0) {
                // 使用 Map 根据文本内容去重
                const uniqueMessages = new Map();
                
                Array.from(elements).forEach(el => {
                    const textEl = el.querySelector('.query-text, .query-content');
                    const text = (textEl || el).textContent.trim();
                    
                    if (text.length > 0) {
                        // 如果这个文本还没有被记录,就添加
                        if (!uniqueMessages.has(text)) {
                            uniqueMessages.set(text, {
                                element: el,
                                text: text
                            });
                        }
                    }
                });
                
                const result = Array.from(uniqueMessages.values());
                console.log(`[Gemini Nav] 找到 ${elements.length} 个元素, 去重后 ${result.length} 条消息`);
                return result;
            }
        }
        return [];
    }

    // ========== 重建列表 ==========
    function rebuildList() {
        if (!listContainer) {
            console.error('[Gemini Nav] listContainer 未初始化');
            return;
        }
        
        const messages = extractUserMessages();
        
        if (messages.length === lastMessageCount && messages.length > 0) {
            console.log(`[Gemini Nav] 消息数量未变(${messages.length}),跳过重建`);
            return;
        }
        
        lastMessageCount = messages.length;
        console.log(`[Gemini Nav] 重建列表,共 ${messages.length} 条消息`);
        
        while (listContainer.firstChild) {
            listContainer.removeChild(listContainer.firstChild);
        }

        messages.forEach((msg, idx) => {
            const id = `gemini-anchor-msg-${idx + 1}`;
            msg.element.id = id;

            const fullText = msg.text.replace(/\s+/g, ' ');
            const preview = fullText.length > 60 ? fullText.slice(0, 60) + '…' : fullText;

            const a = document.createElement('a');
            a.href = `#${id}`;
            a.textContent = `${idx + 1}. ${preview}`;
            a.setAttribute('data-search-text', fullText.toLowerCase());

            a.addEventListener('click', function(e) {
                e.preventDefault();

                listContainer.querySelectorAll('a').forEach(link => {
                    link.classList.remove('current');
                });
                this.classList.add('current');

                const target = document.querySelector(this.getAttribute('href'));
                if (!target) return;

                try {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                        inline: 'nearest'
                    });
                } catch (err) {
                    const container = getScrollContainer();
                    const rect = target.getBoundingClientRect();
                    const containerRect = container.getBoundingClientRect();
                    const targetPosition = container.scrollTop + rect.top - containerRect.top - 80;

                    container.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }

                setTimeout(() => {
                    target.style.transition = 'background-color 0.5s ease';
                    target.style.backgroundColor = 'rgba(66, 133, 244, 0.15)';
                    setTimeout(() => {
                        target.style.backgroundColor = '';
                    }, 1500);
                }, 300);
            });

            listContainer.appendChild(a);
        });

        filterList();
    }

    // ========== 搜索过滤 ==========
    function filterList() {
        if (!listContainer || !searchInput) return;
        
        const query = searchInput.value.trim().toLowerCase();
        const allLinks = listContainer.querySelectorAll('a');

        allLinks.forEach(link => {
            const searchText = link.getAttribute('data-search-text') || '';
            const matches = !query || searchText.includes(query);
            link.style.setProperty('display', matches ? 'block' : 'none', 'important');
        });
    }

    // ========== DOM 监听 ==========
    let observer = null;
    let rebuildTimer = null;

    function startObserving() {
        if (observer) observer.disconnect();

        observer = new MutationObserver((mutations) => {
            const hasUserMessage = mutations.some(mutation => {
                return Array.from(mutation.addedNodes).some(node => {
                    if (node.nodeType === 1) {
                        return node.classList?.contains('user-query-container') ||
                               node.querySelector?.('.user-query-container');
                    }
                    return false;
                });
            });
            
            if (hasUserMessage) {
                clearTimeout(rebuildTimer);
                rebuildTimer = setTimeout(rebuildList, 1500);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        
        console.log('[Gemini Nav] DOM 监听已启动');
    }

    // ========== 初始化 ==========
    function init() {
        console.log('[Gemini Nav] 开始初始化...');
        
        if (!document.body) {
            console.log('[Gemini Nav] body 未就绪,延迟初始化');
            setTimeout(init, 100);
            return;
        }
        
        const created = createElements();
        if (!created) {
            console.log('[Gemini Nav] 元素已存在,重新获取引用');
            nav = document.querySelector('#__gemini-question-nav');
            toggleBtn = document.querySelector('#__gemini-question-toggle');
            listContainer = document.querySelector('#__gemini-question-list');
            searchInput = document.querySelector('#__gemini-question-search');
            refreshButton = document.querySelector('#__gemini-question-refresh-btn');
        }
        
        setTimeout(() => {
            rebuildList();
            startObserving();
            console.log('[Gemini Nav] v1.5 初始化完成!');
        }, 2000);
    }

    // ========== SPA 路由监听 ==========
    (function(history) {
        const pushState = history.pushState;
        const replaceState = history.replaceState;

        history.pushState = function(...args) {
            const result = pushState.apply(this, args);
            window.dispatchEvent(new Event('locationchange'));
            return result;
        };

        history.replaceState = function(...args) {
            const result = replaceState.apply(this, args);
            window.dispatchEvent(new Event('locationchange'));
            return result;
        };
    })(window.history);

    window.addEventListener('popstate', () => {
        window.dispatchEvent(new Event('locationchange'));
    });

    window.addEventListener('locationchange', () => {
        console.log('[Gemini Nav] 路由变化,重置并重新初始化');
        lastMessageCount = 0;
        if (searchInput) searchInput.value = '';
        setTimeout(() => rebuildList(), 500);
    });

    // ========== 启动 ==========
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();