// Main game JavaScript

// Navigate to stage
function goToStage(stageNum) {
    window.location.href = `/stage/${stageNum}`;
}

// Navigate to poet details
function goToPoetDetails(poetName) {
    window.location.href = `/poet/${encodeURIComponent(poetName)}`;
}

// Load user stats
async function loadUserStats() {
    try {
        const response = await fetch('/api/user/stats');
        const data = await response.json();
        
        document.getElementById('userPoints').textContent = data.points;
        document.getElementById('userLevel').textContent = data.level;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load poets
async function loadPoets() {
    try {
        // Static poets data with Al-Mutanabbi unlocked
        const poets = [
            {
                name: 'المتنبي',
                description: 'أبو الطيب المتنبي - شاعر العرب الأكبر',
                unlocked: true
            },
            {
                name: 'امرؤ القيس',
                description: 'ملك الشعراء وأحد أصحاب المعلقات',
                unlocked: false,
                requiredPoints: 500
            },
            {
                name: 'عنترة بن شداد',
                description: 'فارس وشاعر العرب المشهور',
                unlocked: false,
                requiredPoints: 750
            },
            {
                name: 'طرفة بن العبد',
                description: 'شاعر من العصر الجاهلي',
                unlocked: false,
                requiredPoints: 1000
            }
        ];
        
        const poetsList = document.getElementById('poetsList');
        poetsList.innerHTML = '';
        
        poets.forEach(poet => {
            const poetCard = document.createElement('div');
            poetCard.className = `poet-card ${poet.unlocked ? 'unlocked' : 'locked'}`;
            
            poetCard.innerHTML = `
                <div class="poet-icon">${poet.unlocked ? '👨‍🎓' : '🔒'}</div>
                <h4>${poet.name}</h4>
                <p>${poet.description}</p>
                ${!poet.unlocked ? `<div class="unlock-info">
                    <small>${poet.requiredPoints} نقطة مطلوبة</small>
                </div>` : '<div class="available-badge">متاح الآن</div>'}
            `;
            
            // إضافة وظيفة النقر للشعراء المتاحين
            if (poet.unlocked) {
                poetCard.style.cursor = 'pointer';
                poetCard.addEventListener('click', () => {
                    goToPoetDetails(poet.name);
                });
            }
            
            poetsList.appendChild(poetCard);
        });
    } catch (error) {
        console.error('Error loading poets:', error);
    }
}

// Initialize on page load
window.addEventListener('load', () => {
    if (document.getElementById('userPoints')) {
        loadUserStats();
    }
    
    if (document.getElementById('poetsList')) {
        loadPoets();
    }
});
