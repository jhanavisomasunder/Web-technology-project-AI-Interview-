// Interview Page Logic

const questionsDB = {
    technical: [
        { q: "Can you explain the difference between processes and threads in an operating system?", a: "Processes are independent execution units with their own memory space. Threads share memory within a process, making context switching faster but requiring synchronization." },
        { q: "How would you design a rate limiter for an API?", a: "Clarify requirements, use algorithms like Token Bucket or Leaky Bucket, and utilize Redis for distributed caching." },
        { q: "Explain the concept of database indexing.", a: "Indexes improve read performance using data structures like B-Trees, though they cost additional storage and slower writes." },
        { q: "What is the difference between TCP and UDP?", a: "TCP is connection-oriented, reliable, and ensures ordered delivery. UDP is connectionless, faster, but less reliable." }
    ],
    hr: [
        { q: "Tell me about a time when you had to deal with a difficult coworker.", a: "Use the STAR method. Describe the situation calmly, focus on communication, active listening, and reaching a collaborative resolution." },
        { q: "Where do you see yourself in 5 years?", a: "Focus on growth, aligning personal goals with the company's trajectory, and taking on leadership or deeper technical responsibilities." },
        { q: "Describe a situation where you failed and what you learned.", a: "Acknowledge the failure openly, describe the root cause analysis, and emphasize the specific lessons learned and preventive measures taken." },
        { q: "Why do you want to work for our company?", a: "Show specific research about the company's products or culture, and align it with personal passions and skills." }
    ],
    communication: [
        { q: "Explain a complex technical concept to a non-technical stakeholder.", a: "Use analogies, avoid jargon, check for understanding frequently, and focus on the business impact of the concept." },
        { q: "How do you handle delivering bad news to a client or manager?", a: "Be proactive, transparent, provide context, and always come prepared with potential solutions or mitigation strategies." },
        { q: "Describe a time you had to persuade a team to adopt your idea.", a: "Focus on data-driven arguments, active listening to their concerns, and finding a compromise that benefits the project." },
        { q: "How do you ensure effective communication in a remote team?", a: "Emphasize clear documentation, regular syncs, using the right channels for different types of messages, and respecting time zones." }
    ],
    aptitude: [
        { q: "You have 8 balls. One is defective and lighter. Find it in 2 weighings using a balance.", a: "Weigh 3 vs 3. If equal, weigh the remaining 2. If unequal, take the lighter group of 3 and weigh 1 vs 1." },
        { q: "A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?", a: "The ball costs $0.05. (Bat = $1.05, Ball = $0.05)." },
        { q: "If it takes 5 machines 5 minutes to make 5 widgets, how long would it take 100 machines to make 100 widgets?", a: "5 minutes. Each machine takes 5 minutes to make one widget." },
        { q: "There are three doors. Behind one is a car, behind the others, goats. You pick a door. The host opens a goat door. Do you switch?", a: "Yes, you should switch. The probability of winning increases from 1/3 to 2/3 (Monty Hall problem)." }
    ]
};

document.addEventListener('DOMContentLoaded', () => {
    // 0. Set Question based on Type
    const urlParams = new URLSearchParams(window.location.search);
    const type = urlParams.get('type') || 'technical';
    
    // Check if new session
    if (document.referrer.includes('dashboard.html')) {
        sessionStorage.removeItem('interview_current_index');
        sessionStorage.removeItem('interview_results');
    }

    let currentIndex = parseInt(sessionStorage.getItem('interview_current_index') || '0');
    let interviewResults = JSON.parse(sessionStorage.getItem('interview_results') || '[]');
    
    const questionEl = document.getElementById('current-question');
    const badgeEl = document.getElementById('question-type-badge');
    const progressBadge = document.querySelector('.badge-primary');
    const progressBar = document.querySelector('.interview-container > div:first-child > div');
    
    const questionsList = questionsDB[type] || questionsDB['technical'];
    const currentQData = questionsList[currentIndex];
    
    if (questionEl && badgeEl && currentQData) {
        questionEl.innerText = currentQData.q;
        if (progressBadge) progressBadge.innerText = `Question ${currentIndex + 1} of ${questionsList.length}`;
        if (progressBar) progressBar.style.width = `${((currentIndex + 1) / questionsList.length) * 100}%`;

        if (type === 'hr') {
            badgeEl.innerHTML = '<i class="fa-solid fa-users"></i> HR / Behavioral';
            badgeEl.className = 'badge badge-warning'; // or something else
            badgeEl.style.backgroundColor = 'rgba(236,72,153,0.2)';
            badgeEl.style.color = 'var(--accent-color)';
        } else if (type === 'communication') {
            badgeEl.innerHTML = '<i class="fa-solid fa-comments"></i> Communication';
            badgeEl.className = 'badge badge-warning';
            badgeEl.style.backgroundColor = 'rgba(245,158,11,0.2)';
            badgeEl.style.color = 'var(--warning-color)';
        } else if (type === 'aptitude') {
            badgeEl.innerHTML = '<i class="fa-solid fa-brain"></i> Aptitude';
            badgeEl.className = 'badge badge-warning';
            badgeEl.style.backgroundColor = 'rgba(16,185,129,0.2)';
            badgeEl.style.color = 'var(--success-color)';
        } else {
            // default technical
            badgeEl.innerHTML = '<i class="fa-solid fa-fire"></i> Technical';
        }
    }

    // 1. Timer Logic
    const timerElement = document.getElementById('timer');
    if (timerElement) {
        let timeRemaining = 45 * 60; // 45 minutes
        
        const updateTimer = () => {
            const minutes = Math.floor(timeRemaining / 60);
            const seconds = timeRemaining % 60;
            timerElement.innerHTML = `<i class="fa-regular fa-clock"></i> ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            if (timeRemaining <= 300) { // last 5 minutes
                timerElement.style.color = 'var(--danger-color)';
            }
            
            if (timeRemaining > 0) {
                timeRemaining--;
            }
        };
        
        setInterval(updateTimer, 1000);
    }

    // 2. Voice Button (Real Speech Recognition)
    const micBtn = document.getElementById('mic-btn');
    const answerInput = document.querySelector('.answer-input');
    
    // Pace Tracking Variables
    let speechStartTime = null;
    let wordCount = 0;
    let pauseCount = 0;
    let lastActivityTime = null;

    if (micBtn && answerInput) {


        let isRecording = false;
        let recognition = null;

        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;

            recognition.onstart = () => {
                if (!speechStartTime) speechStartTime = Date.now();
                lastActivityTime = Date.now();
            };

            recognition.onresult = (event) => {
                let finalTranscript = '';
                let currentTime = Date.now();
                
                if (lastActivityTime && (currentTime - lastActivityTime) > 1500) {
                    pauseCount++;
                }
                lastActivityTime = currentTime;

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                        wordCount += event.results[i][0].transcript.trim().split(/\s+/).filter(w => w.length > 0).length;
                    }
                }
                if (finalTranscript) {
                    answerInput.value += (answerInput.value ? ' ' : '') + finalTranscript;
                }
            };

            recognition.onerror = (event) => {
                console.error("Speech recognition error", event.error);
                micBtn.classList.remove('recording');
                isRecording = false;
                answerInput.placeholder = "Error: " + event.error + ". Type your answer...";
            };

            recognition.onend = () => {
                if (isRecording) {
                    recognition.start(); // Keep listening if continuously supposed to
                } else {
                    micBtn.classList.remove('recording');
                    answerInput.placeholder = "Type your answer here or use the voice input button to speak...";
                }
            };
        } else {
            console.warn("Speech Recognition API not supported in this browser.");
        }
        
        micBtn.addEventListener('click', () => {
            if (!recognition) {
                alert("Your browser does not support Speech Recognition.");
                return;
            }

            isRecording = !isRecording;
            
            if (isRecording) {
                micBtn.classList.add('recording');
                answerInput.placeholder = "Listening... Speak now.";
                try {
                    recognition.start();
                } catch (e) {
                    console.error("Could not start recognition", e);
                }
            } else {
                micBtn.classList.remove('recording');
                recognition.stop();
                answerInput.placeholder = "Type your answer here or use the voice input button to speak...";
            }
        });
    }

    // 2.5 Webcam Logic
    const enableCameraBtn = document.getElementById('enable-camera-btn');
    const webcamFeed = document.getElementById('webcam-feed');
    const webcamIcon = document.getElementById('webcam-icon');

    if (enableCameraBtn && webcamFeed) {
        enableCameraBtn.addEventListener('click', async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                webcamFeed.srcObject = stream;
                webcamFeed.style.display = 'block';
                if (webcamIcon) webcamIcon.style.display = 'none';
                enableCameraBtn.style.display = 'none';
            } catch (err) {
                console.error("Error accessing webcam:", err);
                alert("Could not access camera. Please ensure you have granted permission.");
            }
        });
    }

    // 3. AI Processing Simulation
    const submitBtn = document.getElementById('submit-answer-btn');
    const processingOverlay = document.getElementById('processing-overlay');
    
    if (submitBtn && processingOverlay) {
        submitBtn.addEventListener('click', () => {
            if (answerInput.value.trim() === '') {
                alert('Please provide an answer before submitting.');
                return;
            }
            
            // Show overlay
            processingOverlay.classList.add('active');
            
            // Simulate AI evaluation time
            setTimeout(() => {
                // Evaluate answer based on length and some keywords to be more realistic
                let answerText = answerInput.value.trim().toLowerCase();
                let mockScore = 0;
                let feedbackText = "";
                
                if (answerText.length < 20) {
                    // Very short answer
                    mockScore = Math.floor(Math.random() * (45 - 20 + 1)) + 20; 
                    feedbackText = "Your answer was too short and lacked necessary detail.";
                } else if (answerText.length < 60) {
                    // Medium length, okayish score
                    mockScore = Math.floor(Math.random() * (70 - 45 + 1)) + 45;
                    feedbackText = "Your answer provided some context but missed key technical terms or specific examples.";
                } else {
                    // Good length, check for effort
                    const goodKeywords = ['because', 'example', 'process', 'thread', 'communication', 'team', 'however', 'experience', 'situation', 'task', 'action', 'result', 'clarify', 'redis', 'cache', 'bucket', 'index', 'b-tree', 'tcp', 'udp', 'reliable'];
                    const keywordMatches = goodKeywords.filter(kw => answerText.includes(kw)).length;
                    
                    if (keywordMatches >= 2) {
                        mockScore = Math.floor(Math.random() * (98 - 85 + 1)) + 85; // Excellent
                        feedbackText = "Excellent answer. You covered the necessary points and structured your response well.";
                    } else {
                        mockScore = Math.floor(Math.random() * (84 - 70 + 1)) + 70; // Good but lacks keywords
                        feedbackText = "Good answer, but could be improved by including more specific terminology or structuring your points more clearly.";
                    }
                }
                
                // Save Result for this question
                interviewResults.push({
                    question: currentQData.q,
                    userAnswer: answerInput.value.trim(),
                    suggestedAnswer: currentQData.a,
                    score: mockScore,
                    isPass: mockScore >= 60,
                    feedback: feedbackText
                });
                sessionStorage.setItem('interview_results', JSON.stringify(interviewResults));
                
                // Pace Analysis
                if (speechStartTime && wordCount > 0) {
                    let durationMinutes = (Date.now() - speechStartTime) / 60000;
                    durationMinutes = Math.max(durationMinutes, 0.1);
                    let wpm = Math.round(wordCount / durationMinutes);
                    
                    let isGenuine = true;
                    let paceFeedback = "";
                    
                    if (wpm > 160) {
                        isGenuine = false;
                        paceFeedback = `Your pace was very fast (${wpm} WPM). It sounded like you might have been reading from a script.`;
                    } else if (wpm < 80) {
                        isGenuine = false;
                        paceFeedback = `Your pace was quite slow (${wpm} WPM), indicating you might have been searching for answers rather than speaking naturally.`;
                    } else if (pauseCount === 0 && durationMinutes > 0.5) {
                        isGenuine = false;
                        paceFeedback = `You spoke continuously without natural conversational pauses (${wpm} WPM). This often indicates reading pre-written text.`;
                    } else {
                        paceFeedback = `Your pace was natural and conversational (${wpm} WPM). Genuine response detected.`;
                    }
                    
                    localStorage.setItem('pace_analysis_wpm', wpm);
                    localStorage.setItem('pace_analysis_genuine', isGenuine);
                    localStorage.setItem('pace_analysis_feedback', paceFeedback);
                } else {
                    localStorage.removeItem('pace_analysis_wpm');
                    localStorage.removeItem('pace_analysis_genuine');
                    localStorage.removeItem('pace_analysis_feedback');
                }

                currentIndex++;
                sessionStorage.setItem('interview_current_index', currentIndex);

                if (currentIndex < questionsList.length) {
                    // Go to next question
                    window.location.reload();
                } else {
                    // Finished all questions
                    let totalScore = interviewResults.reduce((acc, curr) => acc + curr.score, 0);
                    let finalAverage = Math.round(totalScore / questionsList.length);
                    
                    localStorage.setItem('last_interview_score', finalAverage);
                    localStorage.setItem('last_interview_type', type.charAt(0).toUpperCase() + type.slice(1));
                    localStorage.setItem('interview_full_results', JSON.stringify(interviewResults));
                    
                    // Clear session to prevent issues if returning
                    sessionStorage.removeItem('interview_current_index');
                    sessionStorage.removeItem('interview_results');
                    
                    window.location.href = 'feedback.html';
                }
            }, 2500);
        });
    }

    // 4. Keyboard Controls (Escape to Exit, Space to Toggle Mic)
    document.addEventListener('keydown', (e) => {
        // Escape: Exit interview practice session and return to Dashboard
        if (e.key === 'Escape') {
            e.preventDefault();
            window.location.href = 'dashboard.html';
        }
        
        // Space: Toggle voice recording mic (only if not typing inside inputs or textareas)
        if (e.key === ' ' || e.code === 'Space') {
            const activeEl = document.activeElement;
            if (activeEl && (activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'INPUT')) {
                return; // Let spacebar write characters normally in text boxes
            }
            e.preventDefault(); // Prevent standard browser spacebar page-scroll behavior
            if (micBtn && micBtn.style.display !== 'none') {
                micBtn.click();
            }
        }
    });
});
