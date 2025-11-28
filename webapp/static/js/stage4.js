document.addEventListener("DOMContentLoaded", () => {
    const lessonTitle = document.getElementById("lesson-title");
    const lessonText = document.getElementById("lesson-text");
    const exampleVerse = document.getElementById("example-verse");
    const exerciseQuestion = document.getElementById("exercise-question");
    const exerciseOptions = document.querySelector(".exercise-options");
    const exerciseFeedback = document.getElementById("exercise-feedback");
    const feedbackText = document.getElementById("feedback-text");
    const prevLessonBtn = document.getElementById("prev-lesson-btn");
    const nextLessonBtn = document.getElementById("next-lesson-btn");
    const lessonProgress = document.getElementById("lesson-progress");
    const progressFill = document.getElementById("progress-fill");
    const scoreDisplay = document.getElementById("score-display");

    let currentLesson = 0;
    let totalScore = 0;
    let completedLessons = [];

    const lessons = [
        {
            title: "التشبيه في الشعر",
            text: "التشبيه هو مقارنة شيء بشيء آخر لإظهار صفة مشتركة بينهما. يستخدم الشعراء التشبيه لجعل المعنى أوضح وأجمل.",
            example: "كأن النجوم عيون تراقب الليل، والقمر وجه حبيب يضيء الطريق",
            exercise: {
                question: "أكمل التشبيه: 'الصحراء في الليل كأنها ______'",
                options: [
                    { text: "بحر من الظلام", correct: true },
                    { text: "جبل عالي", correct: false },
                    { text: "نهر جاري", correct: false }
                ]
            }
        },
        {
            title: "القافية والإيقاع",
            text: "القافية هي الأصوات المتشابهة في نهاية الأبيات الشعرية. تعطي القافية إيقاعاً موسيقياً جميلاً للشعر.",
            example: "يا زين حبك بالضمير امتلاك، لو خيروني قلت قلبي فداك",
            exercise: {
                question: "أي كلمة تناسب القافية: 'في الليل والنجوم تضيء الدرب ______'",
                options: [
                    { text: "والقلب", correct: true },
                    { text: "الجميل", correct: false },
                    { text: "السعيد", correct: false }
                ]
            }
        },
        {
            title: "الوزن الشعري",
            text: "الوزن هو النظام الإيقاعي للشعر، يعتمد على ترتيب المقاطع الطويلة والقصيرة. يعطي الوزن للشعر نغمة موسيقية.",
            example: "فَعِلُنْ مَفْعُولُنْ فَعِلُنْ مَفْعُولُنْ - هذا مثال على بحر الرجز",
            exercise: {
                question: "أي بيت له وزن منتظم؟",
                options: [
                    { text: "يا ليل طال الهم واجرح عظيم", correct: true },
                    { text: "الصحراء جميلة جداً", correct: false },
                    { text: "أحب الشعر كثيراً", correct: false }
                ]
            }
        },
        {
            title: "الصور الشعرية",
            text: "الصور الشعرية هي استخدام الكلمات لرسم صور في ذهن القارئ. تجعل الشعر أكثر حيوية وجمالاً.",
            example: "الصحراء تتنفس بالرياح، والرمال ترقص مع النسيم الصباحي",
            exercise: {
                question: "أي عبارة تحتوي على صورة شعرية جميلة؟",
                options: [
                    { text: "النجوم تغني للقمر", correct: true },
                    { text: "السماء زرقاء", correct: false },
                    { text: "الليل مظلم", correct: false }
                ]
            }
        }
    ];

    // تحديث شريط التقدم
    function updateProgress() {
        const progressPercent = (currentLesson + 1) / lessons.length * 100;
        progressFill.style.width = progressPercent + "%";
    }

    // عرض الدرس الحالي
    function displayLesson() {
        const lesson = lessons[currentLesson];
        
        lessonTitle.textContent = lesson.title;
        lessonText.textContent = lesson.text;
        exampleVerse.textContent = lesson.example;
        exerciseQuestion.textContent = lesson.exercise.question;
        
        // إعادة تعيين الخيارات
        exerciseOptions.innerHTML = "";
        lesson.exercise.options.forEach((option, index) => {
            const button = document.createElement("button");
            button.className = "option-btn";
            button.textContent = option.text;
            button.dataset.correct = option.correct;
            button.addEventListener("click", () => checkAnswer(button, option.correct));
            exerciseOptions.appendChild(button);
        });
        
        // تحديث التنقل
        lessonProgress.textContent = `الدرس ${currentLesson + 1} من ${lessons.length}`;
        prevLessonBtn.disabled = currentLesson === 0;
        nextLessonBtn.disabled = currentLesson === lessons.length - 1;
        
        // إخفاء التغذية الراجعة
        exerciseFeedback.style.display = "none";
        
        updateProgress();
        updateAchievements();
    }

    // فحص الإجابة
    function checkAnswer(button, isCorrect) {
        const allButtons = exerciseOptions.querySelectorAll(".option-btn");
        allButtons.forEach(btn => btn.disabled = true);
        
        if (isCorrect) {
            button.classList.add("correct");
            feedbackText.textContent = "ممتاز! إجابة صحيحة! 🌟";
            feedbackText.style.color = "#28a745";
            
            // إضافة نقاط
            const points = 25;
            totalScore += points;
            scoreDisplay.textContent = `النقاط: ${totalScore}`;
            
            // تسجيل الدرس كمكتمل
            if (!completedLessons.includes(currentLesson)) {
                completedLessons.push(currentLesson);
            }
        } else {
            button.classList.add("wrong");
            // إظهار الإجابة الصحيحة
            allButtons.forEach(btn => {
                if (btn.dataset.correct === "true") {
                    btn.classList.add("correct");
                }
            });
            feedbackText.textContent = "إجابة خاطئة. راجع الدرس مرة أخرى.";
            feedbackText.style.color = "#dc3545";
        }
        
        exerciseFeedback.style.display = "block";
    }

    // تحديث الإنجازات
    function updateAchievements() {
        const badges = {
            0: document.getElementById("simile-badge"),
            1: document.getElementById("rhyme-badge"),
            2: document.getElementById("meter-badge"),
            3: document.getElementById("master-badge")
        };
        
        completedLessons.forEach(lessonIndex => {
            if (badges[lessonIndex]) {
                badges[lessonIndex].classList.remove("locked");
                badges[lessonIndex].classList.add("unlocked");
            }
        });
        
        // إنجاز خاص لإكمال جميع الدروس
        if (completedLessons.length === lessons.length) {
            badges[3].classList.remove("locked");
            badges[3].classList.add("unlocked");
        }
    }

    // التنقل بين الدروس
    prevLessonBtn.addEventListener("click", () => {
        if (currentLesson > 0) {
            currentLesson--;
            displayLesson();
        }
    });

    nextLessonBtn.addEventListener("click", () => {
        if (currentLesson < lessons.length - 1) {
            currentLesson++;
            displayLesson();
        } else {
            // انتهاء جميع الدروس
            alert(`تهانينا! أكملت جميع دروس شاعر الصحراء! مجموع نقاطك: ${totalScore}`);
            window.location.href = "/";
        }
    });

    // تهيئة اللعبة
    displayLesson();
});
