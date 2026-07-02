// Main Javascript (Global utilities)

document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggling
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        // Check local storage or system preference
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            document.documentElement.setAttribute('data-theme', 'dark');
            themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
        }

        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            if (currentTheme === 'dark') {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
                themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
            }
        });
    }

    // Inject AI Chatbot Popup
    const chatbotRoot = document.getElementById('chatbot-root');
    if (chatbotRoot) {
        chatbotRoot.innerHTML = `
            <div class="chatbot-container">
                <div class="chatbot-window glass-panel" id="chatbot-window">
                    <div class="chatbot-header">
                        <strong><i class="fa-solid fa-robot"></i> AI Assistant</strong>
                        <button id="chatbot-close" style="background:none; border:none; color:white; cursor:pointer;"><i class="fa-solid fa-times"></i></button>
                    </div>
                    <div class="chatbot-body" id="chatbot-body">
                        <div style="background: rgba(99,102,241,0.1); padding: 0.75rem 1rem; border-radius: 0.8rem 0.8rem 0.8rem 0.2rem; font-size: 0.9rem; align-self: flex-start; max-width: 85%; box-shadow: var(--shadow-sm); line-height: 1.4;">
                            Hi! I'm your AI Interview Assistant. Need help navigating the platform or getting interview tips?
                        </div>
                    </div>
                    <div class="chatbot-input">
                        <input type="text" placeholder="Ask me anything..." id="chatbot-input-field">
                        <button id="chatbot-send"><i class="fa-solid fa-paper-plane"></i></button>
                    </div>
                </div>
                <button class="chatbot-toggle" id="chatbot-toggle" style="margin-left: auto; margin-top: 1rem; display: flex;">
                    <i class="fa-solid fa-comment-dots"></i>
                </button>
            </div>
        `;

        const cbToggle = document.getElementById('chatbot-toggle');
        const cbWindow = document.getElementById('chatbot-window');
        const cbClose = document.getElementById('chatbot-close');
        const cbSend = document.getElementById('chatbot-send');
        const cbInput = document.getElementById('chatbot-input-field');
        const cbBody = document.getElementById('chatbot-body');

        const toggleChatbot = () => {
            cbWindow.classList.toggle('active');
        };

        cbToggle.addEventListener('click', toggleChatbot);
        cbClose.addEventListener('click', toggleChatbot);

        // ---- AI Intelligent Response Engine ----
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        
        function getAIResponse(userInput) {
            const text = userInput.toLowerCase();
            
            if (text.includes('hi') || text.includes('hello') || text.includes('hey') || text.includes('greet')) {
                return "👋 Hello! I am your AI Interview Assistant. How can I help you prepare today? You can ask me about:<br><br>• <strong>Technical Practice</strong><br>• <strong>HR / Behavioral Simulator</strong><br>• <strong>Resume & ATS Score</strong><br>• <strong>Navigation Help</strong>";
            }
            if (text.includes('tech') || text.includes('code') || text.includes('coding') || text.includes('program') || text.includes('algorithm') || text.includes('python') || text.includes('javascript') || text.includes('react')) {
                return "💻 <strong>Technical Mode</strong> covers algorithms, data structures, and system design. We grade your code in real-time, matching standard corporate software engineering expectations. Select the Technical category on the Dashboard to start!";
            }
            if (text.includes('hr') || text.includes('behavioral') || text.includes('fit') || text.includes('culture') || text.includes('star') || text.includes('situation')) {
                return "🤝 Our <strong>HR & Behavioral Simulator</strong> helps you practice situational questions. We evaluate your response structure using the <strong>STAR method</strong> (Situation, Task, Action, Result) to rate how effectively you express achievements and culture fit.";
            }
            if (text.includes('resume') || text.includes('ats') || text.includes('cv') || text.includes('upload') || text.includes('score')) {
                return "📄 Bypass standard application blockers! Navigate to the <strong>Resume/ATS</strong> tab on your Dashboard to upload your resume (PDF/DOCX). We will parse it instantly, score it out of 100, and highlight actionable keyword improvements!";
            }
            if (text.includes('navigate') || text.includes('help') || text.includes('how to') || text.includes('dashboard') || text.includes('menu') || text.includes('page') || text.includes('analytics')) {
                return "🧭 <strong>Navigation Quick Guide</strong>:<br><br>1. Click <strong>Start Practicing Now</strong> to log in to your Dashboard.<br>2. Use the Sidebar navigation to access:<br>   • <strong>Dashboard</strong>: Practice categories & mock scheduling.<br>   • <strong>History</strong>: Logs of your past interview grades.<br>   • <strong>Analytics</strong>: Visual performance charts.<br>   • <strong>Resume/ATS</strong>: Review ATS feedback.<br>   • <strong>Achievements</strong>: Upload certificates and track badges!";
            }
            if (text.includes('achievement') || text.includes('cert') || text.includes('badge') || text.includes('streak')) {
                return "🏆 Celebrate your progress! The <strong>Achievements</strong> tab allows you to upload certificates you earn (e.g. AWS, React) and view platform badges like your '5-Day Streak' to visually build up your preparation portfolio.";
            }
            if (text.includes('price') || text.includes('cost') || text.includes('free') || text.includes('premium') || text.includes('pay')) {
                return "✨ <strong>AI Interview Pro</strong> is currently completely free to use during our Beta release! You have unlimited access to mock interviews, resume scanning, and performance metrics.";
            }
            
            return "🤖 That's a great question! I highly recommend checking out our <strong>Practice Categories</strong> (Technical, HR, Communication, Aptitude) on the Dashboard, or uploading your resume in the <strong>Resume/ATS</strong> section for automated parsing. Is there anything specific about these features I can assist with?";
        }

        cbSend.addEventListener('click', () => {
            const text = cbInput.value.trim();
            if (text) {
                // Add user message with custom styled bubble
                cbBody.innerHTML += `<div style="background: var(--primary-color); color: white; padding: 0.75rem 1rem; border-radius: 0.8rem 0.8rem 0.2rem 0.8rem; font-size: 0.9rem; align-self: flex-end; max-width: 85%; box-shadow: var(--shadow-sm); line-height: 1.4;">${text}</div>`;
                cbInput.value = '';
                
                // Scroll down immediately for the user bubble
                cbBody.scrollTop = cbBody.scrollHeight;
                
                // Simulate AI typing delay
                setTimeout(() => {
                    const responseText = getAIResponse(text);
                    cbBody.innerHTML += `<div style="background: rgba(99,102,241,0.1); padding: 0.75rem 1rem; border-radius: 0.8rem 0.8rem 0.8rem 0.2rem; font-size: 0.9rem; align-self: flex-start; max-width: 85%; box-shadow: var(--shadow-sm); line-height: 1.4;">${responseText}</div>`;
                    
                    // Scroll down when AI responds
                    cbBody.scrollTop = cbBody.scrollHeight;
                }, 800);
            }
        });
        
        cbInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') cbSend.click();
        });
    }

    // Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    if (navbar && !navbar.style.background.includes('transparent')) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                navbar.style.boxShadow = 'var(--shadow-md)';
            } else {
                navbar.style.boxShadow = 'none';
            }
        });
    }

    // Mock Authentication Logic
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Show loading state on button
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Authenticating...';
            submitBtn.disabled = true;

            // Extract name from email input
            const emailInput = document.getElementById('email');
            let userName = 'User';
            if (emailInput && emailInput.value) {
                const namePart = emailInput.value.split('@')[0];
                userName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
            }

            // Simulate network delay
            setTimeout(() => {
                // Store a mock session
                localStorage.setItem('user_session', 'active');
                localStorage.setItem('user_name', userName);
                
                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            }, 1500);
        });
    }

    // Global Logout Logic
    const logoutBtn = document.querySelector('a[href="index.html"][style*="color: var(--danger-color)"]');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            localStorage.removeItem('user_session');
            localStorage.removeItem('user_name');
        });
    }

    // Additional Login Page Interactions
    const forgotPasswordLink = document.getElementById('forgot-password-link');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            alert('A password reset link has been sent to your email address (Demo).');
        });
    }

    const googleLoginBtn = document.getElementById('google-login-btn');
    if (googleLoginBtn) {
        googleLoginBtn.addEventListener('click', () => {
            // Simulate Google OAuth
            localStorage.setItem('user_session', 'active');
            localStorage.setItem('user_name', 'Google User');
            window.location.href = 'dashboard.html';
        });
    }

    const githubLoginBtn = document.getElementById('github-login-btn');
    if (githubLoginBtn) {
        githubLoginBtn.addEventListener('click', () => {
            // Simulate GitHub OAuth
            localStorage.setItem('user_session', 'active');
            localStorage.setItem('user_name', 'GitHub User');
            window.location.href = 'dashboard.html';
        });
    }

    // Mock Registration Logic
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Show loading state on button
            const submitBtn = registerForm.querySelector('button[type="submit"]');
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating Account...';
            submitBtn.disabled = true;

            // Extract name from input
            const nameInput = document.getElementById('reg-name');
            const userName = nameInput && nameInput.value ? nameInput.value : 'New User';

            // Simulate network delay
            setTimeout(() => {
                // Store a mock session
                localStorage.setItem('user_session', 'active');
                localStorage.setItem('user_name', userName);
                
                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            }, 1500);
        });
    }

    const regGoogleLoginBtn = document.getElementById('reg-google-login-btn');
    if (regGoogleLoginBtn) {
        regGoogleLoginBtn.addEventListener('click', () => {
            localStorage.setItem('user_session', 'active');
            localStorage.setItem('user_name', 'Google User');
            window.location.href = 'dashboard.html';
        });
    }

    const regGithubLoginBtn = document.getElementById('reg-github-login-btn');
    if (regGithubLoginBtn) {
        regGithubLoginBtn.addEventListener('click', () => {
            localStorage.setItem('user_session', 'active');
            localStorage.setItem('user_name', 'GitHub User');
            window.location.href = 'dashboard.html';
        });
    }
});
