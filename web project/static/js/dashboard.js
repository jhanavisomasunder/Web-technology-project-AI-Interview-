// Dashboard Interactions and Charts

document.addEventListener('DOMContentLoaded', () => {
    // Populate User Name
    const savedName = localStorage.getItem('user_name');
    if (savedName) {
        const welcomeText = document.getElementById('welcome-text');
        if (welcomeText) welcomeText.innerHTML = `Welcome back, ${savedName}! 👋`;
        
        const navAvatar = document.getElementById('nav-avatar');
        if (navAvatar) navAvatar.innerText = savedName.charAt(0).toUpperCase();
    }

    // Populate Recent Activity & Save interview to history
    const lastScore = localStorage.getItem('last_interview_score');
    if (lastScore) {
        const activityList = document.querySelector('.activity-list');
        const lastType = localStorage.getItem('last_interview_type') || 'Technical';
        const lastResults = localStorage.getItem('interview_full_results');
        const now = new Date().toLocaleString();

        // Persist this session into interview_history
        const history = JSON.parse(localStorage.getItem('interview_history') || '[]');
        // Avoid duplicating if already saved (check by timestamp stored in last_saved_at)
        const lastSavedAt = localStorage.getItem('last_interview_saved_at');
        const lastKey = lastScore + lastType;
        if (lastSavedAt !== lastKey) {
            history.unshift({
                type: lastType,
                score: parseInt(lastScore),
                date: now,
                results: lastResults ? JSON.parse(lastResults) : []
            });
            // Keep max 50 entries
            if (history.length > 50) history.pop();
            localStorage.setItem('interview_history', JSON.stringify(history));
            localStorage.setItem('last_interview_saved_at', lastKey);
        }
        
        if (activityList) {
            const newItem = document.createElement('div');
            newItem.className = 'activity-item';
            let color = 'var(--primary-color)';
            let bg = 'rgba(99,102,241,0.1)';
            let icon = 'fa-star';
            if (parseInt(lastScore) < 50) {
                color = 'var(--danger-color)'; bg = 'rgba(239,68,68,0.1)'; icon = 'fa-triangle-exclamation';
            } else if (parseInt(lastScore) < 80) {
                color = 'var(--warning-color)'; bg = 'rgba(245,158,11,0.1)'; icon = 'fa-check';
            } else {
                color = 'var(--success-color)'; bg = 'rgba(16,185,129,0.1)'; icon = 'fa-trophy';
            }
            newItem.innerHTML = `
                <div class="activity-icon" style="color: ${color}; background: ${bg};"><i class="fa-solid ${icon}"></i></div>
                <div class="activity-details">
                    <h4>${lastType} Interview</h4>
                    <p>Score: ${lastScore}% • Just now</p>
                </div>
            `;
            activityList.prepend(newItem);
        }
    }

    // Initialize Performance Chart
    const chartCanvas = document.getElementById('performanceChart');
    
    if (chartCanvas) {
        // Read CSS variables for theme-aware chart colors
        const style = getComputedStyle(document.body);
        const primaryColor = style.getPropertyValue('--primary-color').trim() || '#6366f1';
        const primaryLight = style.getPropertyValue('--primary-light').trim() || '#818cf8';
        const textColor = style.getPropertyValue('--text-primary').trim() || '#1e293b';
        const gridColor = style.getPropertyValue('--border-color').trim() || 'rgba(226, 232, 240, 0.6)';

        const ctx = chartCanvas.getContext('2d');
        
        // Create Gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, 'rgba(99, 102, 241, 0.5)');
        gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'],
                datasets: [{
                    label: 'Average Score',
                    data: [65, 70, 75, 82, 88],
                    borderColor: primaryColor,
                    backgroundColor: gradient,
                    borderWidth: 3,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: primaryColor,
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    fill: true,
                    tension: 0.4 // Smooth curves
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleFont: { family: 'Inter' },
                        bodyFont: { family: 'Inter' },
                        padding: 10,
                        cornerRadius: 8
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        grid: {
                            color: gridColor,
                            drawBorder: false
                        },
                        ticks: {
                            color: textColor,
                            font: { family: 'Inter' }
                        }
                    },
                    x: {
                        grid: {
                            display: false,
                            drawBorder: false
                        },
                        ticks: {
                            color: textColor,
                            font: { family: 'Inter' }
                        }
                    }
                }
            }
        });
    }

    // ---- Scheduled Interviews Logic ----
    const typeLabels = { technical: 'Technical', hr: 'HR / Behavioral', communication: 'Communication', aptitude: 'Aptitude' };
    const typeIcons  = { technical: 'fa-code', hr: 'fa-users', communication: 'fa-comments', aptitude: 'fa-brain' };
    const typeColors = {
        technical: 'var(--primary-color)',
        hr: 'var(--accent-color)',
        communication: 'var(--warning-color)',
        aptitude: 'var(--success-color)'
    };

    function renderScheduled() {
        const list = document.getElementById('scheduled-list');
        const empty = document.getElementById('scheduled-empty');
        if (!list) return;
        const schedules = JSON.parse(localStorage.getItem('scheduled_interviews') || '[]');
        list.innerHTML = '';
        if (schedules.length === 0) {
            if (empty) empty.style.display = 'block';
            return;
        }
        if (empty) empty.style.display = 'none';
        schedules.forEach((s, i) => {
            const color = typeColors[s.type] || 'var(--primary-color)';
            const icon  = typeIcons[s.type]  || 'fa-fire';
            const label = typeLabels[s.type] || s.type;

            const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            const monthLabel = s.month !== undefined ? (typeof s.month === 'number' ? monthNames[s.month] : s.month) : 'May';
            const yearLabel = s.year !== undefined ? s.year : 2026;

            const item = document.createElement('div');
            item.className = 'activity-item mt-2';
            item.style.borderLeft = `3px solid ${color}`;
            item.innerHTML = `
                <div class="activity-icon" style="color:${color}; background: rgba(99,102,241,0.1);">
                    <i class="fa-solid ${icon}"></i>
                </div>
                <div class="activity-details" style="flex:1;">
                    <h4>${label} Interview</h4>
                    <p>Scheduled: ${monthLabel} ${s.day}${s.suffix}, ${yearLabel}</p>
                </div>
                <div style="display:flex; gap:0.5rem; align-items:center;">
                    <a href="interview.html?type=${s.type}" class="btn btn-primary" style="padding:0.4rem 0.9rem; font-size:0.85rem;">
                        <i class="fa-solid fa-play"></i> Start
                    </a>
                    <button class="btn btn-secondary" data-index="${i}" style="padding:0.4rem 0.7rem; font-size:0.85rem;" onclick="deleteSchedule(${i})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `;
            list.appendChild(item);
        });
    }

    window.deleteSchedule = function(index) {
        const schedules = JSON.parse(localStorage.getItem('scheduled_interviews') || '[]');
        schedules.splice(index, 1);
        localStorage.setItem('scheduled_interviews', JSON.stringify(schedules));
        renderScheduled();
    };

    renderScheduled();

    // ---- Dynamic Calendar Logic ----
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    // Initialize to May 2026 as default view
    let currentYear = 2026;
    let currentMonth = 4; // May (0-indexed)

    // Today is May 19, 2026 (selected as default)
    let selectedDay = 19;
    let selectedMonth = 4;
    let selectedYear = 2026;

    function renderCalendar() {
        const grid = document.getElementById('calendar-grid');
        const monthYearLabel = document.getElementById('calendar-month-year');
        if (!grid || !monthYearLabel) return;

        // Update header
        monthYearLabel.innerText = `${monthNames[currentMonth]} ${currentYear}`;

        // Keep only weekday headers (first 7 children)
        const headers = Array.from(grid.querySelectorAll('.calendar-day.text-secondary'));
        grid.innerHTML = '';
        headers.forEach(h => grid.appendChild(h));

        // Get first day and total days in the viewed month
        const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
        const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
        const totalDays = lastDayOfMonth.getDate();

        // Calculate Monday-based weekday offset
        let startDayIndex = (firstDayOfMonth.getDay() + 6) % 7;

        // Render empty padding slots
        for (let i = 0; i < startDayIndex; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'calendar-day empty';
            emptyCell.style.opacity = '0';
            emptyCell.style.pointerEvents = 'none';
            grid.appendChild(emptyCell);
        }

        // Today's date in local time for past date comparison (2026-05-19)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Render days of the month
        for (let day = 1; day <= totalDays; day++) {
            const dayCell = document.createElement('div');
            dayCell.className = 'calendar-day';
            dayCell.innerText = day;

            const cellDate = new Date(currentYear, currentMonth, day);
            cellDate.setHours(0, 0, 0, 0);

            if (cellDate < today) {
                dayCell.classList.add('disabled');
            } else {
                // Highlight if this is the active selected day
                if (day === selectedDay && currentMonth === selectedMonth && currentYear === selectedYear) {
                    dayCell.classList.add('active');
                }

                dayCell.addEventListener('click', () => {
                    grid.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('active'));
                    dayCell.classList.add('active');
                    
                    selectedDay = day;
                    selectedMonth = currentMonth;
                    selectedYear = currentYear;
                });
            }

            grid.appendChild(dayCell);
        }
    }

    // Attach Month Navigation Listeners
    const prevMonthBtn = document.getElementById('prev-month-btn');
    const nextMonthBtn = document.getElementById('next-month-btn');

    if (prevMonthBtn) {
        prevMonthBtn.addEventListener('click', () => {
            currentMonth--;
            if (currentMonth < 0) {
                currentMonth = 11;
                currentYear--;
            }
            renderCalendar();
        });
    }

    if (nextMonthBtn) {
        nextMonthBtn.addEventListener('click', () => {
            currentMonth++;
            if (currentMonth > 11) {
                currentMonth = 0;
                currentYear++;
            }
            renderCalendar();
        });
    }

    // Initial calendar render
    renderCalendar();

    // Schedule Button — Save to localStorage with dynamic month & year
    const scheduleBtn = document.getElementById('schedule-btn');
    if (scheduleBtn) {
        scheduleBtn.addEventListener('click', () => {
            const typeSelect = document.getElementById('schedule-type');
            const chosenType = typeSelect ? typeSelect.value : 'technical';

            const originalText = scheduleBtn.innerHTML;
            scheduleBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Scheduling...';
            scheduleBtn.disabled = true;

            setTimeout(() => {
                const dayStr = selectedDay.toString();
                let suffix = 'th';
                if (['1','21','31'].includes(dayStr)) suffix = 'st';
                if (['2','22'].includes(dayStr)) suffix = 'nd';
                if (['3','23'].includes(dayStr)) suffix = 'rd';

                // Save to localStorage
                const schedules = JSON.parse(localStorage.getItem('scheduled_interviews') || '[]');
                schedules.push({ 
                    day: dayStr, 
                    suffix, 
                    month: selectedMonth, 
                    year: selectedYear, 
                    type: chosenType 
                });
                localStorage.setItem('scheduled_interviews', JSON.stringify(schedules));
                renderScheduled();

                const chosenMonthName = monthNames[selectedMonth];
                scheduleBtn.innerHTML = `<i class="fa-solid fa-check"></i> Scheduled for ${chosenMonthName} ${selectedDay}${suffix}!`;
                scheduleBtn.style.backgroundColor = 'var(--success-color)';
                scheduleBtn.style.color = 'white';

                setTimeout(() => {
                    scheduleBtn.innerHTML = originalText;
                    scheduleBtn.disabled = false;
                    scheduleBtn.style.backgroundColor = '';
                    scheduleBtn.style.color = '';
                }, 3000);
            }, 800);
        });
    }

    // Dashboard Navigation Logic
    const sidebarLinks = document.querySelectorAll('.sidebar-link[data-target]');
    const viewSections = document.querySelectorAll('.view-section');

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            viewSections.forEach(section => {
                section.style.display = 'none';
                section.classList.remove('active');
            });
            const targetId = link.getAttribute('data-target');
            if (targetId) {
                const targetSection = document.getElementById(targetId);
                if (targetSection) {
                    targetSection.style.display = 'block';
                    setTimeout(() => targetSection.classList.add('active', 'animate-fade-in'), 10);

                    // Render history when switching to history tab
                    if (targetId === 'view-history') renderHistory();
                    // Render analytics when switching to analytics tab
                    if (targetId === 'view-analytics') renderAnalytics();
                }
            }
        });
    });

    // ---- History Rendering ----
    function renderHistory() {
        const container = document.getElementById('history-container');
        const emptyEl   = document.getElementById('history-empty');
        if (!container) return;
        const history = JSON.parse(localStorage.getItem('interview_history') || '[]');
        container.innerHTML = '';
        if (history.length === 0) {
            if (emptyEl) emptyEl.style.display = 'block';
            return;
        }
        if (emptyEl) emptyEl.style.display = 'none';
        history.forEach((entry, idx) => {
            const isPass   = entry.score >= 60;
            const color    = isPass ? 'var(--success-color)' : 'var(--danger-color)';
            const icon     = isPass ? 'fa-trophy' : 'fa-triangle-exclamation';
            const passText = isPass ? 'PASS' : 'FAIL';

            // Build per-question breakdown rows
            let questionRows = '';
            if (entry.results && entry.results.length > 0) {
                questionRows = entry.results.map((r, qi) => {
                    const qColor = r.isPass ? 'var(--success-color)' : 'var(--danger-color)';
                    const qIcon  = r.isPass ? 'fa-check' : 'fa-xmark';
                    return `
                        <div style="display:flex; align-items:flex-start; gap:0.75rem; padding:0.75rem 0; border-bottom:1px solid rgba(255,255,255,0.07);">
                            <span style="min-width:24px; color:${qColor};"><i class="fa-solid ${qIcon}"></i></span>
                            <div style="flex:1; font-size:0.875rem;">
                                <p style="font-weight:600; margin-bottom:0.2rem;">Q${qi+1}: ${r.question}</p>
                                <p class="text-secondary">${r.feedback}</p>
                            </div>
                        </div>`;
                }).join('');
            }

            const detailId = `hist-detail-${idx}`;
            const card = document.createElement('div');
            card.className = 'glass-card mt-3';
            card.innerHTML = `
                <div style="display:flex; align-items:center; gap:1rem; cursor:pointer;" onclick="document.getElementById('${detailId}').style.display = document.getElementById('${detailId}').style.display==='none'?'block':'none'">
                    <div class="activity-icon" style="color:${color}; background: rgba(99,102,241,0.1); flex-shrink:0;">
                        <i class="fa-solid ${icon}"></i>
                    </div>
                    <div style="flex:1;">
                        <h4>${entry.type} Interview</h4>
                        <p class="text-secondary" style="font-size:0.85rem;">${entry.date}</p>
                    </div>
                    <div style="text-align:right;">
                        <span style="font-size:1.4rem; font-weight:800; color:${color};">${entry.score}%</span><br>
                        <span style="font-size:0.8rem; font-weight:700; color:${color};">${passText}</span>
                    </div>
                    <i class="fa-solid fa-chevron-down" style="color:var(--text-secondary);"></i>
                </div>
                <div id="${detailId}" style="display:none; margin-top:1rem;">
                    ${questionRows || '<p class="text-secondary" style="font-size:0.875rem;">No per-question data available for this session.</p>'}
                </div>
            `;
            container.appendChild(card);
        });
    }

    // ---- Analytics Rendering ----
    let trendChartInstance = null;
    let categoryChartInstance = null;

    function renderAnalytics() {
        const history = JSON.parse(localStorage.getItem('interview_history') || '[]');
        const emptyEl = document.getElementById('analytics-empty');
        const statsEl = document.getElementById('analytics-stats');

        // Destroy old chart instances to allow re-render
        if (trendChartInstance)    { trendChartInstance.destroy();    trendChartInstance = null; }
        if (categoryChartInstance) { categoryChartInstance.destroy(); categoryChartInstance = null; }

        if (history.length === 0) {
            if (emptyEl) emptyEl.style.display = 'block';
            if (statsEl) statsEl.innerHTML = '';
            return;
        }
        if (emptyEl) emptyEl.style.display = 'none';

        // --- Compute Stats ---
        const totalSessions = history.length;
        const avgScore = Math.round(history.reduce((s, h) => s + h.score, 0) / totalSessions);
        const best = Math.max(...history.map(h => h.score));
        const passCount = history.filter(h => h.score >= 60).length;
        const passRate = Math.round((passCount / totalSessions) * 100);

        // --- Stat Cards ---
        const statDefs = [
            { label: 'Sessions', value: totalSessions, icon: 'fa-list-check', color: 'var(--primary-color)' },
            { label: 'Avg Score', value: avgScore + '%', icon: 'fa-chart-line', color: 'var(--warning-color)' },
            { label: 'Best Score', value: best + '%', icon: 'fa-trophy', color: 'var(--success-color)' },
            { label: 'Pass Rate', value: passRate + '%', icon: 'fa-circle-check', color: 'var(--accent-color)' },
        ];
        if (statsEl) {
            statsEl.innerHTML = statDefs.map(s => `
                <div class="glass-card" style="text-align:center; padding:1.25rem;">
                    <div style="font-size:2rem; color:${s.color}; margin-bottom:0.5rem;">
                        <i class="fa-solid ${s.icon}"></i>
                    </div>
                    <div style="font-size:1.75rem; font-weight:800; color:${s.color};">${s.value}</div>
                    <div class="text-secondary" style="font-size:0.85rem; margin-top:0.25rem;">${s.label}</div>
                </div>
            `).join('');
        }

        const style = getComputedStyle(document.body);
        const primaryColor = style.getPropertyValue('--primary-color').trim() || '#6366f1';
        const textColor = style.getPropertyValue('--text-primary').trim() || '#1e293b';
        const gridColor = 'rgba(100,116,139,0.2)';

        // --- Score Trend Chart (last 10 sessions, reversed so oldest is first) ---
        const trendData = [...history].reverse().slice(-10);
        const trendCtx = document.getElementById('analyticsTrendChart');
        if (trendCtx) {
            const ctx = trendCtx.getContext('2d');
            const gradient = ctx.createLinearGradient(0, 0, 0, 300);
            gradient.addColorStop(0, 'rgba(99,102,241,0.4)');
            gradient.addColorStop(1, 'rgba(99,102,241,0.0)');
            trendChartInstance = new Chart(trendCtx, {
                type: 'line',
                data: {
                    labels: trendData.map((_, i) => `Session ${i + 1}`),
                    datasets: [{
                        label: 'Score (%)',
                        data: trendData.map(h => h.score),
                        borderColor: primaryColor,
                        backgroundColor: gradient,
                        borderWidth: 3,
                        pointBackgroundColor: '#fff',
                        pointBorderColor: primaryColor,
                        pointBorderWidth: 2,
                        pointRadius: 5,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { min: 0, max: 100, grid: { color: gridColor }, ticks: { color: textColor, font: { family: 'Inter' }, callback: v => v + '%' } },
                        x: { grid: { display: false }, ticks: { color: textColor, font: { family: 'Inter' } } }
                    }
                }
            });
        }

        // --- Category Breakdown Chart ---
        const catMap = {};
        history.forEach(h => {
            const t = h.type || 'Technical';
            if (!catMap[t]) catMap[t] = { total: 0, count: 0 };
            catMap[t].total += h.score;
            catMap[t].count++;
        });
        const catLabels = Object.keys(catMap);
        const catAvgs = catLabels.map(l => Math.round(catMap[l].total / catMap[l].count));
        const catColors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981'];

        const catCtx = document.getElementById('analyticsCategoryChart');
        if (catCtx) {
            categoryChartInstance = new Chart(catCtx, {
                type: 'doughnut',
                data: {
                    labels: catLabels,
                    datasets: [{
                        data: catAvgs,
                        backgroundColor: catColors.slice(0, catLabels.length),
                        borderWidth: 2,
                        borderColor: 'transparent'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'bottom', labels: { color: textColor, font: { family: 'Inter' }, padding: 16 } },
                        tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw}% avg` } }
                    }
                }
            });
        }
    }
});

