#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Shaa'ran Educational Game - Flask Web Application
Simple connection to trained models from notebooks
"""

from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS
import joblib
import random
import re
import os
from datetime import datetime
import json

app = Flask(__name__)
app.secret_key = 'shaaran_secret_key_2025'
CORS(app)

# Load models
print("Loading models...")
import os
models_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'models')
emotion_model = joblib.load(os.path.join(models_path, 'emotion_detector.pkl'))
poetry_model = joblib.load(os.path.join(models_path, 'poetry_generator.pkl'))

vectorizer = emotion_model['vectorizer']
classifier = emotion_model['model']
emotion_verses = poetry_model['emotion_verses']

print("✅ Models loaded successfully!")

# Famous poets data
FAMOUS_POETS = [
    {'name': 'المتنبي', 'level': 1, 'description': 'شاعر العربية الأكبر'},
    {'name': 'عنترة بن شداد', 'level': 2, 'description': 'فارس وشاعر'},
    {'name': 'امرؤ القيس', 'level': 3, 'description': 'الملك الضليل'},
    {'name': 'الخنساء', 'level': 4, 'description': 'شاعرة الرثاء'},
    {'name': 'أحمد شوقي', 'level': 5, 'description': 'أمير الشعراء'},
]

# Helper functions
def preprocess_text(text):
    """Clean Arabic text"""
    text = re.sub(r'[\u0617-\u061A\u064B-\u0652]', '', text)
    text = re.sub(r'[إأآا]', 'ا', text)
    text = re.sub(r'ى', 'ي', text)
    return re.sub(r'\s+', ' ', text).strip()

def detect_emotion(text):
    """Detect emotion from text"""
    text_clean = preprocess_text(text)
    text_vec = vectorizer.transform([text_clean])
    return classifier.predict(text_vec)[0]

def generate_poetry(emotion, num_verses=1):
    """Generate poetry for emotion"""
    if emotion not in emotion_verses:
        emotion = 'joy'
    verses = emotion_verses[emotion]
    selected = random.sample(verses, min(num_verses, len(verses)))
    return '\n'.join(selected) if num_verses > 1 else selected[0]

def get_verse_with_blank(emotion):
    """Get verse with blank for game"""
    verse = generate_poetry(emotion)
    words = verse.split()
    
    if len(words) < 3:
        return verse, None, words
    
    blank_index = random.randint(1, len(words) - 2)
    correct_word = words[blank_index]
    wrong_words = [w for w in words if w != correct_word]
    
    # Create options
    options = [correct_word]
    if len(wrong_words) >= 2:
        options.extend(random.sample(wrong_words, 2))
    else:
        options.extend(wrong_words)
    random.shuffle(options)
    
    words[blank_index] = '____'
    return ' '.join(words), correct_word, options

# Routes
@app.route('/')
def index():
    """Main game page - الصفحة الرئيسية للعبة"""
    if 'user_points' not in session:
        session['user_points'] = 0
        session['unlocked_poets'] = []
    return render_template('index.html')

@app.route('/welcome')
def welcome():
    """Welcome page - صفحة الترحيب"""
    return render_template('welcome.html')

@app.route('/stage/<int:stage_num>')
def stage(stage_num):
    """Game stage pages"""
    return render_template(f'stage{stage_num}.html')

@app.route('/poet/<poet_name>')
def poet_details(poet_name):
    """Poet details page - صفحة تفاصيل الشاعر"""
    # بيانات تفصيلية للشعراء
    poets_data = {
        'المتنبي': {
            'name': 'المتنبي',
            'title': 'أبو الطيب أحمد بن الحسين المتنبي',
            'biography': '''أبو الطيب أحمد بن الحسين الجعفي الكندي الكوفي المشهور بالمتنبي، أعظم شعراء العرب وأكثرهم تمكناً من اللغة العربية وأعلمهم بقواعدها ومفرداتها. ولد في الكوفة سنة 303 هـ ونشأ بها، ثم رحل إلى الشام وأقام في بلاط سيف الدولة الحمداني بحلب، حيث قال أجمل شعره وأصدقه، كما أقام في بلاط كافور الإخشيدي بمصر ومدحه. اشتهر بقوة شعره وحماسه وفخره وحكمته، وقال الشعر صبياً وادعى النبوة شاباً، والتف حوله كثيرون من الأعراب فحاربته قبيلة كلب وانتصرت عليه فهرب. قتل في النعمانية سنة 354 هـ وعمره إحدى وخمسون سنة في طريق عودته من أصفهان. شعره مجموع في ديوان مشهور مطبوع متداول.''',
            'poems': [
                {
                    'title': 'على قدر أهل العزم',
                    'text': '''على قدر أهل العزم تأتي العزائم
وتأتي على قدر الكرام المكارم
وتعظم في عين الصغير صغارها
وتصغر في عين العظيم العظائم'''
                },
                {
                    'title': 'لا خيل عندك تهديها',
                    'text': '''لا خيل عندك تهديها ولا مال
فليسعد النطق إن لم تسعد الحال
وإنما الناس بالملوك وما
تفلح عرب ملوكها عجم'''
                },
                {
                    'title': 'أغالب فيك الشوق',
                    'text': '''أغالب فيك الشوق والشوق أغلب
وأعجب من ذا الهجر والوصل أعجب
تقول لي ما بالك؟ قلت جوى
أقول لها ما بالك؟ قالت تعجب'''
                },
                {
                    'title': 'ما لجرح بميت إيلام',
                    'text': '''ما لجرح بميت إيلام
ولا للعدو على الحر من لوم
والظلم من شيم النفوس
فإن تجد ذا عفة فلعلة لا يظلم'''
                },
                {
                    'title': 'إذا غامرت في شرف مروم',
                    'text': '''إذا غامرت في شرف مروم
فلا تقنع بما دون النجوم
فطعم الموت في أمر حقير
كطعم الموت في أمر عظيم'''
                },
                {
                    'title': 'الخيل والليل والبيداء تعرفني',
                    'text': '''الخيل والليل والبيداء تعرفني
والسيف والرمح والقرطاس والقلم
هذي نتاجات روحي وخلاصة ما
جال بخاطري من وحي أو إلهام'''
                },
                {
                    'title': 'وا حر قلباه',
                    'text': '''وا حر قلباه ممن قلبه شبم
ومن بجسمي وحالي عنده سقم
مالي أكتم حباً قد برى جسدي
وتدعي حب سيف الدولة الأمم'''
                },
                {
                    'title': 'أراك عصي الدمع',
                    'text': '''أراك عصي الدمع شيمتك الصبر
أما للهوى نهي عليك ولا أمر
بلى أنا مشتاق وعندي لوعة
لكن مثلي لا يذاع له سر'''
                }
            ]
        }
    }
    
    # التحقق من وجود الشاعر
    if poet_name not in poets_data:
        return render_template('404.html'), 404
    
    # التحقق من أن الشاعر متاح للمستخدم
    user_unlocked = session.get('unlocked_poets', [])
    if poet_name not in user_unlocked and poet_name != 'المتنبي':  # المتنبي متاح دائماً
        return render_template('403.html'), 403
    
    poet = poets_data[poet_name]
    return render_template('poet_details.html', poet=poet)

# API Endpoints
@app.route('/api/detect-emotion', methods=['POST'])
def api_detect_emotion():
    """Detect emotion from user text"""
    data = request.get_json()
    text = data.get('text', '')
    
    if not text:
        return jsonify({'error': 'No text provided'}), 400
    
    emotion = detect_emotion(text)
    poetry = generate_poetry(emotion)
    
    return jsonify({
        'emotion': emotion,
        'poetry': poetry,
        'success': True
    })

@app.route('/api/generate-poetry', methods=['POST'])
def api_generate_poetry():
    """Generate poetry for emotion"""
    data = request.get_json()
    emotion = data.get('emotion', 'joy')
    num_verses = data.get('num_verses', 1)
    
    poetry = generate_poetry(emotion, num_verses)
    
    return jsonify({
        'poetry': poetry,
        'emotion': emotion,
        'success': True
    })

@app.route('/api/stage1/question', methods=['GET'])
def stage1_question():
    """Stage 1: Fill in the blank"""
    emotion = random.choice(list(emotion_verses.keys()))
    verse, correct, options = get_verse_with_blank(emotion)
    
    return jsonify({
        'verse': verse,
        'options': options,
        'correct_answer': correct,
        'emotion': emotion
    })

@app.route('/api/stage2/analyze', methods=['POST'])
def stage2_analyze():
    """Stage 2: Analyze emotion and suggest verse"""
    data = request.get_json()
    text = data.get('text', '')
    
    emotion = detect_emotion(text)
    verses = random.sample(emotion_verses[emotion], min(3, len(emotion_verses[emotion])))
    
    return jsonify({
        'emotion': emotion,
        'verse_options': verses,
        'success': True
    })

@app.route('/api/stage3/challenge', methods=['POST'])
def stage3_challenge():
    """Stage 3: Poetry challenge"""
    data = request.get_json()
    theme = data.get('theme', 'love')
    user_verse = data.get('verse', '')
    
    # AI verse
    ai_verse = generate_poetry(theme)
    
    # Simple scoring (can be enhanced)
    user_score = random.randint(70, 95)
    ai_score = random.randint(70, 95)
    
    return jsonify({
        'user_verse': user_verse,
        'ai_verse': ai_verse,
        'user_score': user_score,
        'ai_score': ai_score,
        'winner': 'user' if user_score > ai_score else 'ai'
    })

@app.route('/api/stage4/lesson', methods=['GET'])
def stage4_lesson():
    """Stage 4: Learn poetic techniques"""
    lessons = [
        {
            'technique': 'التشبيه',
            'description': 'تشبيه شيء بشيء آخر',
            'example': 'أنت كالقمر في الجمال',
            'explanation': 'شبهنا الشخص بالقمر في صفة الجمال'
        },
        {
            'technique': 'القافية',
            'description': 'تماثل أواخر الأبيات',
            'example': 'يا حبيبي أنت غالي\\nوالهوى في قلبي عالي',
            'explanation': 'الكلمتان "غالي" و"عالي" لهما نفس القافية'
        },
        {
            'technique': 'الوزن',
            'description': 'إيقاع الشعر ونغمته',
            'example': 'فَعِلاتُنْ فَعِلاتُنْ فَعِلاتُنْ',
            'explanation': 'البحر الشعري يعطي الإيقاع'
        }
    ]
    
    lesson = random.choice(lessons)
    return jsonify(lesson)

@app.route('/api/points/add', methods=['POST'])
def add_points():
    """Add points to user"""
    data = request.get_json()
    points = data.get('points', 0)
    category = data.get('category', 'creativity')
    
    session['user_points'] = session.get('user_points', 0) + points
    
    # Check for poet unlock
    unlocked_poet = None
    level = session['user_points'] // 100
    if level < len(FAMOUS_POETS):
        poet = FAMOUS_POETS[level]
        if poet['name'] not in session.get('unlocked_poets', []):
            unlocked_poets = session.get('unlocked_poets', [])
            unlocked_poets.append(poet['name'])
            session['unlocked_poets'] = unlocked_poets
            unlocked_poet = poet
    
    return jsonify({
        'total_points': session['user_points'],
        'unlocked_poet': unlocked_poet,
        'success': True
    })

@app.route('/api/user/stats', methods=['GET'])
def user_stats():
    """Get user statistics"""
    return jsonify({
        'points': session.get('user_points', 0),
        'unlocked_poets': session.get('unlocked_poets', []),
        'level': session.get('user_points', 0) // 100
    })

@app.route('/api/poets', methods=['GET'])
def get_poets():
    """Get all poets"""
    user_unlocked = session.get('unlocked_poets', [])
    poets_data = []
    
    for poet in FAMOUS_POETS:
        poets_data.append({
            **poet,
            'unlocked': poet['name'] in user_unlocked
        })
    
    return jsonify(poets_data)

if __name__ == '__main__':
    print("=" * 60)
    print("🎮 Shaa'ran Educational Game")
    print("=" * 60)
    print("Server running at: http://localhost:5000")
    print("=" * 60)
    app.run(host='0.0.0.0', port=5000, debug=True)
