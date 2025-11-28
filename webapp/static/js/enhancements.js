// تحسينات إضافية للعبة شعران
document.addEventListener("DOMContentLoaded", () => {
    
    // إضافة تأثيرات صوتية
    const playSound = (type) => {
        // يمكن إضافة ملفات صوتية لاحقاً
        console.log(`Playing ${type} sound`);
    };

    // تحسين تجربة المستخدم
    const enhanceUserExperience = () => {
        // إضافة تأثيرات hover للأزرار
        const buttons = document.querySelectorAll('button');
        buttons.forEach(button => {
            button.addEventListener('mouseenter', () => {
                button.style.transform = 'scale(1.05)';
                button.style.transition = 'transform 0.2s ease';
            });
            
            button.addEventListener('mouseleave', () => {
                button.style.transform = 'scale(1)';
            });
        });

        // إضافة تأثيرات للنقاط
        const scoreDisplay = document.getElementById('score-display');
        if (scoreDisplay) {
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.type === 'childList' || mutation.type === 'characterData') {
                        scoreDisplay.style.animation = 'pulse 0.5s ease-in-out';
                        setTimeout(() => {
                            scoreDisplay.style.animation = '';
                        }, 500);
                    }
                });
            });
            observer.observe(scoreDisplay, { childList: true, subtree: true, characterData: true });
        }
    };

    // نظام حفظ التقدم
    const saveProgress = (stage, score, achievements) => {
        const progress = {
            stage: stage,
            score: score,
            achievements: achievements,
            timestamp: new Date().toISOString()
        };
        localStorage.setItem('shaaran_progress', JSON.stringify(progress));
    };

    // استرجاع التقدم المحفوظ
    const loadProgress = () => {
        const saved = localStorage.getItem('shaaran_progress');
        return saved ? JSON.parse(saved) : null;
    };

    // نظام الإنجازات المتقدم
    const achievementSystem = {
        achievements: {
            'first_correct': { name: 'الإجابة الأولى', description: 'أجب على سؤالك الأول بشكل صحيح', icon: '🎯' },
            'poetry_lover': { name: 'عاشق الشعر', description: 'أكمل 10 أبيات شعرية', icon: '❤️' },
            'emotion_master': { name: 'خبير المشاعر', description: 'حلل 5 مشاعر مختلفة', icon: '🎭' },
            'challenger': { name: 'المتحدي', description: 'فز في 3 تحديات شعرية', icon: '⚔️' },
            'scholar': { name: 'العالم', description: 'أكمل جميع دروس شاعر الصحراء', icon: '🎓' }
        },
        
        unlock: (achievementId) => {
            const achievement = achievementSystem.achievements[achievementId];
            if (achievement) {
                // إظهار إشعار الإنجاز
                showAchievementNotification(achievement);
                playSound('achievement');
            }
        }
    };

    // إظهار إشعار الإنجاز
    const showAchievementNotification = (achievement) => {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-content">
                <span class="achievement-icon">${achievement.icon}</span>
                <div class="achievement-text">
                    <h4>إنجاز جديد!</h4>
                    <p>${achievement.name}</p>
                    <small>${achievement.description}</small>
                </div>
            </div>
        `;
        
        // إضافة الإشعار للصفحة
        document.body.appendChild(notification);
        
        // إزالة الإشعار بعد 3 ثوان
        setTimeout(() => {
            notification.remove();
        }, 3000);
    };

    // نظام التلميحات
    const hintSystem = {
        hints: {
            stage1: [
                "فكر في معنى البيت كاملاً",
                "الكلمة المناسبة تكمل المعنى",
                "اقرأ البيت بصوت عالٍ لتشعر بالإيقاع"
            ],
            stage2: [
                "عبّر عن مشاعرك بصدق",
                "استخدم كلمات واضحة ومفهومة",
                "فكر في الموقف الذي يثير هذا الشعور"
            ],
            stage3: [
                "اختر موضوعاً تعرفه جيداً",
                "استخدم الصور الشعرية",
                "اهتم بالوزن والقافية"
            ],
            stage4: [
                "اقرأ الشرح بعناية",
                "طبق ما تعلمته على الأمثلة",
                "لا تتردد في إعادة قراءة الدرس"
            ]
        },
        
        showHint: (stage, hintIndex = 0) => {
            const hints = hintSystem.hints[stage];
            if (hints && hints[hintIndex]) {
                alert(`💡 تلميح: ${hints[hintIndex]}`);
            }
        }
    };

    // نظام الإحصائيات
    const statsSystem = {
        stats: {
            totalQuestions: 0,
            correctAnswers: 0,
            totalScore: 0,
            timeSpent: 0,
            favoriteStage: null
        },
        
        updateStats: (type, value) => {
            statsSystem.stats[type] += value;
            localStorage.setItem('shaaran_stats', JSON.stringify(statsSystem.stats));
        },
        
        getAccuracy: () => {
            const { totalQuestions, correctAnswers } = statsSystem.stats;
            return totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
        }
    };

    // تهيئة التحسينات
    enhanceUserExperience();
    
    // تحميل التقدم المحفوظ
    const savedProgress = loadProgress();
    if (savedProgress) {
        console.log('تم تحميل التقدم المحفوظ:', savedProgress);
    }

    // إضافة CSS للتحسينات
    const style = document.createElement('style');
    style.textContent = `
        .achievement-notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.5s ease-out;
        }
        
        .achievement-content {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .achievement-icon {
            font-size: 2em;
        }
        
        .achievement-text h4 {
            margin: 0;
            font-size: 1.1em;
        }
        
        .achievement-text p {
            margin: 5px 0;
            font-weight: bold;
        }
        
        .achievement-text small {
            opacity: 0.8;
        }
        
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
        
        button:hover {
            cursor: pointer;
        }
        
        .stage-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 25px rgba(0,0,0,0.15);
            transition: all 0.3s ease;
        }
    `;
    document.head.appendChild(style);

    // إتاحة الوظائف عالمياً
    window.shaaranEnhancements = {
        playSound,
        saveProgress,
        loadProgress,
        achievementSystem,
        hintSystem,
        statsSystem
    };
});
