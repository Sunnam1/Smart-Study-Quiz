// script.js
const questionBank = {
    DSA: [
        {question: "Which data structure follows LIFO principle?", options: ["Queue", "Stack", "Array", "Linked List"], correct: 1},
        {question: "Time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"], correct: 1},
        {question: "What is a linked list?", options: ["Contiguous memory", "Chain of nodes", "Fixed size array", "Tree structure"], correct: 1},
        {question: "Best case of quicksort?", options: ["O(n^2)", "O(n log n)", "O(n)", "O(log n)"], correct: 2},
        {question: "Which traversal visits root first?", options: ["Inorder", "Postorder", "Preorder", "Level order"], correct: 2}
    ],
    DBMS: [
        {question: "ACID stands for?", options: ["Atomicity, Consistency, Isolation, Durability", "Access, Control, Index, Data", "Auto, Commit, Insert, Delete", "Array, Class, Instance, Database"], correct: 0},
        {question: "Primary key constraint?", options: ["Allows NULL", "Allows duplicates", "Uniquely identifies row", "Can be multiple per table"], correct: 2},
        {question: "What does JOIN do?", options: ["Combines rows", "Deletes rows", "Updates rows", "Creates table"], correct: 0},
        {question: "Normalization reduces?", options: ["Data redundancy", "Query speed", "Storage", "Indexes"], correct: 0},
        {question: "SQL injection prevention?", options: ["Prepared statements", "No validation", "Plain text inputs", "SHA256"], correct: 0}
    ],
    OS: [
        {question: "Process vs Thread?", options: ["Same memory", "Separate memory", "Thread has own memory", "Process is lightweight"], correct: 0},
        {question: "Deadlock condition?", options: ["Mutual exclusion", "No waiting", "Single resource", "Preemption"], correct: 0},
        {question: "Page fault occurs when?", options: ["Page in memory", "Page not in memory", "Cache miss", "CPU idle"], correct: 1},
        {question: "FCFS scheduling?", options: ["Priority based", "Shortest job first", "First come first serve", "Round robin"], correct: 2},
        {question: "Virtual memory uses?", options: ["Only RAM", "RAM + Disk", "Only Disk", "Cache only"], correct: 1}
    ],
    Python: [
        {question: "List vs Tuple?", options: ["Both mutable", "List mutable, Tuple immutable", "Tuple mutable", "Same performance"], correct: 1},
        {question: "Lambda function?", options: ["Named function", "Anonymous function", "Class method", "Static method"], correct: 1},
        {question: "'hello'.split()?", options: ["['hello']", "error", "['h','e','l','l','o']", "[]"], correct: 0},
        {question: "Dictionary key type?", options: ["List", "Any immutable", "Array", "Tuple only"], correct: 1},
        {question: "List comprehension?", options: ["[x*2 for x in range(5)]", "for x in range(5): x*2", "lambda x: x*2", "map(x*2, range(5))"], correct: 0}
    ]
};

let currentQuestion = 0;
let score = 0;
let selectedCategory = '';
let selectedAnswers = [];
let timeLeft = 30;
let timer;
let userMaterial = '';

// DOM Elements
const materialSection = document.getElementById('material-section');
const quizSection = document.getElementById('quiz-section');
const resultsSection = document.getElementById('results-section');
const materialInput = document.getElementById('material-input');
const keywordsDisplay = document.getElementById('keywords-display');
const startQuizBtn = document.getElementById('start-quiz');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const nextBtn = document.getElementById('next-btn');
const progressFill = document.getElementById('progress-fill');
const questionCounter = document.getElementById('question-counter');
const scoreDisplay = document.getElementById('score');
const timerDisplay = document.getElementById('timer');
const finalScore = document.getElementById('final-score');
const resultsMessage = document.getElementById('results-message');
const matchedKeywords = document.getElementById('matched-keywords');
const restartBtn = document.getElementById('restart-btn');
const saveScoreBtn = document.getElementById('save-score');

// Keyword detection
const keywords = {
    DSA: ['linked list', 'stack', 'queue', 'tree', 'graph', 'binary search', 'sorting', 'hash', 'array'],
    DBMS: ['sql', 'database', 'primary key', 'join', 'normalization', 'acid', 'transaction'],
    OS: ['process', 'thread', 'deadlock', 'page fault', 'scheduling', 'virtual memory'],
    Python: ['list', 'tuple', 'dict', 'lambda', 'comprehension', 'function']
};

startQuizBtn.addEventListener('click', startQuiz);
nextBtn.addEventListener('click', nextQuestion);
restartBtn.addEventListener('click', restartQuiz);
saveScoreBtn.addEventListener('click', saveHighScore);

materialInput.addEventListener('input', detectKeywords);

function detectKeywords() {
    const text = materialInput.value.toLowerCase();
    const detected = [];
    
    Object.keys(keywords).forEach(category => {
        if (keywords[category].some(keyword => text.includes(keyword))) {
            detected.push(category);
        }
    });
    
    keywordsDisplay.innerHTML = detected.length ? 
        detected.map(cat => `<span class="keyword-tag">${cat}</span>`).join('') :
        '<span style="color: #6c757d;">No keywords detected yet...</span>';
}

function startQuiz() {
    userMaterial = materialInput.value;
    const detectedCategories = [];
    
    Object.keys(keywords).forEach(category => {
        if (keywords[category].some(keyword => userMaterial.toLowerCase().includes(keyword))) {
            detectedCategories.push(category);
        }
    });
    
    selectedCategory = detectedCategories[0] || 'DSA';
    
    currentQuestion = 0;
    score = 0;
    materialSection.classList.remove('active');
    materialSection.classList.add('hidden');
    quizSection.classList.remove('hidden');
    quizSection.classList.add('active');
    
    loadQuestion();
    startTimer();
}

function loadQuestion() {
    const questions = questionBank[selectedCategory];
    const q = questions[currentQuestion];
    
    questionText.textContent = q.question;
    optionsContainer.innerHTML = '';
    
    q.options.forEach((option, index) => {
        const btn = document.createElement('div');
        btn.className = 'option';
        btn.textContent = option;
        btn.dataset.index = index;
        btn.addEventListener('click', () => selectOption(index));
        optionsContainer.appendChild(btn);
    });
    
    nextBtn.classList.add('hidden');
    questionCounter.textContent = `${currentQuestion + 1}/${questions.length}`;
    updateProgress();
}

function selectOption(index) {
    document.querySelectorAll('.option').forEach(opt => {
        opt.classList.remove('selected', 'correct', 'wrong');
        opt.style.pointerEvents = 'none';
    });
    
    const selectedOpt = document.querySelector(`[data-index="${index}"]`);
    selectedOpt.classList.add('selected');
    
    selectedAnswers[currentQuestion] = index;
    
    const correctIndex = questionBank[selectedCategory][currentQuestion].correct;
    if (index === correctIndex) {
        score++;
        selectedOpt.classList.add('correct');
        scoreDisplay.textContent = `Score: ${score}`;
    } else {
        selectedOpt.classList.add('wrong');
        document.querySelector(`[data-index="${correctIndex}"]`).classList.add('correct');
    }
    
    nextBtn.classList.remove('hidden');
}

function nextQuestion() {
    currentQuestion++;
    const totalQuestions = questionBank[selectedCategory].length;
    
    if (currentQuestion < totalQuestions) {
        loadQuestion();
    } else {
        showResults();
    }
}

function startTimer() {
    timeLeft = 30;
    timerDisplay.textContent = `${timeLeft}s`;
    
    timer = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = `${timeLeft}s`;
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            nextBtn.click();
        }
    }, 1000);
}

function updateProgress() {
    const progress = ((currentQuestion) / questionBank[selectedCategory].length) * 100;
    progressFill.style.width = `${progress}%`;
}

function showResults() {
    clearInterval(timer);
    quizSection.classList.add('hidden');
    resultsSection.classList.remove('hidden');
    resultsSection.classList.add('active');
    
    const percentage = Math.round((score / questionBank[selectedCategory].length) * 100);
    finalScore.textContent = `${score}/${questionBank[selectedCategory].length} (${percentage}%)`;
    
    const message = percentage >= 80 ? '🎉 Excellent! Ready for TCS!' : 
                   percentage >= 60 ? '👍 Good job! Practice more.' : 
                   '📚 Keep studying! You got this!';
    resultsMessage.textContent = message;
    
    // Show matched keywords
    const matched = Object.keys(keywords).filter(cat => 
        keywords[cat].some(kw => userMaterial.toLowerCase().includes(kw))
    );
    matchedKeywords.innerHTML = matched.length ? 
        `<strong>📖 Material matched:</strong> ${matched.join(', ')} topics` :
        '<strong>No specific topics detected.</strong>';
}

function restartQuiz() {
    resultsSection.classList.remove('active');
    resultsSection.classList.add('hidden');
    materialSection.classList.remove('hidden');
    materialSection.classList.add('active');
    materialInput.value = '';
    keywordsDisplay.innerHTML = '';
    currentQuestion = 0;
    score = 0;
}

function saveHighScore() {
    const highScores = JSON.parse(localStorage.getItem('quizHighScores') || '{}');
    const categoryKey = `${selectedCategory}_${new Date().getFullYear()}`;
    const currentScore = score / questionBank[selectedCategory].length;
    
    if (!highScores[categoryKey] || currentScore > highScores[categoryKey]) {
        highScores[categoryKey] = currentScore;
        localStorage.setItem('quizHighScores', JSON.stringify(highScores));
        alert(`🏆 New high score saved for ${selectedCategory}!`);
    } else {
        alert('Score saved! Try to beat your high score.');
    }
}
