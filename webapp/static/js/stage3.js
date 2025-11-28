document.addEventListener("DOMContentLoaded", () => {
    const currentTopic = document.getElementById("current-topic");
    const playerPoetry = document.getElementById("player-poetry");
    const submitPoetryBtn = document.getElementById("submit-poetry-btn");
    const aiPoetry = document.getElementById("ai-poetry");
    const battleResult = document.getElementById("battle-result");
    const playerPoetryDisplay = document.getElementById("player-poetry-display");
    const aiPoetryDisplay = document.getElementById("ai-poetry-display");
    const creativityScore = document.getElementById("creativity-score");
    const fluencyScore = document.getElementById("fluency-score");
    const imaginationScore = document.getElementById("imagination-score");
    const winnerText = document.getElementById("winner-text");
    const nextChallengeBtn = document.getElementById("next-challenge-btn");
    const challengeCounter = document.getElementById("challenge-counter");
    const progressFill = document.getElementById("progress-fill");
    const scoreDisplay = document.getElementById("score-display");

    let currentChallenge = 1;
    let totalScore = 0;
    
    const topics = [
        "الصحراء والبادية",
        "الحب والغزل",
        "الفخر والشجاعة",
        "الحنين والشوق",
        "الطبيعة والجمال"
    ];

    // تحديث شريط التقدم
    function updateProgress() {
        const progressPercent = (currentChallenge - 1) / 3 * 100;
        progressFill.style.width = progressPercent + "%";
    }

    // اختيار موضوع عشوائي
    function setRandomTopic() {
        const randomTopic = topics[Math.floor(Math.random() * topics.length)];
        currentTopic.textContent = randomTopic;
    }

    // تقييم الشعر (محاكاة)
    function evaluatePoetry(poetry) {
        const length = poetry.length;
        const words = poetry.split(" ").length;
        
        // تقييم بسيط بناءً على الطول والكلمات
        const creativity = Math.min(10, Math.max(3, Math.floor(length / 10) + Math.floor(Math.random() * 3)));
        const fluency = Math.min(10, Math.max(4, words > 8 ? 8 + Math.floor(Math.random() * 3) : 5));
        const imagination = Math.min(10, Math.max(3, Math.floor(Math.random() * 5) + 4));
        
        return { creativity, fluency, imagination };
    }

    // إرسال الشعر
    submitPoetryBtn.addEventListener("click", async () => {
        const poetry = playerPoetry.value.trim();
        
        if (!poetry) {
            alert("من فضلك اكتب بيتاً شعرياً");
            return;
        }

        submitPoetryBtn.disabled = true;
        submitPoetryBtn.textContent = "جاري التقييم...";

        try {
            // الحصول على بيت شعري من الذكاء الاصطناعي
            const response = await fetch("/api/generate-poetry", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ emotion: "pride" }) // استخدام الفخر كمشاعر افتراضية
            });

            if (!response.ok) {
                throw new Error("فشل في الحصول على بيت الذكاء الاصطناعي");
            }

            const data = await response.json();
            
            // عرض بيت الذكاء الاصطناعي
            aiPoetry.textContent = data.poetry;
            
            // تقييم بيت اللاعب
            const scores = evaluatePoetry(poetry);
            
            // عرض النتائج
            showBattleResult(poetry, data.poetry, scores);

        } catch (error) {
            console.error("خطأ:", error);
            alert("حدث خطأ. حاول مرة أخرى.");
        } finally {
            submitPoetryBtn.disabled = false;
            submitPoetryBtn.textContent = "أرسل بيتي";
        }
    });

    // عرض نتيجة المعركة
    function showBattleResult(playerVerse, aiVerse, scores) {
        playerPoetryDisplay.textContent = playerVerse;
        aiPoetryDisplay.textContent = aiVerse;
        
        creativityScore.textContent = scores.creativity;
        fluencyScore.textContent = scores.fluency;
        imaginationScore.textContent = scores.imagination;
        
        const totalPlayerScore = scores.creativity + scores.fluency + scores.imagination;
        const roundScore = totalPlayerScore * 2; // نقاط الجولة
        
        totalScore += roundScore;
        scoreDisplay.textContent = `النقاط: ${totalScore}`;
        
        // تحديد الفائز
        if (totalPlayerScore >= 24) {
            winnerText.textContent = "🏆 فزت! إبداع رائع!";
            winnerText.style.color = "#28a745";
        } else if (totalPlayerScore >= 18) {
            winnerText.textContent = "🤝 تعادل! أداء جيد!";
            winnerText.style.color = "#ffc107";
        } else {
            winnerText.textContent = "💪 الذكاء الاصطناعي فاز هذه المرة، حاول مرة أخرى!";
            winnerText.style.color = "#dc3545";
        }
        
        battleResult.style.display = "block";
    }

    // التحدي التالي
    nextChallengeBtn.addEventListener("click", () => {
        if (currentChallenge >= 3) {
            // انتهاء المرحلة
            alert(`انتهت مرحلة التحدي! مجموع نقاطك: ${totalScore}`);
            window.location.href = "/";
            return;
        }

        currentChallenge++;
        challengeCounter.textContent = currentChallenge;
        updateProgress();
        
        // إعادة تعيين النموذج
        playerPoetry.value = "";
        aiPoetry.textContent = "سيظهر هنا بيت الذكاء الاصطناعي...";
        battleResult.style.display = "none";
        setRandomTopic();
    });

    // تهيئة اللعبة
    updateProgress();
    setRandomTopic();
});
