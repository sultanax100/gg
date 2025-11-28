document.addEventListener("DOMContentLoaded", () => {
    const emotionText = document.getElementById("emotion-text");
    const analyzeBtn = document.getElementById("analyze-emotion-btn");
    const emotionResult = document.getElementById("emotion-result");
    const detectedEmotionText = document.getElementById("detected-emotion-text");
    const suggestedPoetry = document.getElementById("suggested-poetry");
    const likePoetryBtn = document.getElementById("like-poetry-btn");
    const tryAgainBtn = document.getElementById("try-again-btn");
    const attemptCounter = document.getElementById("attempt-counter");
    const progressFill = document.getElementById("progress-fill");
    const scoreDisplay = document.getElementById("score-display");

    let currentAttempt = 1;
    let totalScore = 0;

    // تحديث شريط التقدم
    function updateProgress() {
        const progressPercent = (currentAttempt - 1) / 5 * 100;
        progressFill.style.width = progressPercent + "%";
    }

    // تحليل المشاعر
    analyzeBtn.addEventListener("click", async () => {
        const text = emotionText.value.trim();
        
        if (!text) {
            alert("من فضلك اكتب شيئاً عن مشاعرك");
            return;
        }

        analyzeBtn.disabled = true;
        analyzeBtn.textContent = "جاري التحليل...";

        try {
            // إرسال النص لتحليل المشاعر
            const emotionResponse = await fetch("/api/detect-emotion", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ text: text })
            });

            if (!emotionResponse.ok) {
                throw new Error("فشل في تحليل المشاعر");
            }

            const emotionData = await emotionResponse.json();
            const detectedEmotion = emotionData.emotion;

            // الحصول على شعر مناسب للمشاعر
            const poetryResponse = await fetch("/api/generate-poetry", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ emotion: detectedEmotion })
            });

            if (!poetryResponse.ok) {
                throw new Error("فشل في توليد الشعر");
            }

            const poetryData = await poetryResponse.json();

            // عرض النتائج
            displayResults(detectedEmotion, poetryData.poetry);

        } catch (error) {
            console.error("خطأ:", error);
            alert("حدث خطأ في التحليل. حاول مرة أخرى.");
        } finally {
            analyzeBtn.disabled = false;
            analyzeBtn.textContent = "حلل مشاعري";
        }
    });

    // عرض النتائج
    function displayResults(emotion, poetry) {
        // ترجمة المشاعر للعربية
        const emotionTranslations = {
            "love": "الحب",
            "sadness": "الحزن", 
            "joy": "الفرح",
            "longing": "الشوق",
            "pride": "الفخر",
            "anger": "الغضب"
        };

        detectedEmotionText.textContent = emotionTranslations[emotion] || emotion;
        suggestedPoetry.textContent = poetry;
        emotionResult.style.display = "block";
    }

    // إعجاب بالشعر
    likePoetryBtn.addEventListener("click", () => {
        totalScore += 15; // نقاط للإعجاب بالشعر
        scoreDisplay.textContent = `النقاط: ${totalScore}`;
        
        // رسالة تشجيعية
        alert("رائع! حصلت على 15 نقطة إبداع! 🌟");
        
        nextAttempt();
    });

    // محاولة جديدة
    tryAgainBtn.addEventListener("click", () => {
        nextAttempt();
    });

    // الانتقال للمحاولة التالية
    function nextAttempt() {
        if (currentAttempt >= 5) {
            // انتهاء المرحلة
            alert(`انتهت المرحلة! مجموع نقاطك: ${totalScore}`);
            window.location.href = "/";
            return;
        }

        currentAttempt++;
        attemptCounter.textContent = currentAttempt;
        updateProgress();
        
        // إعادة تعيين النموذج
        emotionText.value = "";
        emotionResult.style.display = "none";
    }

    // تهيئة شريط التقدم
    updateProgress();
});
